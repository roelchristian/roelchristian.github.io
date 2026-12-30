# Sarnów · 1895

The first exterior study of the palace and Great Lake. This directory is a complete static app. It uses native JavaScript modules and WebGL 2. There are no packages, CDN requests, build steps or Jekyll layouts.

From the repository root, run `python3 -m http.server 8000` and visit <http://localhost:8000/sarnow/>. Opening the HTML directly from disk may block module imports.

## Walking

Drag to look around. Use WASD to walk, the arrow keys to turn and move, and Shift to quicken the pace. The on-screen pads also work with a mouse. Hold or slide on the left to walk and the right to look. The left centre button switches pace and the right levels the view. Press C or use the gamepad icon to toggle the pads.

The north-up minimap follows your position. Its red arrow indicates your heading. Select the minimap to open the estate plan, then choose a numbered pin or a named viewpoint to go there. Escape closes the plan. Press M or use the map icon to toggle the minimap. H opens the controls, Space hides the interface and F toggles full screen where supported.

Keys 1–5 return to the parterre, entrance court, terrace, landing and aerial survey. The survey moves horizontally at a fixed height. Select a ground view to resume walking.

From the terrace, descend the central steps, pass on either side of the fountain and continue along the avenue to the pier. The carriage court is reached by going round the wings.

## Geometry and scope

The 1895 architectural atlas supplies the plan, elevations and principal levels (plates XVI–XXII, XXV–XXVI and XXXI). One unit is one metre. The origin in plan is at the middle of the main west wall, before the central projection. Positive X runs south, positive Z west and Y is height above ordinary water level (348 m). The terrace is at 370 m. The house spans 84 m. The 22 m main range has two 14 m end wings returning 24 m to the east. The main cornice and ridge rise 11.8 and 20.8 m above the terrace.

The lake outline is traced approximately. Slopes, planting, distant ridges, subsidiary structures and some architectural details are interpretative. Access ends at the shore or pier. The house has no interior. The village, service complex, separate lake house and full system of park paths are outside v0.1.

## Code

| Module in src | Responsibility |
| --- | --- |
| estate.js | Metre coordinates, terrain, shoreline, collision and saved views |
| palace.js | Repeated bays, roof geometry, portal, chapel and terrace |
| park.js | Ground mesh, formal garden, trees, pier, boathouse and temple |
| mesh.js | Geometry primitives, packed vertex data and spatial batches |
| shaders.js | Surface materials, sunlight, atmosphere and ripples |
| renderer.js | Camera, visibility, static shadow map and planar lake reflection |
| map.js | North-up minimap, heading and interactive estate plan |
| pads.js | Simultaneous pointer controls, pace and levelling |
| main.js | Input, viewpoint selection, sizing and animation |

Run `node sarnow/_tests/walk.mjs` from the repository root with Node 22.7 or newer. The checks exercise geometry generation and the walking route. Also inspect all five views in a WebGL 2 browser when changing shaders or camera parameters.
