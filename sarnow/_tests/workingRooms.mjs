import assert from 'node:assert/strict';
import {canStand,ground,terrain} from '../src/estate.js';
import {rooms,roomDoors,floorOf,worksShelter} from '../src/workingRooms.js';
import {estateEntrances,swing} from '../src/estateDoors.js';
import {buildEconomyWorks} from '../src/economyWorks.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {workerRoads} from '../src/villageWorkersPlan.js';
const doors=roomDoors(terrain),all=estateEntrances();
assert.equal(rooms.length,60);
assert.equal(rooms.filter(r=>r.orchard).length,16);
assert.equal(rooms.filter(r=>r.kind==='rent').length,1,'Separate public estate office');
let worst=0;
for(const [i,r] of rooms.entries()){
  const {point,lot,kind,door,D,W,fit}=r,d=doors[i];
  assert(all.some(e=>e.x===d.x&&e.z===d.z));
  if(r.orchard){
    const [x,z]=point(door,D+.45);
    assert(workerRoads.some(([path])=>Math.hypot(path.at(-1)[0]-x,path.at(-1)[1]-z)<.01),'orchard doorstep');
  }
  if(['quarters','tenement','bunkhouse'].includes(kind)){
    for(const type of ['wash','stove','seat','supper'])assert(fit.some(f=>f.type===type));
    if(kind!=='bunkhouse')assert.equal(fit.filter(f=>['bed','cradle'].includes(f.type)).length,2);
    for(let v=0;v>=-D+.55;v-=.1)assert(canStand(...point(Math.sign(door)*.58,v)),kind+' back aisle');
  }
  assert(swing(d,d.x,d.z)>.98);
  assert(worksShelter(d));assert(!worksShelter({...d,aerial:true}));
  assert(!canStand(d.x,d.z,true));
  const floor=floorOf(lot,terrain);
  let prev=ground(...point(door,D+r.run+.2));
  for(let j=0;j<=Math.round((D+r.run+.2)*10);j++){
    const v=D+r.run+.2-j/10;
    // Turn alongside the engine once inside the double doors.
    const u=kind==='fireDepot'?-1.75*Math.max(0,Math.min(1,(3.5-v)/1.6)):door;
    const pos=point(u,v);
    assert(canStand(...pos),kind+' blocked at '+pos);
    const y=ground(...pos);
    if(v<D-.01)assert(Math.abs(y-floor)<1e-5);
    worst=Math.max(worst,Math.abs(y-prev));prev=y;
  }
  assert(!canStand(...point(0,-D)),kind);
  assert(!canStand(...point(W,0)),kind);
  for(const a of fit){
    assert(!canStand(...point(a.u,a.v)),kind+' '+a.type);
    for(const b of fit)if(a!==b)assert(Math.abs(a.u-b.u)+1e-8>=(a.b+b.b)/2||Math.abs(a.v-b.v)+1e-8>=(a.t+b.t)/2,kind+' '+a.type+' '+b.type);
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

// Exercise both sides of the upper landings and return by the same flight.
for(const r of rooms.filter(r=>r.upper.length)){
  const office=r.kind==='rent',base=floorOf(r.lot,terrain),rise=office?3.8:2.94;
  const u=office?0:Math.sign(r.door)*2.15,top=office?-6.2:-3.12;
  const path=[[u,2],[u,top],[office?2.63:0,top],[office?2.63:0,0]];
  let level=base;
  for(const [i,a] of path.concat(path.slice(0,-1).reverse()).entries()){
    const b=path[i<=3?Math.max(0,i-1):7-i];
    for(let j=0;j<=100;j++){
      const p=r.point(...a.map((v,k)=>b[k]+(v-b[k])*j/100));
      assert(canStand(...p,false,level),r.kind+' stair or landing '+p);
      const h=ground(...p,level);
      assert(Math.abs(h-level)<.1,r.kind+' discontinuous floor');
      level=h;
    }
    if(i===3)assert(Math.abs(level-base-rise)<.001);
  }
  assert(Math.abs(level-base)<.001);
  for(const f of r.upper)assert(!canStand(...r.point(f.u,f.v),false,base+rise),r.kind+' upstairs '+f.type);
}
const study=doors.at(-1);
assert(all.some(d=>d.x===study.x&&d.z===study.z));
for(let z=-494;z<=-488;z+=.1)assert(canStand(study.x,z),'villa study threshold');

import {schoolClock} from '../src/ridingFittings.js';
const draw=schoolClock(m=>m),angles=[];
draw({x:-45,z:-540},195,terrain,(_,model)=>{
  angles.push((Math.atan2(-model[4],model[5])*180/Math.PI+360)%360);
  assert.equal(model[12],-45);
  assert(model[14]<-525.74);
});
assert.equal(angles.length,2);
assert(Math.abs(angles[0]-97.5)<.001&&Math.abs(angles[1]-90)<.001);
