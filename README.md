# KITA — The Invention Playground

A creative engineering playground for ages 10–14. The first challenge, **Treasure Voyage**, invites learners to invent their own way of bringing a stranded treasure across the sea.

## Run locally

Requires Node.js 22.12+ (verified with Node 24) and npm.

```sh
npm install
npm run dev
```

Open the Local URL printed by Vite (normally `http://127.0.0.1:5173`).

```sh
npm run build   # TypeScript verification and production bundle
npm test        # Persistence and editor-state regression tests
npm run preview
```

## Current behavior

- Responsive home, three-column building workspace, and separate course-preview view.
- Six free-form primitive parts: block, sphere, cylinder, panel, wedge, and ring. No prescribed invention or starter chassis.
- Add/select parts, orbit/zoom the workspace, move/rotate with 3D handles, edit coordinates, delete, clear with confirmation, undo/redo, and reset the camera.
- Project naming and automatic localStorage persistence with validated loading and visible storage errors. Projects stay in this browser on this device; clearing browser data removes them.
- An explorable 3D water course with islands, rocks, treasure, and an exact uniformly scaled snapshot of the current invention at departure.
- Keyboard shortcuts: G move, R rotate, Delete/Backspace remove, Escape deselect, Ctrl/⌘ Z undo, Ctrl/⌘ Shift Z redo.
- Accessible labels, native focus-trapping dialogs, reduced-motion support, and a WebGL failure fallback.

**There is no simulation yet.** Start Test is visibly disabled. Course exploration never moves the invention through the course, invents progress, generates results, or writes test records. The creative cycle describes the intended product; the testing views explain this version's limits.

## Architecture

```text
src/
  pages/                   HomePage, BuildPage, TestPage
  components/
    ui/                    Branding, library, controls, dialogs, testing panel
    scene/                 Shared R3F canvas, part meshes, editor and course scenes
  parts/catalog.ts         Typed modular part definitions
  editor/                  Editor keyboard interactions (3D manipulation in BuildScene)
  simulation/course.ts     Declarative course layout; simulation explicitly unavailable
  state/                   Project/part/test types and shared Zustand store
  styles/                  Palette, spacing, typography, border and breakpoint tokens; CSS
  utils/                   Validated browser persistence and regression tests
  App.tsx                  View navigation, lazy view loading, focus and title updates
  main.tsx                 React entry point
```

The Zustand store is the source of truth for invention geometry across views. Project updates persist to `kita-project-v1`; transient selection, view, and undo history remain in memory. Undo stores up to 30 geometry snapshots. The editor caps inventions at 100 parts and bounds coordinate edits. Persisted input is validated before rendering.

Scene geometry and course configuration are separate from future physics. A simulation adapter can consume immutable project snapshots and the course definition, then produce real `TestRecord` entries. Preview code intentionally does not provide an artificial simulation implementation.

The interface uses React, TypeScript, Vite, Three.js, React Three Fiber, Drei, Zustand, Lucide icons, and plain CSS. It does not need an account, backend, external asset service, or API key. The supplied AVIF images informed the palette and tactile geometry; the interface artwork is original procedural 3D geometry. No instructions embedded in source imagery are treated as project requirements.

## Design tokens and responsive layout

`src/styles/tokens.css` contains the supplied jade, lazuli, honeycomb, violet, orchid, peach, astro dust, dark oak, and warm off-white colors. Media queries at 640px, 960px, and 1200px match the documented breakpoint tokens. On tablets the testing panel moves below the workspace; on phones the workspace appears first, followed by the parts library and testing panel. Numeric coordinates offer an alternative to pointer-based transform handles.

## Next development boundaries

Water rendering is decorative. Buoyancy, joints, collision detection, cargo attachment, propulsion, obstacle response, scoring, test playback, and test-history persistence remain future work. Parts are independent editable shapes rather than physically joined bodies. Navigation is local application state, without deep links or browser history routing. WebGL is required for 3D; error messages preserve access to the page controls when it is unavailable.
