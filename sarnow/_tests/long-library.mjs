import test from 'node:test';
import assert from 'node:assert/strict';
import {levels,floorClear,destination} from '../src/schemePlan.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import {storey} from '../src/palaceStairs.js';
import {furnish} from '../src/schemeFixtures.js';
import {localMesh} from '../src/mesh.js';

const plan=levels[1];
test('Library entrance, reading aisles and hearth remain connected',()=>{
  function walk(...points) {
    const [e,s]=points[0];
    assert.ok(floorClear(s,-11-e,plan),String(points[0]));
    if(points.length<2)return;
    const [u,v]=points[1];
    const n=Math.ceil(Math.hypot(u-e,v-s)*20);
    for(let i=1;i<=n;i++) {
      const x=s+(v-s)*i/n,z=-11-e-(u-e)*i/n;
      assert.ok(floorClear(x,z,plan),String([x,z]));
    }
    walk(...points.slice(1));
  }
  walk(destination(1,'Library'));
  walk([1,-34.4],[-2,-34.4],[-2,-27],[-2,-22],[-5.25,-22],[-5.25,-20.4]);
  walk([-2,-34.4],[-2,-42.4],[-5.25,-42.4],[-5.25,-48.25]);
  walk([-2,-39.84],[-7.7,-39.84],[-7.7,-42.52],[-9.55,-42.52],[-8.42,-42.52],[-8.42,-43.8]);
  walk([-5.25,-46.5],[-8.42,-46.5],[-8.42,-46.98]);
  walk([-5.25,-43],[-6.28,-43],[-6.28,-46.5]);
  walk([-2,-25.48],[-2,-26.95],[-9.67,-26.95],[-9.67,-23.2]);
  walk([-7.56,-27],[-7.56,-39.84]);
});

test('Library joinery meets the parquet and lamps reach both ceilings',()=>{
  const {data}=localMesh(furnish(plan.rooms.filter(q=>q[5]==='Library'),1).build);
  const xyz=new Float32Array(data.bytes.buffer,data.bytes.byteOffset,data.count*5);
  const base=palaceFloor+storey;
  const portraits=[0,0,0];
  const supports=plan.furniture.filter(([a,b,c,d])=>a<.5&&c>-11&&b<-20.8&&d>-48);
  const lamps=[[-5.25,-34.4,8.88],[-5.25,-22.14,5.6],[-5.25,-46.66,5.6]];
  for(let i=0;i<xyz.length;i+=5) {
    const s=xyz[i],e=-11-xyz[i+2],h=xyz[i+1]-base;
    const kind=data.bytes[i*4+19];
    if(kind>=185&&kind<=187) {
      portraits[kind-185]++;
      assert.ok(s< -47.79 && s> -47.9 && h>7.10 && h<8.40 && e> -8.10 && e< -4.40);
    }
    // The feet of the two chairs and pedestal rest on 11 mm of pile.
    const pile=e< -6.58 && e> -10.26 && Math.abs(s+45.02)<1.88;
    if(Math.abs(h-(pile?.011:0))<.001 && kind!==101 && kind!==122) {
      const j=supports.findIndex(([a,b,c,d])=>e>=a-.001&&s>=b-.001&&e<=c+.001&&s<=d+.001);
      if(j>=0)supports.splice(j,1);
    }
    if(h>5.59){
      const j=lamps.findIndex(([x,y,z])=>Math.abs(z-h)<.001&&Math.hypot(e-x,s-y)<.6);
      if(j>=0)lamps.splice(j,1);
    }
  }
  assert.deepEqual(portraits,[6,6,6]);
  assert.deepEqual(supports,[]);
  assert.deepEqual(lamps,[]);
});

import {stairLine,buildBookStair} from '../src/libraryGallery.js';
import {palaceStep} from '../src/palaceAccess.js';
import {atticRise} from '../src/backStairPlan.js';
test('Walk both flights to the gallery, pause, and descend without crossing the rail',()=>{
  const camera={palaceRise:storey};
  for(const line of [stairLine,[...stairLine].reverse()]) {
    for(let i=1;i<line.length;i++)for(let j=0;j<=100;j++) {
      const point=line[i].map((u,k)=>line[i-1][k]+(u-line[i-1][k])*j/100);
      assert.ok(palaceStep(camera,...point),String(point));
      const probe={...camera};
      assert.ok(palaceStep(probe,...point));
      assert.equal(probe.palaceRise,camera.palaceRise);
    }
    assert.equal(camera.palaceRise,line===stairLine?atticRise:storey);
  }
  assert.equal(palaceStep({palaceRise:atticRise},-25.48,-8.5),false);
  assert.equal(palaceStep({palaceRise:(atticRise+storey)/2},-24.78,-5),false);
  const {data}=localMesh(buildBookStair);
  assert.ok(data.count>0 && data.bytes.length<640000);
});

import {planRoute} from '../src/mapRoutes.js';
import {palaceDestinations} from '../src/mapRooms.js';
test('Library routes use the south library stair in either direction',()=>{
  const rooms=['Library','Library gallery'].map(name=>palaceDestinations.find(r=>r.label===name));
  for(const [a,b] of [rooms,[...rooms].reverse()]) {
    const {points}=planRoute(a,b),visitor={...a};
    assert.ok(points.some(([x,z])=>x< -23.38 && x> -26.18 && z> -5 && z< -3));
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i];
      const count=Math.ceil(Math.hypot(u-x,v-z)/.1);
      for(let j=1;j<=count;j++)assert.ok(palaceStep(visitor,x+(u-x)*j/count,z+(v-z)*j/count));
    }
    assert.equal(visitor.palaceRise,b.palaceRise);
  }
});
