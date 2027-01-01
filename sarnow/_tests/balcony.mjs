import assert from 'node:assert/strict';
import {planRoute} from '../src/mapRoutes.js';
import {palaceDestinations} from '../src/mapRooms.js';
import {palaceStep} from '../src/palaceAccess.js';
import {balconyFurniture} from '../src/loggiaPlan.js';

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
