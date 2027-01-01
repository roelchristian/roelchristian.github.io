import assert from 'node:assert/strict';
import {frame,outbuilding} from '../src/buildings.js';
import {terrain} from '../src/estate.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {buildings} from '../src/grounds.js';
import {localMesh} from '../src/mesh.js';
import {buildStableDetails} from '../src/stableDetails.js';
import {studPlans} from '../src/studPlan.js';

// Check the yard independently of distant scenery. Include the actual
// service door cutters, which also run on the deferred stonework.
let peak=0;
for(const q of [...studPlans,null]){
  const lot=q && buildings.find(b=>b[1]===q.x && b[2]===q.z);
  const name=q?.id??'clock gate';
  let cells;
  localMesh(()=>{
    cells=collectExteriors(()=>q?outbuilding(lot):buildStableDetails(()=>{},terrain,frame));
  });
  assert(cells.some(c=>c.finish.length),name);
  for(const c of cells){
    const {count,xyz}=localMesh(()=>{
      for(const part of [...c.parts,...c.finish])part();
    }).data;
    assert(count>0 && count%3===0,name);
    peak=Math.max(peak,count/3);
    for(let i=0;i<count*5;i+=5){
      const x=xyz[i],y=xyz[i+1],z=xyz[i+2];
      assert(x>=c.l-.001 && x<=c.r+.001 && y>=c.b-.001 && y<=c.t+.001 &&
        z>=c.n-.001 && z<=c.f+.001,name+' detail outside cell');
    }
  }
}
console.log('Stable fronts and clock gate passed. Largest individual detail cell',peak,'triangles.');
