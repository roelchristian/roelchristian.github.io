import assert from 'node:assert/strict';
import {canStand,terrain} from '../src/estate.js';
import {localMesh} from '../src/mesh.js';
import {buildGardenRooms} from '../src/glassRooms.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {fittings,gardenBlocked} from '../src/glassPlan.js';

// Keep the through route clear on the surveyed centre lines.
for(const [x,z,w] of [[-224,-70.5,4],[-211.5,-70.5,12]]) {
  for(let i=-10;i<=10;i++) assert(!gardenBlocked(x+i*w/20,z,false));
}
// Both facing openings are on the barrow line and the cart can
// reach the gently draining gravel court without passing the gardener's house.
for(let i=0;i<=185;i++) assert(canStand(-224+i*.1,-70.5));
for(let i=0;i<=155;i++) assert(canStand(-219.25,-86+i*.1));
for(const x of [-225.25,-219.25,-213.25]) for(const z of [-91.5,-86,-80.5]) {
  assert(canStand(x,z,true));
  assert(Math.abs(terrain(x,z)-terrain(-219.25,-86))<=.04*Math.hypot(x+219.25,z+86));
}
const fuel=fittings.filter(b=>b.kind==='coal'||b.kind==='boiler');
assert.equal(fuel.length,5);
const cells=collectExteriors(()=>localMesh(()=>buildGardenRooms(()=>0)));
let total=0;
for(const cell of cells) for(const list of [cell.parts,cell.finish]) {
  // Garden windows share this builder. Inspect the cells containing fuel fittings.
  if(!fuel.some(b=>b.x>=cell.l && b.x<=cell.r && b.z>=cell.n && b.z<=cell.f)) continue;
  const build=()=>list.forEach(make=>make());
  const {data}=localMesh(build);
  assert.deepEqual(data.bytes,localMesh(build).data.bytes);
  total+=data.count/3;
  for(let i=0;i<data.count;i++) {
    const [x,y,z]=data.xyz.subarray(i*5,i*5+3);
    assert(x>=cell.l && x<=cell.r && y>=cell.b && y<=cell.t && z>=cell.n && z<=cell.f);
    assert(fuel.some(b=>Math.abs(x-b.x)<=b.w/2 && Math.abs(z-b.z)<=b.d/2));
    assert(data.bytes.subarray(i*20+12,i*20+15).some(Boolean));
  }
}
assert(total>0 && total<12000);
console.log(total,'triangles of local coal and boiler detail');
