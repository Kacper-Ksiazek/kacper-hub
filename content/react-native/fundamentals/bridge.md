---
title: Bridge
type: note
description: JavaScript and native UI exchange only asynchronous JSON batches.
tags: [react-native]
status: learning
order: 1
created: 2026-10-18
updated: 2026-10-19
related: [fiber-and-jsi]
references:
  - title: State of React Native 2018
    url: https://reactnative.dev/blog/2018/06/14/state-of-react-native-2018
    kind: article
  - title: New Architecture is here
    url: https://reactnative.dev/blog/2024/10/23/the-new-architecture-is-here
    kind: article
  - title: React Native 0.82
    url: https://reactnative.dev/blog/2025/10/08/react-native-0.82
    kind: article
---

## The queue

The bridge is a queue with three rules: asynchronous, serializable, and batched. JavaScript and native code share messages, not objects. An update leaves JavaScript as a JSON list of mutations, and the native side applies that list on a later turn.

### Why the rules existed

The rules were deliberate. A message that can be fully serialized, and that nobody waits on, can also travel over a WebSocket. That is how Chrome debugging ran the JavaScript on a laptop while the phone drew the views. The cost showed up years later: a native API that wants an answer now, and a UI that must not paint an intermediate frame, cannot be built on a queue.

### One update

Read the chart top to bottom. Each arrow is another turn. The screen has already painted before the last box runs.

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 220}} }%%
flowchart TB
  state["1. setState<br/>JS thread"]
  json["2. JSON list<br/>of mutations"]
  yoga["3. Yoga<br/>shadow thread"]
  paint["4. Native views<br/>UI thread"]
  later["5. onLayout<br/>a later turn"]
  state --> json --> yoga --> paint --> later
```

## What each thread owns

### JavaScript thread

The JavaScript thread runs React and your components. It is also the thread that enqueues bridge messages. A long render or a tight loop here delays both your handlers and the next batch. Touches feel late even when the native UI is idle.

### Shadow thread

The shadow thread owns the shadow tree. A shadow node is a plain description of a host view: its props, its children, and later its x, y, width, and height. It is not a `UIView` or an `android.view.View`. Yoga computes that layout off the UI thread, so a large tree does not by itself freeze scrolling. The result still has to cross the queue before anyone can paint it, and before JavaScript can read it.

### UI thread

The UI thread is the only thread allowed to create and mutate platform views. It applies the mutation list: create a view, set its children, update props, delete a view. If this thread is busy, the app drops frames no matter how fast the other two threads finished.

## What is allowed in a message

### JSON values

Every value in the batch has to survive JSON. A string, a number, a boolean, and a plain object can cross. A function, a class instance, and a raw image buffer cannot. You send an id, or a small description, and the other side looks up the real object.

### A batch

One batch is a list of operations. The numbers are view tags. The native view itself never appears in the message. This is the shape from the original design, not a packet captured from one release:

```json
[
  ["createView", { "tag": 3, "name": "RCTView", "props": { "width": 20, "height": 20, "backgroundColor": "#ff0000" } }],
  ["manageChildren", { "parent": 2, "children": [3] }],
  ["updateView", { "tag": 3, "props": { "backgroundColor": "#ffff00" } }]
]
```

`createView` describes a new host view. `manageChildren` attaches tag 3 under tag 2. `updateView` is a later batch that only changes the color. Yoga and the UI thread still have to run before that color is on screen.

### Native modules

A native module method returns nothing to its caller. The bridge calls it, and the method's return type is void. The result comes back as another message: a callback, a promise, or an event, on a later turn of the same queue. The native work may already have finished by the time JavaScript hears about it. Two modules cannot hand a value to each other inside one turn.

```ts
import { NativeModules } from "react-native";

type LegacyStorage = {
  read(key: string, onValue: (value: string) => void): void;
};

const storage = NativeModules.LegacyStorage as LegacyStorage;

storage.read("session", (value) => {
  // `read` returned void. `value` arrives as a later message on the queue.
  console.log(value);
});
```

## What you see in the app

### Layout after paint

Measurement describes a frame that already committed. `onLayout` fires after paint, so a tooltip draws, then jumps when the measurement message arrives and you `setState`.

```tsx
import { useCallback, useRef, useState, type ComponentRef } from "react";
import { Text, View } from "react-native";

type Rect = { x: number; y: number; width: number; height: number };

export function ViewWithTooltip() {
  const targetRef = useRef<ComponentRef<typeof View>>(null);
  const [rect, setRect] = useState<Rect | null>(null);

  const onLayout = useCallback(() => {
    targetRef.current?.measureInWindow((x, y, width, height) => {
      // This setState is a new batch. The target has already painted once.
      setRect({ x, y, width, height });
    });
  }, []);

  return (
    <View>
      <View ref={targetRef} onLayout={onLayout}>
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

### Two copies of the UI

The same gap shows up as a list that flashes empty cells: JavaScript and the native view hierarchy were briefly different copies, and nothing could reconcile them in the frame the user is looking at.

### A tap cannot interrupt

A tap cannot cut in front of a batch that has already been serialized. React can mark a render as low priority, but the bridge has no place to pause a list of mutations that has left the JavaScript thread. Concurrent rendering needs to interrupt work. The queue has already committed to sending it.

### Large payloads

Frequent or large payloads make the copy itself the ceiling. A camera frame is tens of megabytes. At 30 frames a second that is on the order of a gigabyte of JSON copying. Animations driven by sending a style update on every frame hit the same wall more quietly.

## Where this still matters

### Current versions

React Native 0.82 and later run only the new architecture. Setting the old opt-out flag is ignored. React Native 0.81, and Expo SDK 54, were the last releases that could still boot this queue. The [[fiber-and-jsi|new renderer]] is the path current apps run.

### Older libraries

Read the bridge when an older library still assumes it. The signs are a native method that can only return through a callback, and layout that is applied from `onLayout` because the size was not knowable in the same turn. An interop layer still loads some of those modules on the new renderer. The app around them is no longer this architecture.
