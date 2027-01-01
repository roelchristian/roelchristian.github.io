import assert from 'node:assert/strict';
import test from 'node:test';
import {views,canStand} from '../src/estate.js';
import {districtBoundary} from '../src/districtLand.js';
import {districtViews,districtBuildings} from '../src/districtVillages.js';
import {areas,areaTitle,matches,miniFrame,project,surveyOutline,visibleViews} from '../src/map.js';
import {planRoute} from '../src/mapRoutes.js';
import {nearestCarriageStop} from '../src/mapNav.js';
import {itinerary,stops} from '../src/planner.js';

test('Plate I fits the inset and regional sheet in both phone orientations',()=>{
  const bounds=areas.valley;
  assert.deepEqual(surveyOutline(),districtBoundary.slice(0,-1));
  for(const [w,h] of [[390,676],[844,278],[1024,748]]) {
    const scale=Math.min(w/bounds.width,h/bounds.height);
    const visible=visibleViews(bounds,w/scale,h/scale);
    for(const village of districtViews) {
      const i=views.indexOf(village);
      assert.ok(i>=0 && visible.includes(i));
      assert.equal(areaTitle(village,215),village.label);
      assert.equal(matches(village.slug)[0],i);
      const inset=miniFrame(village,bounds.width+80,86);
      for(const [x,z] of districtBoundary) {
        const [a,b]=project(x,z,bounds,scale);
        assert.ok(Math.abs(a)<w/2 && Math.abs(b)<h/2);
        const [u,v]=project(x,z,inset,inset.scale);
        assert.ok(Math.abs(u)<43 && v> -43 && v<22);
      }
    }
  }
});

test('Village destinations connect to the estate and expose actual journey lengths',()=>{
  for(const v of districtViews) {
    const stop=nearestCarriageStop(v);
    assert.equal(stop.label,v.label);
    const leg=itinerary(stops[0],v,'coach');
    assert.equal(stops[leg.to],stop);
    assert.ok(!leg.bearing && Number.isFinite(leg.minutes) && leg.minutes>0);
    assert.ok(leg.drive>=Math.hypot(v.x-stops[0].x,v.z-stops[0].z)-1 && leg.drive<24000);
    assert.ok(leg.onward<1);
    for(const mounted of [false,true]) {
      const route=planRoute({...views[0],mounted},v);
      assert.deepEqual(route.points.at(-1),[v.x,v.z]);
      assert.ok(!route.via && route.points.length>2);
      if(!mounted)continue;
      for(let i=1;i<route.points.length;i++) {
        const [x,z]=route.points[i-1],[u,w]=route.points[i];
        const n=Math.ceil(Math.hypot(x-u,z-w)/2);
        for(let j=1;j<=n;j++)assert.ok(canStand(x+(u-x)*j/n,z+(w-z)*j/n,true),v.slug+' segment '+i);
      }
    }
  }
});

import {coachSpan,carriagePoint} from '../src/carriage.js';
import {districtRoutes,districtBridges,districtRail,districtRivers} from '../src/districtPlan.js';
import {districtRailHeight,bridgeLevel,streamLevel} from '../src/districtLand.js';
import {ground,terrain} from '../src/estate.js';
test('All district coach connections are reversible, traversable and meet their pins',()=>{
  for(let j=7;j<stops.length;j++)for(let i=0;i<j;i++){
    const [a,b]=coachSpan(i,j);
    assert.deepEqual(coachSpan(j,i),[b,a]);
    for(const [s,k] of [[a,i],[b,j]]){
      const p=carriagePoint(s,1);
      assert.ok(Math.hypot(p.x-stops[k].x,p.z-stops[k].z)<1e-6);
    }
    for(let s=a;s<b;s+=6){
      const {x,z,heading}=carriagePoint(s,1);
      assert.ok(canStand(x,z,true),[i,j,x,z].join(','));
      assert.ok(Math.abs(Math.cos(heading-carriagePoint(s,-1).heading)+1)<1e-6);
    }
  }
});
test('Bridge decks sit above the channels and district approaches retain their grades',()=>{
  assert.equal(districtBridges.length,19); // Fourteen roads and five rail crossings.
  assert.equal(districtBridges.filter(b=>b.rail).length,5);
  assert.equal(districtBridges.filter(b=>b.rail && b.streamIndex===2).length,2);
  assert.ok(districtBridges.some(b=>!b.rail && b.streamIndex===7));
  for(const b of districtBridges){
    assert.equal(ground(b.x,b.z),bridgeLevel(b));
    assert.ok(terrain(b.x,b.z)<bridgeLevel(b)-1);
  }
  for(const [path] of districtRoutes)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],d=Math.hypot(u-x,v-z);
    assert.ok(Math.abs(ground(u,v)-ground(x,z))<.14*d);
  }
  for(const line of districtRail)for(const [x,z] of line)
    assert.ok(terrain(x,z)<districtRailHeight(x,z)+.08,[x,z].join(','));
});

test('District water, railway and foundations follow the surveyed ground',()=>{
  for(const [id,[line]] of districtRivers.entries())
    for(const [x,z] of line)assert.ok(streamLevel(id,x,z)-terrain(x,z)>.4);
  for(const line of districtRail)
    for(const [x,z] of line)assert.ok(terrain(x,z)<=districtRailHeight(x,z)+.01);
  for(const [x,z,w,d] of districtBuildings){
    const h=[-1,1].flatMap(i=>[-1,1].map(j=>terrain(x+i*w/2,z+j*d/2)));
    assert.ok(Math.max(...h)-Math.min(...h)<.75);
  }
});
