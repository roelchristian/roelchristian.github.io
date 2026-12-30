import assert from 'node:assert/strict';
import {dropLight} from '../src/ripples.js';
import {softTurf,turfAtlas,turfWidth,turfHeight} from '../src/turf.js';
import {localMesh} from '../src/mesh.js';
import {stableGrove} from '../src/stableGrove.js';
import {skiffTrail,wakeStrips} from '../src/wake.js';
import {skiffPose} from '../src/landing.js';

const impacts=rain=>{
  let count=0;
  for(let i=0;i<500;i++) for(let j=0;j<50;j++) {
    const v=dropLight((i-200)*.014,322+j*.02,1.57,rain);
    assert.ok(Number.isFinite(v));
    if(v) count++;
  }
  return count;
};
assert.equal(impacts(0),0);
assert.equal(dropLight(1,324,0,1),0);
assert.ok(impacts(.9)>2*impacts(.27));

const w=turfWidth*2,h=turfHeight*2;
const small=softTurf();
assert.equal(small.length,65536);
assert.ok(small.some(a=>a>30) && small.some(a=>a< -30));
const stone=Uint8Array.from({length:w*h},(_,i)=>i%256);
const tile=turfAtlas(w,h,stone);
for(let i=0;i<w*h;i++) assert.equal(tile[2*i],stone[i]);
for(let i=0;i<turfWidth;i++) {
  const a=tile[2*i+1];
  assert.equal(a,tile[2*(i+turfWidth)+1]);
  assert.equal(a,tile[2*(i+turfHeight*w)+1]);
}
assert.ok(new Set(tile.filter((_,i)=>i%2)).size>100);

// Never assign the seasonally culled anemones the bank stone material.
const {bytes,count}=localMesh(()=>stableGrove(()=>false)).data;
let petals=0;
for(let i=0;i<count;i++) {
  const kind=bytes[20*i+19];
  if(kind===246) petals++;
  assert.notEqual(kind,248);
}
assert.ok(petals>0);

for(const inside of [true,false]) for(const sign of [-1,1]) {
  const trail=skiffTrail();
  const boat={inside,x:-40,z:395,aboard:true,yaw:.4,stroke:Math.PI/2,speed:sign*2.8};
  const frame=trail(boat,1,false);
  assert.ok(frame.active);
  const {oars}=skiffPose(boat,false);
  for(let i=0;i<2;i++) {
    assert.ok(Math.abs(frame.blades[4*i]-oars[i][12]-1.98*oars[i][0])<.001);
    assert.ok(Math.abs(frame.blades[4*i+1]-oars[i][14]-1.98*oars[i][2])<.001);
    assert.ok(frame.blades[4*i+3]>0);
  }
  const old=frame.points.slice(0,4);
  boat.yaw+=.3;boat.stroke=Math.PI*1.5;
  boat.z-=sign;
  trail(boat,1.5,false);
  assert.deepEqual(frame.points.slice(4,8),old);
  assert.equal(frame.blades[2],1);
  let n=0;
  wakeStrips(boat,frame,1.5,(...v)=>{assert.ok(v.every(Number.isFinite));n++;});
  assert.ok(n>0 && n<64);
  boat.speed=0;
  assert.ok(trail(boat,1.6,false).active);
  for(let i=1;i<=10;i++) trail(boat,1.6+.5*i,false);
  assert.ok(!frame.active);
  boat.speed=1;
  assert.ok(trail(boat,7,false).active);
  assert.ok(!trail(boat,7.1,true).active);
  assert.ok(!trail(null,8,false).active);
}
console.log('Rain, anchored wakes, oar contact, seasonal materials and turf atlas passed.');
