import {stableBypass} from './eastPark.js';
import {districtRoutes} from './districtPlan.js';
import {townRoads} from './drohobyczPlan.js';
import {stationRoads} from './stationPlan.js';
import {sideRoads} from './liszniaPlan.js';
import {regionRoutes} from './regionPlan.js';
import {hillRoads} from './hillWalk.js';
import {roads} from './grounds.js';
import {approachRoads} from './approach.js';
import {limeDrive} from './parkroads.js';
import {parkVehicle} from './parkSurface.js';
import {passingBays} from './parkroads.js';
import {civicPaths} from './civic.js';

// IV, XVI and XVIII trace successive parts of the same drive, widening at the inner bend.
// Follow it past the farm fork to the court, omitting duplicate join points.
const [approach,width]=approachRoads[0], [court,courtWidth]=roads[0];
export const roadRoutes=[
  {points:hillRoads[0][0],width:hillRoads[0][1],hairpins:true},
  {points:[...approach,...limeDrive.slice(1),...court.slice(1)],width,
    widenAt:approach.length+limeDrive.length-2,courtWidth},
  ...[...regionRoutes,...sideRoads,...townRoads,...stationRoads,...districtRoutes].map(([points,width])=>({points,width}))
];

for(const route of roads) {
  const [points,width]=route;
  if(points===approach || points===limeDrive || points===court) continue;
  // A broad flagged promenade is still a pedestrian walk. Only capture
  // the surveyed pleasure drive, never the narrower lakeside footway.
  if(civicPaths.includes(route) || passingBays.has(points) || !(parkVehicle(points,width) ?? width>=2.5)) continue;
  // Ignore short door aprons, such as the three metres to the palace steps.
  const [x,z]=points[0];
  if(points.every(([u,v])=>Math.hypot(u-x,v-z)<width)) continue;
  // Shorten stride through the tight stable bend shared with yard traffic.
  roadRoutes.push({points,width,hairpins:points===stableBypass,lateralLimit:3.6});
}
