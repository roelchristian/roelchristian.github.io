import assert from 'node:assert/strict';
import {atticPlan} from '../src/atticPlan.js';
import {cellarPlan} from '../src/cellarPlan.js';
import {groundPlan,groundFurniture,canWalkPalace} from '../src/palacePlan.js';
import {canStand,terrain} from '../src/estate.js';
import {localMesh} from '../src/mesh.js';
import {roads} from '../src/grounds.js';
import {inspectionCovers,vents} from '../src/waterworks.js';
import {sanitaryFittings,collector,drains,spur} from '../src/waterPlan.js';

for(const [floor,e,s,name] of sanitaryFittings) {
  const plan=({[-1]:cellarPlan,0:groundPlan,2:atticPlan})[floor];
  assert((plan.furniture??groundFurniture).some(([a,b,c,d])=>a<e&&e<c&&b<s&&s<d),name);
  assert(!canWalkPalace(s,-11-e,plan),name);
  // Each station must be usable from the front with collision active.
  assert(canWalkPalace(floor===2?s-1.05:s,-11-e+(floor===2?0:1.03),plan),name);
}

assert(roads.some(([p])=>p===spur));
for(let i=1;i<spur.length;i++) {
  const [x,z]=spur[i-1],[a,b]=spur[i];
  for(let j=0;j<=20;j++) assert(canStand(x+(a-x)*j/20,z+(b-z)*j/20,true));
}
for(const {legs,eye,main,depths} of drains) {
  assert(canStand(...eye));
  for(const leg of legs) assert.deepEqual(leg.at(-1),eye);
  assert.deepEqual(main[0],eye);
  assert(depths.every((v,i)=>v>0 && v<collector.depth && (!i||v>depths[i-1])));
  const [x,z]=main.at(-1);
  assert(Math.abs(x-collector.x)<collector.width/2 && Math.abs(z-collector.z)<collector.length/2);
}
const {data}=localMesh(()=>{
  inspectionCovers(terrain);
  for(const sign of [-1,1]) vents(sign,6.52/7.56);
});
assert(data.count>0);
for(let j=0;j<data.count;j++) for(let k=0;k<3;k++) assert(Number.isFinite(data.xyz[j*5+k]));
