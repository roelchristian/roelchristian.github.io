import assert from 'node:assert/strict';
import {createMammals} from '../src/mammals.js';
import {parkRoe,safeGround} from '../src/mammalHabitat.js';
import {landViews,landLots} from '../src/landPlan.js';
import {terrain,canStand} from '../src/estate.js';
import {buildValleyLand} from '../src/valleyLand.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';

const cells=collectExteriors(()=>localMesh(buildValleyLand));
assert(cells.some(c=>c.l<366 && c.r>366 && c.n<1450 && c.f>1450));
assert.equal(parkRoe.length,7);
for(const h of parkRoe) assert(safeGround(h.x,h.z));
for(const [x,z] of landLots) assert(!canStand(x,z));
for(const x of [362,371.5]) assert(canStand(x,1455,true));
const camera={...landViews[0],y:terrain(366,1437)+1.69,detailed:true};
function visit(collect,day,t=0) {
  const seen=[];
  collect(camera,t,365,false,()=>true,1,a=>{
    assert.equal(a.kind,'roe');
    assert(safeGround(a.x,a.z));
    seen.push(a.seed);
  },day);
  assert.equal(new Set(seen).size,seen.length);
  return seen.sort();
}
const groups=new Set();
for(let seed=0;seed<64;seed++) {
  const collect=createMammals(seed,false);
  for(const [day,min,max] of [[15,5,6],[125,3,4],[196,3,4],[288,4,5]]) {
    const a=visit(collect,day);
    assert(a.length>=min && a.length<=max);
    assert.deepEqual(visit(collect,day,.1),a);
    groups.add(a.map(x=>x-seed).join());
  }
  assert(visit(createMammals(seed,true),15).length<=4);
}
assert(groups.size>15);
const walk=createMammals(1895,false);
for(let j=0;j<80;j++) {
  walk(camera,j*.05,420,false,()=>true,1,a=>assert(!a.flight,'arrival should not scatter the herd'),15);
}
for(let j=0;j<180;j++) {
  camera.x=366;camera.z=1437+j*.22;
  camera.y=terrain(camera.x,camera.z)+1.69;
  visit(walk,12,j*.05);
}
console.log(groups.size,'visiting groups across 64 walks, all seasonal limits and escape routes passed');
