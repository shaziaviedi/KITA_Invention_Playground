# KITA development log

This log describes implementation work and technical checks. It does not report learner research or classroom testing.

## Foundation and free-form building

The initial React/TypeScript application separated pages, interface controls, 3D rendering, part definitions, editing interactions, simulation, state, and persistence. The dark palette keeps attention on brighter materials and the world. Building uses explicit compatible socket links rather than treating visual overlap as a connection. Numeric transforms and attachment menus complement direct canvas manipulation. No chassis or finished vehicle template is required.

## Treasure Voyage world

One typed course configuration supplies both the small builder preview and the full testing environment. Islands, docks, rocks, currents, markers, and collision volumes share coordinates. A low-poly turquoise ocean and warm beaches establish a consistent adventure setting. Follow, orbit, overview, and reset cameras support different invention sizes without prescribing a route or shape.

## Physics and iteration

Rapier supplies rigid-body contacts; fixed 120 Hz steps integrate custom buoyancy, water-relative drag, powered propeller thrust, rudder lift, and currents. Separate connected groups remain separate bodies. Cargo support and submersion determine outcomes rather than scripted animations. The main technical compromises are four-column buoyancy, conservative box collisions, non-breaking rigid socket links, and a practical timed obstruction rule. The README records units and thresholds.

Regression fixtures exercise two different successful structures and designs that sink, tip, lose cargo, lack power, collide, or have disconnected propulsion. Test-only feedback supplies normal controls; no automatic pilot or fixture is exposed to learners.

## Educational tools and saving

Result evidence drives optional Nudge, Clue, and Explain guidance. Hints never edit the invention. Chronological attempts and optional reflections encourage noticing and revising without scores or speed rankings. Versioned localStorage preserves multiple inventions, connections, settings, attempts, and reflections. Reset saves a backup and asks for confirmation. Storage failures are visible and block unsafe project switches.

## Final submission review — December 2026

- Replaced the trailing wordmark dot with an original yellow modular SVG logo and uppercase KITA; reused the mark as the favicon.
- Refined the treasure chest with an arched lid and clear fittings while preserving its physical dimensions. Matched the home ocean to the course palette.
- Shared modular geometry/materials per canvas, reduced unnecessary primitive segments, and made individual mesh removal safe for shared GPU resources. Cached constant local physics poses rather than rebuilding them every substep.
- Made the builder render on demand and respected live reduced-motion preferences for decorative motion and camera smoothing.
- Added hash view links and browser Back/Forward support. Anchor links do not unexpectedly leave the editor, and opening a test URL does not create an attempt.
- Added explicit TypeScript/lint/check commands and static hosting configurations for Vercel and Netlify. Deployment remains a separate step; no site was published and no commits were created during this review.

Local verification initially encountered macOS cloud-only project files. After restoring readable source files and reinstalling locked dependencies, `npm run check` passed TypeScript, ESLint, 80 tests across 13 files, and the production build under Node 24. The production build also passed under Node 22. Tests include successful narrow and wide designs, deterministic stepping, forces/collisions, cargo failures, session lifecycle, persistence, reflections, and evidence-based guidance. The build reports large Three.js and Rapier chunks; physics remains lazy-loaded. The production server returned HTTP 200 with the expected content types for HTML, both SVG marks, and every built JavaScript/CSS asset.

The production preview rendered the home branding, favicon, treasure model, builder, and matching course overview in Chrome. Browser automation then lost its window connection before a complete manual playthrough, so this review does not claim every enabled browser control or the complete production journey was manually verified. Cross-browser, mobile-device, sustained frame-rate, and learner testing remain outstanding.

## Pirate identity, snapping, and open ocean — December 7, 2026

Professor feedback asked for a stronger pirate adventure, easier attachment, and water that affects the invention.

- Selected five transparent PNGs from Kenney’s CC0 Cartography Pack, keeping one illustration style for navigation and challenge imagery. Original files, publisher/mirror sources, and official CC0 text live in `public/assets/pirate/`. Gold masks, pirate flags, and concise adventure copy preserve the dark KITA interface and its technical controls.
- Found two attachment problems: proximity snapping required normals to already match, and a propeller on a floor-mounted motor extended below the grid. Snapping now aligns local sockets in world space, uses an 11 cm radius, checks occupancy/overlap, and chooses the nearest valid pair predictably. Drive sockets align shaft axes and roll. Floor-clearance lifts are atomic and undoable. Output/input polarity prevents motor-to-motor drive links.
- Linked pieces now move and rotate together around the selected piece. Detach separates a part; the Snap toggle permits precise independent placement. New placement and gizmo moves show a ghost of a valid snap. Group collisions are checked before committing, and valid geometry/links survive save/load and testing.
- Replaced the ocean slab and enclosing buoy ropes/walls with one continuous mesh extending into fog. Tapered irregular islands and distant rocks retain the same navigable route. Overview cameras frame course bounds rather than the new far-water extent; browser QA caught that framing issue and a regression now covers it.
- Added three shared linear waves, analytic normals, restrained highlights, and orbital water velocity. Buoyancy samples local wave height, propulsion/rudder immersion follows the surface, and cargo corners are checked against it. Rendering reads the fixed simulation clock after physics advances, so pause freezes both. There is no scripted motion or result selection.

Verification: TypeScript and lint passed, along with 98 automated tests across 15 files and the production build. Tests cover rotated drive attachment, clearance, invalid/occupied sockets, group transforms, undo/redo, save/load, the Snap toggle, wave derivatives, shader coefficients, render/physics height approximation, changing lift/torque, deterministic stepping, both successful course designs, currents, collisions, failures, and the existing learning/persistence flow. A final production-server check verified 17 routes/assets, including all five PNGs, with matching built-file contents and appropriate image/JavaScript/CSS content types. QA servers were stopped afterward.

In a private Chrome QA window, a floor-mounted motor accepted a propeller and raised it to Y=0.6. A five-part invention launched, moved into open water using W, retained secured cargo, paused, changed camera mode, and returned intact. Its stopped attempt appeared in the voyage log. A position edit to the treasure also moved the motor, and the build/log reloaded from storage. Home art, open water, islands, course preview, and follow/overview views rendered. This was a functional spot-check, not learner research or a claim of full cross-browser/device coverage.

Limitations: calm linear waves and four-column hull buoyancy approximate fluid behavior; shore colliders remain conservative boxes. The central water mesh is tested within 2 mm of the analytic surface at sampled route locations, while distant geometry is coarser. Previews freeze at time zero. No reflection render targets, breaking waves, flooding, or wakes are implemented. Representative school-laptop performance and touch/Safari/Firefox checks remain to be measured. Three.js/Rapier retain the existing bundle-size warning; the physics engine stays lazy-loaded.

## Homepage composition — December 7, 2026

Reworked the homepage around KITA’s purpose, a compact Treasure Voyage feature, the invention cycle, and a short introduction to the wider ecosystem. Reduced hero typography, illustration height, and section spacing. Public support, shared kits, hubs, mentors, and open-source learning appear as concise descriptions; no unimplemented actions were added. The requested sentence and host-year footer were removed.

Homepage rules now live in `home.css`, with obsolete rules removed from the shared sheet. A parsed comparison confirmed that all non-homepage global styles stayed unchanged. The illustration camera adapts to the available canvas dimensions.

Verification: TypeScript, lint, 98 automated tests, and the production build passed. Chrome responsive checks covered 320×568, 390×844, 768×1024, and 1280×720, plus the full desktop window. Both builder buttons, section links, return-home navigation, and browser Back worked. These were viewport emulations rather than physical-device tests. Changes were left uncommitted.

## Interactive homepage — December 7, 2026

Replaced the duplicated homepage islands with scaled instances of the existing course models and layout data. Shared docks, palms, a rock, pirate scenery, treasure, and loose modular pieces form a small adventure scene. The loose pieces bob gently; mouse movement shifts the camera. The chest turns with a brief hop when clicked or activated with the equivalent button. A second button changes perspective. These interactions do not run vehicle physics or change projects.

Kept the established sans-serif family, giving the main statement a stronger weight and a short two-line entrance. Existing compass art adds a pirate cue. The invention cycle and ecosystem section reveal once as they enter view, with a small stagger for the four cycle steps. Section sizes and normal scrolling remain unchanged apart from space for the preview controls.

Added a lazy homepage scene boundary and loading/error illustrations. The shared canvas accepts an optional fallback; the builder and test defaults are unchanged. The preview uses low-resolution rendering without shadows and a coarse, static version of the shared ocean. Viewport/tab visibility gates its render loop; reduced-motion mode disables ambient animation and pointer response, with immediate button-driven changes. Mesh updates use refs rather than React state on every frame.

Verification: TypeScript, lint, 98 tests across 15 files, and the production build passed. A production static-import check confirmed the homepage scene does not load the physics-engine chunk. In a private Chrome window, the shared models rendered, the treasure button changed the chest orientation, and Tab/Space activated the alternate camera angle with a visible focus state. Browser automation subsequently lost the isolated review window and the browser access host was unavailable. New responsive, live reduced-motion, WebGL-failure, direct chest-click, pointer-drift, and navigation checks were therefore not completed manually during this iteration. The preceding homepage navigation/responsive checks remain documented above, but do not replace verification of this new motion. No learner or school-laptop performance testing is claimed. The existing large Three.js/Rapier bundle warning remains. No Git operations were performed; changes are uncommitted.

## Workspace clarity — December 7, 2026

Removed the redundant Build/Explore strip and its unused styles. The course preview remains the single Explore entry; it still navigates without starting a test. Test headings now distinguish exploration, preparation, active testing, pause, errors, and results. The existing Start/Restart and Return to build actions keep their simulation lifecycle behavior. Completed attempts show their duration rather than a countdown labelled remaining.

Added consistent gutters around the three-column Working View, narrowed the side panels, grouped camera tools separately from editing, and improved library, inspector, and log spacing. Tablet layouts put the log beside the preview area; phone layouts retain stacked sections and wrapping controls. The slate canvas is separate from the navy panels, with stronger jade minor lines and violet major lines. Grid dimensions, coordinate system, snapping, placement, and physics were not changed.

Replaced persistent camera instructions with a shared question-mark popover next to Reset view. Mouse and keyboard can open it, with explicit close, outside-pointer, Escape, and focus-leave dismissal. Escape closes help without bubbling to the editor's deselection shortcut. Instructions match the existing orbit/pan/zoom controls; Follow mode explains that a free camera mode is needed instead. No additional navigation mechanism or simulation state was introduced.

Verification: TypeScript, lint, all 98 tests across 15 files, and the production build passed. Existing navigation tests cover exploration without test records; simulation-session tests cover real starts, restarts, stopping, and preservation of the assembled invention. Source review confirmed obsolete tab selectors and persistent camera instructions are gone. Manual flow, popover interaction, grid-distance readability, and responsive visual checks remain incomplete. The isolated browser access host was unavailable. Automatic approval review initially rejected native Chrome access because it might expose unrelated private tabs. After the user asked to continue, native access resumed, but the active window repeatedly switched away from the private QA window, so verification stopped to avoid affecting other tabs. No browser-verification results are claimed for this iteration. The existing large Three.js/Rapier bundle warning remains. No Git operations were performed; changes are uncommitted.

## Maritime atmosphere and typography — December 7, 2026

Brightened the voyage environment with a camera-centered sky dome, a pale maritime horizon, and six static cloud banks rendered as one instanced mesh. A small sun highlight and the lower directional daylight share an orientation. Hemisphere light is less violet, and distance fog blends the water and distant scenery into the horizon. The compact preview omits atmosphere geometry. The atmosphere adds two draw calls without cloud textures, postprocessing, animation state, or its own render loop. It is a deliberately simple atmospheric approximation, not a full scattering or weather model. Existing water shader equations, wave timing, buoyancy, physics, and level data are unchanged; only the shared visual sky-color uniform is brighter.

Added one locally hosted, unmodified 47,044-byte Bricolage Grotesque Bold WOFF2 from the author’s repository, including the full OFL license and source record. Major headings and KITA branding use it; body text, controls, and inspector labels keep the system sans-serif stack. There are no runtime font-service requests. Typography swaps without blocking navigation. Tablet headline sizing accommodates the compass without crowding.

Refined headline/showcase balance, section spacing, library padding, test-log separation, and camera control grouping. Core icon targets are now 44 pixels; dialogs and camera popovers have viewport-bounded scrolling. Functional tool views retain restrained motion and existing editing, testing, and navigation handlers.

Verification: TypeScript, ESLint, all 98 tests across 15 files, and the production build passed. The local font has a valid WOFF2 signature; the font and all five pirate PNGs exactly match their copied production assets, with the license present. Existing deterministic physics, successful designs, snapping, connected transforms, storage, and session lifecycle tests remain green. A fresh-port private Chrome window loaded the homepage’s accessible content, but the active window switched away before the intended builder inspection. The browser access host remains unavailable. The full new visual review, atmosphere shader rendering, responsive layouts, popovers, and complete manual user journey remain unverified; no school-laptop performance or learner study results are claimed. The existing Three.js/Rapier bundle-size warning remains. Changes are uncommitted, with no Git operations performed.

## Remaining development

Validate on representative student laptops and touch devices, complete Safari/Firefox coverage, and conduct supervised learner usability studies. Improve project portability with export/import before treating browser storage as durable archival storage. More accurate hull clipping, curved collision shapes, breaking waves, breakable joints, and physical-device adapters are possible later stages, not current capabilities.
