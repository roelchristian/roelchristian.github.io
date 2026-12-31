import assert from 'node:assert/strict';
import test from 'node:test';
import {areaTitle} from '../src/map.js';
import {planRoute} from '../src/mapRoutes.js';
import {districtViews} from '../src/districtVillages.js';
import {districtRoutes,czertyzSites} from '../src/districtPlan.js';
import {forester} from '../src/czertyz.js';
import {placeText} from '../src/placeText.js';

test('Czertyż inset titles follow the forest, ridge and cottage without replacing regional or village names',()=>{
  for(const [name,[x,z]] of [['Nad Kińskim',czertyzSites.nadKinskim],['Hołoka',czertyzSites.holoka],
    ['Czertyż',[-2560,-2920]],['Forester’s cottage',forester]]) {
    assert.equal(areaTitle({x,z},215),name);
    assert.equal(areaTitle({x,z},4600),'Regional');
  }
  assert.deepEqual(placeText['Forester’s cottage'],['Leśniczówka','Forsthaus']);
  for(const v of districtViews)assert.equal(areaTitle(v,215),v.label);
});

test('Walking and ridden map guidance use the forest lane and the same Sambor highway fork in either direction',()=>{
  const [a,b]=['niedzwiedza','bronica'].map(slug=>districtViews.find(v=>v.slug===slug));
  const [lane]=districtRoutes[7];
  for(const [start,end] of [[a,b],[b,a]]) for(const mounted of [true,false]){
    const {points,via}=planRoute({...start,mounted},end);
    assert.ok(!via);
    assert.deepEqual(points.at(-1),[end.x,end.z]);
    for(const [x,z] of [czertyzSites.nadKinskim,lane[Math.floor(lane.length/2)],lane.at(-1)])
      assert.ok(points.some(([u,v])=>Math.hypot(x-u,z-v)<15),[x,z,mounted,start.slug].join(','));
  }
});
