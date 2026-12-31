import test from 'node:test';
import assert from 'node:assert/strict';
import {CASTLE,castleRoads,castleClearing,castleStand,blockedRuin,castleRelief} from '../src/castlePlan.js';
import {castleHill} from '../src/castleHill.js';
import {terrain,canStand} from '../src/estate.js';
import {southRoad} from '../src/valleyPlan.js';
import {batches} from '../src/mesh.js';
import {roads} from '../src/grounds.js';

test('the old tower has a level apron and a walkable ruin and approach',()=>{
  castleHill();
  assert.ok([...batches.values()].every(({data})=>Number.isFinite(data.count)));
  const {x,z,y}=CASTLE;
  for(let a=-8;a<=8;a++) for(let b=-8;b<=8;b++) if(a*a+b*b<=64)
    assert.equal(terrain(x+a,z+b),y);
  assert.equal(castleClearing(x,z),true);
  for(let a=6;a<17;a+=.1) assert.equal(canStand(x-a,z+7),true);
  assert.equal(blockedRuin(x-16,z+7,true),true);
  assert.equal(blockedRuin(x-16,z+5.5),true);
  assert.equal(blockedRuin(x+1.2,z+11.5),true);
  assert.equal(blockedRuin(x-27,z+4),true);
  assert.equal(canStand(x+12,z+1),true);
  assert.ok(southRoad.some(([u,v])=>u===castleRoads[0][0][0][0] && v===castleRoads[0][0][0][1]));
  assert.deepEqual(castleRoads[0][0].at(-1),castleStand);
  assert.deepEqual(castleRoads[1][0][0],castleStand);
  for(const route of castleRoads) {
    assert.ok(roads.includes(route));
    const [points,w]=route;
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[p,q]=points[i],n=Math.hypot(p-a,q-b),dx=(p-a)/n,dz=(q-b)/n;
      for(let d=0;d<n;d+=.1){
        const u=a+d*dx,v=b+d*dz;
        assert.ok(Math.abs(terrain(u+.1*dx,v+.1*dz)-terrain(u,v))<.012);
        for(const k of [-w*.45,0,w*.45]) assert.ok(canStand(u+k*dz,v-k*dx,w>2),[u,v,k].join());
      }
    }
  }
  for(const [a,b] of southRoad) assert.equal(castleRelief(a,b,83),83);
});
