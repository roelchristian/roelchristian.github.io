import assert from 'node:assert/strict';
import test from 'node:test';
import {views} from '../src/estate.js';
import {districtViews} from '../src/districtVillages.js';
import {areas,matches,miniFrame,project,surveyPoint,travelSpan,areaTitle} from '../src/map.js';

test('Aerial filter finds every preset in all three languages',()=>{
  const ids=views.flatMap((v,i)=>v.aerial?[i]:[]);
  assert(ids.includes(4) && ids.includes(views.findIndex(v=>v.label==='Village survey')));
  assert(ids.some(i=>views[i].z < -10000));
  assert(ids.every(i=>areas.valley.ids.includes(i)));
  for(const name of ['Aerial','z lotu ptaka','Luftansicht']) assert.deepEqual(matches(name),ids);
});
test('Projected survey taps follow the sheet and reject its unsurveyed corners',()=>{
  for(const scale of [.025,.34,2.5]) {
    const viewport={...areas.valley,scale};
    for(const v of districtViews) {
      const p=surveyPoint(viewport,...project(v.x,v.z,viewport,scale));
      assert(Math.hypot(p.x-v.x,p.z-v.z)<1e-8);
      assert.equal(areaTitle(p,480),v.label);
    }
    assert.equal(surveyPoint(viewport,...project(0,3400,viewport,scale)),null);
  }
});
test('Automatic aerial inset widens with altitude and stays centred',()=>{
  const camera={x:3200,z:-12900};
  let before=0;
  for(const agl of [75,150,260,500,1000]) {
    const span=travelSpan({...camera,agl},true);
    assert(span>before);
    const frame=miniFrame(camera,span,92);
    assert.equal(frame.x,camera.x);
    assert.equal(frame.z,camera.z);
    before=span;
  }
  assert.equal(travelSpan(camera,true),1150);
});
