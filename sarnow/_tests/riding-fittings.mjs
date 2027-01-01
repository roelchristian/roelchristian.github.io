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

import {schoolClock} from '../src/ridingFittings.js';
import {fieldFurniture,ridingGroundsBlocked} from '../src/ridingGroundsPlan.js';
for(const [,x,z] of fieldFurniture)assert(ridingGroundsBlocked(x,z,true));
let built=0;
const clock=schoolClock(mesh=>{built++;return mesh;});
clock({x:0,z:0},0,()=>0,()=>assert.fail());
assert.equal(built,0);
for(const [minutes,h,m] of [[0,0,0],[195,97.5,90],[405,202.5,270],[720,0,0],[1439.5,359.75,357],[195,97.5,90]]){
  const angles=[];
  clock({x:141,z:-350},minutes,()=>22.96,(_,model)=>{
    angles.push((Math.atan2(model[4],model[5])*180/Math.PI+360)%360);
  });
  assert.equal(angles.length,2);
  assert(Math.abs(angles[0]-h)<.0001 && Math.abs(angles[1]-m)<.0001);
}
assert.equal(built,2);
