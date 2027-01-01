import test from 'node:test';
import assert from 'node:assert/strict';
import {roadWeather,obstruction,roadPatches} from '../src/roadHazards.js';
import {roadRoutes} from '../src/roadRoutes.js';
import {snowPace} from '../src/snowPace.js';
import {roadSpeed} from '../src/carriage.js';
import {ground} from '../src/estate.js';
import {travel,eyeHeight} from '../src/travel.js';

const snow={snowDepth:.26},rain={sky:[1,.97,0],wet:1};
const x=-541.7403016779235,z=2624.1107997851755,yaw=-2.9635;
test('park approach and entire court drive stay free of local obstructions',()=>{
  const {points,width,courtWidth}=roadRoutes[1];
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],dx=points[i][0]-a,dz=points[i][1]-b,n=Math.hypot(dx,dz);
    for(let d=0;d<n;d++) for(const side of [-1,0,1]) for(const w of [-1,1]){
      const r=side*Math.max(width,courtWidth)/2;
      assert.equal(obstruction(a+(d*dx-r*dz)/n,b+(d*dz+r*dx)/n,w),0);
    }
  }
});
for(const w of [snow,rain]) {
  const type=w===snow?'drift':'pothole';
  test(type+' slows all three modes, clears and draws at both detail levels',()=>{
    const camera={x,z,travelWeather:()=>w},load={x,z,grade:0,bend:0};
    assert.ok(obstruction(x,z,roadWeather(w))>.8);
    assert.equal(obstruction(x,z,roadWeather({wet:1})),0);
    assert.ok(roadSpeed(load,1,w)>0 && roadSpeed(load,1,w)<roadSpeed({...load,x:x+20},1,w)*.5);
    for(const riding of [true,false]) assert.ok(snowPace(camera,riding,1)<.45);
    const patches=roadPatches(ground);
    for(const detailed of [true,false]){
      const version=patches.update({...camera,detailed},w);
      assert.ok(version && patches.update({...camera,detailed},w)===version);
      let count=0;
      patches.paint((...args)=>{assert.ok(args.every(Number.isFinite));count++;});
      assert.ok(count>=30 && count<=432);
    }
    assert.equal(patches.update(camera,{}),0);
  });
  test(type+' blocks entry from both directions but permits retreat',()=>{
    for(const mounted of [true,false]) for(const dir of [1,-1]) {
      const camera={x,z,yaw:dir===1?yaw:yaw+Math.PI,y:ground(x,z)+eyeHeight(mounted),travelWeather:()=>w};
      const motion={speed:16};
      const step=f=>travel(camera,.1,{mounted,galloping:true,f},motion);
      for(let i=0;i<250 && Math.hypot(camera.x-x,camera.z-z)<5;i++) step(-1);
      assert.ok(Math.hypot(camera.x-x,camera.z-z)>4.8);
      const before=obstruction(camera.x,camera.z,roadWeather(w));
      for(let i=0;i<110;i++) step(1);
      assert.ok((camera.z-z)*dir<0);
      assert.ok(obstruction(camera.x,camera.z,roadWeather(w))<=Math.max(before,mounted?.64:.76));
    }
  });
}
