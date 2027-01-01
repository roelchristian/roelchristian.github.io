import test from 'node:test';
import assert from 'node:assert/strict';
import {canStand,terrain} from '../src/estate.js';
import {buildPrivateGarden} from '../src/privateGarden.js';
import {buildRoseGarden} from '../src/rose-detail.js';
import {localMesh} from '../src/mesh.js';
import {roads} from '../src/grounds.js';
import {family,chapelDoors} from '../src/churchPlan.js';
import {chapel,rectory,sacristy,porch} from '../src/chapelPlan.js';
import {roseAxis} from '../src/roseWalk.js';

test('Rose axis, terrace openings, sacristy and private paths',()=>{
  const {data,radius}=localMesh(buildPrivateGarden);
  assert(Number.isFinite(radius));
  console.log('Chapel grove and south gardens',data.count/3,'triangles');
  localMesh(buildRoseGarden);
  assert.equal(family.x,roseAxis);
  for(const [x,z] of [...chapel,...porch,...sacristy])assert.equal(terrain(x,z),21.8);
  for(const [x,z] of rectory)assert.equal(terrain(x,z),20.62);
  for(let z=20;z<104;z+=.2)assert(canStand(roseAxis,z),'Rose axis '+z);
  for(const {x,z,sign} of chapelDoors)assert(canStand(x,z+sign*1.6));
  for(const [x,z] of [[61,113],[91,107],[56,124],[66,124],[79,23.65]])assert(!canStand(x,z));
  for(const [x,z] of [[61,98],[61,121.6],[55.25,107.5],[91,114.5],[91,99.5],[61,65],[49,68]]){
    const [line]=roads.find(([[[u,v]]])=>u===x&&v===z);
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[u,v]=line[i],n=Math.ceil(Math.hypot(u-a,v-b)*3);
      for(let k=0;k<=n;k++){
        const X=a+(u-a)*k/n,Z=b+(v-b)*k/n;
        assert(canStand(X,Z),'Obstructed path '+[X,Z]);
      }
    }
  }
});
