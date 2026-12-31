import assert from 'node:assert/strict';
import {houses,gardenBlocked} from '../src/glassPlan.js';
import {buildOrangery} from '../src/orangery-detail.js';
import {outbuilding} from '../src/buildings.js';
import {buildings} from '../src/grounds.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {localMesh} from '../src/mesh.js';
import {terrain} from '../src/estate.js';
const home=houses.find(s=>s.key==='gardener');
for(const side of [-1,1]) for(const v of [-3.8,1.01])
  for(let i=0;i<=28;i++) assert(!gardenBlocked(home.x+side*i/12,home.z+v,false));
const forcing=houses.filter(s=>s.key==='peach'||s.key==='vine');
assert.equal(forcing.length,4);
const cells=collectExteriors(()=>localMesh(()=>{
  buildOrangery();
  outbuilding(buildings.find(b=>b[0]==='gardener'));
}));
const plant=new Set(),seen=new Set();
const collection=houses.filter(s=>s.key==='palm'||s.key==='wing');
const media=new Map(collection.map(s=>[s,new Set()]));
let total=0,winter=0;
for(const cell of cells) for(const parts of [cell.parts,cell.finish]) {
  const build=()=>parts.forEach(f=>f());
  const {data}=localMesh(build);
  assert.deepEqual(data.bytes,localMesh(build).data.bytes);

  for(let i=0;i<data.count;i++) {
    const [x,y,z]=data.xyz.subarray(i*5,i*5+3);
    assert(x>=cell.l && x<=cell.r && y>=cell.b && y<=cell.t && z>=cell.n && z<=cell.f);
    assert(data.bytes.subarray(i*20+12,i*20+15).some(Boolean));
    const room=collection.find(s=>Math.abs(x-s.x)<s.w/2 && Math.abs(z-s.z)<s.d/2);
    if(room) {
      media.get(room).add(data.bytes[i*20+19]);
      if(room.key==='wing') assert(Math.abs(x-room.x)>1.5);
      winter++;
    } else total++;
    const site=forcing.find(s=>Math.abs(x-s.x)<3.5 && Math.abs(z-s.z)<9);
    if(!site) continue;
    seen.add(site);
    plant.add(data.bytes[i*20+19]);
    assert(Math.abs(x-site.x)>.84);
    assert(y<terrain(site.x,site.z)+2.92-.4*Math.abs(x-site.x));
  }
}
assert.equal(seen.size,4);
assert(plant.has(103)&&plant.has(105));
total/=3;
winter/=3;
assert(total<40000);
for(const [room,ids] of media) {
  assert(ids.has(0));
  if(room.key==='wing') for(const id of [101,102,107]) assert(ids.has(id));
}
assert(winter>0 && winter<32000);
console.log(total,'local detail triangles; garden thresholds and four glass roofs clear');
