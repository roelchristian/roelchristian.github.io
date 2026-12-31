import assert from 'node:assert/strict';
import {daylight} from '../src/daylight.js';
import {localMesh} from '../src/mesh.js';
import {CASTLE} from '../src/castlePlan.js';
import {atRefractor,refractor,sightVector,observe} from '../src/castleScope.js';
import {guideStars} from '../src/sky.js';

const camera={x:CASTLE.x-1.3,y:CASTLE.y+21.1,z:CASTLE.z-.4};
assert.ok(atRefractor(camera));
assert.ok(!atRefractor({...camera,mounted:true}));
assert.ok(!atRefractor({...camera,y:camera.y-4}));
assert.ok(!atRefractor({...camera,z:camera.z+4}));
const mesh=localMesh(()=>refractor(CASTLE.x,CASTLE.y+19.4,CASTLE.z));
assert.ok(mesh.data.count>0 && mesh.data.count<8000);
const weather={day:219,sky:[.1,0,0,0]};
const label={parentNode:{style:{}}};
globalThis.document={documentElement:{lang:'en'}};
for(const minutes of [0,130,600,720,1030,1380]) {
  const sky=daylight(minutes,weather.day,weather);
  assert.deepEqual(sightVector(0,sky),sky.moon);
  for(let i=0;i<=guideStars.length;i++) {
    const [x,y,z]=sightVector(i,sky);
    assert.ok(Math.abs(Math.hypot(x,y,z)-1)<1e-9);
    if(i===1) assert.ok(Math.abs(Math.asin(y)*180/Math.PI-49.4)<1.3);
    if(i===5) continue;
    const view={};
    observe(view,i,minutes,weather,label);
    if(y<0) assert.match(label.textContent,/Below horizon/);
    if(y<.065) continue;
    assert.ok(Math.abs(x-Math.sin(view.yaw)*Math.cos(view.pitch))<1e-8);
    assert.ok(Math.abs(y-Math.sin(view.pitch))<1e-8);
    assert.ok(Math.abs(z+Math.cos(view.yaw)*Math.cos(view.pitch))<1e-8);
  }
}
const a=guideStars[3],b=guideStars[4];
const minutes=Math.acos(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])*10800/Math.PI;
assert.ok(minutes>11.5 && minutes<12.5);
