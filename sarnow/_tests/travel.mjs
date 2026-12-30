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
  const {camera,move}=trip();
  move({f:1,r:1,...input});
  near(Math.hypot(camera.x,camera.z-38),speed);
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
  const {camera,move,motion}=trip(12,24);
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
