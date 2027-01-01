import assert from 'node:assert/strict';
import {canStand,ground,terrain,views,wadeDepth,wadeLimit} from '../src/estate.js';
import {eyeHeight,travel,ridingRate} from '../src/travel.js';
import {walkingPads} from '../src/pads.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} differs from ${b}`);
function trip(x=0,z=38,yaw=0) {
  const camera={x,z,yaw,y:ground(x,z)+eyeHeight(false)},motion={};
  function move(input,frames=10,dt=.1) {
    for(let i=0;i<frames;i++) travel(camera,dt,input,motion);
  }
  return {camera,motion,move};
}

for(const [input,speed] of [[{},2.65],[{touch:true},4.4],[{quick:true},8.5]]) {
  // Use the width of the axial gravel for diagonal speed checks.
  const {camera,move}=trip(-3,94);
  move({f:1,r:1,...input});
  near(Math.hypot(camera.x+3,camera.z-94),speed);
}
{
  // Exercise the same pace state on the left pad and the keyboard.
  const element=()=>({style:{},dataset:{},firstChild:{style:{}},
    classList:{toggle(){}},setAttribute(){},append(){}});
  const nodes={};
  globalThis.document={addEventListener(){},createElement:element,querySelector:key=>nodes[key]??=element()};
  const viewer={},pads=walkingPads(viewer);
  pads.setMounted(false);
  const hub=nodes['#move .hub'];
  function check(index) {
    const state=pads.read(.1);
    assert.equal(state.footPace,index);
    assert.equal(state.quick,index===4);
    assert.equal(state.galloping,false);
    assert.equal(nodes['#move span'].textContent,['Stroll','Walk','Brisk','Jog','Run'][index]);
    for(const touch of [false,true]) {
      const {camera,move}=trip(-3,94);
      move({f:1,r:1,touch,...state});
      near(Math.hypot(camera.x+3,camera.z-94),[1.35,touch?4.4:2.65,5.1,6.6,8.5][index]);
    }
  }
  check(1);
  for(const index of [2,3,4,0,1]) {hub.onclick();check(index);}
  pads.setVisible(false);
  for(const index of [0,0]) {pads.changeFootPace(-1);check(index);}
  for(const index of [1,2,3,4,4]) {pads.changeFootPace(1);check(index);}
  pads.changeFootPace(-1);
  pads.setShift(true,100);
  check(4);
  pads.setShift(false);
  check(3);
  pads.setVisible(true);
  pads.setMounted(true);
  pads.changeFootPace(-1);
  assert.equal(nodes['#move span'].textContent,'Walk');
  assert.equal(pads.read(.1).walking,true);
  pads.changeFootPace(1);
  assert.equal(nodes['#move span'].textContent,'Trot');
  assert.equal(pads.read(.1).quick,false);
  hub.onclick();
  assert.equal(nodes['#move span'].textContent,'Canter');
  hub.onclick();
  assert.equal(pads.read(.1).galloping,true);
  pads.setMounted(false);
  check(3);
  pads.setMounted(false,true);
  assert.equal(hub.disabled,false);
  pads.changeFootPace(-1);
  assert.equal(viewer.flightSpeed,30);
  hub.onclick();
  assert.equal(viewer.flightSpeed,75);
  pads.setMounted(false);
  check(3);
  delete globalThis.document;
}
const ride={mounted:true,f:1},fast={...ride,quick:true};
{
  const {camera,move}=trip(0,94);
  move({...ride,walking:true},4);
  const start=camera.z;
  move({...ride,walking:true});
  near(start-camera.z,1.8);
}
{
  const {camera,move,motion}=trip(0,46);
  move({mounted:true},1);
  const floor=ground(0,46);
  assert.ok(camera.y>floor+1.69 && camera.y<floor+2.52);
  move({mounted:true});
  near(camera.y,floor+2.52);
  near(camera.z,46);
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
  const {x,y,z}=camera;
  move({...fast,survey:true});
  near(camera.z,z-75);
  near(camera.y-terrain(camera.x,camera.z),y-terrain(x,z));
  near(motion.pace,0);
}
{
  // Cross the gate from the village road. Hit the thin terrace rail at speed.
  const gate=trip(-482,-35.5,Math.PI/2);
  gate.move(fast,20);
  assert.ok(gate.camera.x> -464);
  const {camera,move,motion}=trip(46.6,29); // Clear of the peony border.
  move(fast,24);
  assert.ok(camera.z>19.90 && camera.z<20.1 && canStand(camera.x,camera.z));
  near(motion.pace,0);
  const wall=trip(0,23);
  wall.move(fast,20);
  assert.ok(wall.camera.z>20.51 && wall.camera.z<20.75);
  wall.move({...fast,f:-1});
  assert.ok(wall.camera.z>22.2);
}
console.log('Foot and riding speeds, mounting, reduced motion, survey, gate and rail passed.');

// Steer around the basin in both directions, without touching the coping
// or the hedges. Use the actual movement routine, including head clearance.
for(const mounted of [false,true]) for(const direction of [-1,1]) {
  const radius=7.05, speed=mounted?5.5:2.65, steps=360;
  const da=2*Math.PI/steps;
  const {camera,motion,move}=trip(radius,54);
  motion.speed=speed;
  for(let i=0;i<steps;i++) {
    camera.yaw=(direction>0?Math.PI:0)+direction*(i+.5)*da;
    move({mounted,f:1},1,2*radius*Math.sin(da/2)/speed);
    near(Math.hypot(camera.x,camera.z-54),radius);
  }
  near(camera.x,radius);
  near(camera.z,54);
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
// The two diagonal rails stop a gallop on the way to the loggias.
// Start on the gravel between the fan beds and the diagonal rails.
for(const x of [-60,60]) for(const fps of [10,30,60]) {
  assert.ok(!canStand(x,39,true) && canStand(x,31.6,true));
  const {camera,move,motion}=trip(x,31.6);
  motion.speed=16;
  move(gallop,fps*2,1/fps);
  assert.ok(camera.z>27.15 && camera.z<27.20 && canStand(x,camera.z-1.28,true));
  near(motion.pace,0);
}
// Reach the terrace at full speed, even on a slow frame.
{
  const {camera,move,motion}=trip(46.6,29); // Clear of the peony border.
  motion.speed=16;
  move(gallop,9);
  assert.ok(camera.z>19.90 && camera.z<20.1 && canStand(camera.x,camera.z));
  near(motion.speed,0);
}
console.log('Gallop, acceleration, reduced motion, pace changes and collision at speed passed.');

// Each natural channel, including the lower reach below the lake datum.
// Cross with no bridge and keep the walker on the original bank.
import {bridges} from '../src/waterways.js';
// The old ford lies in the lily pool. Test deep-water refusal here and the natural ford upstream.
assert.ok(wadeDepth(-110,704)>wadeLimit && !canStand(-110,704,true));
for(const [x,z,yaw] of [[-646,-143,Math.PI/2],[-528,159,Math.PI/2],
  [-458,247,Math.PI],[-132,756,Math.PI/2],[566,624,Math.PI]]) {
  const walker=trip(x,z,yaw), rider=trip(x,z,yaw);
  walker.move({f:1,quick:true},45);
  const {camera,move,motion}=rider;
  let deepest=0;
  for(let frame=0;frame<65;frame++) {
    move(gallop,1);
    if(motion.wading) {
      assert.ok(motion.speed<=1.9 && !motion.tooDeep,[x,z,frame,motion.speed,motion.tooDeep].join());
      assert.ok(!canStand(camera.x,camera.z) && canStand(camera.x,camera.z,true));
      deepest=Math.max(deepest,motion.depth);
    }
  }
  assert.ok(deepest>.45 && deepest<=wadeLimit);
  assert.ok(!motion.wading && motion.speed>1.9);
  assert.ok(Math.hypot(camera.x-x,camera.z-z)>15);
  assert.ok(Math.hypot(walker.camera.x-x,walker.camera.z-z)<9);
}
for(const fps of [10,60]) {
  const {camera,move,motion}=trip(-3,314,Math.PI);
  motion.speed=16;
  move(gallop,fps*6,1/fps);
  assert.ok(motion.wading && motion.tooDeep && motion.depth>0);
  near(motion.pace,0);
  const stop=camera.z;
  move(gallop,fps,1/fps);
  near(camera.z,stop);
  move({...ride,f:-1},fps*4,1/fps);
  assert.ok(!motion.wading && canStand(camera.x,camera.z));
}
// The open lake, side steps, backing up, raised structures and the mill works.
assert.ok(!canStand(0,410,true) && !canStand(-3,330,true));
for(const [yaw,f,r] of [[0,-1,0],[Math.PI/2,0,1]]) {
  const {camera,move,motion}=trip(-3,314,yaw);
  move({mounted:true,f,r},120);
  assert.ok(motion.wading && motion.depth<=wadeLimit && camera.z<326);
}
for(const [i,[x,z,u,v,w]] of bridges.entries()) {
  assert.equal(wadeDepth(x,z),null);
  const rail=i===1?3.575:w/2;
  assert.ok(canStand(x,z,true) && !canStand(x-v*rail,z+u*rail,true));
  if(i===0 || i===3) assert.ok(!canStand(x-v*3.15,z+u*3.15,true));
}
assert.ok(!canStand(-450,230.33,true));
for(const [x,z] of [[0,335],[5,341],[-442.73,232.58]]) assert.equal(wadeDepth(x,z),null);
console.log('Horse fords, pedestrian banks, lake depth, retreats, crossings and mill works passed.');

// The old off-axis landing is now open water beside the straight pier.
assert(wadeDepth(-9,335)>0 && wadeDepth(-9,335)<wadeLimit);
assert(wadeDepth(-9,340)>wadeLimit);
assert(wadeDepth(5,321)>0 && wadeDepth(5,321)<wadeLimit);

// Just above and below the former 10 cm threshold the saddle should move
// proportionately, with the same response over a slow frame or three fast ones.
{
  function response(gap,frames) {
    const {camera,move}=trip();
    const target=ground(camera.x,camera.z)+eyeHeight(true);
    camera.y=target-gap;
    move({mounted:true},frames,.05/frames);
    return (target-camera.y)/gap;
  }
  for(const direction of [1,-1]) {
    const below=response(direction*.099,1);
    assert.ok(below>0 && below<1);
    near(below,response(direction*.101,1));
    near(below,response(direction*.101,3));
  }
}
{
  const {camera,move}=trip();
  move({mounted:true},1,1/60);
  const y=ground(0,94)+eyeHeight(true);
  Object.assign(camera,{z:94,y});
  move({mounted:true},1,1/60);
  near(camera.y,y);
}

// Time compression eases across short straight survey marks before a bend.
{
  for(const hz of [10,30,60,120]) {
    const camera={x:0,z:0};
    const route={rate:8,effectiveRate:8,points:[[0,0],[40,0],[60,0],[60,100]]};
    while(camera.x<60) {
      const rate=ridingRate(camera,route,1/hz);
      assert.ok(rate<=route.effectiveRate && rate>=1);
      assert.ok(route.effectiveRate-rate<=16/hz);
      if(camera.x>=50) assert.equal(rate,1);
      route.effectiveRate=rate;
      camera.x+=16*rate/hz;
      if(camera.x>=40 && route.points.length===4) route.points.shift();
    }
    route.points.shift();
    assert.ok(Math.abs(ridingRate(camera,route,1/hz)-1-8/hz)<1e-8);
  }
}
