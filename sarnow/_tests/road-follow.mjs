import assert from 'node:assert/strict';
import {courtOval} from '../src/palaceThresholds.js';
import {ground,views} from '../src/estate.js';
import {parkBridge} from '../src/parkBridge.js';
import {travel,eyeHeight} from '../src/travel.js';
import {approachRoads} from '../src/approach.js';
import {pleasureCircuit,limeDrive} from '../src/parkroads.js';

const ride={mounted:true,followRoads:true,f:1};
function trip(x,z,yaw) {
  const camera={x,z,yaw,y:ground(x,z)+eyeHeight(true)},motion={};
  function move(input,frames=1,dt=.1) {
    for(let i=0;i<frames;i++) {
      camera.yaw+=(input.turn||0)*1.49*dt;
      travel(camera,dt,{...ride,...input},motion);
    }
  }
  return {camera,motion,move};
}

// Gallop from the bridge through the gate, past the mill fork and round
// the long bend, then try the same route in reverse. Sample the surveyed
// line independently of the controller, allowing for small cuts at corners.
const avenue=[...approachRoads[0][0],...limeDrive.slice(1)];
function onAvenue(distance) {
  for(let i=1;i<avenue.length;i++) {
    const [x,z]=avenue[i-1],dx=avenue[i][0]-x,dz=avenue[i][1]-z;
    const d=Math.hypot(dx,dz);
    if(distance<=d) return [x+dx*distance/d,z+dz*distance/d,Math.atan2(dx,-dz)];
    distance-=d;
  }
  assert.fail('Test route extends beyond the avenue');
}
for(const fps of [10,60]) for(const sign of [1,-1]) {
  const start=sign===1?24:664;
  const [x,z,yaw]=onAvenue(start);
  const {camera,motion,move}=trip(x,z,yaw+(sign===1?0:Math.PI));
  motion.speed=16;
  for(let i=1;i<=40*fps;i++) {
    move({galloping:true,quick:true},1,1/fps);
    const [a,b]=onAvenue(start+sign*16*i/fps);
    assert.ok(!motion.wading && Math.hypot(camera.x-a,camera.z-b)<3,
      `Left the avenue near ${a}, ${b} at ${fps} fps in direction ${sign}`);
  }
}

// Include the whole village turn and the return to the high road, beyond
// the ends of the long avenue test. Check actual steering at riding speed.
const [cx,cz,u,v]=parkBridge;
for(const speed of [5.5,11,16]) for(const dir of [1,-1]) for(const fps of [10,60]) {
  const [x,z,yaw]=onAvenue(dir===1?0:80);
  const {camera,motion,move}=trip(x,z,yaw+(dir===1?0:Math.PI));
  motion.speed=speed;
  let crossed=false;
  for(let i=0;i<fps*(dir===1?80:86)/speed;i++) {
    const before=camera.yaw;
    move({quick:speed===11,galloping:speed===16},1,1/fps);
    const dx=camera.x-cx,dz=camera.z-cz,along=dx*u+dz*v;
    assert.ok(!motion.wading && motion.speed===speed && motion.road);
    if(Math.abs(along)<10) {
      crossed=true;
      assert.ok(Math.abs(dz*u-dx*v)<.1,'Rider drifted towards the parapet');
    }
    // At a gallop allow up to 60 degrees/s on the park bend and 90
    // degrees/s on the shorter village turn, including the junction.
    const rate=Math.abs(camera.yaw-before)*fps;
    assert.ok(rate<(along>10?Math.PI/3:Math.PI/2),'Abrupt turn at the bridge');
  }
  assert.ok(crossed && dir*(camera.x-cx)>25);
}

// The map viewpoint gives an unassisted rider a straight run across.
{
  const {x,z,yaw}=views.find(view=>view.label==='Park bridge');
  const {camera,motion,move}=trip(x,z,yaw);
  move({followRoads:false,galloping:true},30);
  assert.ok(!motion.wading && camera.x<cx-14);
  assert.ok(Math.abs((camera.z-cz)*u-(camera.x-cx)*v)<.01);
}

// The approach meets the palace oval at right angles. Follow the oval
// through a complete turn, keeping the lawn edging clear even at a gallop.
{
  const {camera,move}=trip(0,courtOval.z-courtOval.rz-18,Math.PI);
  for(let i=0;i<165;i++) {
    move({galloping:true});
    if(i<24) continue;
    const radius=Math.hypot(camera.x/courtOval.rx,(camera.z-courtOval.z)/courtOval.rz);
    assert.ok(Math.abs(radius-1)<.12,'Left the palace oval');
  }
}

// Cross the join of the lake circuit in both directions at a canter.
for(const dir of [1,-1]) {
  const [x,z]=pleasureCircuit[0];
  const [a,b]=pleasureCircuit[dir===1?1:pleasureCircuit.length-2];
  const {camera,motion,move}=trip(x,z,Math.atan2(a-x,z-b));
  // The horse now shortens its stride at sharp bends. Check the actual
  // circuit and road lock, allowing up to ten extra seconds per lap.
  move({quick:true});
  const road=motion.road.route;
  const frames=Math.ceil(road.length/1.1);
  for(let i=1;i<frames+100;i++) {
    move({quick:true});
    assert.equal(motion.road?.route===road,true,'Lost the lake road');
    assert.ok(motion.road.distance<road.radius,'Crossed the lake verge');
    if(i>frames-45 && Math.hypot(camera.x-x,camera.z-z)<1.2) break;
  }
  assert.ok(Math.hypot(camera.x-x,camera.z-z)<10,'Failed to complete the lake circuit');
  move({quick:true},15);
  const [u,v]=pleasureCircuit[dir===1?4:pleasureCircuit.length-5];
  assert.ok(Math.hypot(camera.x-u,camera.z-v)<10,'Left the circuit at the fork');
}

// An off-centre rider is guided in gradually. Releasing forward stops
// both the horse and the automatic turn, even before reaching the centre.
{
  const {camera,motion,move}=trip(-188.6,-532,0);
  move({},3);
  assert.ok(Math.hypot(camera.x+188.6,camera.z+532)<1);
  const {x,z,yaw}=camera;
  move({f:0},10);
  assert.deepEqual([camera.x,camera.z,camera.yaw,motion.pace],[x,z,yaw,0]);
  move({},30);
  assert.ok(Math.abs(camera.x+190)<.5 && camera.z< -545);
}

// On the open cart road, each override should match unassisted travel
// exactly, including when the previous frame was already guiding the rider.
for(const input of [{followRoads:false},{mounted:false},{survey:true},{turn:1},{r:-1},{f:-1}]) {
  const rider=trip(-188.6,-532,0);
  rider.move({},3);
  const {x,z,yaw}=rider.camera;
  const free=trip(x,z,yaw);
  free.motion.speed=rider.motion.speed;
  rider.move(input,5);
  free.move({...input,followRoads:false},5);
  for(const key of ['x','z','yaw']) assert.equal(rider.camera[key],free.camera[key]);
}

// Stay free alongside the road and when crossing it at right angles.
for(const [x,yaw] of [[-194,0],[-194,Math.PI/2]]) {
  const {camera,move}=trip(x,-538,yaw);
  move({},18);
  assert.equal(camera.yaw,yaw);
  if(yaw===Math.PI/2) assert.ok(camera.x> -187);
  else assert.equal(camera.x,x);
}
console.log('Road following, bridge, gate, forks, manual steering and mode changes passed.');

{
  const rider=trip(...onAvenue(70));
  rider.move({touch:true,r:.05});
  assert.ok(rider.motion.road);
  rider.move({touch:true,r:.25});
  assert.equal(rider.motion.road,null);
}
