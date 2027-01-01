import test from 'node:test';
import assert from 'node:assert/strict';
import {districtRoutes,districtRivers,districtBridges,nahujRoadStart,nahujSites,districtSites} from '../src/districtPlan.js';
import {bridgeLevel,districtClearance,districtInside,streamLevel} from '../src/districtLand.js';
import {nahujPlots,districtFieldTint} from '../src/districtFields.js';
import {villages} from '../src/districtVillages.js';
import {ground,terrain,canStand} from '../src/estate.js';
import {inWoods} from '../src/forestPlan.js';

test('The Zbór descends from the western extension through both village ends',()=>{
  let previous=Infinity;
  for(const [x,z] of districtRivers[0][0]){
    const level=streamLevel(0,x,z);
    assert.ok(level<previous&&terrain(x,z)<level-.4);
    previous=level;
  }
  const crossing=districtBridges.find(b=>b.streamIndex===0&&b.z>3400);
  assert.ok(crossing&&ground(crossing.x,crossing.z)===bridgeLevel(crossing));
  for(const p of [districtSites.nahujowice,...Object.values(nahujSites)]){
    assert.ok(districtInside(...p)&&canStand(...p,true));
    assert.ok(districtRoutes.slice(nahujRoadStart).some(([q])=>q.some(([x,z])=>x===p[0]&&z===p[1])));
  }
});

test('Four cattle lanes cross the lower street and end on dry banks',()=>{
  const routes=districtRoutes.slice(nahujRoadStart),lower=routes[2][0],farms=routes[3][0];
  for(const [line] of routes.slice(4,8)){
    const has=(q,[u,v])=>q.some(([x,z])=>u===x&&v===z);
    assert.ok(has(farms,line[0])&&line.some(p=>has(lower,p)));
    const [x,z]=line.at(-1);
    const bank=Math.min(...districtRivers[0][0].map(([u,v])=>Math.hypot(x-u,z-v)));
    assert.ok(bank>4&&bank<70,bank);
  }
  for(const [line] of routes)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(u-x,v-z);
    assert.ok(Math.abs(ground(x,z)-ground(u,v))<.12*d,[x,z]);
    for(let j=0;j<=d;j+=4)assert.ok(canStand(x+(u-x)*j/d,z+(v-z)*j/d,true),[x,z]);
  }
});

test('Narrow strips lie across the upper valley and shorter holdings flank Słoboda',()=>{
  const upper=nahujPlots.filter(p=>p.minZ>3000),lower=nahujPlots.filter(p=>p.minZ>750&&p.maxZ<2700);
  const hamlet=nahujPlots.filter(p=>p.maxZ<750);
  assert.ok(upper.length>45&&lower.length>20&&hamlet.length>=8);
  const mean=(list,k)=>list.reduce((sum,p)=>sum+p[k],0)/list.length;
  assert.ok(mean(upper,'width')<mean(lower,'width')&&mean(hamlet,'depth')<mean(upper,'depth'));
  for(const p of nahujPlots){
    const x=(p.minX+p.maxX)/2,z=(p.minZ+p.maxZ)/2;
    assert.ok(!inWoods(x,z)&&!districtClearance(x,z,8)&&districtFieldTint(x,z)===p.colour,[x,z]);
  }
  for(const [x,z] of villages[2].lots)assert.equal(districtFieldTint(x,z),0);
});
