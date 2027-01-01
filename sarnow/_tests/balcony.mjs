import assert from 'node:assert/strict';
import {planRoute} from '../src/mapRoutes.js';
import {palaceDestinations} from '../src/mapRooms.js';
import {palaceStep} from '../src/palaceAccess.js';
import {balconyFurniture,readingGroup} from '../src/loggiaPlan.js';

const room=label=>palaceDestinations.find(r=>r.label===label);
function check(points,free,step=.10) {
  assert(points.length>=2);
  for(let i=1;i<points.length;i++) {
    const [x,z]=points[i-1],[u,v]=points[i];
    const n=Math.ceil(Math.hypot(u-x,v-z)/step);
    for(let j=1;j<=n;j++) {
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
      assert(free(a,b),'Blocked route at '+[a,b]);
    }
  }
}
for(const sign of [-1,1]){
  const balcony=room(sign<0?'North balcony':'South balcony');
  assert.equal(balcony.yaw,Math.PI);
  const hall=room('Great saloon'),walker={...hall};
  const free=(x,z)=>palaceStep(walker,x,z) && walker.palaceRise===hall.palaceRise;
  for(const [from,to] of [[hall,balcony],[balcony,hall]]){
    const route=planRoute(from,to);
    assert.equal(route.via,null);
    check(route.points,free,.04);
    assert.deepEqual(route.points.at(-1),[to.x,to.z]);
  }
  const walk=[[50.48,-1],[50.48,3.45],[53.4,3.45],[54.48,5.8],[63.6,5.8],
    [63.6,4],[64.78,4]].map(([x,z])=>[x*sign,z]);
  check(walk,free);
  check(walk.reverse(),free);
  for(const [x,z] of [...balconyFurniture,[59,6.1],[65.2,4],[50.48,4.22],[51.2,2.67]])
    assert(!free(x*sign,z));
}

import {travel,eyeHeight} from '../src/travel.js';
import {palaceFloor} from '../src/palaceThresholds.js';
for(const sign of [-1,1]){
  const camera={...room(sign<0?'North balcony':'South balcony'),x:50.48*sign,z:-1};
  camera.y=palaceFloor+camera.palaceRise+eyeHeight(false);
  for(const [x,z] of [[50.48,3.45],[63.5,3.95],[63.5,5.7],[63.5,3.95],[50.48,3.45],[50.48,-1]]){
    const motion={};
    const distance=()=>Math.hypot(camera.x-x*sign,camera.z-z);
    for(let i=0;i<600 && distance()>.08;i++){
      camera.yaw=Math.atan2(x*sign-camera.x,camera.z-z);
      travel(camera,1/30,{f:1},motion);
    }
    assert(distance()<.09,'Blocked at '+[camera.x,camera.z]);
    assert(camera.inPalace && camera.palaceRise===room('Great saloon').palaceRise);
  }
}

import {upperDoors,doorAngle,doorMotion} from '../src/palaceDoors.js';
const shut=upperDoors.find(d=>d.s===50 && d.e===.5);
assert(shut?.locked && shut.hinges.length===2);
const walker={...room('South balcony')};
for(const side of [-1,1]){
  const motion=doorMotion();
  for(const distance of [1,.5,.32,.1,0]){
    const z=-11.5+side*distance;
    for(const still of [false,true])assert.equal(doorAngle(shut,50,z,still),0);
    assert(!motion(50,z,shut.rise).has(shut));
  }
  assert(palaceStep(walker,50,-11.5+side*.45));
  for(let x=49.31;x<=50.69;x+=.05)assert(!palaceStep(walker,x,-11.5+side*.08));
}
const passage=[[54.2,-4],[52,-3.95],[50.48,-3.95],[50.48,3.45]];
check(passage,(x,z)=>palaceStep(walker,x,z),.04);
check(passage.reverse(),(x,z)=>palaceStep(walker,x,z),.04);
for(const [x,z] of readingGroup){
  assert(!palaceStep(walker,x,z),'South wicker group must block the walk');
  assert(palaceStep(walker,-x,z),'North balcony remains clear');
}
for(const [x,z] of [[48.57,.87],[51.62,-8.7]])assert(!palaceStep(walker,x,z));
check([[50,-11],[50,-4],[50.48,-3.95],[50.48,3.45]],(x,z)=>palaceStep(walker,x,z),.04);
