import assert from 'node:assert/strict';
import test from 'node:test';
import {navigation,routeStep} from '../src/mapNav.js';
import {travel,ridingRate} from '../src/travel.js';
import {roadRoutes} from '../src/roadRoutes.js';

// Measure the inside cut against the actual two arms, independently of
// either controller. The 11 m approaches expose short direct shortcuts.
const bends=[[4560,-10659],[4404,-12416],[213,-281],[4589,-10554]];
for(const mode of ['auto','own pace','road assist']) test('Hold both arms of a sharp bend — '+mode,t=>{
  let now=500;
  t.mock.method(performance,'now',()=>now);
  for(const [x,z] of bends) {
    const {points,width}=roadRoutes.find(r=>r.points.slice(1,-1).some(([u,v])=>x===u&&z===v));
    const k=points.findIndex(([u,v])=>x===u&&z===v);
    const unit=([u,v])=>{
      const d=Math.hypot(u-x,v-z);
      return [(u-x)/d,(v-z)/d,d];
    };
    for(const dir of [-1,1]) for(const hz of [10,60]) {
      const [u,v,len]=unit(points[k-dir]),[a,b]=unit(points[k+dir]);
      const guided=mode!=='road assist',run=guided?11:Math.min(28,len-1);
      const camera={mounted:true,x:x+run*u,z:z+run*v,y:0,yaw:Math.atan2(-u,v)};
      const motion={speed:guided?5.5:16},nav=navigation(camera,{},{});
      if(guided) nav.start({label:'Court',x:x+11*a,z:z+11*b},mode==='auto');
      const dt=1/hz,goal=mode==='own pace'?7:10; // Self-paced arrival radius is 4 m.
      let slowest=16,exit=0;
      for(let i=0;i<hz*14 && exit<goal;i++) {
        now+=dt*1000;
        const maxStep=guided?routeStep(camera,dt,false,false,true):Infinity;
        assert.ok(maxStep>0,'Unexpected pause at '+[camera.x,camera.z]);
        travel(camera,dt,{mounted:true,f:1,galloping:!guided,followRoads:!guided,
          maxStep,cornerSpeed:camera.mapRoute?.cornerSpeed},motion);
        if(guided) nav.refresh();
        else assert.ok(motion.road,'Lost road at '+[camera.x,camera.z]);
        slowest=Math.min(slowest,motion.speed);
        const dx=camera.x-x,dz=camera.z-z;
        const offset=(p,q)=>{
          const s=Math.max(0,dx*p+dz*q);
          return Math.hypot(dx-s*p,dz-s*q);
        };
        assert.ok(Math.min(offset(u,v),offset(a,b))<width/2-.45,'Crossed verge at '+[x,z]);
        exit=a*dx+b*dz;
      }
      assert.ok(exit>=goal && slowest<5.5,'Missed exit or failed to slow at '+[x,z]);
    }
  }
});

// Exercise the clock and steering together. Each chord of this right-angle
// bend is shallow enough to defeat a single-vertex turn check.
test('At 8×, automatic and forward-held rides take the same line through the arc',t=>{
  let now=100;
  t.mock.method(performance,'now',()=>now);
  function ride(auto,dir,rates) {
    const from=[4505,-10640-11*19/66],to=[4578,-10659+18*74/21];
    const [[x,z],[a,b]]=dir===1?[from,to]:[to,from];
    const camera={x,z,y:0,mounted:true,yaw:Math.atan2(4560-x,z+10659)};
    const motion={speed:16},nav=navigation(camera,{},{});
    nav.start({x:a,z:b,label:'Court'},auto);
    const route=camera.mapRoute;
    route.effectiveRate=route.rate=8;
    const trace=[];
    for(let i=0;i<5000 && camera.mapRoute;i++) {
      const dt=1/rates[i%rates.length],yaw=camera.yaw;
      const rate=ridingRate(camera,route,dt),n=Math.ceil(rate),step=dt*rate/n;
      assert.ok(Math.abs(rate-route.effectiveRate)<=16*dt+1e-8);
      route.effectiveRate=rate;
      for(let j=0;j<n && route.points.length>1;j++) {
        const maxStep=routeStep(camera,step,false,false,true);
        if(route.points.length<2) break;
        assert.ok(maxStep>0,'Stopped mid-turn');
        travel(camera,step,{mounted:true,galloping:true,f:1,maxStep,cornerSpeed:route.cornerSpeed},motion);
      }
      route.heading=camera.yaw;
      now+=dt*1000;
      nav.refresh();
      if(Math.hypot(camera.x-4560,camera.z+10659)<2) {
        assert.ok(rate<=1.25,'Accelerated at the apex');
        trace.push([camera.x,camera.z]);
      }
      assert.ok(Math.abs(camera.yaw-yaw)<2.85*dt,'Sudden swing in the saddle');
    }
    assert.ok(trace.length && !camera.mapRoute);
    return trace;
  }
  for(const dir of [-1,1]) for(const rates of [[10],[60],[15,60,24,120]]) {
    assert.deepEqual(ride(true,dir,rates),ride(false,dir,rates));
  }
});

// Bound the change in turn rate as the rider crosses successive survey
// marks. A cap on heading change alone misses a snap between two frames.
test('The horse gathers before a right angle and takes several strides to regain speed',t=>{
  let now=100;
  t.mock.method(performance,'now',()=>now);
  for(const guided of [true,false]) for(const hz of [10,60,120]) {
    const camera={x:4505,z:-10640-11*19/66,mounted:true,y:0,yaw:Math.atan2(66,19)};
    const motion={speed:16},nav=navigation(camera,{},{});
    if(guided) nav.start({x:4578,z:-10659+18*74/21,label:'Court'},true);
    let previous=0,slowest=16;
    for(let i=0;i<hz*15 && camera.z< -10618;i++) {
      const {yaw}=camera,{speed}=motion,dt=1/hz;
      const maxStep=guided?routeStep(camera,dt,false,false,true):Infinity;
      assert.ok(maxStep>0);
      travel(camera,dt,{mounted:true,f:1,galloping:true,followRoads:!guided,maxStep,
        cornerSpeed:camera.mapRoute?.cornerSpeed},motion);
      if(guided) camera.mapRoute.heading=camera.yaw;
      else assert.ok(motion.road);
      now+=1000*dt;
      nav.refresh();
      const omega=(camera.yaw-yaw)*hz;
      assert.ok(Math.abs(omega-previous)*hz<16,'Abrupt change of turn rate');
      assert.ok(Math.abs(omega*motion.speed)<6.5,'Excessive lateral acceleration');
      assert.ok((motion.speed-speed)*hz<3.3,'Surge leaving bend');
      assert.ok((speed-motion.speed)*hz<6.5,'Late braking');
      previous=omega;
      slowest=Math.min(slowest,motion.speed);
    }
    assert.ok(camera.z>=-10618 && slowest<4 && motion.speed>14);
  }
});
