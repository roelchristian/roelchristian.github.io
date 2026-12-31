import {palaceFloor} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {canWalkPalace} from '../src/palacePlan.js';
import {northViews} from '../src/northViews.js';
import {buildSalons} from '../src/salons.js';
import {localMesh} from '../src/mesh.js';

const walk=(e,s)=>canWalkPalace(s,-11-e);
for(const key of ['fortepiano','musicalia','music-cabinet','blue-windows','blue-tea']) {
  const [e,s]=northViews[key];
  assert(walk(e,s),key);
}
for(const [e,s] of [[-4.02,15.3],[-2.45,15.3],[-3.63,14.18],[-1.81,11.09]])
  assert(!walk(e,s),'solid furnishing');
for(let s=9.6;s<18;s+=.05) assert(walk(-6.15,s),'lake enfilade');
for(let e=-6.15;e<0;e+=.05) assert(walk(e,13.52),'passage to lake windows');
for(let s=-13;s< -9.6;s+=.05) assert(walk(-6.08,s),'library entrance');
const {data}=localMesh(buildSalons);
const {bytes,xyz}=data;
for(let i=0;i<data.count;i+=3) {
  const k=i*20;
  assert(bytes[k+12]||bytes[k+13]||bytes[k+14],'zero-area triangle');
  for(let j=0;j<3;j++) {
    const offset=(i+j)*5;
    assert(Number.isFinite(xyz[offset]+xyz[offset+1]+xyz[offset+2]));
  }
}
console.log('Music furniture, walkthroughs and salon mesh passed.',data.count/3,'triangles');

// The old arms were fixed to a world elevation below their suspended cups.
// Look for brass at the base of every shade and a clear space underneath.
const sockets=new Set();
for(let i=0;i<data.count;i++){
  const x=xyz[i*5]-13.591,z=xyz[i*5+2]+6.243,h=xyz[i*5+1]-palaceFloor;
  const radius=Math.hypot(x,z);
  if(radius>.69 || h<1.9) continue;
  assert(h>2.7,'detached chandelier arm');
  if(bytes[20*i+19]===69 && h>3.00 && h<3.06 && Math.abs(radius-.548)<.025)
    sockets.add((6+Math.round(Math.atan2(x,-z)*3/Math.PI))%6);
}
assert.equal(sockets.size,6);
