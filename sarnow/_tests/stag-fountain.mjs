import assert from 'node:assert/strict';
import {canStand,views,terrain} from '../src/estate.js';
import {stagView,stagZ,stagApron,stagRadius,pools} from '../src/terracePlan.js';
import {filterTriangles} from '../src/mesh.js';
import {buildFountain,basinLight} from '../src/fountain.js';
import {lift} from '../src/gradeField.js';
import {meshFragment} from '../src/shaders.js';
import {areas} from '../src/map.js';
import {bosquetRooms} from '../src/bosquetsPlan.js';
assert.ok(areas.palace.ids.includes(views.indexOf(stagView)));
assert.ok(canStand(stagView.x,stagView.z));
assert.equal(stagZ,54);
assert.equal(pools.length,0);
for(const mounted of [false,true]){
  assert.ok(!canStand(0,stagZ,mounted));
  assert.ok(!canStand(stagRadius,stagZ,mounted));
  for(let i=0;i<32;i++)assert.ok(canStand(7.5*Math.cos(i*Math.PI/16),stagZ+7.5*Math.sin(i*Math.PI/16),mounted));
}
let high=0,extent=0;
filterTriangles(()=> (a,b,c)=>{
  for(const [x,y,z] of [a,b,c]){
    high=Math.max(high,y+lift(x,z));
    extent=Math.max(extent,Math.hypot(x,z-stagZ));
  }
},buildFountain);
assert.ok(high>33 && high<34);
assert.ok(Math.abs(extent-stagApron)<.03);
assert.ok(meshFragment.includes('vec2(0.,54.)/1.26')||meshFragment.includes('vec2(0.,54.))/1.26'));
assert.ok(Number.isFinite(basinLight(0,54,0)));
const pair=bosquetRooms.filter(r=>r.kind==='fountain');
assert.equal(pair.length,2);
for(const {x,z} of pair){
  assert.ok(!canStand(x+6.8,z));
  assert.ok(canStand(x,z+11.3));
  const level=terrain(x,z)+lift(x,z);
  assert.ok(Math.abs(terrain(x+7,z)+lift(x+7,z)-level)<.02);
}
console.log({high,extent});
