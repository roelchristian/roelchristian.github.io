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

// At night the drive can acquire Polaris even when the Moon has set.
// An explicit selection retains its true altitude beneath the shutter.
assert.ok(!atRefractor({...camera,stair:{}}));
const view={};
let checked=false;
for(let day=1;day<=31;day++){
  const night={...weather,day},sky=daylight(0,day,night);
  if(sky.moon[1]>=-.1) continue;
  checked=true;
  assert.equal(observe(view,null,0,night,label),1);
  assert.match(label.textContent,/Polaris/);
  assert.equal(observe(view,0,0,night,label),0);
  assert.match(label.textContent,/Below horizon.*Alt -/);
  assert.ok(view.pitch>0);
  break;
}
assert.ok(checked);
view.yaw=-8*Math.PI;
observe(view,-1,0,weather,label);
assert.match(label.textContent,/Az 90\.0°/);
const [sx,sy,sz]=daylight(720,weather.day,weather).solar;
view.yaw=Math.atan2(sx,-sz);
view.pitch=Math.asin(sy);
observe(view,-1,720,weather,label);
assert.equal(label.parentNode.style.backgroundColor,'black');
observe(view,1,720,weather,label);
assert.equal(label.parentNode.style.backgroundColor,'');
