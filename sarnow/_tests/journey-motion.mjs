import assert from 'node:assert/strict';
import test from 'node:test';
import {views,ground} from '../src/estate.js';
import {navigation,routeStep} from '../src/mapNav.js';
import {travel,eyeHeight} from '../src/travel.js';

const court=views.find(v=>v.label==='Court');
const station=views.find(v=>v.slug==='station');
for(const mounted of [false,true]) {
  test((mounted?'Riding':'Walking')+' between the court and Drohobycz station survives minimap updates',()=>{
    const camera={...court,mounted,y:ground(court.x,court.z)+eyeHeight(mounted)};
    const events=new EventTarget(),nav=navigation(camera,{}, {},events),motion={};
    const clock=globalThis.performance;
    let now=1000,arrivals=0;
    events.addEventListener('routearrival',()=>arrivals++);
    globalThis.performance={now:()=>now};
    try {
      for(const target of [station,court]) {
        nav.start(target,true);
        const route=camera.mapRoute;
        assert.ok(route.points.length>2);
        route.paused=true;
        const yaw=camera.yaw;
        assert.equal(routeStep(camera,.05,false,false),0);
        assert.equal(camera.yaw,yaw);
        route.paused=false;
        // A refresh can splice the next waypoint just before routeStep sees
        // it. The previous distance must never trigger a false stall.
        for(let frame=0;frame<5000 && camera.mapRoute;frame++) {
          now+=60;
          for(let sub=0;sub<8 && camera.mapRoute.points.length>1;sub++) {
            const remaining=routeStep(camera,.06,false,false);
            travel(camera,.06,{f:remaining?1:0,maxStep:remaining,mounted,
              galloping:mounted,footPace:4,still:true},motion);
          }
          nav.refresh();
          if(camera.mapRoute && !camera.mapRoute.auto && camera.mapRoute.points.length>1)
            assert.fail('Unexpected halt at '+camera.x+', '+camera.z);
        }
        assert.ok(Math.hypot(camera.x-target.x,camera.z-target.z)<.17);
        assert.equal(camera.mapRoute,null);
        assert.equal(camera.journeyMetres,0);
      }
      assert.equal(arrivals,2);
    } finally {
      globalThis.performance=clock;
    }
  });
}
