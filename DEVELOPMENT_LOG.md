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

## Remaining development

Validate on representative student laptops and touch devices, complete Safari/Firefox coverage, and conduct supervised learner usability studies. Improve project portability with export/import before treating browser storage as durable archival storage. More accurate hull clipping, curved collision shapes, breaking waves, breakable joints, and physical-device adapters are possible later stages, not current capabilities.
