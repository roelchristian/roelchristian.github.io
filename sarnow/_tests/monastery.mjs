import test from 'node:test';
import assert from 'node:assert/strict';
import {buildMonastery,monasteryBlocked} from '../src/monastery.js';
import {localMesh} from '../src/mesh.js';

test('monastery gate, west gallery, nave, covered walk and orchard remain accessible',()=>{
  const clear=(x,z,mounted=false)=>assert.equal(monasteryBlocked(x,z-4500,mounted),false,x+','+z);
  for(let x=25;x>=-21;x-=.1) clear(x,0,true);
  for(let z=0;z<=18;z+=.1) clear(-21,z);
  for(let x=-21;x>=-52;x-=.1) clear(x,18);
  for(let z=18;z>=0;z-=.1) { clear(-38,z); clear(-52,z); }
  for(let x=-52;x>=-67;x-=.1) clear(x,0);
  for(let z=-10;z<=10;z+=.1) clear(-82.5,z);
  for(let z=-70;z<=-27;z+=.1) clear(-24,z);
  assert.ok(monasteryBlocked(-38,-4500,true));
  for(const [x,z] of [[0,3],[-38,-5],[-36.3,11.88],[-70,0],[-118,0],[-17,15],[-96,55]]) assert.ok(monasteryBlocked(x,z-4500));
});

test('church and additive detail meshes are finite and stay on the level pad',()=>{
  for(const detailed of [false,true]) {
    const {data}=localMesh(()=>buildMonastery(null,-19.5,detailed));
    const v=data.xyz;
    assert.ok(data.count>0 && data.count%3===0);
    for(let i=0;i<data.count*5;i+=5) {
      assert.ok(v[i]>=-140 && v[i]<=35);
      assert.ok(v[i+1]>=-20 && v[i+1]<5);
      assert.ok(v[i+2]>=-4620 && v[i+2]<=-4380);
    }
  }
});
