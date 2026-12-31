import assert from 'node:assert/strict';
import {atticPlan,fittings} from '../src/atticPlan.js';
import {buildAttic} from '../src/attic.js';
import {localMesh} from '../src/mesh.js';
import {palaceDestinations} from '../src/mapRooms.js';
import {palaceStep} from '../src/palaceAccess.js';
import {canWalkPalace,groundFurniture,firstFurniture} from '../src/palacePlan.js';
import {cellarPlan} from '../src/cellarPlan.js';

for(const v of palaceDestinations)
  assert(palaceStep({...v},v.x,v.z),v.label);

const contains=([a,b,c,d],x,y)=>a<=x&&x<=c&&b<=y&&y<=d;
for(const [floor,points] of [
  [groundFurniture,[[10.9,6.49],[10.29,8.56],[1.98,31.02],[6.22,29.49],[9.19,29.37],[-7.34,-27.34]]],
  [firstFurniture,[[3.03,-9.26],[8.14,-9.26]]],
  [cellarPlan.furniture,[[10.21,-8.48],[-10.23,-3.42],[-7.07,16.95],[-7.27,26.28],[3.21,20.8]]]
]) for(const [x,y] of points) assert(floor.some(r=>contains(r,x,y)),[x,y].join(','));

for(const [e,s] of atticPlan.openings)
  assert(canWalkPalace(s,-11-e,atticPlan),'attic threshold '+[e,s]);
for(const [kind,e,s,w,d] of fittings) {
  assert(atticPlan.furniture.some(r=>contains(r,e,s)),kind);
  for(const [a,b,c,f] of atticPlan.walls)
    assert(e+w/2<=a+.012||e-w/2>=c-.012||s+d/2<=b+.012||s-d/2>=f-.012,kind+' at '+[e,s]);
}
for(const [e,s,key,name] of atticPlan.rooms) {
  if(key==='B'||key==='C') continue;
  const useful=fittings.filter(([kind,x,y])=>!['post','flue'].includes(kind)&&Math.hypot(x-e,y-s)<(key==='9'?7:5));
  assert(useful.length,name+' at '+[e,s]);
}
const {xyz,count}=localMesh(buildAttic).data;
assert(count>0);
for(let i=0;i<count;i++) for(let j=0;j<3;j++) assert(Number.isFinite(xyz[5*i+j]));
