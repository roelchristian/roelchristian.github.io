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
  walk([1,-34.4],[-2,-34.4],[-2,-27],[-6.8,-27],[-6.8,-22],[-5.25,-22],[-5.25,-20.4]);
  walk([-2,-34.4],[-2,-46.1],[-5.6,-46.1]);
  walk([-2,-38.9],[-7.7,-38.9],[-7.7,-46.1]);
  walk([-6.8,-27],[-6.8,-38.9]);
});

test('Library joinery meets the parquet and lamps reach both ceilings',()=>{
  const {data}=localMesh(furnish(plan.rooms.filter(q=>q[5]==='Library'),1).build);
  const xyz=new Float32Array(data.bytes.buffer,data.bytes.byteOffset,data.count*5);
  const base=palaceFloor+storey;
  const supports=plan.furniture.filter(([a,b,c,d])=>a<.5&&c>-11&&b<-20.8&&d>-48);
  const lamps=[[-5.25,-34.4,8.88],[-5.25,-22.14,5.6],[-5.25,-46.66,5.6]];
  for(let i=0;i<xyz.length;i+=5) {
    const s=xyz[i],e=-11-xyz[i+2],h=xyz[i+1]-base;
    if(Math.abs(h)<.001) {
      const j=supports.findIndex(([a,b,c,d])=>e>=a-.001&&s>=b-.001&&e<=c+.001&&s<=d+.001);
      if(j>=0)supports.splice(j,1);
    }
    if(h>5.59){
      const j=lamps.findIndex(([x,y,z])=>Math.abs(z-h)<.001&&Math.hypot(e-x,s-y)<.6);
      if(j>=0)lamps.splice(j,1);
    }
  }
  assert.deepEqual(supports,[]);
  assert.deepEqual(lamps,[]);
});
