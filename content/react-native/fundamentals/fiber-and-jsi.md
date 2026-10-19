---
title: Fiber and JSI
type: note
description: A host fiber holds a C++ shadow node through JSI, and Fabric renders from that pointer.
tags: [react-native]
status: learning
order: 2
created: 2026-10-18
updated: 2026-10-19
related: [bridge]
references:
  - title: About the New Architecture
    url: https://reactnative.dev/architecture/landing-page
    kind: docs
  - title: Render, Commit, and Mount
    url: https://reactnative.dev/architecture/render-pipeline
    kind: docs
  - title: Threading model
    url: https://reactnative.dev/architecture/threading-model
    kind: docs
  - title: Fabric
    url: https://reactnative.dev/architecture/fabric-renderer
    kind: docs
  - title: React Native 0.82
    url: https://reactnative.dev/blog/2025/10/08/react-native-0.82
    kind: article
---

## The pointer

Fabric is the renderer that replaced the [[bridge]]. React still decides what changed. A host component reaches native code through a pointer, during render, instead of through a JSON list on a later turn.

Read the first chart top to bottom. The shadow node exists at the end of the first box. Read the second chart as the same update under the old queue and under this pointer.

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 240}} }%%
flowchart TB
  render["1. Render<br/>JS thread stores a JSI pointer"]
  commit["2. Commit<br/>Yoga, then promote the tree"]
  mount["3. Mount<br/>UI thread applies the diff"]
  render --> commit --> mount
```

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 200}} }%%
flowchart TB
  subgraph bridgePath ["Bridge"]
    direction LR
    js[JS thread] -->|JSON batch| shadowThread[Shadow thread]
    shadowThread -->|layout then JSON| ui[UI thread]
  end
  subgraph jsiPath ["Fiber and JSI"]
    direction LR
    hostFiber[Host fiber] -->|C++ pointer| shadowNode[Shadow node]
    shadowNode -->|Yoga on commit| nextTree[Next tree]
    nextTree -->|mount| uiThread[UI thread]
  end
  bridgePath -->|replaced by| jsiPath
```

## Keep the names apart

### Fiber

Fiber belongs to React. It is one component, its props, and the work left to do for it. React can pause that work, drop it if a newer update made it stale, and resume it. That pause is concurrent rendering. React Native adopted the Fiber reconciler years before it replaced the bridge. Fiber alone did not remove the queue.

### JSI

JSI (JavaScript Interface) is the boundary. JavaScript holds a C++ host object and calls its methods. The arguments stay values in the JS engine. C++ can also call back into JavaScript. A camera buffer, a database handle, or a shadow node can live on the native side while JavaScript holds the pointer. The call is not free: the object still costs memory, and a slow method still blocks the thread that called it.

### Fabric

Fabric is the renderer that uses both. During render, the fiber for a host component stores a JSI pointer to a C++ shadow node. A fiber for your own component has no shadow node. `View` and `Text` do. Your function components are fibers until they reduce to a host component.

### TurboModules

TurboModules are native modules on that same boundary. A call can return a value in the same turn, and the module is created the first time it is used rather than at startup. Two modules can pass that value onward without a round trip through JSON.

```ts
import { TurboModuleRegistry, type TurboModule } from "react-native";

export interface Spec extends TurboModule {
  getItem(key: string): string | null;
}

export default TurboModuleRegistry.getEnforcing<Spec>("Storage");
```

`getItem` returns the string. Codegen turns `Spec` into the C++ glue, so a native method with a different return type fails the build. The bridge version of this module could only deliver the string through a callback.

### Codegen

Codegen reads the component or module spec you write in JavaScript and generates the C++ structs the native side uses. The spec is the source of truth for props. A mismatch between the JavaScript props and the native props fails the build instead of failing at runtime as a missing field in a JSON blob.

## Render, commit, mount

### Render

Render usually runs on the JavaScript thread. React walks fibers. For each host component, Fabric creates the shadow node and links it to its parent through the pointer, in that same turn. The operations are synchronous and thread-safe. Composite components never get a shadow node, so a wrapper you wrote does not add a native view by itself.

### An immutable tree

The shadow tree is immutable. An update clones the nodes from the change up to the root and shares the unchanged siblings. A color change does not copy the rest of the screen. Layout can force extra clones: if a parent’s size changes, a shared child may have to be cloned so its new x and y are not written into the tree still on screen.

### Commit

Commit runs on a background thread in the common case. Yoga lays out the shadow tree from styles that originated in JavaScript and from the root’s available space. Most of that math stays in C++. Text is the exception: line breaking depends on the platform, so Yoga calls back to the host for `Text` and `TextInput`. When layout finishes, Fabric promotes the tree as the next one to mount.

### Mount

Mount runs on the UI thread. C++ diffs the next tree against the tree already on screen and produces a list of view operations: create, update, remove, delete. The diff can skip intermediate trees, so a burst of updates does not have to paint every one of them. View flattening drops host nodes that do not need their own native view, which is why a shadow tree of several hundred nodes often becomes a much smaller native tree. If commit already ran on the UI thread, mount happens immediately. Otherwise it waits for the next turn of that thread.

## Priority

### Interrupting a render

A high-priority event, such as a tap, can run render, commit, and mount synchronously on the UI thread and interrupt a lower-priority render still in progress. `startTransition` marks an update as the kind of work that may be dropped when a newer one arrives. The bridge batch could not be interrupted, because it had already left JavaScript as a list.

```tsx
import { startTransition, useState } from "react";
import { Pressable, Text } from "react-native";

export function TileCount() {
  const [count, setCount] = useState(1);

  return (
    <Pressable
      onPress={() => {
        // Rendering the extra tiles can be dropped if a newer press arrives.
        startTransition(() => {
          setCount((current) => current + 100);
        });
      }}
    >
      <Text>{count} tiles</Text>
    </Pressable>
  );
}
```

### C++ state

C++ state is the exception to "React owns the tree". A `ScrollView` offset is updated from the native scroll view, skips the React render phase, and commits a new shadow node directly. Product code rarely needs this. It exists so a gesture does not have to round-trip through JavaScript to keep the native view honest.

## What changes in product code

### Measure before paint

`useLayoutEffect` can measure a view and call `setState` before paint, in one commit. A tooltip is positioned in that same commit. `onLayout` still exists. Using it to position something else schedules a second paint, which is the jump the queue made unavoidable.

```tsx
import { useLayoutEffect, useRef, useState, type ComponentRef } from "react";
import { Text, View } from "react-native";

type Rect = { x: number; y: number; width: number; height: number };

export function ViewWithTooltip() {
  const targetRef = useRef<ComponentRef<typeof View>>(null);
  const [rect, setRect] = useState<Rect | null>(null);

  useLayoutEffect(() => {
    targetRef.current?.measureInWindow((x, y, width, height) => {
      // Same commit as the target. The tooltip does not paint, then jump.
      setRect({ x, y, width, height });
    });
  }, []);

  return (
    <View>
      <View ref={targetRef}>
        <Text>Target</Text>
      </View>
      {rect ? <Tooltip rect={rect} /> : null}
    </View>
  );
}

function Tooltip({ rect }: { rect: Rect }) {
  return <View style={{ position: "absolute", top: rect.y, left: rect.x }} />;
}
```

### What does not get faster

Flipping the architecture on does not by itself make a screen faster. JSI removes the copy and the queue. If copying was not your ceiling, the frame time stays where it was until the screen actually uses synchronous layout, interruptible updates, or a native module that returns a value. A synchronous call that does heavy work on the JavaScript thread or the UI thread will make the app worse, because there is no queue left to absorb it.

### Since when

This renderer has been the default since React Native 0.76, and the only runtime since 0.82. The opt-out flag is ignored. Libraries written for the bridge can still load through an interop layer. React Native 0.84 stops compiling the old architecture into iOS builds by default and keeps that interop layer.
