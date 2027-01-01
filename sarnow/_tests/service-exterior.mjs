import assert from 'node:assert/strict';
import {localMesh} from '../src/mesh.js';
import {buildings} from '../src/grounds.js';
import {outbuilding} from '../src/buildings.js';
import {canStand} from '../src/estate.js';
import {serviceDoors,crossService,lower,upper} from '../src/servicePlan.js';
import {studPlans} from '../src/studPlan.js';
import {opening} from '../src/yardPlan.js';

// All the non-garden service buildings share the outdoor scene. Check
// the glazed openings against the plans, including the short returns.
const lots=buildings.filter(([kind])=>!['gardener','store','stove'].includes(kind));
let triangles=0;
for(const lot of lots) {
  const [kind,x,z]=lot;
  const mesh=localMesh(()=>outbuilding(lot)).data;
  const glass=[];
  triangles+=mesh.count/3;
  for(let i=0;i<mesh.count;i++) {
    const a=mesh.xyz[i*5],b=mesh.xyz[i*5+1],c=mesh.xyz[i*5+2];
    assert(Number.isFinite(a+b+c));
    if(mesh.bytes[i*20+19]===15) glass.push([a,c,b]);
  }
  const plan=studPlans.find(p=>p.x===x && p.z===z);
  const windows=plan?plan.windows.filter(w=>w[0]!==plan.doors[0][0]).map(w=>opening(plan,w)):
    kind==='annexe'?[...lower.windows,...upper.windows]:[];
  for(const w of windows) {
    const levels=new Set();
    for(const [u,v,y] of glass) {
      const along=(u-w.x)*w.dz-(v-w.z)*w.dx,depth=(u-w.x)*w.dx+(v-w.z)*w.dz;
      if(depth>0 && depth<.1 && Math.abs(Math.abs(along)-w.width/2)<.001) levels.add(y);
    }
    assert(levels.size>=2,kind+' missing casement '+[w.x,w.z]);
  }
}
assert(triangles<74000,'Service ranges exceed their static mesh budget');
const buildingsWithDoors=new Set(['annexe','kitchen',...studPlans.map(p=>p.id)]);
for(const site of serviceDoors.filter(s=>buildingsWithDoors.has(s.service))) {
  const out=crossService(crossService({},site),site);
  assert(canStand(out.x,out.z),site.service+' exit obstructed');
}
for(const mounted of [true,false]) {
  for(const p of [[87,-76],[49,-80],[49,-114],[67,-37.5],[81.125,-48.6],[71.125,-52.3]]) assert(canStand(...p,mounted),String(p));
}
console.log('Service elevations, window positions, passages and exits passed.',triangles,'triangles.');
