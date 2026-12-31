import test from 'node:test';
import assert from 'node:assert/strict';
import {railwayStops as stops,railwayLines as lines,railwayViews,railWalk,railNear,dniester,reversal} from '../src/lembergLine.js';
import {districtRail} from '../src/districtPlan.js';
import {throughRail} from '../src/regionPlan.js';
import {buildLemberg} from '../src/lembergWorks.js';
import {batches} from '../src/mesh.js';
const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
test('Drohobycz splice, shared Stryj throat and passenger mileage',()=>{
  const [a,b]=lines;
  const approach=districtRail[1];
  assert.deepEqual([a[0].x,a[0].z],approach.at(-1));
  let length=0;
  for(let x=4020;x<5260;x++)length+=Math.hypot(1,throughRail(x+1)-throughRail(x));
  for(let i=1;i<approach.length;i++)length+=Math.hypot(...approach[i].map((v,k)=>v-approach[i-1][k]));
  length+=a.at(-1).dist;
  const total=length+stops.at(-1).dist;
  console.log('Metres to Stryj, to Lwów',length,total);
  assert.ok(Math.abs(length-27000)<800&&Math.abs(total-100000)<1800);
  const fork=a.find(p=>d(p,b[0])<.001);
  assert.ok(fork&&fork.y===b[0].y&&Math.abs(a.at(-1).dist-fork.dist-reversal)<.001);
});
test('Unbroken standard-gauge centreline, gradients and deck',()=>{
  for(const line of lines)for(const [i,p] of line.entries()){
    assert.ok(railNear(p.x,p.z).d<.001);
    if(!i)continue;
    const a=line[i-1],len=d(p,a);
    assert.ok(len>0&&len<54);
    assert.ok(Math.abs(p.y-a.y)/len<.012);
    assert.ok(len/Math.hypot(p.dx-a.dx,p.dz-a.dz)>170);
  }
  assert.equal(railWalk(dniester.x,dniester.z),true);
  assert.equal(railWalk(dniester.x-4*dniester.dz,dniester.z+4*dniester.dx),false);
});
test('Every new stop has a clear viewpoint and solid building',()=>{
  assert.deepEqual(stops.map(s=>s.id),Array.from({length:18},(_,i)=>2+i));
  for(const [i,s] of stops.entries()){
    const v=railwayViews[i];
    assert.equal(railWalk(v.x,v.z),true);
    assert.equal(railWalk(s.x-10*s.dz,s.z+10*s.dx),false);
    assert.ok(Math.abs(railNear(v.x,v.z).y-s.y)<.05);
  }
});
test('Railway mesh renders within a bounded vertex budget',()=>{
  buildLemberg();
  let n=0;
  for(const b of batches.values()){
    assert.ok(Number.isFinite(b.radius));
    n+=b.data.count;
  }
  console.log('Vertices',n);
  assert.ok(n>100000&&n<300000);
});
test('Rail map lists all nineteen locations in order with working searches',async()=>{
  const {views,canStand,ground}=await import('../src/estate.js');
  const {areas,matches,visibleViews}=await import('../src/map.js');
  const sheet=areas.rail;
  const ids=visibleViews({...sheet,preset:'rail'},sheet.width,sheet.height);
  assert.equal(ids.length,19);
  for(const [j,v] of railwayViews.entries()){
    assert.equal(views[ids[j+1]],v);
    assert.ok(matches(v.label).includes(ids[j+1]),v.label);
    assert.ok(canStand(v.x,v.z));
    assert.ok(Math.abs(ground(v.x,v.z)-stops[j].y)<.05);
  }
  assert.ok(matches('Lemberg').includes(ids[18]));
});
test('Railway viewpoints clear the old district warning, lateral limits retain metre readings',async()=>{
  const {warningEdge,toEdge}=await import('../src/forestPlan.js');
  for(const {x,z} of railwayViews){
    assert.ok(toEdge(x,z)>70);
    assert.ok(warningEdge(x,z)>450);
  }
  const s=stops.at(-1);
  assert.ok(Math.abs(warningEdge(s.x-85*s.dz,s.z+85*s.dx)-10)<1);
});
