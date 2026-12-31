import assert from 'node:assert/strict';
import {views,terrain} from '../src/estate.js';
import {districtEdge,districtBoundary} from '../src/districtLand.js';
import {travel} from '../src/travel.js';
import {position,resumePosition} from '../src/tourState.js';
import {changeFlightSpeed} from '../src/flight.js';

const c={...views.find(v=>v.label==='Survey'),agl:180,boats:[],yaw:0};
const move=(dt,f=0,r=0)=>travel(c,dt,{f,r,survey:true},{});
for(const speed of [10,30,75,180]) {
  c.flightSpeed=speed;
  const {x,z}=c;
  move(1,1,1);
  assert.ok(Math.abs(Math.hypot(c.x-x,c.z-z)-speed)<1e-8);
  assert.equal(c.y,terrain(c.x,c.z)+180);
}
changeFlightSpeed(c,1);
assert.equal(c.flightSpeed,180);
changeFlightSpeed(c,1,true);
assert.equal(c.flightSpeed,10);
for(const lift of [-1,1]) {
  c.lift=lift;
  for(let i=0;i<250;i++) move(.1);
  assert.equal(c.agl,lift<0?75:1000);
}
c.lift=0;
c.flightSpeed=180;
// Head outwards and obliquely along every edge, then reload there.
for(let i=1;i<districtBoundary.length;i++) {
  const [x,z]=districtBoundary[i-1],[a,b]=districtBoundary[i];
  const yaw=Math.atan2(a-x,z-b);
  Object.assign(c,{x:(a+x)/2,z:(b+z)/2,yaw:yaw-Math.PI/2});
  const side=districtEdge(c.x+Math.sin(c.yaw),c.z-Math.cos(c.yaw))>0?1:-1;
  c.x+=side*Math.sin(c.yaw);c.z-=side*Math.cos(c.yaw);
  const before={...c};
  move(.1,-side,1);
  assert.ok(districtEdge(c.x,c.z)>0);
  assert.ok(Math.hypot(c.x-before.x,c.z-before.z)>10);
  const saved=position(c,false,true);
  const restored=resumePosition(JSON.parse(JSON.stringify(saved)));
  for(const key of ['x','y','z','agl','flightSpeed']) assert.equal(restored[key],c[key]);
  const invalid=resumePosition({...saved,agl:1e15,flightSpeed:1e6});
  assert.equal(invalid.agl,1000);
  assert.equal(invalid.flightSpeed,75);
}
