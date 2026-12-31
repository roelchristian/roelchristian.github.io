import assert from 'node:assert/strict';
import test from 'node:test';
import {navigation,routeStep} from '../src/mapNav.js';
import {travel} from '../src/travel.js';
import {roadRoutes} from '../src/roadRoutes.js';

// Measure the inside cut against the actual two arms, independently of
// either controller. The 11 m approaches expose short direct shortcuts.
const bends=[[4560,-10659],[4404,-12416],[196.4,-281],[4589,-10554]];
for(const mode of ['auto','own pace','road assist']) test('Hold both arms of a sharp bend — '+mode,t=>{
  let now=500;
  t.mock.method(performance,'now',()=>now);
  for(const [x,z] of bends) {
    const {points,width}=roadRoutes.find(r=>r.points.some(([u,v])=>x===u&&z===v));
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
