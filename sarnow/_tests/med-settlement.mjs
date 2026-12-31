import test from 'node:test';
import assert from 'node:assert/strict';
import {medRoads,medPins} from '../src/medPlan.js';
import {medLots,medBeds,medViews,buildMedHoldings} from '../src/medHoldings.js';
import {villages} from '../src/districtVillages.js';
import {views,canStand,terrain,ground} from '../src/estate.js';
import {localMesh} from '../src/mesh.js';
import {roadSection,roadSheet} from '../src/roadSurface.js';
import {matches,visibleViews} from '../src/map.js';
import {stops,itinerary} from '../src/planner.js';
import {planRoute} from '../src/mapRoutes.js';
import {forestViews} from '../src/medForest.js';
test('Church, houses, institutions and kitchen gardens fit their sites',()=>{
  const old=villages[0].lots;
  assert.deepEqual(old.find(p=>p[4]==='church').slice(0,2),[-1517.6537653921184,-1127.9829482207401]);
  const homes=[...medLots,...old].filter(p=>p[4]==='house').length;
  console.log({homes,plots:medBeds.length});
  assert.ok(homes>=130&&homes<=160&&medBeds.length>=10);
  assert.equal(medViews.length,5);
  for(const [x,z,w,d] of medLots){
    assert.ok(!canStand(x,z));
    const y=[-1,1].flatMap(a=>[-1,1].map(b=>terrain(x+a*w/2,z+b*d/2)));
    assert.ok(Math.max(...y)-Math.min(...y)<.75);
  }
  const {count,xyz}=localMesh(()=>buildMedHoldings(terrain)).data;
  console.log('Holdings triangles',count/3);
  assert.ok(count>0&&count<=3*19000);
  for(let i=0;i<count*5;i+=5)assert.ok(Number.isFinite(xyz[i]+xyz[i+1]+xyz[i+2]));
});
test('Map links, riding lines and four connected coach halts',()=>{
  const sheet=roadSheet(),section=[];
  for(const v of [...medPins,...medViews,...forestViews]){
    assert.ok(visibleViews(v,190,190).includes(views.indexOf(v)),v.label);
    assert.equal(matches(v.slug)[0],views.indexOf(v),v.label);
    assert.ok(canStand(v.x,v.z,true)&&canStand(v.x,v.z),v.label);
  }
  for(const v of forestViews){
    const leg=planRoute({...stops[7],mounted:true},v);
    assert.ok(!leg.via&&leg.points.length>2,v.label);
    assert.deepEqual(leg.points.at(-1),[v.x,v.z]);
    for(const [a,b] of leg.points)assert.ok(canStand(a,b,true),v.label+" "+[a,b]);
  }
  for(const v of medPins){
    const trip=itinerary(stops[0],v,'coach');
    assert.equal(stops[trip.to].label,v.label);
    assert.ok(trip.drive>2000&&trip.onward<1);
    const path=planRoute({...stops[7],mounted:true},v);
    assert.ok(!path.via&&path.points.length>2);
    assert.deepEqual(path.points.at(-1),[v.x,v.z]);
  }
  for(const [line] of medRoads)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],n=Math.ceil(Math.hypot(a-x,b-z));
    for(let j=0;j<=n;j++){
      const u=x+(a-x)*j/n,v=z+(b-z)*j/n;
      assert.ok(roadSection(sheet,u,v,section)&&canStand(u,v,true),[u,v]);
    }
    assert.ok(Math.abs(ground(a,b)-ground(x,z))<.11*n);
  }
});
