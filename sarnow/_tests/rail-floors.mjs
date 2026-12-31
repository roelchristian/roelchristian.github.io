import test from 'node:test';
import assert from 'node:assert/strict';
import {railViews,railSurface,flights} from '../src/railFloors.js';
import {X,Y,Z,stationViews} from '../src/stationPlan.js';
import {navigation,routeStep} from '../src/mapNav.js';
import {travel} from '../src/travel.js';
import {position,resumePosition} from '../src/tourState.js';

for(const v of railViews)test(v.slug+' outbound, return and resume',t=>{
  let now=500;
  t.mock.method(performance,'now',()=>now);
  for(const [start,target] of [[stationViews[0],v],[v,stationViews[0]]]){
    const camera={...start,y:Y+(start.railRise||0)+1.69,boats:[],palaceRise:0},motion={};
    const nav=navigation(camera,{},{});
    nav.start(target,true);
    assert.ok(camera.mapRoute.auto,'no route from '+start.slug);
    for(let k=0;k<3000&&camera.mapRoute;k++){
      now+=50;
      const maxStep=routeStep(camera,.05,false,false);
      travel(camera,.05,{f:maxStep?1:0,maxStep,mounted:false,galloping:true,still:true},motion);
      nav.refresh();
    }
    assert.ok(!camera.mapRoute&&Math.hypot(camera.x-target.x,camera.z-target.z)<.17,
      start.slug+' to '+target.slug+' stopped at '+[camera.x-X,camera.z-Z,camera.railRise]);
    assert.ok(Math.abs((camera.railRise||0)-(target.railRise||0))<.01);
    const saved=resumePosition(position(camera,false,false));
    assert.ok(saved&&saved.railRise===(camera.railRise||0));
  }
});
test('Flight edges and halfway saves',()=>{
  for(const f of flights){
    const x=X+f.x,z=Z+(f.a+f.b)/2,railRise=(f.lo+f.hi)/2;
    assert.equal(railSurface(x+f.w/2,z,railRise),false);
    const state=position({...stationViews[0],x,z,railRise,boats:[],palaceRise:0},false,false);
    assert.equal(resumePosition(state).railRise,railRise);
  }
});
