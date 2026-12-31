import assert from 'node:assert/strict';
import {mammalHomes,safeGround} from '../src/mammalHabitat.js';
import {createAnimal,stepAnimal} from '../src/mammalMotion.js';
import {drawMammal} from '../src/mammalModels.js';
import {createMammals} from '../src/mammals.js';
import {inWoods} from '../src/forestPlan.js';
import {terrain} from '../src/estate.js';
import {woodView} from '../src/valleyPlan.js';

const homes=mammalHomes();
assert(homes.filter(h=>inWoods(h.x,h.z)).length>homes.length*.8);
assert.deepEqual(new Set(homes.map(h=>h.kind)),new Set(['dog','cat','roe','fox','hare','boar']));
for(const [i,h] of homes.entries()) {
  assert(safeGround(h.x,h.z));
  const a=createAnimal(h,100+i);
  const eye=[h.x-1,a.y+2.52,h.z];
  for(let j=1;j<=60;j++) {
    stepAnimal(a,.05,j*.05,eye,true,6);
    assert(safeGround(a.x,a.z));
    assert.equal(a.y,terrain(a.x,a.z));
  }
  assert(Math.hypot(a.x-h.x,a.z-h.z)>1,h.kind+' gives way');
  let previous=600;
  for(const lod of [0,1,2]) {
    let n=0;
    drawMammal((...args)=>{
      assert.equal(args.length,10);
      assert(args.every(Number.isFinite));
      n++;
    },a,lod);
    assert(n>0 && n<previous);
    previous=n;
  }
}
const camera={...woodView,y:terrain(woodView.x,woodView.z)+2.52,mounted:true};
for(const software of [true,false]) {
  const collect=createMammals(1895,software);
  const seen=[];
  collect(camera,0,360,false,()=>true,1,a=>seen.push(a));
  assert.equal(seen.filter(a=>a.kind==='roe' && Math.hypot(a.x-camera.x,a.z-camera.z)<32).length,2);
  const start=seen.map(a=>[a.x,a.z,a.phase]);
  collect(camera,9,360,true,()=>true,1,()=>{});
  assert.deepEqual(seen.map(a=>[a.x,a.z,a.phase]),start);
  collect(camera,10,360,false,()=>false,1,()=>assert.fail('Out of view'));
}
