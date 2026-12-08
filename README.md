# KITA — The Invention Playground

A creative engineering playground for ages 10–14. **Treasure Voyage** invites learners to invent their own way of carrying stranded treasure across the sea. There is no mandatory chassis, starter boat, or correct construction.

## Run locally

Requires Node.js 22.13+ and npm. Use a current Node 22 LTS release for deployment.

```sh
npm ci
npm run dev
```

Open the Local URL printed by Vite, normally `http://127.0.0.1:5173`. Vite picks another port if that one is occupied. Browser storage is specific to the origin, including its port.

```sh
npm run build   # TypeScript checks and production bundle
npm test        # Editor, physics, lifecycle, persistence, course, and camera regressions
npm run typecheck
npm run lint
npm run check   # All four checks, including the production build
npm run preview
```

## Building an invention

- Drag a library part into **Build** with a mouse or trackpad, or choose a part and click/tap to place it. A floating thumbnail follows the pointer outside the canvas; inside, a 3D preview and outlined drop area show the proposed placement. Turquoise previews fit; peach previews are blocked, with a short reason. Releasing outside Build cancels without adding anything. A rejected click placement stays active so it can be adjusted.
- The placement bar also offers **Place on grid** and a keyboard-accessible **Attach to a socket** menu. The menu aligns compatible pieces automatically; grid placement searches for available space.
- Select existing pieces in the scene or the inspector dropdown. An outline marks the selected part. Choose **Move** or **Turn** for the handles, use **Turn 90°** for a quick rotation, or expand **Fine adjustments** for numeric fields. Press Enter or leave a field to apply. Invalid transforms restore the last saved position. **Deselect** clears the handles.
- Duplicate, delete, disconnect, undo/redo, rename, reset the workspace with confirmation, and reset the camera. Undo includes connections and component settings, not just geometry.
- Outside placement, drag to orbit, right-drag to pan, and scroll/pinch to zoom. Finish or cancel placement before navigating the camera. Camera navigation is also suspended while a manipulation handle is being dragged.
- Shortcuts: **G** move, **R** rotate (or turn the pending piece 90°), **Ctrl/⌘ D** duplicate, **Delete/Backspace** remove, **Escape** cancel placement/deselect, **Ctrl/⌘ Z** undo, **Ctrl/⌘ Shift Z** redo. Editor shortcuts pause inside form fields and dialogs.

The shared Sphere default is cyan; Block retains jade. Homepage models, library thumbnails, and newly added editor/test parts read the same catalog colors. Existing saved instance colors remain intact. Gold selection outlines and structural socket rings remain readable on cyan parts.

The library includes Buoyant Block, Platform, Beam, Power Module, Propeller, Rudder, Ballast Weight, Cargo Holder, and Treasure Chest. The six original geometric pieces remain under Shapes for existing projects and open-ended experimentation. Each definition contains identity, dimensions, mass, volume, material, buoyancy, sockets, compatibility, and functional parameters. Instances contain their own ID, transform, color, and serializable settings.

The inspector keeps selection actions and connections visible; expand Fine adjustments for transforms or Part properties to see mass, volume, dimensions, material, and power/steering settings. Functional settings are used by the next test. Testing operates on a copy of the build.

## Connection and placement rules

- **Cyan / structural:** matching attachment faces on structural parts.
- **Rose / drive:** a power module connects directly to a propeller. Power is available only with an enabled module and a positive power setting.
- **Violet / cargo:** the treasure's underside locks into the holder's inner floor socket.
- **Turquoise:** an occupied socket or the larger ring around the current snap target. Larger open rings mark available targets; small muted rings mark unavailable ones. Markers appear only while placing a compatible part.

Only attachment positions that pass the same fit rules as actual placement appear as available dots and connection-menu options. One socket supports one link. Endpoints must have the same socket type, occupy the same world position, and have opposite normals. Functional links pair an output with an input: motor to propeller, or holder to treasure; two outputs cannot connect. Proximity snapping searches within 1.1 editor units (11 cm), chooses the nearest valid free pair with a stable ID-based tie break, and aligns position and orientation. Pointer placement also attracts to validated sockets within 32 CSS pixels, keeping targets usable at different zoom levels. The preview and final release use the same target; placement rechecks it against the current assembly before saving. Socket normals and optional up vectors live in local component coordinates; drive sockets align shaft axes and roll after any motor rotation. Contact without matching sockets never implies a connection. Every link is stored with both endpoint IDs; moving or rotating a linked piece moves its connected group around that piece’s pivot, preserving relative transforms and valid links. Use **Detach piece** first to move one component independently. Turn **Snap** off for precise placement near an old socket; explicit socket dots and the attachment menu still work.

A propeller attached to a floor-mounted motor may need more vertical clearance than the motor. That attachment lifts the motor’s connected group just enough to clear the grid, checks the whole change, and saves it as one undoable edit. The ghost preview shows the lifted pieces before placement. Other blocked attachments remain rejected.

Overlap checks use oriented boxes. The cargo holder uses five separate wall/floor boxes, so its cavity remains usable. Curved parts and propellers use conservative bounding boxes; small trim details and bevels are not separate collision shapes. A ring's hole and a propeller's blade gaps are therefore not usable building cavities in this version. The grid is a placement reference, not a gravity simulation: unsupported pieces may be positioned in midair.

Y points up. Positions and dimensions use editor units (**1 unit = 10 cm**), rotations use radians internally and degrees in the inspector, mass uses kg, and physical volume uses m³ (shown as grams/litres in the UI). Components are prototype parameters, not validated real-world engineering specifications. The editor permits 100 parts in a 24 × 24 unit area, up to 12 units high. Grid spacing is 0.5 units; move snapping is 0.25 units and rotation snapping is 15°.

## State and persistence

The shared Zustand project holds parts, connections, settings, name, and project identity. Geometry, links, and properties remain intact across Build and Testing views and are automatically saved to localStorage. Storage failures are shown rather than reported as successful saves.

The `kita-inventions-v1` library stores all saved inventions and the active invention ID in one versioned envelope. Each invention remains project schema version 2. The existing `kita-project-v1` save is imported when no library exists; that legacy key is kept untouched. Existing IDs, colors, positions, rotations, connections, and functional settings survive migration. Legacy overlaps remain unchanged and never become implicit connections. Saved graphs are validated for endpoint existence, compatibility, alignment, unique IDs, and socket occupancy before loading.

**Save invention** writes the current draft immediately. **Inventions** opens the library; **New invention** saves the current draft before creating another ID, and **Load** preserves the open draft before switching. Undo/redo and selection reset on project changes so edits cannot cross between inventions. Each edit also autosaves its invention. Reset requires confirmation, atomically saves a separate “before reset” copy, then clears the current workspace. The original invention keeps its test history, and Undo can restore its pieces. New/load/reset are blocked when the current work cannot be saved safely. An unreadable library is never silently replaced; errors remain visible, and in-memory work stays open.

Selection, pending placement/drag feedback, camera state, view, and up to 30 undo snapshots are transient. Mouse dragging starts after 6 CSS pixels; pointer capture tracks it across panels without native browser image dragging. Touch retains tap-to-place and library scrolling; touch dragging is not implemented. Browser data stays on this device and origin; clearing it removes projects. Changing development-server ports opens a different storage area.

## Architecture

```text
src/
  pages/                   HomePage, BuildPage, TestPage
  components/
    home/                  Scroll progress, SVG drawings, accessible scene interactions
    ui/                    Library, inspector, guide, reflections, onboarding, controls/dialogs
    scene/                 R3F scenes, editable parts, socket markers, visual models
      course/              Reusable world geometry, shared GPU assets, static atmosphere, camera controls
      home/                One shared scene, DOM-aligned compositions, reused course/part models
  learning/                Pure observation, comparison, and optional guide rules
  parts/catalog.ts         Shared typed part definitions and physical/functional metadata
  editor/
    assembly.ts            Pure oriented collision, socket alignment, and connection rules
    connectedTransforms.ts Rigid group editing, external collision checks, and snapping
    config.ts              Editor bounds, snapping, history, and drag configuration
    placementPointer.ts    Canvas bounds, surface raycasts, screen-space socket attraction
    usePartPlacement.ts    Pointer-captured drops, click placement, and shared preview
    useEditorKeyboard.ts   Editor shortcuts
  simulation/
    course.ts              Typed level layout, colliders, currents, launch/finish regions
    courseGeometry.ts      Region queries and full-size invention launch placement
    constants.ts           Fixed timestep, force coefficients, and evaluation thresholds
    ocean.ts               Shared deterministic wave height, derivatives, and orbital velocity
    physics/               Connected bodies, buoyancy/drag, propulsion, steering, collisions
    engine.ts              Rapier world, fixed-step integration, cargo support queries
    evaluation.ts          Success and failure rules, independent of rendering
    types.ts               Inputs, snapshots, build summaries, and result records
  state/                   Project editing and separate simulation-session Zustand stores
    browserNavigation.ts   Hash links and browser Back/Forward synchronization
  styles/
    palette.ts             One color source shared by CSS variables and Three.js
    tokens.css             Semantic dark theme, typography, spacing, borders, breakpoints
    global.css             Shared dark UI, modals, and course-preview styles
    home.css               Immersive homepage composition and responsive layout
    editor.css             Parts library, construction workspace, and inspector styles
  utils/                   Validated invention-library migration and test/reflection persistence
  App.tsx                  View navigation, lazy views, page title/focus updates
  main.tsx                 Palette initialization and React entry point
```

Tests sit beside the editor, store, storage, course geometry, and camera code. No external models, accounts, backend, or API keys are needed. Five small Kenney Cartography Pack PNGs are hosted locally under `public/assets/pirate/`; the publisher identifies this pack as CC0. Sources and voluntary credit are recorded in [SOURCES.md](public/assets/pirate/SOURCES.md), alongside the official license text. The initial reference images informed the palette and tactile geometric style. On tablets the testing panel moves below the editor; on phones the workspace, library, and testing panel stack vertically. Labels, numeric transforms, socket/component dropdowns, native dialogs, reduced-motion support, and WebGL failure messaging provide alternatives to canvas-only interaction.

## Interface design

The homepage introduces KITA as a publicly supported invention-learning network for ages 11–14. Oversized KITA lettering shares the opening with loose modular pieces. Treasure Voyage combines large typography with the existing islands, docks, rocks, flag, and treasure. Four substantial Imagine/Build/Test/Improve moments pair progressively drawn SVG paths with changing modular compositions. “Beyond the screen” presents tools and places, people, and shared knowledge in three aligned groups, followed by a final entry into the builder. The wider network describes the project’s intended ecosystem; this website does not provide kit ordering, public sharing, or mentor booking.

One lazy-loaded transparent canvas and one orthographic scene serve the entire homepage. DOM art slots supply viewport bounds; each composition maps into the same camera’s coordinates. Scroll measurements and SVG dash offsets update in one requestAnimationFrame callback, without React state updates on every scroll or frame. Larger models fill responsive art slots, while rounded eight-unit process strokes provide a supporting layer. Drawings finish while their sections remain comfortably in view; a small visibility margin prevents overflowing models from disappearing at a slot edge. Path length and staggered stroke progress produce reversible drawing, rather than fade-only reveals. Pieces assemble, travel, and rearrange with scroll; this is illustration, not vehicle physics or a suggested finished invention. Ambient floating uses a slow, small oscillation with different phases for each scene; pointer tilt and the chest’s click lift are restrained. Mouse movement adds a small spatial response. The chest gently enlarges on hover or focus and turns a quarter-turn on activation. A native, unlabelled visual target follows its projected screen position, supporting pointer/touch taps and keyboard Enter/Space with the accessible name “Rotate treasure chest.” There is no separate visible instruction. Rounded eight-unit process strokes sit behind the shared canvas; text and essential controls stay above it in one isolated homepage stacking context. The hero reserves a separate right-hand column for objects, stacking them below the title on phones. Broad alternating navy process panels group headings, drawings, and models. The closing propeller is enlarged. Original lightweight SVG coastlines, distant islands, palms, and clouds enrich Voyage and Test only, fading with section visibility. These native vector backgrounds introduce no downloaded artwork, texture assets, gradients, or extra WebGL scenes.

The scene reuses the course models and shared part/material caches, caps pixel ratio at 1.25, and omits shadows, water simulation, and postprocessing. Only visible compositions animate; hidden tabs stop continuous rendering. Reduced-motion mode completes the drawings, freezes decorative movement and assembly states, and applies requested chest turns immediately. Local SVG artwork stays visible until the first 3D frame. Import/WebGL errors retain that artwork and all real builder actions while disabling the unavailable chest control. Homepage CSS, scroll logic, and rendering remain separate from the builder, testing environment, and project persistence.

The interface uses solid dark surfaces and the KITA palette. Bricolage Grotesque Bold gives major headings and the wordmark a distinctive, readable shape; the builder/test headings, body copy, controls, and inspector labels use the established system sans-serif stack. A single 47 KB WOFF2 is served locally with `font-display: swap`, with its source and OFL license in `public/fonts/`. Headings have no negative letter spacing. The uppercase KITA wordmark pairs with an original yellow SVG mark built from modular corners around a diamond. The same mark serves as the favicon. Spacing and alignment group related controls. In the builder and testing views, cyan identifies links and keyboard focus, turquoise identifies selection and positive feedback, and gold remains for primary actions and treasure. The homepage introduces Kids Inventing Together for All beneath its oversized KITA title. A narrow cyan tide passes slowly through the gold wordmark, with a small navy offset for depth; this text-only gradient is the sole gradient exception. It pauses offscreen or in a hidden tab and stays still with reduced motion. The homepage keeps gold typography, navigation highlights, and focus rings; light cyan accents the wordmark, voyage wave lines, Test illustration, and People heading, with jade, violet, and peach supporting the other drawings. Softer deep-navy, soft-navy, and slate-blue surfaces distinguish the page, panels, and canvas; secondary text uses a readable blue-grey. Peach carries warnings. Active tools have an inset mark and selected camera/guide controls retain an underline, alongside their accessible pressed state. Connection counts, socket menus, placement messages, and icons supplement color feedback. Headings use sentence case and normal letter spacing. Apart from the wordmark’s text-only highlight, the homepage, builder, course preview, library, and dialogs avoid gradients, decorative pills, eyebrows, textures, excessive borders, and repeated copy. The hero holds the only primary Start inventing action. Voyage uses Enter Treasure Voyage, and the closing invitation uses Make something of your own (or Back to your invention for an existing build); both are underlined text buttons routed to the builder. Header links navigate within the page. Beyond the screen replaces its 3D network diagram with three aligned content groups for tools and community hubs, people, and shared knowledge. They stack on phones, with one purposeful divider and no connecting lines or decorative models.

The Working View has one building workspace rather than redundant Build/Explore tabs. **Explore the course** opens an idle view with a clear return action and does not start physics or create an attempt. **Start test** launches the current invention. The course heading distinguishes exploration, preparation, running, paused, and results states. Question-mark camera help beside Reset view replaces persistent camera instructions; it dismisses with Escape, an outside click, its close button, or keyboard focus leaving the popover. Follow-mode help describes the locked follow camera instead of claiming free rotation is available.

Interface control text is 15 px and small supporting labels are 13 px at the default root size. The center workspace remains dominant, with spaced side panels and a contrasting slate canvas, jade grid cells, and violet major lines. Numeric editing, socket/component menus, and property inspection remain available without crowding the scene. Part properties expand on demand. The right panel places Start test first, then the course overview and a chronological log of real attempts. Each entry shows distance, duration, and a main observation; Inspect attempt opens its details, a comparison with the previous attempt, optional guidance, and a reflection.

## Treasure Voyage environment

One shared level configuration drives the builder overview and full course. The continuous route runs along +Z from the starting island through open water, a rocky passage with routes on either side, a sideways current region, and the destination dock. A lightweight camera-centered sky dome blends maritime blue into a pale horizon, with a small sun highlight matching the daylight direction. Six static cloud banks share a single instanced mesh. The atmosphere uses two additional draw calls, no textures or postprocessing, and does not request continuous rendering. Distance fog shares the horizon color with the water’s existing sky-reflection uniform. The compact course preview omits sky geometry and clouds. The sky and cloud meshes use normal Three.js disposal on unmount.

An expansive turquoise ocean, irregular tapered beaches, jade palms, coral, buoys, barrels, pirate flags, and treasure scenery establish the adventure. The rectangular perimeter ropes and invisible boundary walls have been removed; islands, docks, rocks, current forces, and the finish remain. Distant rocks are decorative scenery outside the route and have no physics colliders. No particular vehicle shape is required.

The level stores positions, dimensions, conservative box colliders, a launch area, cargo spawn, current direction and speed metadata, and a finish region. All dimensions use the same 10 cm editor units as inventions; Y is up, mean sea level is Y=0, and rotations are radians. `courseGeometry.ts` exposes collider and point-in-region queries used by the simulation. Decorative props do not have collision shapes yet.

Inventions appear at their actual size, centered over the launch area with their lowest point just above water. Saved transforms and connections are unchanged. Follow invention tracks the invention's world anchor; Orbit allows inspection around the launch area; Whole course fits the navigable route to the viewport independently of the far ocean. Reset camera restores the selected mode. Nothing moves the invention during preview.

Reusable scene components share geometries and materials. Current arrows use instancing. Idle, paused, and completed course canvases render on demand; the builder overview omits small scenery, uses simpler geometry, disables shadows, and limits pixel density. The running test renders continuously, with scenery, shadows, and capped pixel density. The overview preserves the same island, dock, obstacle, and current coordinates.

Modular parts also share geometry and materials within each canvas. Their owner disposes resources when the canvas unmounts; removing an individual part does not dispose assets still used by other parts. The editor renders on demand. Reduced-motion preferences stop decorative home motion, remove camera interpolation, and disable orbit damping.

## Testing an invention

Add a treasure chest, then choose **Start test**. The current build is copied into a new physics world at the launch area beside the starting dock. W/Up applies forward thrust; S/Down reverses at reduced power; A/Left and D/Right deflect available rudders. Pointer controls work while held. Keyboard users can also focus and activate movement buttons to latch/release them. Propulsion needs an enabled motor with positive power and an explicit valid drive link to an enabled propeller. Rudders need water-relative flow, so they cannot turn an invention on command without it.

The test shows simulation time remaining, furthest course progress, cargo status, and connected movement capability. Pause freezes simulation time and clears held controls. Losing focus, hiding the tab, or opening a header dialog pauses the test. Restart logs the previous running attempt as stopped and creates a fresh world. Return to Build preserves the original invention and records an unfinished run as stopped. Merely exploring the course never creates an attempt.

Success requires every treasure chest to enter the finish region dry and supported or secured. Treasure entering water, losing support, sinking, sustained obstruction under power, and the 180-second limit cause real failures. Brief rock contacts do not fail a test. No scripted movement, random outcomes, or automatic navigation is used in the application.

The last 100 attempt records are stored separately under `kita-test-history-v1`. They include project ID, attempt number, outcome/reason, elapsed simulation time, horizontal distance, furthest progress/section, cargo state, total mass, maximum displacement, center of mass, width, separate group count, powered propellers, and rudders. Older records without evidence or reflections remain readable. Project IDs keep attempts associated with their own invention when switching saves. Invalid log entries are discarded; write failures show a storage warning. Active runs are transient and are not resumed after a page reload.

## Learning through experiments

The optional **Inventor guide** appears after an actual test and when inspecting a previous attempt. Nudge asks an open-ended question, Clue introduces a principle, and Explain gives more context. Pure rules in `learning/inventorGuide.ts` use recorded results and measured evidence; they cannot change parts, settings, connections, or outcomes. There are no grades, rankings, speed rewards, or supplied vehicle solutions.

New records include the main body's maximum tilt, distinct rocks contacted by the contact solver, whether that body had connected propulsion, and time spent requesting power. Tipping guidance needs measured tilt with wet cargo. Rock observations need actual contact data. Lack-of-movement guidance distinguishes unavailable propulsion from unused controls where evidence exists. Sinking/overload, lost cargo, obstruction, and timeout use actual failure conditions. These are useful leads, not a complete diagnosis: the main body may tip while loose cargo behaves separately, and contact with a rock does not prove it caused the eventual failure. Older attempts never receive invented tilt or collision measurements.

**Add a reflection** is a closed, optional disclosure after a test and in its inspection dialog. “What did you notice?” and “What might you change?” accept up to 360 characters each and save as the learner writes. No form blocks another attempt or returning to Build. Failed reflection writes retain the text in memory and show a warning. Reflections stay with their attempt across project switches and reloads, within the existing 100-record history limit. Comparisons describe cargo and course sections without rewarding faster designs.

**Show me around** in the builder header, or the same action in an empty workspace, opens one compact non-modal popup. Five steps cover choosing, connecting, adjusting, testing, and improving. Temporary outlines identify the real library, canvas, editing toolbar, Start test area, and voyage log; offscreen targets scroll into view. Previous/Next, Done, close, and Escape are optional, and the guide can be reopened at any time. It never changes routes, projects, selection, camera keys, or simulation state. Keyboard focus starts on close, can leave the popup with Tab, and returns to the opener on dismissal unless the learner has moved focus into the workspace. Escape dismisses the guide before editor cancellation shortcuts. Short screens scroll the instructions while keeping navigation and close available. There is no completion record or new persistent data. Testing’s existing Quick introduction entry uses the same compact guide and retains its pause behavior. Other native modal dialogs retain their focus traps.

## Physics model and limitations

Rapier 0.12.0 handles gravity, six-degree-of-freedom rigid bodies, inertia, contact friction, and continuous collision detection. It is loaded only when a test starts. Physics uses metres, kg, seconds, and newtons; rendering converts positions back to 10 cm editor units. A 1/120-second accumulator makes physics independent of render frequency. Each frame processes at most 0.25 seconds of simulation time; long stalls discard excess time rather than applying one unstable giant step. The timer measures simulated time.

Each valid connected component becomes one non-breaking compound body. Disconnected groups remain separate and may collide or push one another. Per-part mass comes from the catalog and is distributed over that part's collision boxes by volume. This gives both Rapier and the build summary a consistent mass and center of mass. Cargo-holder walls remain separate boxes with a usable cavity. Curved pieces, rocks, shores, and docks use conservative boxes; decorative scenery has no collision shapes. Existing overlapping legacy builds are retained, but separate overlapping bodies may receive separating contact impulses.

Four smooth water columns per component approximate submerged volume. Their vertical forces use fresh-water density (1000 kg/m³) and gravity (9.81 m/s²). Lift acts at distributed points, producing roll and pitch moments about the actual center of mass. Maximum displacement comes from the catalog, including material-only displacement for the open cargo holder. The column model is an approximation of each part's oriented bounding shape, not exact mesh/plane clipping or fluid dynamics. It is least accurate for extreme rotations, hollow shapes, and overlapping legacy parts. There is no artificial upright lock or stability score.

Anisotropic quadratic drag plus mild linear drag acts at the same sample points using local water-relative velocity, including angular velocity. Drag is limited to avoid numerically reversing a sample's velocity within one substep. The current zone supplies its configured horizontal water velocity to submerged samples; it does not teleport or directly translate bodies. Water-relative drag includes both the configured current and wave orbital velocity. The surface has unlimited depth, with no flooding, breaking waves, wakes, or hydrodynamic shielding between adjacent parts.

The ocean uses three deterministic linear deep-water waves, with wavelengths 3.6, 0.95, and 0.55 m and amplitudes 18, 4, and 2 mm. These intentionally calm, small-scale waves suit the 10 cm building units. `ocean.ts` supplies height, analytic normal, and orbital velocity; the shader receives the same coefficients and simulation time. Every buoyancy column samples its local wave height. Lift remains vertical, while differences between columns produce actual roll and pitch. Orbital flow decays below mean sea level and combines with currents for drag and rudder response. Propeller immersion and cargo-corner submersion use the same moving surface. Wave phases restart identically for each attempt; pause freezes both physics and rendering.

The renderer uses one opaque mesh extending 200 m in each horizontal direction, atmospheric fog, analytic lighting, and approximate sky highlights. It uses no reflection render targets, screen-space effects, or water textures. The central ±8 m region has 12.5 cm vertex spacing; a regression samples triangle interpolation against the analytic surface with a 2 mm tolerance along the route. Outer geometry becomes coarser toward the fogged horizon. The full mesh stays below 20,000 vertices; the static course overview stays below 2,000. Both use the same level and wave coefficients. The home scene is an illustration, and unstarted/mini previews freeze waves at time zero rather than pretending to run a test.

This is a calm-water approximation, not a fluid solver. GPU floating-point precision and triangle interpolation approximate the analytic surface; the distant mesh is less accurate. Wave motion does not displace shore colliders, model splash or flooding, or apply water pressure normal to an exact hull. Conservative island collision boxes can extend beyond the tapered visual shoreline. Physics retains the existing 1000 kg/m³ density for component calibration rather than modeling salt-water salinity.

Propeller force acts along its rotated local +Z axis at the propeller's actual location. Thrust is limited by the catalog's maximum force, motor setting, and available power. Immersion improves efficiency; an exposed propeller acts as an air fan at 18% efficiency. Reverse produces 55% of forward thrust. Rudders apply approximate lateral lift from relative forward water speed, submerged area, and commanded deflection plus the saved angle. Their orientation and lever arm determine the resulting torque. Off-center propulsion can turn or tip an invention. No motor fuel, battery depletion, flexible joints, breakage, or blade-level forces are modeled.

A valid cargo socket is a rigid restraint. Unlatched treasure remains an independent body and needs a nearby supporting dynamic collider beneath its underside; three downward probes approximate support. A 3.5 cm probe range and one-second unsupported grace allow small contact gaps and short bounces. Treasure more than 5 mm below the surface for 0.2 seconds fails; briefer contacts are tolerated as numerical splash clearance. A wholly submerged main body for two seconds counts as sunk. Remaining against a fixed obstacle below 3 cm/s of horizontal travel while requesting power for 18 seconds counts as stuck; releasing power resets that interval so the learner can try reversing. This is a practical obstruction rule, not a proof that escape is impossible.

The regression suite exercises wider five-float and narrower three-float assemblies, both of which complete the real course through test-only waypoint feedback that supplies ordinary throttle/steering inputs. It also covers unpowered, disconnected, overloaded, tall unbalanced, and excessively wide builds; loose/supported cargo; reverse and rudder response; actual mass properties; repeatability; and equal results across different render-frame batches. These fixtures are never supplied as templates in the learner's workspace. Determinism is verified for the same engine version and fixed input sequence in this runtime; cross-version/platform replay compatibility is not guaranteed.

## Deployment

This is a client-only static application. `npm run build` writes `dist/`; deploy that directory. `npm run preview` serves the built files for local checks and is not a production server. No environment variables or API keys are required. Dependencies and the Rapier runtime are bundled locally rather than fetched from an asset CDN.

Both hosting configurations are included; choose one:

- **Vercel:** import this repository with the Vite framework preset. `vercel.json` sets the build command to `npm run build` and output to `dist`. Select Node 22 in the project settings.
- **Netlify:** import this repository. `netlify.toml` sets `npm run build`, `dist`, and Node 22.

Views use `#/`, `#/build`, and `#/test`, so direct view links and browser Back/Forward work without server-side route rewrites. Opening the test link previews the course; it never starts or restores a run. Assets use root-relative URLs, so these configurations expect deployment at the domain root. A subdirectory deployment would need Vite base-path and asset URL changes.

Use HTTPS in production. Projects and reflections stay in localStorage on the current browser and origin; they do not transfer automatically from localhost to a deployed site or between devices. Private browsing, storage quotas, clearing site data, and browser eviction can affect persistence. There is no cloud backup or account system. Do not treat browser storage as a permanent archive of submission work.

For platform setup, see the [Vite deployment guide](https://vite.dev/guide/static-deploy.html), [Vercel Vite guide](https://vercel.com/docs/frameworks/frontend/vite), and [Netlify Vite guide](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/). Hosting files prepare deployment; they do not publish the site.

## Compatibility and next steps

The application needs WebGL and a modern browser with localStorage, native dialogs, Pointer Events, and ES modules. Keyboard controls and numeric/socket menus complement canvas interaction. It is not a fully screen-reader-operable 3D editor. Phone layouts are supported, but a laptop or tablet offers more building space. Sustained performance on typical school laptops and a full Safari/Firefox/device matrix still need direct testing; automated physics coverage is not a substitute for that work or for learner research.

Future work could add project export/import, more course shapes, refined curved collision geometry, better touch placement, and evidence from supervised learner trials. No user-testing results are claimed here.

Physical-device integration is a future direction, not implemented functionality. A later adapter could map physical modular parts and explicit connector IDs into the existing typed project graph, with calibrated mass/volume data. Sensor readings or physical trials could then be compared with a saved simulated attempt. Device transport, pairing, classroom safety, consent, and calibration would need their own design and validation; the current site does not connect to hardware.

See [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md) for implementation stages, decisions, and remaining limitations.
