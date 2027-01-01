import assert from 'node:assert/strict';
import {test} from 'node:test';
import {ground,terrain,canStand} from '../src/estate.js';
import {worksShelter} from '../src/workingRooms.js';
import {ranges,farmTurns,farmFloorAt} from '../src/outfarmPlan.js';
import {buildOutfarms} from '../src/outfarms.js';
import {courtPlots} from '../src/farmCourtsPlan.js';
import {homePlans} from '../src/courtHomePlan.js';
import {drawCourtBuilding} from '../src/courtBuildings.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {localMesh} from '../src/mesh.js';

test('Furnished farm ranges retain clear passages, level floors and shelter',()=>{
  // The old ranges register furniture obstacles during construction.
  let cells;
  const {data}=localMesh(()=>{cells=collectExteriors(()=>{
    buildOutfarms(()=>{});
    for(const b of courtPlots)if(!b.open&&!b.home)drawCourtBuilding(b);
  });});
  function check(mesh){
    for(let j=0;j<mesh.count*5;j+=5)
      assert(Number.isFinite(mesh.xyz[j]+mesh.xyz[j+1]+mesh.xyz[j+2]));
  }
  check(data);
  for(const cell of cells)check(localMesh(()=>{for(const f of [...cell.parts,...cell.finish])f();}).data);
  function passage(x,z,c,s,D,doors,home,house){
    const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
    const floor=terrain(x,z)+(home?.08:.085);
    for(const centre of doors)for(const delta of [-.21,0,.21]){
      for(let v=D+2;v>=(home?D-1:0);v-=.125){
        const pos=at(centre+delta,v);
        assert(canStand(...pos),'entrance '+pos);
        if(v<D){
          assert.equal(ground(...pos),floor);
          assert(worksShelter({x:pos[0],z:pos[1]}));
        }
      }
    }
    if(house)for(const side of [-1,1])for(const v of [2.2,-2.2]){
      for(let u=v>0?0:3;u<=15;u+=.125){
        const pos=at(side*u,v);
        assert(canStand(...pos),'farmhouse passage '+pos);
      }
    }
  }
  for(const [x,z,w,d,k] of ranges){
    const a=farmTurns[k]*Math.PI/2;
    passage(x,z,Math.round(Math.cos(a)),Math.round(Math.sin(a)),Math.min(w,d)/2,[0],false,k===2);
  }
  for(const b of courtPlots){
    if(b.open)assert(!farmFloorAt(b.x,b.z));
    else passage(b.x,b.z,b.c,b.s,b.d/2,homePlans[b.kind]?.centres??[0],b.home,false);
  }
});
