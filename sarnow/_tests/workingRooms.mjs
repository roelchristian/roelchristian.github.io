import assert from 'node:assert/strict';
import {canStand,ground,terrain} from '../src/estate.js';
import {rooms,roomDoors,floorOf,worksShelter} from '../src/workingRooms.js';
import {estateEntrances,swing} from '../src/estateDoors.js';
import {buildEconomyWorks} from '../src/economyWorks.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
const doors=roomDoors(terrain),all=estateEntrances();
assert.equal(rooms.length,37);
assert.equal(rooms.filter(r=>r.kind==='rent').length,1,'Separate public estate office');
let worst=0;
for(const [i,r] of rooms.entries()){
  const {point,lot,kind,door,D,W,fit}=r,d=doors[i];
  assert(all.some(e=>e.x===d.x&&e.z===d.z));
  assert(swing(d,d.x,d.z)>.98);
  assert(worksShelter(d));assert(!worksShelter({...d,aerial:true}));
  assert(!canStand(d.x,d.z,true));
  const floor=floorOf(lot,terrain);
  let prev=ground(...point(door,D+r.run+.2));
  for(let j=0;j<=Math.round((D+r.run+.2)*10);j++){
    const v=D+r.run+.2-j/10,pos=point(door,v);
    assert(canStand(...pos),kind+' blocked at '+pos);
    const y=ground(...pos);
    if(v<D-.01)assert(Math.abs(y-floor)<1e-5);
    worst=Math.max(worst,Math.abs(y-prev));prev=y;
  }
  assert(!canStand(...point(0,-D)),kind);
  assert(!canStand(...point(W,0)),kind);
  for(const a of fit){
    assert(!canStand(...point(a.u,a.v)),kind+' '+a.type);
    for(const b of fit)if(a!==b)assert(Math.abs(a.u-b.u)>=(a.b+b.b)/2||Math.abs(a.v-b.v)>=(a.t+b.t)/2,kind+' '+a.type+' '+b.type);
  }
}
assert(worst<.11,'abrupt step '+worst);
let cells;
const common=localMesh(buildEconomyWorks);assert(common.data.count>0);
const base=localMesh(()=>{cells=collectExteriors(buildEconomyWorks)});
const close=localMesh(()=>{for(const c of cells)for(const f of [...c.parts,...c.finish])f()});
for(const {data} of [base,close,common]){
  assert(data.count>0);
  for(let i=0;i<data.count*5;i+=5)assert(Number.isFinite(data.xyz[i]+data.xyz[i+1]+data.xyz[i+2]));
}
console.log({rooms:rooms.length,software:common.data.count/3,base:base.data.count/3,close:close.data.count/3,cells:cells.length,worst});
