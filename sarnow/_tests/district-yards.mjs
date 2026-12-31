import test from 'node:test';
import assert from 'node:assert/strict';
import {districtYards,yardBlocked,buildDistrictYards} from '../src/districtYards.js';
import {districtClearance} from '../src/districtLand.js';
import {districtViews,villages} from '../src/districtVillages.js';
import {localMesh} from '../src/mesh.js';

test('Fourteen village yards leave the streets, doorways and church approaches clear',()=>{
  assert.equal(districtYards.length,14);
  for(const [i,{slug,objects,beds,rails}] of districtYards.entries()){
    const v=villages[i];
    assert.equal(v.slug,slug);
    assert.ok(beds.length && rails.length && objects.some(p=>p[4]==='well'));
    assert.ok(!yardBlocked(districtViews[i].x,districtViews[i].z));
    for(const [x,z] of objects) {
      assert.ok(yardBlocked(x,z));
      assert.ok(!districtClearance(x,z,1.5));
    }
    for(const [x,z,u,w] of rails){
      for(let j=0;j<=8;j++){
        const a=x+u*j/8,b=z+w*j/8;
        assert.ok(yardBlocked(a,b));
        assert.ok(!districtClearance(a,b,1.5));
      }
    }
    for(const [x,z,w,d,kind] of v.lots){
      if(kind!=='barn'&&kind!=='house')continue;
      for(const s of [-1,1])for(const gap of [.5,1,2,3]){
        const a=d>w?x+s*(w/2+gap):x,b=d>w?z:z+s*(d/2+gap);
        assert.ok(!yardBlocked(a,b),slug+' '+kind+' doorway');
      }
    }
  }
});

test('Domestic details fit the shared geometry budget and have finite coordinates',()=>{
  const mesh=localMesh(()=>buildDistrictYards((x,z)=>x*.03+z*.01));
  assert.ok(mesh.data.count>0 && mesh.data.count<villages.length*5000*3);
  const {xyz,count}=mesh.data;
  for(let i=0;i<count*5;i+=5)
    assert.ok(Number.isFinite(xyz[i]+xyz[i+1]+xyz[i+2]));
});

import {buildDistrictFields} from '../src/districtFields.js';
import {buildDistrictVillages} from '../src/districtVillages.js';
import {buildDistrictWorks} from '../src/districtWorks.js';
import {terrain,ground} from '../src/estate.js';

// Retain the original ceiling of 15,000 triangles per village, plus
// 5,000 per yard group. Two districts share one spatially binned mesh.
// Cap the extended roads, stations and waterways at twice the former
// 62,000 and allow less than double the old field allowance.
test('Fields, village buildings and crossings stay within static mesh budgets',()=>{
  for(const [name,build,limit] of [
    ['fields',()=>buildDistrictFields(terrain),28000],
    ['villages',()=>buildDistrictVillages(null,terrain),villages.length*15000],
    ['roads and rivers',()=>buildDistrictWorks(terrain,ground),124000]
  ]){
    const {count,xyz}=localMesh(build).data;
    console.log(name,count/3);
    assert.ok(count>0 && count<=3*limit,name);
    for(let i=0;i<count*5;i+=5)
      assert.ok(Number.isFinite(xyz[i]+xyz[i+1]+xyz[i+2]),name);
  }
});

import {northStationBuildings,northStationAprons} from '../src/northStations.js';
import {districtPlots} from '../src/districtFields.js';

test('Northern plots leave the station buildings and aprons clear',()=>{
  const northern=districtPlots.filter(p=>p.maxX < -6200);
  assert.ok(northern.length>100);
  for(const [x,z,w,d] of [...northStationBuildings,...northStationAprons]){
    for(const p of districtPlots)
      assert.ok(p.maxX<=x-w/2||p.minX>=x+w/2||p.maxZ<=z-d/2||p.minZ>=z+d/2);
  }
  const inVillage=slug=>villages.find(v=>v.slug===slug).lots;
  assert.equal(inVillage('dublany').filter(p=>p[4]==='church').length,2);
  assert.ok(inVillage('kranzberg').some(p=>p[4]==='school'));
  assert.ok(!inVillage('kranzberg').some(p=>p[4]==='church'));
});
