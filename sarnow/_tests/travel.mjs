import assert from 'node:assert/strict';
import {canStand,ground,views} from '../src/estate.js';
import {eyeHeight,travel} from '../src/travel.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} differs from ${b}`);
function trip(x=0,z=38,yaw=0) {
  const camera={x,z,yaw,y:ground(x,z)+eyeHeight(false)},motion={};
  function move(input,frames=10,dt=.1) {
    for(let i=0;i<frames;i++) travel(camera,dt,input,motion);
  }
  return {camera,motion,move};
}

for(const [input,speed] of [[{},2.65],[{touch:true},4.4],[{quick:true},8.5]]) {
  // Use open ground beyond the parterre for diagonal speed checks.
  const {camera,move}=trip(0,94);
  move({f:1,r:1,...input});
  near(Math.hypot(camera.x,camera.z-94),speed);
}
const ride={mounted:true,f:1},fast={...ride,quick:true};
{
  const {camera,move,motion}=trip();
  move({mounted:true},1);
  const floor=ground(0,38);
  assert.ok(camera.y>floor+1.69 && camera.y<floor+2.52);
  move({mounted:true});
  near(camera.y,floor+2.52);
  near(camera.z,38);
  move(ride,1);
  assert.ok(motion.pace>0 && motion.pace<1);
  move(ride,3);
  near(motion.pace,1);
  const start=camera.z;
  move(ride);
  near(start-camera.z,5.5);
  assert.ok(motion.phase>0);
  move(fast,4);
  near(motion.pace,2);
  const after=camera.z;
  move(fast);
  near(after-camera.z,11);
  const stop=camera.z;
  move({mounted:true});
  near(motion.pace,0);
  near(camera.z,stop);
  near(camera.y,ground(camera.x,stop)+2.52);
  move({mounted:false});
  near(camera.y,ground(camera.x,stop)+1.69);
  near(camera.z,stop);
}
for(const [f,r] of [[-1,0],[0,1],[0,-1]]) {
  const {camera,move}=trip();
  move({...fast,f,r});
  near(Math.hypot(camera.x,camera.z-38),1.8);
}
{
  const {camera,move,motion}=trip();
  move({...fast,still:true});
  near(motion.phase,0);
  near(camera.y,ground(camera.x,camera.z)+2.52);
  move({mounted:false,still:true},1);
  near(camera.y,ground(camera.x,camera.z)+1.69);
}
{
  const {camera,move,motion}=trip();
  Object.assign(camera,views.find(v=>v.label==='Survey'),{yaw:0});
  const {y,z}=camera;
  move({...fast,survey:true});
  near(camera.z,z-55);
  near(camera.y,y);
  near(motion.pace,0);
}
{
  // Cross the gate from the village road. Hit the thin terrace rail at speed.
  const gate=trip(-482,-35.5,Math.PI/2);
  gate.move(fast,20);
  assert.ok(gate.camera.x> -464);
  const {camera,move,motion}=trip(12,18);
  move(fast,24);
  assert.ok(camera.z>11.75 && camera.z<12 && canStand(camera.x,camera.z));
  near(motion.pace,0);
  const wall=trip(0,14);
  wall.move(fast,20);
  assert.ok(wall.camera.z>4.1 && wall.camera.z<4.4);
  wall.move({...fast,f:-1});
  assert.ok(wall.camera.z>5.9);
}
console.log('Foot and riding speeds, mounting, reduced motion, survey, gate and rail passed.');

// Steer around the basin in both directions, without touching the coping
// or the hedges. Use the actual movement routine, including head clearance.
for(const mounted of [false,true]) for(const direction of [-1,1]) {
  const radius=5.55, speed=mounted?5.5:2.65, steps=360;
  const da=2*Math.PI/steps;
  const {camera,motion,move}=trip(radius,51);
  motion.speed=speed;
  for(let i=0;i<steps;i++) {
    camera.yaw=(direction>0?Math.PI:0)+direction*(i+.5)*da;
    move({mounted,f:1},1,2*radius*Math.sin(da/2)/speed);
    near(Math.hypot(camera.x,camera.z-51),radius);
  }
  near(camera.x,radius);
  near(camera.z,51);
}
console.log('Fountain circuit passed on foot and on horseback in both directions.');

// Use the long approach to the park gate to measure a flying gallop.
const gallop={...ride,galloping:true,quick:true};
for(const fps of [10,30,60]) {
  const {camera,move,motion}=trip(-482,-35.5,Math.PI/2);
  move(gallop,fps,1/fps);
  near(motion.speed,10);
  assert.ok(motion.pace<2);
  move(gallop,fps,1/fps);
  near(motion.pace,3);
  assert.ok(motion.lean>.9);
  const start=camera.x;
  move(gallop,fps/2,1/fps);
  near(camera.x-start,8);
  assert.ok(camera.x>-464);
  const stop=camera.x;
  move({mounted:true},fps,1/fps);
  near(camera.x,stop);
  near(motion.pace,0);
  near(motion.lean,0);
}
{
  const {camera,move,motion}=trip(-482,-35.5,Math.PI/2);
  move({...gallop,still:true},18);
  near(motion.pace,3);
  near(motion.phase,0);
  near(motion.lean,0);
  move(fast,4);
  near(motion.pace,2);
  move(ride,4);
  near(motion.pace,1);
  const start=camera.x;
  move({...gallop,f:-1});
  near(start-camera.x,1.8);
}
// Reach the terrace at full speed, even on a slow frame.
{
  const {camera,move,motion}=trip(12,18);
  motion.speed=16;
  move(gallop,6);
  assert.ok(camera.z>11.75 && camera.z<12 && canStand(camera.x,camera.z));
  near(motion.speed,0);
}
console.log('Gallop, acceleration, reduced motion, pace changes and collision at speed passed.');
