import assert from 'node:assert/strict';
import {navigation,routeStep} from '../src/mapNav.js';
import {travel} from '../src/travel.js';
import {views} from '../src/estate.js';
import {palaceDestinations} from '../src/mapRooms.js';

let now=500;
globalThis.performance={now:()=>now};
const room=name=>palaceDestinations.find(r=>r.label===name);
for(const [from,to,mounted] of [[views[1],views[17],false],[views[1],views[17],true],
  [room('Map room'),room('Family archive'),false],[room('Entrance hall'),room('Józef’s bedroom'),false]]) {
  const camera={...from,mounted,y:2,yaw:2.4},motion={phase:0},stop={};
  const nav=navigation(camera,{},stop);
  nav.start(to);
  assert.equal(routeStep(camera,.05,false,false),0);
  nav.start(to,true);
  assert.equal(routeStep(camera,.05,false,true),0);
  assert.equal(camera.yaw,2.4);
  assert.equal(routeStep(camera,.05,true,false),0);
  assert.equal(camera.mapRoute.auto,false);
  nav.start(to,true);
  for(let i=0;i<30000 && camera.mapRoute;i++) {
    now+=50;
    const maxStep=routeStep(camera,.05,false,false);
    travel(camera,.05,{f:maxStep?1:0,maxStep,mounted,galloping:true,still:true},motion);
    nav.refresh();
    if(camera.mapRoute && !camera.mapRoute.auto && camera.mapRoute.points.length>1) break;
  }
  assert.ok(Math.hypot(camera.x-to.x,camera.z-to.z)<.17,from.label+' to '+to.label);
  assert.ok(!camera.mapRoute);
  assert.ok(stop.hidden);
}

// A blocked leg gives control back without dropping the destination.
const camera={x:0,z:0,yaw:0,mapRoute:{auto:true,points:[[0,0],[0,-5]]}};
for(let i=0;i<30;i++) routeStep(camera,.05,false,false);
assert.equal(camera.mapRoute.auto,false);
assert.equal(camera.mapRoute.points.length,2);
