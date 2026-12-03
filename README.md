# KITA — The Invention Playground

A creative engineering playground for ages 10–14. **Treasure Voyage** invites learners to invent their own way of carrying stranded treasure across the sea. There is no mandatory chassis, starter boat, or correct construction.

## Run locally

Requires Node.js 22.12+ (verified with Node 24) and npm.

```sh
npm install
npm run dev
```

Open the Local URL printed by Vite, normally `http://127.0.0.1:5173`. Vite picks another port if that one is occupied. Browser storage is specific to the origin, including its port.

```sh
npm run build   # TypeScript checks and production bundle
npm test        # Editor, persistence, course layout, and camera regressions
npm run preview
```

## Building an invention

- Drag a library part into the 3D workspace, or choose a part and click to place it. A green preview fits; a pink preview is blocked. Placement stays active if rejected.
- The placement bar also offers **Place on grid** and a keyboard-accessible **Attach to a socket** menu. The menu aligns compatible pieces automatically; grid placement searches for available space.
- Select existing pieces in the scene or the inspector dropdown. Move and rotate with the 3D handles or numeric fields; press Enter or leave a field to apply. Invalid transforms restore the last saved position.
- Duplicate, delete, disconnect, undo/redo, rename, clear with confirmation, and reset the camera. Undo includes connections and component settings, not just geometry.
- Drag to orbit, right-drag to pan, and scroll/pinch to zoom.
- Shortcuts: **G** move, **R** rotate (or turn the pending piece 90°), **Ctrl/⌘ D** duplicate, **Delete/Backspace** remove, **Escape** cancel placement/deselect, **Ctrl/⌘ Z** undo, **Ctrl/⌘ Shift Z** redo. Editor shortcuts pause inside form fields and dialogs.

The library includes Buoyant Block, Platform, Beam, Power Module, Propeller, Rudder, Ballast Weight, Cargo Holder, and Treasure Chest. The six original geometric pieces remain under Shapes for existing projects and open-ended experimentation. Each definition contains identity, dimensions, mass, volume, material, buoyancy, sockets, compatibility, and functional parameters. Instances contain their own ID, transform, color, and serializable settings.

The inspector keeps transforms and connections visible; expand Part properties to see mass, volume, dimensions, material, and power/steering settings. Functional settings describe the configuration for future tests; they do not animate a pretend simulation.

## Connection and placement rules

- **Gold / structural:** matching attachment faces on structural parts.
- **Rose / drive:** a power module connects directly to a propeller. Power is available only with an enabled module and a positive power setting.
- **Violet / cargo:** the treasure's underside locks into the holder's inner floor socket.
- **Green:** an occupied, explicitly recorded socket.

Only attachment positions that pass the same fit rules as actual placement appear as available dots and connection-menu options. One socket supports one link. Endpoints must have the same socket type, occupy the same world position, and have opposite normals. Proximity snapping searches within 0.5 editor units. Contact without matching sockets never implies a connection. Every link is stored with both endpoint IDs; moving/rotating a piece preserves only links that remain aligned. Moving one piece does not move the entire connected structure.

Overlap checks use oriented boxes. The cargo holder uses five separate wall/floor boxes, so its cavity remains usable. Curved parts and propellers use conservative bounding boxes; small trim details and bevels are not separate collision shapes. A ring's hole and a propeller's blade gaps are therefore not usable building cavities in this version. The grid is a placement reference, not a gravity simulation: unsupported pieces may be positioned in midair.

Y points up. Positions and dimensions use editor units (**1 unit = 10 cm**), rotations use radians internally and degrees in the inspector, mass uses kg, and physical volume uses m³ (shown as grams/litres in the UI). Components are prototype parameters, not validated real-world engineering specifications. The editor permits 100 parts in a 24 × 24 unit area, up to 12 units high. Grid spacing is 0.5 units; move snapping is 0.25 units and rotation snapping is 15°.

## State and persistence

The shared Zustand project holds parts, connections, settings, name, and project identity. Geometry, links, and properties remain intact across Build and Course Preview views and are automatically saved to localStorage. Storage failures are shown rather than reported as successful saves.

Schema version 2 keeps the original `kita-project-v1` storage key and migrates older saved projects. Existing IDs, colors, positions, and rotations are preserved; original overlaps remain untouched and never become implicit connections. Future edits enforce the new placement rules. Saved graphs are validated for endpoint existence, compatibility, alignment, unique IDs, and socket occupancy before loading.

Selection, pending placement, camera state, view, and up to 30 undo snapshots are transient. Browser data stays on this device and origin; clearing it removes projects. Changing development-server ports opens a different storage area.

## Architecture

```text
src/
  pages/                   HomePage, BuildPage, TestPage
  components/
    ui/                    Library, thumbnails, placement bar, inspector, controls/dialogs
    scene/                 R3F scenes, editable parts, socket markers, visual models
      course/              Reusable world geometry, shared GPU assets, camera controls
  parts/catalog.ts         Shared typed part definitions and physical/functional metadata
  editor/
    assembly.ts            Pure oriented collision, socket alignment, and connection rules
    config.ts              Editor bounds, snapping, history, and drag configuration
    usePartPlacement.ts    Canvas pointer/drop handling and placement preview
    useEditorKeyboard.ts   Editor shortcuts
  simulation/course.ts     Typed level layout, colliders, currents, launch/finish regions
  simulation/courseGeometry.ts  Region queries and full-size invention launch placement
  state/                   Project/part/socket types and transactional Zustand store
  styles/
    palette.ts             One color source shared by CSS variables and Three.js
    tokens.css             Semantic dark theme, typography, spacing, borders, breakpoints
    global.css             Solid dark UI, home, modals, and course-preview styles
    editor.css             Parts library, construction workspace, and inspector styles
  utils/                   Validated persistence and migration
  App.tsx                  View navigation, lazy views, page title/focus updates
  main.tsx                 Palette initialization and React entry point
```

Tests sit beside the editor, store, storage, course geometry, and camera code. No external models, assets, accounts, backend, or API keys are needed. The initial reference images informed the palette and tactile geometric style. On tablets the testing panel moves below the editor; on phones the workspace, library, and testing panel stack vertically. Labels, numeric transforms, socket/component dropdowns, native dialogs, reduced-motion support, and WebGL failure messaging provide alternatives to canvas-only interaction.

## Interface design

The interface uses solid dark surfaces, the KITA palette, and contemporary sans-serif type. Spacing and alignment group related controls; selected states and field focus use Honeycomb. Headings use sentence case and normal letter spacing. The homepage, builder, course preview, library, and dialogs avoid decorative pills, eyebrows, gradients, textures, excessive borders, and repeated copy.

The center workspace remains dominant. Numeric editing, socket/component menus, and property inspection remain available without crowding the scene. Part properties expand on demand. The right panel places Start test first, then the course overview and a chronological log; it contains no invented runs.

## Treasure Voyage environment

One shared level configuration drives the builder overview and full course. The continuous route runs along +Z from the starting island through open water, a rocky passage with routes on either side, a sideways current region, and the destination dock. Turquoise water, polygonal beaches, jade palms, coral, buoys, ropes, barrels, flags, and treasure scenery use solid low-poly materials. No particular vehicle shape is required.

The level stores positions, dimensions, conservative box colliders, a launch area, cargo spawn, current direction and speed metadata, and a finish region. All dimensions use the same 10 cm editor units as inventions; Y is up, sea level is Y=0, and rotations are radians. `courseGeometry.ts` exposes collider and point-in-region queries for the next simulation stage. Decorative props do not have collision shapes yet.

Inventions appear at their actual size, centered over the launch area with their lowest point just above water. Saved transforms and connections are unchanged. Follow invention tracks the invention's world anchor; Orbit allows inspection around the launch area; Whole course fits the environment to the viewport. Reset camera restores the selected mode. Nothing moves the invention during preview.

Reusable scene components share geometries and materials. Current arrows use instancing. Both course canvases render on demand; the builder overview omits small scenery, uses simpler geometry, disables shadows, and limits pixel density. The full view retains scenery and shadows with capped pixel density. The overview preserves the same island, dock, obstacle, and current coordinates.

## Simulation boundary

**There is no obstacle-course simulation yet.** Start Test is visibly disabled. Current arrows indicate direction only; configured speeds do not apply forces. The finish region can be queried, but no automatic win detection runs. Preview navigation never invents progress, results, or test records.

The editor's collision validation and connection graph are real authoring features, but are not rigid-body joints or running water physics. Buoyancy integration, cargo retention under motion, motor thrust, rudder forces, obstacle collisions, scoring, playback, and real test-history persistence remain future work. A future simulator can consume an immutable project snapshot and catalog metadata without coupling physics to React rendering.
