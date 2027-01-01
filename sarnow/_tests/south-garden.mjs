import test from 'node:test';
import assert from 'node:assert/strict';
import {canStand,terrain} from '../src/estate.js';
import {buildPrivateGarden} from '../src/privateGarden.js';
import {buildRoseGarden} from '../src/rose-detail.js';
import {localMesh} from '../src/mesh.js';
import {roads} from '../src/grounds.js';
import {family,chapelDoors} from '../src/churchPlan.js';
import {chapel,rectory,sacristy,porch} from '../src/chapelPlan.js';
import {roseAxis,roseCentre,roseGate,roseCross,roseEnd,approachLength} from '../src/roseWalk.js';

test('Rose axis, terrace openings, sacristy and private paths',()=>{
  const {data,radius}=localMesh(buildPrivateGarden);
  assert(Number.isFinite(radius));
  console.log('Chapel grove and south gardens',data.count/3,'triangles');
  localMesh(buildRoseGarden);
  assert.equal(family.x,roseAxis);
  assert.equal(chapelDoors[0].x,roseAxis);
  assert.equal(views.find(v=>v.label==='Rose garden').x,roseCentre);
  assert.equal(views.find(v=>v.label==='Chapel').x,roseAxis);
  for(const [x,z] of [...chapel,...porch,...sacristy])assert.equal(terrain(x,z),21.8);
  for(const [x,z] of rectory)assert.equal(terrain(x,z),20.62);
  for(let z=roseGate-approachLength;z<roseEnd+2;z+=.2)assert(canStand(roseCentre,z),'Rose axis '+z);
  for(const {x,z,sign} of chapelDoors)assert(canStand(x,z+sign*1.6));
  for(const [x,z] of [[84,140],[122,136],[79,151],[89,151],[121.25,24.32]])assert(!canStand(x,z));
  for(const [x,z] of [[84,125],[84,148.6],[78.25,134.5],[122,143.5],[122,128.5],[roseCentre,85.5],[roseAxis,85.5],
    [149,116],[204,roseCross],[222,125],[67,133],[115,23],[116,152]]){
    const lines=roads.filter(([[[u,v]]])=>u===x&&v===z);
    assert(lines.length,'Missing walk from '+[x,z]);
    for(const [line] of lines)for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[u,v]=line[i],n=Math.ceil(Math.hypot(u-a,v-b)*3);
      for(let k=0;k<=n;k++){
        const X=a+(u-a)*k/n,Z=b+(v-b)*k/n;
        assert(canStand(X,Z),'Obstructed path '+[X,Z]);
      }
    }
  }
});

import {views} from '../src/estate.js';
import {itinerary,stops} from '../src/planner.js';
import {lakeSpan,carriagePoint} from '../src/carriage.js';
import {gardenHalt,chapelHalt} from '../src/grounds.js';
import {planRoute} from '../src/mapRoutes.js';

test('Palace carriages use the south drive and leave a connected walk to every garden destination',()=>{
  for(const [kind,halt,places] of [
    ['south-garden',gardenHalt,['Rose garden','Flower promenade','Reading arbour','Breakfast garden','Croquet lawn']],
    ['south-chapel',chapelHalt,['Chapel','Rectory']]
  ]){
    const [start,end]=lakeSpan(kind),step=carriagePoint(end,1);
    assert.ok(Math.hypot(step.x-halt[0],step.z-halt[1])<.1);
    for(let s=start;s<end;s+=.5){
      const {x,z}=carriagePoint(s,1);
      if(z>0)assert.ok(x>140 && canStand(x,z),kind+' at '+[x,z]);
    }
    for(const label of places){
      const target=views.find(v=>v.label===label),leg=itinerary(stops[0],target,'coach');
      assert.equal(leg.lake,kind);
      assert.ok(leg.drive>0 && leg.onward>0 && !leg.bearing,label);
      const {via,points}=planRoute(step,target);
      assert.equal(via,null,label);
      assert.ok(points.length>1 && points.every(([x,z])=>canStand(x,z)),label);
    }
  }
});
