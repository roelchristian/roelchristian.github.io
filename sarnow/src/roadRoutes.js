import {districtRoutes} from './districtPlan.js';
import {townRoads} from './drohobyczPlan.js';
import {stationRoads} from './stationPlan.js';
import {sideRoads} from './liszniaPlan.js';
import {regionRoutes} from './regionPlan.js';
import {hillRoads} from './hillWalk.js';
import {roads} from './grounds.js';
import {approachRoads} from './approach.js';
import {limeDrive,lakeCircuit} from './parkroads.js';
import {civicPaths} from './civic.js';

// IV, XVI and XVIII trace successive parts of the same six-metre drive.
// Follow it past the farm fork to the court, omitting duplicate join points.
const [approach,width]=approachRoads[0], [court]=roads[0];
export const roadRoutes=[
  {points:hillRoads[0][0],width:hillRoads[0][1]},
  {points:[...approach,...limeDrive.slice(1),...court.slice(1)],width},
  ...[...regionRoutes,...sideRoads,...townRoads,...stationRoads,...districtRoutes].map(([points,width])=>({points,width}))
];

for(const route of roads) {
  const [points,width]=route;
  if(points===approach || points===limeDrive || points===court) continue;
  // The broad standings by the well are gravel aprons. Leave garden walks
  // and footpaths to the rider, retaining the 2.45 m circuit round the lake.
  if(civicPaths.includes(route) || (width<2.5 && points!==lakeCircuit)) continue;
  // Ignore short door aprons, such as the three metres to the palace steps.
  const [x,z]=points[0];
  if(points.every(([u,v])=>Math.hypot(u-x,v-z)<width)) continue;
  roadRoutes.push({points,width});
}
