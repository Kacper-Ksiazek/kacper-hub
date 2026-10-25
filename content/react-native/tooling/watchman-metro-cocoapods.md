---
title: Watchman, Metro, and CocoaPods
type: note
description: Watchman sees file changes, Metro bundles JavaScript, and CocoaPods installs native iOS libraries.
tags: [react-native]
status: learning
order: 1
created: 2026-10-18
updated: 2026-10-25
related: [bridge, fiber-and-jsi]
references:
  - title: Set up your environment
    url: https://reactnative.dev/docs/set-up-your-environment
    kind: docs
  - title: Metro
    url: https://reactnative.dev/docs/metro
    kind: docs
  - title: Troubleshooting
    url: https://reactnative.dev/docs/troubleshooting
    kind: docs
  - title: React Native 0.84
    url: https://reactnative.dev/blog/2026/02/11/react-native-0.84
    kind: article
---

## Two clocks

Watchman, Metro, and CocoaPods show up in the same setup guide and then get **blamed for each other's failures**. They sit on **two different clocks**. Saving a component **never installs a native library**. Installing a native library **never rebuilds the JavaScript bundle**.

Read the **left column when you save a component**. Read the **right column when a native iOS library changes**. Both columns end at the running app. The native binary from the right column **stays loaded** while the left column hot-reloads.

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 200}} }%%
flowchart TB
  save["Save a JavaScript file"] --> watchman["Watchman reports the path"]
  watchman --> metro["Metro rebuilds the bundle"]
  metro --> app["Running app"]
  native["Change a native iOS library"] --> pods["CocoaPods installs it"]
  pods --> xcode["Xcode builds a new binary"]
  xcode --> app
```

| Tool | The question it answers | When it runs |
| --- | --- | --- |
| Watchman | Which files changed? | **On save** |
| Metro | What JavaScript should the app run? | While the dev server is up, and again when you **build a release** |
| CocoaPods | Which native iOS libraries are linked? | When you **install or upgrade a pod** |

Metro **produces the JavaScript** the [[bridge]] and [[fiber-and-jsi|Fiber and JSI]] execute. CocoaPods installs the **native code** those renderers reach through *JSI*. **Neither tool is the renderer.**

## Watchman

### What it reports

Watchman **watches the filesystem**. It keeps a **persistent watch** on the project and answers which paths changed since you last asked **without scanning the tree from scratch**. Metro subscribes to that answer and rebuilds what the change can affect.

### When the watch is stale

Watchman **does not parse JavaScript**, and it **does not know what a pod is**. A stale watch looks like a **save that never reaches the app**, or a bundler that **crawls for a long time** after a branch switch. Metro can start without Watchman and fall back to a **slower Node watcher**. The setup guide still tells you to install it: the fallback is slower, and some file layouts **miss events** without the persistent watch. `useWatchman: false` in the Metro config **forces the fallback** even when Watchman is installed.

## Metro

### The bundle

Metro is the bundler. Starting from the app entry, it **builds the dependency graph**, transforms *JSX* and TypeScript, and packs images and other assets into modules the app can require. In development it **serves that bundle** over *HTTP*. The default port is **8081**. A **debug build downloads the bundle** from your machine. A **release build embeds the bundle** Metro produced at build time, and the phone **does not talk to the dev server** at all.

### Fast Refresh

Fast Refresh is Metro **pushing the modules you saved**. React re-renders and **keeps component state** when the edit allows it. A syntax error stays on screen as an **overlay**, and the **previous bundle keeps running**. An error that Metro reports as **"could not connect to development server"**, or a terminal that says **port 8081 is already taken**, is this process. It is **not an Xcode or Gradle failure**.

### Config

`metro.config.js` should extend `@react-native/metro-config`, or `@expo/metro-config` in an Expo app. Those packages hold the **defaults React Native needs**. A monorepo directory outside the app root is **invisible** until it is listed in `watchFolders`. The template file is JavaScript. This is that object with its types written out:

```ts
import { getDefaultConfig, mergeConfig } from "@react-native/metro-config";
import type { MetroConfig } from "metro-config";

const config: MetroConfig = {
  watchFolders: ["/absolute/path/to/packages"],
  resolver: {
    useWatchman: true,
  },
};

export default mergeConfig(getDefaultConfig(__dirname), config);
```

`watchFolders` is how Metro is allowed to see those outside directories, including in a **release build** where nothing is watching the disk.

### Hermes

Hermes is the engine that **executes the bundle**. It is **not Metro**. Metro **produces the JavaScript**. Hermes **runs it**. Hermes V1 is the **default engine** as of React Native 0.84. Blaming Metro for a slow function, or blaming Hermes for a redbox that says the bundler is unreachable, **swaps the two**.

## CocoaPods

### The workspace

CocoaPods installs **native iOS libraries**. The `Podfile` lists them. `pod install` resolves versions and generates an `.xcworkspace`. **Open that workspace.** Opening the `.xcodeproj` beside it **skips the pods**, and the native modules look missing even though the install succeeded.

### When to install

You run it when **native dependencies change**: a new native library, a React Native upgrade, a `Podfile.lock` that does not match the `Podfile`. Saving a `.tsx` file **does not need it**. Since React Native 0.84, `pod install` **downloads a prebuilt iOS core** instead of compiling that core from source on every clean build. Compiling the core from source is the **exception**, used when you must opt out of a prebuilt, not the normal install.

### Android

Android does the same job with **Gradle** under `android/`. A library that ships native code often needs **both a pod and a Gradle dependency**. CocoaPods **will not fix an Android link error**, and Gradle **will not fix a missing Xcode workspace**.

## Which failure is which

| What you see | Where to look |
| --- | --- |
| A saved component never shows up | **Watchman**, then Metro |
| The terminal sits on "Bundling", or the app cannot reach the dev server | **Metro**, port 8081 |
| Xcode cannot find a native module, or you opened the project file instead of the workspace | **CocoaPods**, then a rebuild |
| The Android app cannot find a native module | **Gradle**, not CocoaPods |
| Debug looks right and a release build is stale or missing a module | The **bundle Metro embedded at build time**, not the dev server |
