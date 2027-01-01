import test from 'node:test';
import assert from 'node:assert/strict';
import {buildLodges} from '../src/outer.js';
import {lodges} from '../src/grounds.js';
import {demesne,boundaryBlocked} from '../src/demesne.js';
import {batches} from '../src/mesh.js';

test('Boundary piers meet solid lodge walls and leave both porters’ doors free',()=>{
  batches.clear();
  buildLodges();
  const doors=[];
  for(const {data} of batches.values()){
    const {xyz,bytes}=data;
    for(let i=0;i<data.count;i++){
      const k=i*20+16;
      // Centre stile of the timber door, projected 92 mm beyond the wall.
      if(bytes[k]===0x36 && bytes[k+1]===0x29 && bytes[k+2]===0x18)
        doors.push([xyz[i*5],xyz[i*5+2]]);
    }
  }
  for(const [i,[x,z,,depth]] of lodges.entries()){
    const doorAt=(u,s)=>doors.some(([a,b])=>Math.abs(a-x-u)<.04 && Math.abs(b-z-s*(depth/2+.092))<.002);
    if(i===2){
      assert.ok(doorAt(0,1) && doorAt(0,-1));
      continue;
    }
    const outer=i===0?1:-1,end=z+outer*depth/2;
    assert.ok(demesne.some(({kind,a})=>kind==='iron' && a[0]===x && a[1]===end));
    assert.ok(boundaryBlocked(x,end));
    assert.ok(!doorAt(0,outer));
    assert.ok(doorAt(-3,-outer));
    assert.ok(!boundaryBlocked(x-3,z-outer*(depth/2+1)));
  }
});
