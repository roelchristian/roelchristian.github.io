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
  [groundFurniture,[[10.9,6.49],[10.29,8.56],[1.98,51.02],[6.22,49.49],[9.19,49.37],[-7.34,-27.34]]],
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

// Check both new enfilades and all four return pairs against their actual
// furniture, jambs, clear approach and the swing of the door leaves.
import {groundPlan} from '../src/palacePlan.js';
import {firstPlan} from '../src/palaceFirst.js';
import {doors,upperDoors,clearDoorLeaves} from '../src/palaceDoors.js';
import {extensionFurniture,extensionLabels,buildApartments} from '../src/stateApartments.js';
for(const plan of [groundPlan,firstPlan]) {
  const upper=plan.upper, leaves=upper?upperDoors:doors;
  const all=upper?firstFurniture:groundFurniture;
  assert.equal(extensionLabels(upper).length,15);
  for(const [e,s,,name] of extensionLabels(upper)) {
    assert(canWalkPalace(s,-11-e,plan)&&clearDoorLeaves(s,-11-e,upper),name);
    assert(extensionFurniture(upper).some(([a,b,c,d])=>Math.hypot((a+c)/2-e,(b+d)/2-s)<4.3),name);
  }
  for(const rect of extensionFurniture(upper)) {
    const [a,b,c,d]=rect;
    for(const other of [...plan.walls,...all]) {
      if(other===rect) continue;
      const [l,t,r,u]=other;
      assert(a>=r || b>=u || c<=l || d<=t,'Overlap '+rect+' with '+other);
    }
    for(const door of leaves) for(const side of door.hinges) {
      const local=(x,y)=>door.east?[x-door.e,y-door.s]:[y-door.s,x-door.e];
      const [l,t]=local(a-.04,b-.04), [r,u]=local(c+.04,d+.04);
      const span=door.w/2-.032;
      const left=span-(side>0?r:-l), right=span-(side>0?l:-r);
      const back=door.swing*(door.swing>0?t:u)-Math.abs(door.offset);
      const front=door.swing*(door.swing>0?u:t)-Math.abs(door.offset);
      if(right<0 || front<0) continue;
      assert(Math.hypot(Math.max(left,0),Math.max(back,0))>=door.span-.032,
        'Swing at '+[door.e,door.s]+' strikes '+rect);
    }
  }
}
const packed=localMesh(buildApartments).data;
assert(packed.count>0 && packed.bytes.byteLength<6*1024*1024);
console.log('Palace destinations, furniture, attic and thirty furnished extensions passed.');
