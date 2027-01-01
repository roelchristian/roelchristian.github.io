import {palaceFloor} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {buildPalace} from '../src/palace.js';
import {batches,localMesh} from '../src/mesh.js';
import {buildPanes} from '../src/palaceInterior.js';
import {windowLights,palaceLight,householdLamp} from '../src/illumination.js';

// Check both meshes, including the oblique court returns. The lower edge
// of each painted sheet spans the opening in the distant facade.
buildPalace();
const sheets=[];
for(const {data:{bytes,xyz,count}} of batches.values()) {
  for(let i=0;i<count;i+=3) {
    const id=bytes[i*20+15];
    if(bytes[i*20+19]!==15 || id>60) continue;
    const k=i*5,x=xyz[k],y=xyz[k+1],z=xyz[k+2];
    const dx=xyz[k+5]-x,dz=xyz[k+7]-z;
    if(Math.abs(dx)+Math.abs(dz)<1.25 || y<palaceFloor+.65 || y>palaceFloor+10 || y!==xyz[k+6]) continue;
    sheets.push({x:x+dx/2,z:z+dz/2,upper:y>=palaceFloor+5.38,id});
  }
}
const {data:{bytes}}=localMesh(buildPanes);
import {levels} from '../src/schemePlan.js';
let index=0;
for(const plan of levels){
  for(const [e,s,side] of [...plan.windows,...plan.outerDoors]){
    const id=plan.level===2?0:palaceLight(s,-11-e,plan.upper);
    for(let i=0;i<6;i++)assert.equal(bytes[20*(6*index+i)+15],id,'inside at '+[e,s]);
    index++;
  }
}
const mismatch=sheets.filter(({x,z,upper,id})=>id!==palaceLight(x,z,upper));
assert(sheets.length>450);
assert.deepEqual(mismatch,[]);
const saloon=palaceLight(0,1,true), hall=palaceLight(0,-24,false);
for(const x of [-8,-4,4,8]) assert.equal(palaceLight(x,2.5,true),saloon);
const level=(hour,id,dusk=1)=>windowLights({hour,dusk})[3*id];
assert(level(21,saloon)>0 && level(21,hall)>0);
assert.equal(level(21,saloon,0),0);
assert(level(21,saloon,.5)<level(21,saloon));
assert.equal(level(1,saloon),0);
assert(level(1,hall)>0 && level(1,hall)<level(21,hall));
assert(Math.abs(level(24,hall)-level(0,hall))<1e-5);
assert(windowLights({hour:13,dusk:0},windowLights({hour:21,dusk:1})).every(v=>v===0));
console.log('Palace window schedules agree on both sides of the glass.');

const at=(hour,x,z,upper=true,party=false)=>householdLamp(x,z,upper,windowLights({hour,dusk:1},undefined,party));
for(let bay=-3;bay<=3;bay++) {
  const x=-34.4+bay*27.2/7;
  assert.equal(palaceLight(x,0,true),47);
  assert(at(23,x,-5)>.99);
  assert.equal(at(2,x,-5),0);
}
assert(at(19,34,-38)>.99 && at(19,0,-5)===0);
assert(at(21,34,-38)===0 && at(21,0,-5)>.99);
assert(at(23,61,-5)>.99 && at(23,54,-5)===0);
assert(at(2,0,-37,false)>.4 && at(2,0,-37,false)<.6);
assert(at(2,0,-5,true,true)>.9);
assert(at(5.5,58,-40,false)>.99 && at(5.5,0,-5)===0);
