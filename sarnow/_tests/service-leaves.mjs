import {buildVillageGrowth} from '../src/villageGrowth.js';
import assert from 'node:assert/strict';
import {serviceLeaves} from '../src/serviceLeaves.js';
import {terrain,canStand} from '../src/estate.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {buildings} from '../src/grounds.js';
import {outbuilding,frame} from '../src/buildings.js';
import {buildHouses} from '../src/houses.js';
import {buildFarm} from '../src/farm.js';
import {buildCivic} from '../src/civic.js';
import {buildMill} from '../src/mill.js';
import {buildMillRooms} from '../src/millRooms.js';
import {buildInn} from '../src/inn.js';
import {buildVillageRooms} from '../src/villageRooms.js';
import {villageRooms} from '../src/villageRoomsPlan.js';
import {yardPlans} from '../src/yardPlan.js';
import {roomGeometry} from '../src/roomGeometry.js';
import {serviceDoors,crossService,serviceStep,serviceDoor} from '../src/servicePlan.js';

const leaves=serviceLeaves(terrain);
assert.equal(leaves.length,serviceDoors.length);
// A clear centreline can conceal a chest or stock rack just inside
// a wide opening. Trace both wheel lines through to the arrival point,
// leaving the walker's normal clearance at narrow door jambs.
for(const d of serviceDoors) if(yardPlans.has(d.service)){
  const inside=crossService({},d),outside=crossService(inside,d);
  assert.equal(serviceDoor(inside),d);
  assert.equal(serviceDoor(outside),d);
  assert(canStand(outside.x,outside.z),d.label);
  const edge=Math.min(d.width/2-.26,d.width*.4);
  for(const offset of [-edge,0,edge]) for(let j=-14;j<=14;j++){
    const x=d.x+d.dx*j/10+d.dz*offset,z=d.z+d.dz*j/10-d.dx*offset;
    assert(j<=0?serviceStep(inside,x,z):canStand(x,z),d.service+' passage at '+[x,z]);
  }
}
// Cast a horizontal ray through the static mesh along the approach. Use
// barycentric weights in the plane of the opening to reconstruct depth.
function check({xyz,bytes,count},doors,inside) {
  xyz??=new Float32Array(bytes.buffer,bytes.byteOffset,count*5);
  for(const {x,z,dx,dz,y,insideY,service,width} of doors) {
    const h=inside?insideY:y;
    for(let i=0;i<count*5;i+=15) {
      if(Math.max(xyz[i+1],xyz[i+6],xyz[i+11])<h+.25||Math.min(xyz[i+1],xyz[i+6],xyz[i+11])>h+1.7)continue;
      if(Math.min(xyz[i],xyz[i+5],xyz[i+10])>x+3||Math.max(xyz[i],xyz[i+5],xyz[i+10])<x-3||
         Math.min(xyz[i+2],xyz[i+7],xyz[i+12])>z+3||Math.max(xyz[i+2],xyz[i+7],xyz[i+12])<z-3)continue;
      const u=j=>(xyz[j]-x)*dz-(xyz[j+2]-z)*dx;
      const v=j=>(xyz[j]-x)*dx+(xyz[j+2]-z)*dz;
      const a=u(i),b=u(i+5)-a,c=u(i+10)-a;
      const e=xyz[i+1]-h,f=xyz[i+6]-xyz[i+1],g=xyz[i+11]-xyz[i+1];
      const det=b*g-c*f;
      if(Math.abs(det)<1e-8)continue;
      for(const t of [.25,1.05,1.68]) for(const s of [-.29,0,.29]) {
        const l=((s*width-a)*g-(t-e)*c)/det,r=((t-e)*b-(s*width-a)*f)/det;
        if(l<0||r<0||l+r>1)continue;
        const d=(1-l-r)*v(i)+l*v(i+5)+r*v(i+10);
        assert(d<-.78||d>.54,service+' fixed obstruction at '+[x,z,s,t,d,inside]);
      }
    }
  }
}
const tree=()=>{};
for(const [filter,build] of [
  [id=>id==='kitchen'||id==='annexe'||(yardPlans.has(id)&&!yardPlans.get(id).kind),()=>buildings.forEach(outbuilding)],
  [id=>yardPlans.get(id)?.kind,()=>buildFarm(tree)],
  [id=>id==='inn'||(villageRooms.has(id)&&id!=='apothecary'&&!villageRooms.get(id).holding),()=>buildCivic(tree,terrain,frame)],
  [id=>villageRooms.get(id)?.holding!==undefined,buildVillageGrowth],
  [id=>id==='apothecary',()=>buildHouses(tree,terrain)],
  [id=>id==='mill',()=>buildMill(tree,terrain)]
]) {
  const doors=leaves.filter(d=>filter(d.service));
  let cells;
  check(localMesh(()=>{cells=collectExteriors(build);}).data,doors,false);
  check(localMesh(()=>{for(const c of cells)for(const build of [...c.parts,...c.finish])build();}).data,doors,false);
}
for(const id of new Set(leaves.map(d=>d.service))) {
  const data=id==='mill'?localMesh(buildMillRooms).data:id==='inn'?localMesh(()=>buildInn(terrain)).data:
    villageRooms.has(id)?localMesh(()=>buildVillageRooms(villageRooms.get(id),terrain)).data:roomGeometry(id,false).mesh.data;
  check(data,leaves.filter(d=>d.service===id),true);
}
console.log(leaves.length+' service openings clear on both sides, including deferred hardware.');
