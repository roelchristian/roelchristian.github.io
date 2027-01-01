import {palaceFloor} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {buildPalace} from '../src/palace.js';
import {batches,localMesh} from '../src/mesh.js';
import {groundPlan} from '../src/palacePlan.js';
import {firstPlan} from '../src/palaceFirst.js';
import {buildPanes} from '../src/palaceInterior.js';
import {windowLights,palaceLight} from '../src/illumination.js';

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
    if(Math.abs(dx)+Math.abs(dz)<1.5 || y<palaceFloor+.65 || y>palaceFloor+10 || y!==xyz[k+6]) continue;
    sheets.push({x:x+dx/2,z:z+dz/2,upper:y>=palaceFloor+5.38,id});
  }
}
const {data:{bytes}}=localMesh(buildPanes);
let index=0;
for(const plan of [groundPlan,firstPlan]) {
  for(const [e,s,side] of plan.windows) {
    // The new east front repeats the old lighting schedule except at
    // the two ground-level court entries and the enclosed return bays.
    if(Math.abs(s)===48 && e<27 || !plan.upper && side==='E' && Math.abs(s)===29.9) {
      index++;
      continue;
    }
    const advance=side==='E' && Math.abs(s)<48?16:0;
    const sheet=sheets.find(q=>q.upper===!!plan.upper && Math.hypot(q.x-s,q.z+11+e+advance)<2.1);
    assert(sheet,'missing outside glass at '+[e,s]);
    for(let i=0;i<6;i++) assert.equal(bytes[20*(6*index+i)+15],sheet.id,'lighting at '+[e,s]);
    index++;
  }
  index+=plan.outerDoors.length;
}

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
