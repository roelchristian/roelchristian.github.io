import assert from 'node:assert/strict';
import {schoolFittings,ridingHallAccess} from '../src/ridingHallPlan.js';
import {buildRidingHall} from '../src/ridingHall.js';
import {buildRidingGrounds} from '../src/ridingGrounds.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {studPlans} from '../src/studPlan.js';
import {yardStep} from '../src/yardPlan.js';
import {roomGeometry} from '../src/roomGeometry.js';
for(const [x,z] of schoolFittings)assert.equal(ridingHallAccess(x,z),false);
for(let z=-338.6;z<=-333.6;z+=.1)assert.equal(ridingHallAccess(150.15,z),true);
const cells=collectExteriors(()=>{
 const {data}=localMesh(()=>{buildRidingHall();buildRidingGrounds()});
 assert(data.count>0 && data.count%3===0);
 console.log('School and grounds triangles',data.count/3);
});
assert(cells.length>0);
for(const cell of cells)for(const draw of [...cell.parts,...cell.finish])localMesh(draw);
for(const p of studPlans){
  const {mesh}=roomGeometry(p.id,true);
  assert(mesh.runs.every(r=>[r.l,r.r,r.n,r.f,r.b,r.t].every(Number.isFinite)));
  for(const entry of p.items){
    const [kind,x,z,w,d]=entry;
    if(!['rugRail','wash','chair','curry','oatBin','coachChest'].includes(kind))continue;
    assert(!yardStep(p,p.x+x,p.z+z));
    for(const other of p.items)if(other!==entry){
      const [type,u,v,a,b]=other;
      assert(Math.abs(x-u)>=(a+w)/2 || Math.abs(z-v)>=(b+d)/2,p.id+' '+kind+' overlaps '+type);
    }
  }
  console.log(p.id,mesh.data.count/3);
}
