import {atticPlan} from './atticPlan.js';
import {cellarPlan} from './cellarPlan.js';
import {localMesh} from './mesh.js';
import {groundPlan,groundFurniture,firstFurniture} from './palacePlan.js';
import {firstPlan} from './palaceFirst.js';
import {stairWells,storey} from './palaceStairs.js';
import {buildInterior,floorLights,palaceFragment} from './palaceInterior.js';

export function palaceLayout() {
  return JSON.stringify([cellarPlan,atticPlan,groundPlan,firstPlan,groundFurniture,firstFurniture,stairWells,storey,palaceFragment]);
}

// Keep triangle order (including coplanar details) and bound consecutive
// runs of joinery, plaster and furniture in the survey's world coordinates.
// Each buffer is at most 1.5 MiB so uploads can be spread over idle frames.
export function palaceGeometry() {
  const {data:{xyz,bytes,count}}=localMesh(buildInterior);
  const parts=[],stride=192*3,size=128*stride;
  for(let base=0;base<count;base+=size) {
    const length=Math.min(size,count-base),runs=[];
    for(let start=0;start<length;start+=stride) {
      const end=Math.min(length,start+stride);
      let l=Infinity,b=Infinity,n=Infinity,r=-Infinity,t=-Infinity,f=-Infinity;
      for(let j=(base+start)*5;j<(base+end)*5;j+=5) {
        const x=xyz[j],y=xyz[j+1],z=xyz[j+2];
        l=Math.min(l,x);r=Math.max(r,x);
        b=Math.min(b,y);t=Math.max(t,y);
        n=Math.min(n,z);f=Math.max(f,z);
      }
      runs.push({l,r,b,t,n,f,start,end});
    }
    parts.push({runs,radius:0,data:{count:length,bytes:bytes.slice(base*20,(base+length)*20)}});
  }
  return {parts,lights:floorLights()};
}
