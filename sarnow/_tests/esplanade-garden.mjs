import assert from 'node:assert/strict';
import {gardenBedBlocked,gardenBeds,buildGardenBeds} from '../src/esplanadeGarden.js';
import {localMesh} from '../src/mesh.js';
import {terrain,canStand} from '../src/estate.js';
import {esplanadeWalk} from '../src/garden-detail.js';

assert.equal(gardenBeds.length,8);
for(const {x,z,side,outline,scrolls} of gardenBeds) {
  assert(!canStand(x,z));
  assert.equal(outline.length,9);
  assert(scrolls.length);
  const opposite=gardenBeds.find(b=>b.side===-side && b.x===x && Math.abs(b.z+z-102)<1e-7);
  assert(opposite);
  for(const [j,loop] of [outline,...scrolls].entries()) {
    assert.deepEqual(loop[0],loop.at(-1));
    const mirror=[opposite.outline,...opposite.scrolls][j];
    for(const [i,[u,v]] of loop.entries()) {
      assert(gardenBedBlocked(u,v));
      assert(u>=-49.401 && u<=-31.399);
      assert(Math.abs(v-51)>=5.099 && Math.abs(v-51)<=30.501);
      assert(Math.abs(mirror[i][1]+v-102)<1e-7 && u===mirror[i][0]);
    }
  }
}
for(const [x,z,w] of esplanadeWalk) {
  for(const s of [-1,0,1]) assert(!gardenBedBlocked(x,z+s*w));
}
// Both 2.1 m gravel walks admit a shoulder-width margin at either hedge.
for(const side of [-1,1]) for(const offset of [-.79,0,.79]) {
  for(let j=0;j<=254;j++) assert(canStand(-40.4+offset,51+side*(5.1+j/10)));
  for(let j=0;j<=180;j++) assert(canStand(-31.4-j/10,51+side*17.8+offset));
}
const {data}=localMesh(()=>buildGardenBeds(terrain));
assert(data.count>0 && data.count/3<17000);
const materials=new Set();
for(let i=0;i<data.count;i++) {
  const [x,y,z]=data.xyz.subarray(i*5,i*5+3),k=i*20;
  assert(Number.isFinite(x+y+z));
  assert(data.bytes[k+12]||data.bytes[k+13]||data.bytes[k+14]);
  assert(gardenBedBlocked(x,z));
  const h=y-terrain(x,z);
  assert(h>.02 && h<.5);
  materials.add(data.bytes[k+19]);
}
for(const id of [16,34,38,92]) assert(materials.has(id));
console.log('Two mirrored compositions, eight beds and four gravel walks,',data.count/3,'triangles');
