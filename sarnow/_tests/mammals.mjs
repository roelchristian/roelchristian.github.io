import assert from 'node:assert/strict';
import {mammalHomes,safeGround,estateResidents} from '../src/mammalHabitat.js';
import {createAnimal,stepAnimal} from '../src/mammalMotion.js';
import {drawMammal} from '../src/mammalModels.js';
import {createMammals} from '../src/mammals.js';
import {inWoods} from '../src/forestPlan.js';
import {terrain} from '../src/estate.js';
import {woodView} from '../src/valleyPlan.js';

const homes=mammalHomes();
assert(homes.filter(h=>inWoods(h.x,h.z)).length>(homes.length-estateResidents.length)*.8);
assert.deepEqual(new Set(homes.map(h=>h.kind)),new Set(['dog','cat','roe','fox','hare','boar','rabbit','squirrel']));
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

// Start well back along the ride. Keep the same pair in view to test the
// actual approach velocity, the companion's response and mesh selection.
function approach(speed,software) {
  const collect=createMammals(1895,software),mounted=speed>4;
  const fled=new Set();
  let first=0,bounds=0;
  const dt=software?.1:.05;
  for(let i=0;i*dt<=(speed?58/speed:6);i++) {
    const time=i*dt,z=2400+speed*time,x=-550+.1*(z-2430);
    collect({x,z,y:terrain(x,z)+(mounted?2.52:1.69),mounted},time,360,false,()=>true,1,(a,lod)=>{
      if(a.kind!=='roe' || Math.abs(a.home.z-2457)>4) return;
      if(!a.flight) return;
      if(!first) first=Math.hypot(a.x-x,a.z-z);
      fled.add(a.seed);
      assert(lod>0,'Retreating roe use lightweight meshes');
      assert(safeGround(a.x,a.z));
      if(a.speed>7 && bounds<15) {
        drawMammal((x,y,z,u,v,w,r,s,t)=>{
          assert(Math.min(y,v,s)>=a.y-.001);
        },a,lod);
        bounds++;
      }
    });
  }
  assert.equal(fled.size,speed?2:0);
  if(speed) assert(bounds>0);
  return first;
}
for(const software of [false,true]) {
  assert.equal(approach(0,software),0);
  assert(approach(16,software)>approach(1.35,software)+10);
}
