import assert from 'node:assert/strict';
import {localMesh} from '../src/mesh.js';
import {buildGardenRooms} from '../src/glassRooms.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {fittings,gardenBlocked} from '../src/glassPlan.js';

// Keep the through route clear on the surveyed centre lines.
for(const [x,z,w] of [[-97.5,32.2,4],[-86.1,27.5,12]]) {
  for(let i=-10;i<=10;i++) assert(!gardenBlocked(x+i*w/20,z,false));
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
