import assert from 'node:assert/strict';
import {base,mx,mz,doors,rise,flights,levelOf,millStep,cells,wheel,spindle,gearZ,runs} from '../src/millPlan.js';
import {rotors,buildMillRooms,axlePose} from '../src/millRooms.js';
import {serviceDoor,crossService,serviceRoom} from '../src/servicePlan.js';
import {travel,eyeHeight} from '../src/travel.js';
import {position,resumePosition} from '../src/tourState.js';
import {indoorBounds,mapFloors} from '../src/indoorMap.js';
import {localMesh} from '../src/mesh.js';
import {buildMill} from '../src/mill.js';
import {terrain,canStand} from '../src/estate.js';

const outside=localMesh(()=>buildMill(()=>{},terrain)).data;
assert(outside.count>0 && outside.count/3<40000);
for(let i=0;i<outside.count;i++) for(let j=0;j<3;j++) assert(Number.isFinite(outside.xyz[5*i+j]));
let count=0;
for(const build of [buildMillRooms,...rotors.map(r=>r.build)]) {
  const {data}=localMesh(build);
  count+=data.count/3;
  for(let i=0;i<data.count;i++) for(let j=0;j<3;j++) assert(Number.isFinite(data.xyz[5*i+j]));
}
assert(count>0 && count<60000);
function rotate(m,x,y,z) {
  return [0,1,2].map(i=>x*m[i]+y*m[i+4]+z*m[i+8]+m[i+12]);
}
for(const t of [0,.017,1.53,3671]) {
  const [x,y,z]=rotate(axlePose(t),...wheel);
  assert(Math.hypot(x-wheel[0],y-wheel[1],z-wheel[2])<1e-7);
}
// The upright shaft turns twice per wheel revolution and the two runner
// pinions counter-rotate at three times the speed of the spur wheel.
for(const [i,u] of [spindle,...runs].entries()) {
  const x=mx+u,z=mz+gearZ;
  for(const t of [0,.375,53.38]) {
    const angle=t*(i===0?-.62:1.86);
    const [a,b,c]=rotate(rotors[i+1].pose(t),x+1,6.293,z);
    assert(Math.hypot(a-x-Math.cos(angle),b-6.293,c-z-Math.sin(angle))<1e-7);
  }
}
for(const site of doors) {
  const c=crossService({},site),exit=crossService(c,site);
  assert.equal(serviceDoor(c),site);
  assert(canStand(exit.x,exit.z,true));
  assert.equal(serviceDoor(exit),site);
}
const c={label:'Lower mill',boats:[],...crossService({},doors[0])};
function walk(u,v) {
  const x=u+mx,z=v+mz;
  c.yaw=Math.atan2(x-c.x,c.z-z);
  travel(c,Math.hypot(x-c.x,z-c.z)/2.65,{f:1},{});
  assert(Math.hypot(x-c.x,z-c.z)<.001,'Blocked heading to '+[u,v]+' from '+[c.x-mx,c.z-mz,c.serviceRise]);
  const copy=resumePosition(position(c,false,false));
  assert.equal(copy?.service,'mill');
  assert(Math.abs(copy.y-(base+c.serviceRise+eyeHeight(false)))<1e-6);
  assert.equal(mapFloors(copy).current,levelOf(c));
  assert.equal(mapFloors(copy).levels.length,3);
  assert(indoorBounds(c).width>31);
}
function stair(i,reverse=false) {
  const {x,start,end}=flights[i];
  const dir=Math.sign(end-start);
  const a=reverse?end+dir*.65:start-dir*.65,b=reverse?start-dir*.65:end+dir*.65;
  walk(x,a);
  walk(x,(a+b)*.5);
  assert(Math.abs(c.serviceRise-(i+.5)*rise)<1e-6);
  assert(!millStep({...c},mx+x+.7,c.z));
  assert.equal(serviceDoor(c),undefined);
  walk(x,b);
  assert.equal(c.serviceRise,rise*(i+Number(!reverse)));
}
walk(0,0);walk(0,9.42);walk(0,0);walk(4.91,0);
stair(0);
walk(3.09,-10.35);
stair(1);
walk(3.09,0);walk(0,0);walk(0,7.58);walk(-1.32,7.59);
assert.equal(serviceRoom(c),'Millstones');
walk(0,0);walk(3.09,0);
stair(1,true);stair(0,true);
walk(1.5,-3.51);walk(-4.98,-3.51);
assert.equal(serviceDoor(c),doors[1]);
for(const [i,list] of cells.entries()) for(const r of list)
  assert(!millStep({serviceRise:i*rise},mx+r.u,mz+r.v),r.kind);
console.log('Mill doors, stairs, landings, floor plans, machinery and restoration passed.',count,'triangles');

// The long forebay crossing admits people only. Neither the lower leat
// nor the waste channel should admit a horse beside it.
import {lakeSpan,carriagePoint} from '../src/carriage.js';
import {gardenTransfer} from '../src/gardenPlaces.js';
import {millCourt} from '../src/parkroads.js';
import {ground} from '../src/estate.js';
for(let z=124.5;z<138.5;z+=.25){
  assert(canStand(-475.5,z));
  assert(!canStand(-475.5,z,true));
  assert.equal(ground(-475.5,z),.85);
}
for(const z of [130.43,137])assert(!canStand(-479,z,true));
for(const [x,z] of millCourt)assert(canStand(x,z,true));
const branch=gardenTransfer({label:'Lower mill'});
assert.equal(branch,'mill-halt');
const [start,end]=lakeSpan(branch);
for(let s=start;s<=end;s+=.5){
  const {x,z,heading}=carriagePoint(s,1);
  if(x> -405)continue;
  for(const d of [-1.1,0,1.1])
    assert(canStand(x+d*Math.cos(heading),z+d*Math.sin(heading),true),'Mill coach blocked at '+[x,z]);
}
const halt=carriagePoint(end,1);
assert(Math.hypot(halt.x-mx,halt.z-mz)<32);
