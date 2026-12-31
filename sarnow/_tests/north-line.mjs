import {test} from 'node:test';
import assert from 'node:assert/strict';
import {districtRail,districtBridges,districtRoutes,districtRivers,districtSites,northForecourts,northSites} from '../src/districtPlan.js';
import {districtInside,districtRailHeight,streamLevel,bridgeLevel} from '../src/districtLand.js';
import {throughRail} from '../src/regionPlan.js';
import {northStationViews} from '../src/northStations.js';

const distance=([x,z],[a,b])=>Math.hypot(x-a,z-b);
const line=districtRail[0],stops=[[-5100,-15100],[-10500,-2750]];
test('Northern tangents retain the Drohobycz throat and the 13 and 29 km station chainages',()=>{
  const path=[];
  for(let x=4020;x>2620;x-=10)path.push([x,throughRail(x)]);
  assert.deepEqual(line[0],[2620,throughRail(2620)]);
  path.push(...line);
  let length=0;
  const km=[];
  for(let i=1;i<path.length;i++){
    const a=path[i-1],p=path[i],d=distance(a,p);
    length+=d;
    for(const [k,stop] of stops.entries()){
      if(distance(stop,p)<.01)km.push(length/1000);
      if(distance(stop,p)<400)assert.equal(p[1-k],stop[1-k]);
    }
  }
  assert.deepEqual(km.map(x=>Math.round(x*10)/10),[13,29]);
  assert.ok(line.every(p=>distance(p,districtSites.bronica)>4000));
});

test('No tight reverse curves, broken rails, excessive grades or excursions outside the sheet',()=>{
  for(let i=1;i<line.length;i++){
    const a=line[i-1],p=line[i],d=distance(a,p);
    assert.ok(d>0&&d<25,p.join(','));
    assert.ok(districtInside(...p),p.join(','));
    assert.ok(Math.abs(districtRailHeight(...a)-districtRailHeight(...p))<=.012*d,p.join(','));
    if(i<2)continue;
    const b=line[i-2];
    const cross=(a[0]-b[0])*(p[1]-a[1])-(a[1]-b[1])*(p[0]-a[0]);
    const radius=distance(b,p)*distance(a,b)*d/(2*Math.abs(cross));
    assert.ok(radius>300,'curve radius '+radius+' near '+p);
  }
});

test('Both stations have road frontage and all northern village junctions share the same road network',()=>{
  const connected=new Set([String(districtSites.bronica)]);
  const roads=districtRoutes.map(([line])=>line.map(String));
  for(let i=0;i<roads.length;i++)for(const path of roads)if(path.some(k=>connected.has(k)))
    for(const k of path)connected.add(k);
  for(const p of [...Object.values(northForecourts),...Object.values(northSites)])assert.ok(connected.has(String(p)),p.join(','));
  for(const stop of stops){
    const point=Object.values(northForecourts).find(p=>distance(p,stop)===60);
    assert.ok(point);
    assert.ok(northStationViews.some(({x,z})=>distance(point,[x,z])<15));
  }
});

test('Road and railway decks span each northern stream with freeboard above ordinary water',()=>{
  for(const reach of [4,5]){
    const [,width]=districtRivers[reach];
    for(const rail of [false,true]){
      const decks=districtBridges.filter(b=>b.streamIndex===reach&&b.rail===rail&&b.x< -3000);
      assert.equal(decks.length,rail||reach===5?1:3);
      for(const b of decks){
        assert.ok(b.length>=width+8);
        assert.ok(bridgeLevel(b)-streamLevel(reach,b.x,b.z)>1.8,[reach,b.x,b.z].join(','));
      }
    }
  }
});

import {canStand,ground,terrain,views} from '../src/estate.js';
import {areas,areaTitle,matches,visibleViews} from '../src/map.js';
import {northStationBuildings} from '../src/northStations.js';
import {coachSpan,carriagePoint,boardingPoints} from '../src/carriage.js';
import {stops as coachStops} from '../src/planner.js';
test('Both passenger yards have searchable pins, level platforms and usable forecourts',()=>{
  for(const v of northStationViews){
    const id=views.indexOf(v);
    assert.ok(id>=0 && matches(v.slug).includes(id));
    assert.equal(areaTitle(v,250),v.label);
    assert(visibleViews(areas.valley,areas.valley.width,areas.valley.height).includes(id));
    const stop=coachStops.find(s=>s.label===v.label);
    assert(stop && Math.hypot(stop.x-v.x,stop.z-v.z)===13);
    for(let i=0;i<=13;i++){
      const x=v.x+(stop.x-v.x)*i/13,z=v.z+(stop.z-v.z)*i/13;
      assert(canStand(x,z)&&canStand(x,z,true));
      assert(Math.abs(terrain(x,z)-districtRailHeight(x,z))<.01);
    }
  }
  for(const [x,z] of northStationBuildings)assert(!canStand(x,z));
  for(const [path] of districtRoutes)for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];
    if(a[0]<-6000 || a[1]<-13500)
      assert(Math.abs(ground(...a)-ground(...b))<distance(a,b)*.14,String(a));
  }
});
test('A parked coach retains its location after the route cache rotates',()=>{
  const n=boardingPoints.length,[a,b]=coachSpan(0,n-1),s=(a+b)/2;
  const parked=carriagePoint(s,1);
  for(let j=7;j<n-1;j++)coachSpan(0,j);
  assert.deepEqual(carriagePoint(s,1),parked);
  assert.deepEqual(coachSpan(n-1,0),[b,a]);
});
