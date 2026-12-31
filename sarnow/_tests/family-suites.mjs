import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {familyHardware} from '../src/roomCraft.js';
import {localMesh} from '../src/mesh.js';
import {count} from '../src/southCount.js';
import {countess} from '../src/southCountess.js';
import {buildNorthFamily} from '../src/northFamily.js';
import {groundPlan,canWalkPalace} from '../src/palacePlan.js';
import {firstPlan} from '../src/palaceFirst.js';

test('Family apartment arrivals clear of furniture and walls',()=>{
  const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
  const views=[...main.matchAll(/'(count(?:ess)?-[\w-]+|wladyslaw-[\w-]+|jozef-dispatch)':\[([^\]]+)\]/g)];
  assert(views.length>=10);
  for(const [,name,values] of views) {
    const [e,s,,,up]=values.split(',');
    assert(canWalkPalace(+s,-11-e,up==='true'?firstPlan:groundPlan),name);
  }
});
test('Family wardrobes use the same fittings and bounds in both close views',()=>{
  const fittings=familyHardware();
  assert(fittings.length>=8);
  for(const site of fittings) {
    let previous=0;
    for(const max of [false,true]){
      const {count,xyz}=localMesh(()=>site.build(max)).data;
      assert(count>previous);
      previous=count;
      for(let i=0;i<count*5;i+=5)
        assert(Math.hypot(xyz[i]-site.x,xyz[i+1]-site.y,xyz[i+2]-site.z)<site.r);
    }
  }
});
test('Linen and damask bedding in the family rooms',()=>{
  for(const build of [count.build,countess.build,buildNorthFamily]) {
    const {bytes,count,xyz}=localMesh(build).data;
    const tags=new Set();
    for(let i=0;i<count;i++){
      tags.add(bytes[i*20+19]);
      assert(Number.isFinite(xyz[5*i]+xyz[5*i+1]+xyz[5*i+2]));
    }
    for(const tag of [142,150]) assert(tags.has(tag)||tags.has(tag+1));
  }
});
