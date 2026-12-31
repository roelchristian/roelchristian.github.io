import test from 'node:test';
import assert from 'node:assert/strict';
import {barLotStart,barLaneStart,sideRoads,solids,premises,eastBlocked} from '../src/liszniaPlan.js';
import {districtRoutes} from '../src/districtPlan.js';
import {districtHeight} from '../src/districtLand.js';
import {regionHeight} from '../src/regionPlan.js';

test('Lower village ties into both existing lanes and clears the whole wheelway',()=>{
  const roads=sideRoads.slice(barLaneStart,barLaneStart+4);
  const joins=(paths,[x,z])=>paths.some(([line])=>line.some(([a,b])=>a===x&&b===z));
  assert.ok(joins(districtRoutes,roads[0][0][0]));
  assert.ok(joins(sideRoads.slice(0,barLaneStart),roads[0][0].at(-1)));
  for(const [line,width] of roads){
    for(let j=1;j<line.length;j++){
      const [x,z]=line[j-1],dx=line[j][0]-x,dz=line[j][1]-z,len=dx*dx+dz*dz;
      for(const b of solids){
        const t=Math.max(0,Math.min(1,((b.x-x)*dx+(b.z-z)*dz)/len));
        assert.ok(Math.hypot(x+dx*t-b.x,z+dz*t-b.z)>Math.hypot(b.w,b.d)+width/2,JSON.stringify(b));
      }
    }
  }
});
test('Lower holdings have usable door approaches and stable foundations',()=>{
  const height=(x,z)=>districtHeight(x,z,regionHeight(x,z,0));
  for(const b of premises.slice(barLotStart)){
    const {x,z,w,d,frontSign:s}=b;
    assert.ok(eastBlocked(x,z,true));
    assert.ok(!eastBlocked(x+s*(w/2+1),z,true),JSON.stringify(b));
    for(const a of [-1,1])for(const c of [-1,1])
      assert.ok(Math.abs(height(x+a*w/2,z+c*d/2)-height(x,z))<.6,JSON.stringify(b));
  }
});
