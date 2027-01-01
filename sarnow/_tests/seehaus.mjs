import assert from 'node:assert/strict';
import {localMesh} from '../src/mesh.js';
import {buildSeehaus,buildSeeGlass} from '../src/seehaus.js';
import {lakeGarden} from '../src/lakeGarden.js';
import {terrain,ground,trees,canStand,shore} from '../src/estate.js';
import {house,toHill,fromHill} from '../src/grounds.js';
import {seeDoors,crossSee,seeDoor} from '../src/seeAccess.js';
import {buildParkSpecimens} from '../src/parkSpecimens.js';

const houseMesh=localMesh(buildSeehaus).data;
const garden=localMesh(()=>lakeGarden(terrain,trees)).data;
assert(garden.count/3<70000);
let planting=0;
// Keep tree trunks and crowns out of the salon view over open water. Include
// the downhill side of the lawn, well beyond the immediate terrace.
for(let i=0;i<garden.count;i++) {
  const [u,v]=fromHill(garden.xyz[i*5],garden.xyz[i*5+2]);
  const y=garden.xyz[i*5+1];
  if(v>21 && v<190 && Math.abs(u)<2.25) {
    const sight=(house.floor-.12+1.69)*(1-(v-12.8)/164.2);
    assert(y<sight,'Water view obstructed at '+[u,v]);
  }
  if(Math.abs(u+17)<5 && Math.abs(v+11.46)<.7) {
    assert(y<house.floor+.04,'Service border screens the windows');
    if(garden.bytes[i*20+19]===92) planting++;
  }
}
assert(planting>0);
localMesh(buildParkSpecimens);
const panes=localMesh(buildSeeGlass).data;
assert.equal(panes.count,61*6);
for(let i=0;i<panes.count;i++) assert.equal(panes.bytes[i*20+19],22);
for(const mesh of [houseMesh,garden,panes]) {
  const xyz=mesh.xyz;
  for(let i=0;i<mesh.count;i++) for(let j=0;j<3;j++) assert(Number.isFinite(xyz[i*5+j]));
}
for(const mounted of [true,false]) {
  const clear=(u,v)=>assert(canStand(...toHill(u,v),mounted),'Blocked at '+[u,v]);
  for(const [u,v] of [[0,27],[0,12.8],[0,-22],[-14,-17.5]]) clear(u,v);
  for(let u=-24;u<=29;u+=.125) clear(u,13.86);
  for(const u of [-3.32,0,3.32]) for(let v=7;v<19;v+=.125) clear(u,v);
  for(let v=-22;v<=-7;v+=.125) clear(0,v);
  for(const side of [-1,1]) {
    assert(!canStand(...toHill(side*15.3,11.37),mounted));
    assert(!canStand(...toHill(side*15,15.06),mounted));
  }
}
for(const door of seeDoors) {
  const pos=crossSee({inSee:true},door);
  assert(canStand(pos.x,pos.z));
  assert.equal(seeDoor(pos,false),door);
}
// The salon faces open water south of the island. The lower-ground
// cellar remains above normal lake level and the old site is walkable.
assert(canStand(-139,176));
assert(house.floor-2.95>0);
const [sx,sz]=toHill(0,1);
assert(Math.abs(Math.atan2(sx-house.x,house.z-sz)*180/Math.PI-24)<1e-8);
for(let d=48;d<=278;d+=2)assert(shore(...toHill(0,d))<0 && terrain(...toHill(0,d))<0);
const eye=ground(...toHill(0,12.8))+1.69;
assert(shore(...toHill(0,177))<0);
for(let i=0;i<194;i++) {
  const t=i/194;
  assert(terrain(...toHill(0,12.8+164.2*t))<eye*(1-t));
}
assert.equal(ground(...toHill(0,12.8)),house.floor-.12);
console.log('Seehaus glazing, salon sightline, carriage drive, seven entrances and terrace clearances passed.');
