import test from 'node:test';
import assert from 'node:assert/strict';
import {boardingRadius,stages,carriagePoint} from '../src/carriage.js';
import {navigation,nearestCarriageStop,routeStep} from '../src/mapNav.js';

test('the carriage selector routes to each boarding point without changing the traveller’s position or pace',()=>{
  for(const mounted of [true,false]) for(const [i,s] of stages.entries()) {
    const {x,z}=carriagePoint(s,1);
    const camera={...carriagePoint(s+(i?-65:65),1),mounted};
    const start={...camera};
    const events=new EventTarget(),status={},stop={};
    const nav=navigation(camera,status,stop,events);
    let arrivals=0;
    events.addEventListener('sarnowcarriagearrival',()=>arrivals++);
    nav.start({x,z,label:'Previous route'},true);
    events.dispatchEvent(new Event('sarnowcarriagestop'));
    const route=camera.mapRoute;
    assert.equal(route.auto,false);
    assert.equal(route.mode,mounted?'ride':'walk');
    assert.equal(route.target,nearestCarriageStop(camera));
    assert.ok(route.target.carriageStop);
    assert.deepEqual(route.points.at(-1),[x,z]);
    assert.deepEqual([camera.x,camera.z],[start.x,start.z]);
    assert.match(status.textContent,/Carriage/);
    assert.equal(arrivals,0);
    Object.assign(camera,{x,z:z+boardingRadius-.1});
    // Restart the route at a fresh timestamp without waiting on the minimap timer.
    nav.start(route.target);
    nav.refresh();
    nav.refresh();
    assert.equal(arrivals,1);
    assert.equal(camera.mapRoute,null);
    assert.ok(status.hidden && stop.hidden);
  }
});

test('switching to horseback preserves automatic navigation and boarding clears old directions',()=>{
  const camera={...carriagePoint(90,1),mounted:false};
  const events=new EventTarget(),status={},stop={};
  const nav=navigation(camera,status,stop,events);
  nav.start(nearestCarriageStop(camera),true);
  assert.equal(camera.mapRoute.auto,true);
  camera.mounted=true;
  assert.equal(routeStep(camera,.1,false,false),0);
  assert.equal(camera.mapRoute.auto,true);
  nav.refresh();
  assert.equal(camera.mapRoute.mode,'ride');
  assert.equal(camera.mapRoute.auto,true);
  camera.carriage={};
  nav.refresh();
  assert.equal(camera.mapRoute,null);
  assert.ok(status.hidden && stop.hidden);
  events.dispatchEvent(new Event('sarnowcarriagestop'));
  assert.equal(camera.mapRoute,null);
});
