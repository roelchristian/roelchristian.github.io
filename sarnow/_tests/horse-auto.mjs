import assert from 'node:assert/strict';
import test from 'node:test';
import {navigation,routeStep} from '../src/mapNav.js';
import {travel,eyeHeight} from '../src/travel.js';
import {ground} from '../src/estate.js';
import {approachRoads} from '../src/approach.js';

const avenue=approachRoads[0][0];
const rides=[
  ['stable junction',[120,-105.62],[88,-135]],
  ['station junction',[3987,-12944],[4018,-12913]],
  ['park bridge and ascent',avenue[0],avenue.at(-1)]
];

// Include the map's regular route trimming, even at an uneven frame rate.
// Begin at a gallop, already facing down the first leg.
function ride([x,z],[a,b],rates) {
  const camera={x,z,mounted:true,y:ground(x,z)+eyeHeight(true)},motion={speed:16};
  const nav=navigation(camera,{},{});
  nav.start({x:a,z:b,label:'Court'},true);
  const [u,v]=camera.mapRoute.points[1];
  camera.yaw=Math.atan2(u-x,z-v);
  let elapsed=0;
  for(let i=0;elapsed<35 && camera.mapRoute;i++) {
    const dt=1/rates[i%rates.length];
    elapsed+=dt;
    now+=dt*1000;
    const {x,z,yaw}=camera;
    const maxStep=routeStep(camera,dt,false,false,true);
    travel(camera,dt,{f:maxStep?1:0,maxStep,cornerSpeed:camera.mapRoute.cornerSpeed,
      mounted:true,galloping:true,still:true},motion);
    nav.refresh();
    const at=[x,z]+' at '+rates+' fps';
    assert.ok(Math.abs(yaw-camera.yaw)<=2.81*dt,'Abrupt turn at '+at);
    assert.ok(Math.abs(camera.y-ground(camera.x,camera.z)-eyeHeight(true))<.45,'Lost contact with road at '+at);
    if(Math.hypot(x-a,z-b)>4) {
      assert.ok(camera.mapRoute?.auto,'Lost automatic guidance at '+at);
      assert.ok(Math.hypot(camera.x-x,camera.z-z)>dt,'Interrupted stride at '+at);
    }
  }
  assert.ok(!camera.mapRoute && Math.hypot(camera.x-a,camera.z-b)<.17,'Missed destination');
  return elapsed;
}

let now=500;
for(const [label,from,to] of rides) test('Mounted auto route keeps moving in both directions — '+label,t=>{
  t.mock.method(performance,'now',()=>now);
  for(const [a,b] of [[from,to],[to,from]]) {
    const times=[[10],[60],[120],[60,24,30,15,60]].map(rates=>ride(a,b,rates));
    assert.ok(Math.max(...times)-Math.min(...times)<1,'Frame-dependent trip times '+times);
  }
});
