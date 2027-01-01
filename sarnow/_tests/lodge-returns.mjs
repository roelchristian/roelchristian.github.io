import test from 'node:test';
import assert from 'node:assert/strict';
import {buildLodges} from '../src/outer.js';
import {lodges} from '../src/grounds.js';
import {demesne,boundaryBlocked} from '../src/demesne.js';
import {estateEntrances,swing} from '../src/estateDoors.js';
import {ground,canStand,terrain} from '../src/estate.js';
import {porters,sill} from '../src/lodgePlan.js';
import {worksShelter} from '../src/workingRooms.js';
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
    assert.ok(!doorAt(-3,-outer));
    const d=estateEntrances().find(d=>d.lodge && d.dz===-outer);
    assert.ok(d && d.x===x-3 && Math.abs(d.z-z+outer*5.87)<.001);
    assert.equal(swing(d,d.x,d.z),1);
    assert.equal(swing(d,d.x,d.z+10),0);
    assert.ok(!boundaryBlocked(x-3,z-outer*(depth/2+1)));
  }
});

test('Both lodges have traversable sills, furnished rooms and sheltered floors',()=>{
  for(const {x,z,sign,fit} of porters){
    const point=(u,v)=>[x+u,z+sign*v];
    const walk=(u,v)=>assert.ok(canStand(...point(u,v)),[x,z,u,v].join(','));
    let prev=ground(...point(-3,-7.4));
    for(let j=0;j<=64;j++){
      const v=-7.4+j*.1;
      walk(-3,v);
      const y=ground(...point(-3,v));
      assert.ok(Math.abs(y-prev)<.05);
      prev=y;
    }
    assert.ok(Math.abs(prev-terrain(x,z)-sill)<.001);
    assert.ok(!canStand(...point(-3,-5.9),true));
    assert.ok(!canStand(...point(0,6)));
    assert.ok(worksShelter({x,z}));
    for(let j=0;j<=52;j++)walk(-3+j*.1,-1.2);
    for(const a of [-1,1])for(let j=0;j<=44;j++)walk(a*2.18,-1.2+j*.1);
    for(const {u,v} of fit)assert.ok(!canStand(...point(u,v)));
  }
});
