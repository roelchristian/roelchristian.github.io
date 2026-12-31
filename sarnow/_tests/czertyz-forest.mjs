import assert from 'node:assert/strict';
import test from 'node:test';
import {forester,skidTrails,inCzertyz,workingGlade,forestWorkBlocked,buildForestWork} from '../src/czertyz.js';
import {districtRoutes} from '../src/districtPlan.js';
import {localMesh} from '../src/mesh.js';
import {fringeCover} from '../src/forestPlan.js';

test('Czertyż extraction rides remain clear, isolated from through traffic',()=>{
  const lane=districtRoutes[7][0];
  assert.ok(lane.filter(p=>inCzertyz(...p)).length>.7*lane.length);
  assert.ok(forestWorkBlocked(...forester,true));
  assert.equal(skidTrails.length,4);
  for(const path of skidTrails){
    assert.ok(lane.some(p=>Math.hypot(p[0]-path[0][0],p[1]-path[0][1])<.01));
    for(let i=1;i<path.length;i++){
      const [u,v]=path[i-1],[a,b]=path[i];
      for(let j=0;j<=16;j++){
        const x=u+(a-u)*j/16,z=v+(b-v)*j/16;
        assert.ok(workingGlade(x,z)&&inCzertyz(x,z));
        assert.equal(fringeCover(x,z),0);
        assert.ok(!forestWorkBlocked(x,z,true));
      }
    }
  }
  for(const p of lane)assert.ok(!forestWorkBlocked(...p,true));
});

test('Czertyż sparse forestry details stay below 1,500 static triangles',()=>{
  const {count,xyz}=localMesh(()=>buildForestWork((x,z)=>.035*x-.024*z)).data;
  assert.ok(count>0&&count<=4500);
  for(let i=0;i<count*5;i+=5)assert.ok(Number.isFinite(xyz[i]+xyz[i+1]+xyz[i+2]));
});
