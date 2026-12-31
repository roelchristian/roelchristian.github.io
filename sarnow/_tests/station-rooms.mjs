import test from 'node:test';
import assert from 'node:assert/strict';
import {X,Z,stationBlocked,fittings,depthScale} from '../src/stationPlan.js';
import {stationDetail} from '../src/station.js';
import {localMesh} from '../src/mesh.js';

test('Open parcels passage, through waiting room and platform clearance',()=>{
  const blocked=(x,z)=>stationBlocked(X+x,Z+z,false);
  for(const [x,z] of fittings)assert.ok(blocked(x,Math.abs(z)<7.5?z*depthScale:z));
  for(let i=0;i<=200;i++){
    const t=i/200;
    assert.ok(!blocked(-17*t,(6.51*depthScale)));
    assert.ok(!blocked(-15,(6.51*depthScale)-10*depthScale*t));
    assert.ok(!blocked(12.35,10-21*t));
    assert.ok(!blocked(12.35*t,0));
    assert.ok(!blocked(27*t,-13));
  }
  assert.ok(blocked(20,-16.18));
  assert.ok(blocked(0,-19.5));
});
test('Station ornament and goods siding use finite local meshes',()=>{
  for(const i of [134,135]){
    const {count,xyz}=localMesh(()=>stationDetail(i)).data;
    assert.ok(count>0);
    for(let k=0;k<count*5;k+=5)assert.ok(Number.isFinite(xyz[k]+xyz[k+1]+xyz[k+2]));
  }
});

import {navigation,routeStep} from '../src/mapNav.js';
import {travel} from '../src/travel.js';
import {ground} from '../src/estate.js';
import {stationViews} from '../src/stationPlan.js';

test('Walk between the forecourt, rooms, island and train in both directions',t=>{
  let now=500;
  t.mock.method(performance,'now',()=>now);
  const rooms=stationViews.filter(v=>v.stationRoom);
  const island=rooms.find(v=>v.slug==='island-platform');
  const pairs=rooms.map(v=>[stationViews[0],v]);
  for(const v of stationViews.filter(v=>v.train))pairs.push([island,v]);
  for(const [a,b] of pairs)for(const [start,target] of [[a,b],[b,a]]){
    const camera={...start,y:ground(start.x,start.z)+1.69},motion={};
    const nav=navigation(camera,{},{});
    nav.start(target,true);
    for(let k=0;k<3000&&camera.mapRoute;k++){
      now+=50;
      const maxStep=routeStep(camera,.05,false,false);
      travel(camera,.05,{f:maxStep?1:0,maxStep,mounted:false,galloping:true,still:true},motion);
      nav.refresh();
    }
    assert.ok(!camera.mapRoute&&Math.hypot(camera.x-target.x,camera.z-target.z)<.17,
      start.slug+' to '+target.slug+' stopped at '+[camera.x-X,camera.z-Z]);
  }
});

import {workRooms,stationLots,cabStand,columns} from '../src/stationPlan.js';
import {canStand} from '../src/estate.js';
test('Station outbuildings agree with the map, doorways and working benches',()=>{
  for(const [x,z,w,d] of workRooms){
    assert.ok(stationLots.some(l=>l.x===X+x&&l.z===Z+z&&l.w===w&&l.d===d));
    for(let v=z;v<22;v+=.15)assert.ok(canStand(X+x,Z+v));
    for(const u of [-1.5,1.5])assert.ok(!canStand(X+x+u,Z+z+d/2));
    assert.ok(!canStand(X+x,Z+z-d/2+.65));
  }
  for(const [x,z] of [cabStand.pump,cabStand.trough,cabStand.hitch,...cabStand.beds])
    assert.ok(stationBlocked(X+x,Z+z,false));
  for(let x=-44;x<=44;x+=.25)assert.ok(canStand(X+x,Z+22,true));
  for(const [x,z] of columns)if(z<0)assert.ok(Math.abs(x)<14);
  for(const x of [-28,-21,21,28])assert.ok(canStand(X+x,Z-14.8));
});
