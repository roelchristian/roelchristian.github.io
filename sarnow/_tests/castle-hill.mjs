import test from 'node:test';
import assert from 'node:assert/strict';
import {CASTLE,castlePath,castleClearing,blockedRuin,castleRelief,hitchWalk} from '../src/castlePlan.js';
import {castleHill} from '../src/castleHill.js';
import {terrain,canStand} from '../src/estate.js';
import {southRoad} from '../src/valleyPlan.js';
import {batches} from '../src/mesh.js';
import {hillRoads} from '../src/hillWalk.js';
import {BELWEDER,bridleway} from '../src/hillPlan.js';

test('the old tower has a level apron and a walkable ruin and approach',()=>{
  castleHill();
  assert.ok([...batches.values()].every(({data})=>Number.isFinite(data.count)));
  const {x,z,y}=CASTLE;
  for(let a=-8;a<=8;a++) for(let b=-8;b<=8;b++) if(a*a+b*b<=36)
    assert.equal(terrain(x+a,z+b),y);
  assert.equal(castleClearing(x,z),true);
  for(let a=6;a<17;a+=.1) assert.equal(canStand(x-a,z+7),true);
  assert.equal(blockedRuin(x-16,z+7,true),true);
  assert.equal(blockedRuin(x-16,z+5.5),true);
  assert.equal(blockedRuin(x+1.2,z+11.5),true);
  assert.equal(blockedRuin(x-25,z+8),true);
  assert.equal(canStand(x+12,z+1),true);
  assert.equal(y,BELWEDER.y);
  assert(Math.hypot(x-BELWEDER.x,z-BELWEDER.z)<20);
  assert.deepEqual(castlePath[0],bridleway.at(-1));
  assert.deepEqual(castlePath.at(-1),[x+5,z]);
  const routes=hillRoads.filter(([line])=>line===castlePath);
  assert.equal(routes.length,1);
  for(const route of routes) {
    const [points,w]=route;
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[p,q]=points[i],n=Math.hypot(p-a,q-b),dx=(p-a)/n,dz=(q-b)/n;
      for(let d=0;d<n;d+=.1){
        const u=a+d*dx,v=b+d*dz;
        assert.ok(Math.abs(terrain(u+.1*dx,v+.1*dz)-terrain(u,v))<.012);
        for(const k of [-w*.45,0,w*.45]) if(Math.hypot(u-x,v-z)>5.55) assert.ok(canStand(u+k*dz,v-k*dx,false),[u,v,k].join());
      }
    }
  }
  for(const [a,b] of southRoad) assert.equal(castleRelief(a,b,83),83);
});

test('Belweder postern, guardroom and open flank remain accessible on foot',()=>{
  const {x,z}=CASTLE;
  for(const offset of [-.45,0,.45])
    for(let i=80;i<=200;i++) assert.ok(canStand(x+i/10,z+11.6+offset));
  assert.ok(blockedRuin(x+15,z+11.6,true));
  for(let i=80;i<=130;i++) assert.ok(canStand(x+i/10,z+6.85));
  for(let i=150;i<=250;i++) assert.ok(canStand(x-4,z+i/10));
  assert.ok(canStand(x-8,z+9.2));
});

test('the last traverse and the lay-by at the tying rail keep a riding gradient',()=>{
  for(const line of [bridleway,hitchWalk]) {
    for(let i=1;i<line.length;i++) {
      const [a,b]=line[i-1],[x,z]=line[i];
      if(Math.hypot(a-CASTLE.x,b-CASTLE.z)>65) continue;
      const d=Math.hypot(x-a,z-b),n=Math.ceil(d/.2);
      let h=terrain(a,b);
      for(let j=1;j<=n;j++) {
        const u=a+(x-a)*j/n,v=b+(z-b)*j/n,y=terrain(u,v);
        assert(Math.abs(y-h)<.16*d/n,[u,v,(y-h)*n/d].join());
        h=y;
      }
    }
  }
});
