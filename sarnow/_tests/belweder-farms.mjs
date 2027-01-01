import assert from 'node:assert/strict';
import {hillSheds,hillRicks,hillTracks,outRoads,slopeRails} from '../src/outfarmPlan.js';
import {meadows,ridgeFields,hayParcels,cropStrips} from '../src/landPlan.js';
import {canStand,terrain} from '../src/estate.js';
import {villageLots,roads,fences} from '../src/grounds.js';
import {buildOutfarms} from '../src/outfarms.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';

// Leave the steep western banks open for grazing in the field mask,
// on the map and during harvest.
const crops=cropStrips();
for(const plot of ridgeFields) {
  assert(meadows.includes(plot) && !hayParcels.includes(plot));
  assert(!crops.some(p=>p.points===plot));
}

let cells;
const {data}=localMesh(()=>{cells=collectExteriors(()=>buildOutfarms());});
assert(data.count/3<146000);
for(const {lot} of hillSheds) {
  assert(villageLots.includes(lot));
  const [x,z,w,d,a]=lot;
  for(let v=-d/2+.7;v<d/2+3;v+=.25) for(const u of [-1,0,1])
    assert(canStand(x+u,z+(a?-v:v)));
  assert(!canStand(x,z,true));
  assert(!canStand(x+w/2,z));
  assert(!canStand(x,z+(a?1:-1)*d/2));
  assert(cells.some(c=>c.l<x && c.r>x && c.n<z && c.f>z));
}
for(const lot of hillRicks) assert(villageLots.includes(lot)&&!canStand(lot[0],lot[1]));
for(const rail of slopeRails) assert(fences.includes(rail));
for(const track of [...hillTracks,outRoads[1],outRoads[6]]) {
  assert(roads.includes(track));
  const [line]=track;
  for(let j=1;j<line.length;j++) {
    const [x,z]=line[j-1],[u,v]=line[j],d=Math.hypot(u-x,v-z),n=Math.ceil(d*4);
    let y=terrain(x,z);
    for(let k=1;k<=n;k++) {
      const a=x+(u-x)*k/n,b=z+(v-z)*k/n,h=terrain(a,b);
      assert(Math.abs(y-h)*n/d<.105);
      for(const t of [-.8,0,.8]) assert(canStand(a+t*(v-z)/d,b-t*(u-x)/d,true));
      y=h;
    }
  }
}
