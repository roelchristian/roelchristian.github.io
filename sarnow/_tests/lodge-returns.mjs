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
    assert.ok(d && d.x===x-3 && Math.abs(d.z-z+outer*6.37)<.001);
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

import {gateX,gateZ,gateFurniture,gateScreens} from '../src/parkGate.js';
import {limeDrive,millRoad} from '../src/parkroads.js';
import {approachRoads} from '../src/approach.js';

test('Scheme III keeps the lower mill turn, gate swing and both side paths clear',()=>{
  assert.equal(porters[0].z-porters[1].z+13,78);
  for(const {x,z,sign} of porters){
    assert.equal(x-gateX,14.5);
    for(const u of [-5,0,5])for(const v of [-6,0,6])
      assert.ok(Math.abs(terrain(x+u,z+v)-terrain(x,z))<.012);
    for(let i=0;i<=11;i++)assert.ok(canStand(x-3,z-sign*(6+i)),[x,z,i].join(','));
  }
  for(const points of gateScreens)for(const point of points)assert.ok(!canStand(...point));
  for(const [x,z] of gateFurniture)assert.ok(!canStand(x,z));
  for(const line of [approachRoads[0][0],limeDrive,millRoad]){
    for(let j=1;j<line.length;j++){
      const [x,z]=line[j-1],[u,v]=line[j];
      if(Math.hypot(x-gateX,z-gateZ)>48)continue;
      for(let i=0;i<25;i++){
        const a=x+(u-x)*i/25,b=z+(v-z)*i/25;
        assert.ok(canStand(a,b,true),[a,b].join(','));
        if(Math.abs(a-gateX)<4)for(const side of [-1,1])assert.ok(canStand(a,b+side*1.4,true));
      }
    }
  }
});

import {reserve} from '../src/parkGroves.js';
test('Village frontage excludes grove outliers and the north return finishes before the shutter',()=>{
  const {clear}=reserve(true);
  for(const [x,z] of [[-464.3,-57.8],[-464.5,-62.5],[-466.1,-9.1],[-472.2,-11.1],[-468,-21]])
    assert.equal(clear(x,z),false);
  const [x,z]=gateScreens[0].at(-1);
  assert.ok(z<porters[1].z+6 && z-.27>porters[1].z+3.93+.56+.384+.229);
  assert.ok(x<porters[1].x-7.5 && !canStand(x,z));
});

import {lodgeCraft} from '../src/lodgeCraft.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {localMesh} from '../src/mesh.js';

test('Both lodge orientations retain textured basics and bounded close fittings',()=>{
  for(const r of porters){
    const basic=localMesh(()=>lodgeCraft(r,0)).data;
    const materials=new Set();
    for(let i=0;i<basic.count;i++)materials.add(basic.bytes[i*20+19]);
    for(const m of [16,30,61,216])assert.ok(materials.has(m));
    let cells;
    localMesh(()=>{cells=collectExteriors(()=>lodgeCraft(r,0))});
    for(const tier of ['parts','finish']){
      let count=0;
      for(const cell of cells){
        const {data}=localMesh(()=>{for(const part of cell[tier])part()});
        count+=data.count;
        for(let i=0;i<data.count;i++){
          const x=data.xyz[i*5],y=data.xyz[i*5+1],z=data.xyz[i*5+2];
          assert.ok(x>=cell.l && x<=cell.r && y>=cell.b && y<=cell.t && z>=cell.n && z<=cell.f,
            [tier,x,y,z].join(','));
        }
      }
      assert.ok(count>0);
    }
  }
});
