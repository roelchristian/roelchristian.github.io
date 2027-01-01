import assert from 'node:assert/strict';
import test from 'node:test';
import {ground} from '../src/estate.js';
import {travel,eyeHeight} from '../src/travel.js';

test('Guided riders round the stable and station junctions at each gait',()=>{
  for(const [x,z,yaw,exit] of [
    [60,-235,0,c=>Math.abs(c.x-42)<1.5 && c.z< -270],
    [3987,-12944,Math.PI,c=>Math.abs(c.z+12913)<.3 && c.x>3995]
  ]) for(const speed of [5.5,11,16]) for(const fps of [10,60]) {
    const camera={x,z,yaw,y:ground(x,z)+eyeHeight(true)},motion={speed};
    const input={mounted:true,f:1,quick:speed===11,galloping:speed===16,followRoads:true};
    let distance=0,slowest=speed;
    for(let i=0;i<fps*14 && distance<46;i++) {
      const {x,z,yaw}=camera;
      travel(camera,1/fps,input,motion);
      slowest=Math.min(slowest,motion.speed);
      distance+=Math.hypot(camera.x-x,camera.z-z);
      assert.ok(motion.road && !motion.wading);
      assert.ok(Math.abs(camera.yaw-yaw)*fps<2.7,'Turn too abrupt');
    }
    assert.ok(slowest<=6,"Rider must shorten stride for the turn "+[x,speed,fps,slowest]);
    assert.ok(exit(camera),'Failed to follow the outgoing road');
  }
});

import {ridingLine} from '../src/mapRoutes.js';
test('A map-guided rider rounds the selected fork only where the inside verge is clear',()=>{
  const path=[[-20,0],[0,0],[0,20]];
  const line=ridingLine(path,()=>true);
  assert.deepEqual(line[0],path[0]);
  assert.deepEqual(line.at(-1),path.at(-1));
  assert.ok(line.length>5 && !line.includes(path[1]));
  assert.deepEqual(ridingLine(path,(x,z)=>x>=-.2 || z<=.2),path);
});
