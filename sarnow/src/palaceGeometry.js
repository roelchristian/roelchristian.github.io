import {e2Plan} from './e2Plan.js';
import {atticPlan} from './atticPlan.js';
import {cellarPlan} from './cellarPlan.js';
import {indoorRanges} from './indoorMesh.js';
import {localMesh} from './mesh.js';
import {groundPlan,groundFurniture,firstFurniture} from './palacePlan.js';
import {firstPlan} from './palaceFirst.js';
import {stairWells,storey} from './palaceStairs.js';
import {buildInterior,floorLights,palaceFragment} from './palaceInterior.js';

export function palaceLayout() {
  return JSON.stringify([5,e2Plan(false),e2Plan(true),cellarPlan,atticPlan,groundPlan,firstPlan,groundFurniture,firstFurniture,stairWells,storey,palaceFragment]);
}

// Keep triangle order (including coplanar details) and bound consecutive
// runs of joinery, plaster and furniture in the survey's world coordinates.
// Each buffer is at most 1.5 MiB so uploads can be spread over idle frames.
export function palaceGeometry() {
  const {data}=localMesh(buildInterior);
  const {bytes,count}=data;
  const parts=[],size=128*192*3;
  for(let base=0;base<count;base+=size) {
    const length=Math.min(size,count-base);
    parts.push({...indoorRanges(data,base,length),radius:0,
      data:{count:length,bytes:bytes.slice(base*20,(base+length)*20)}});
  }
  return {parts,lights:floorLights()};
}
