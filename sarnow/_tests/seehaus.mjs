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
// Keep tree trunks and crowns out of the view to the island. Include
// the downhill side of the lawn, well beyond the immediate terrace.
for(let i=0;i<garden.count;i++) {
  const [u,v]=fromHill(garden.xyz[i*5],garden.xyz[i*5+2]);
  const y=garden.xyz[i*5+1];
  if(v>21 && v<190 && Math.abs(u)<2.25) {
    const sight=(house.floor-.12+1.69)*(1-(v-12.8)/164.2);
    assert(y<sight,'Island view obstructed at '+[u,v]);
  }
  if(Math.abs(u)<6 && Math.abs(v+29.6)<4) {
    assert(y<house.floor+.04,'Front bed screens the steps');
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
  for(const [u,v] of [[-12,46],[0,12.8],[-12.75,-53],[-10,-43]]) clear(u,v);
  for(let u=-24;u<=29;u+=.125) clear(u,13.86);
  for(const u of [-3.32,0,3.32]) for(let v=7;v<19;v+=.125) clear(u,v);
  for(let v=-42;v<=-7;v+=.125) clear(0,v);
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
// A ray from the middle arch down to the water in front of the island.
const [islandX,islandZ]=fromHill(-98,430.5);
assert(Math.abs(islandX)<1e-6 && islandZ>257 && islandZ<259);
const eye=ground(...toHill(0,12.8))+1.69;
assert(shore(...toHill(0,177))<0);
for(let i=0;i<194;i++) {
  const t=i/194;
  assert(terrain(...toHill(0,12.8+164.2*t))<eye*(1-t));
}
assert.equal(ground(...toHill(0,12.8)),house.floor-.12);
console.log('Seehaus glazing, island sightline, carriage drive, seven entrances and terrace clearances passed.');
