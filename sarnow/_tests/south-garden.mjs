import test from 'node:test';
import assert from 'node:assert/strict';
import {canStand} from '../src/estate.js';
import {buildPrivateGarden} from '../src/privateGarden.js';
import {buildRoseGarden} from '../src/rose-detail.js';
import {localMesh} from '../src/mesh.js';
import {roads} from '../src/grounds.js';
import {e2Height,e2Room} from '../src/e2Plan.js';
import {limeWalkZ,flowerApronZ} from '../src/towerWalkPlan.js';
import {roseCentre,roseGate,roseCross,roseEnd,approachLength} from '../src/roseWalk.js';

test('South chapel, sacristy and chaplain’s rooms',()=>{
  for(const [x,z,name] of [[94.705,34,'House chapel'],[94.705,14,'Sacristy'],[101,27,'Loggia passage'],[106,30,'Chaplain’s sitting room']]){
    assert.equal(e2Room(x,z)[3],name);
    assert.equal(e2Height(x,z),0);
  }
});

test('Rose axis, terrace openings and private paths',()=>{
  const {data,radius}=localMesh(buildPrivateGarden);
  assert(Number.isFinite(radius));
  console.log('Chapel grove and south gardens',data.count/3,'triangles');
  localMesh(buildRoseGarden);
  assert.equal(views.find(v=>v.label==='Rose garden').x,roseCentre);
  const door=views.find(v=>v.label==='Chapel');
  assert.equal(door.x,101);
  assert(canStand(door.x,door.z));
  for(let z=roseGate-approachLength;z<roseEnd+2;z+=.2)assert(canStand(roseCentre,z),'Rose axis '+z);
  for(const [x,z] of [[roseCentre,limeWalkZ],[165,124],[240.5,limeWalkZ],[222,125],[204,roseCross],
    [115,23],[149,limeWalkZ],[149,26],[140,flowerApronZ],[140,169.5]]){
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
    ['south-garden',gardenHalt,['Rose garden','Flower promenade','Reading arbour','Breakfast garden','Croquet lawn','South loggia steps']],
    ['south-chapel',chapelHalt,['South summer house','South promenade']]
  ]){
    const [start,end]=lakeSpan(kind),step=carriagePoint(end,1);
    assert.ok(Math.hypot(step.x-halt[0],step.z-halt[1])<.16);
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
