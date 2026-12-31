import test from 'node:test';
import assert from 'node:assert/strict';
import {X,Z,stationBlocked,fittings} from '../src/stationPlan.js';
import {stationDetail} from '../src/station.js';
import {localMesh} from '../src/mesh.js';

test('Open parcels passage, through waiting room and platform clearance',()=>{
  const blocked=(x,z)=>stationBlocked(X+x,Z+z,false);
  for(const [x,z] of fittings)assert.ok(blocked(x,z));
  for(let i=0;i<=200;i++){
    const t=i/200;
    assert.ok(!blocked(-17*t,6.51));
    assert.ok(!blocked(-15,6.51-10*t));
    assert.ok(!blocked(12.35,10-21*t));
    assert.ok(!blocked(12.35*t,0));
    assert.ok(!blocked(27*t,-13));
  }
  assert.ok(blocked(20,-16.18));
  assert.ok(blocked(0,-19.5));
});
test('Station ornament and goods siding use finite local meshes',()=>{
  for(const i of [134,135]){
    const {count,xyz}=localMesh(()=>stationDetail(i)).data;
    assert.ok(count>0);
    for(let k=0;k<count*5;k+=5)assert.ok(Number.isFinite(xyz[k]+xyz[k+1]+xyz[k+2]));
  }
});
