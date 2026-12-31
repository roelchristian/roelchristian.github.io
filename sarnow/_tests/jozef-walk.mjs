import assert from 'node:assert/strict';
import {walkingCamera,jozefModel,walkingPose} from '../src/jozefWalk.js';
import {ground} from '../src/estate.js';
import {parsePreferences} from '../src/preferences.js';
assert.deepEqual(parsePreferences('{"thirdPerson":true}'),{thirdPerson:true});
assert.deepEqual(parsePreferences('{"thirdPerson":"false"}'),{});
const camera=walkingCamera(),dt=.05;
const court=Object.freeze({x:0,z:-62,y:ground(0,-62)+1.69,yaw:Math.PI,pitch:.188});
assert.equal(camera(court,dt,false,false),court);
const start=camera(court,dt,true,false);
assert.ok(start.z<court.z-3);
assert.equal(start.walker.z,court.z);
const step={...court,z:-61.88};
const walk=camera(step,dt,true,false);
assert.ok(walk.walker.phase>0);
assert.equal(camera(step,dt,true,false).walker.phase,walk.walker.phase);
assert.equal(camera({...step,yaw:0},dt,true,false).walker.heading,Math.PI);
for(const k of ['boat','mounted','carriage','scope','stair']){
  const other={...court,[k]:true};
  assert.equal(camera(other,dt,true,false),other);
}
const room=Object.freeze({x:-11.44,z:-5.01,y:25,inPalace:true,palaceRise:0,yaw:-1.19,pitch:.44});
const inside=camera(room,dt,true,false);
assert.ok(inside.walker && inside.x< -10.17);
let shortest=Infinity;
for(let i=0;i<32;i++){
  const v=camera({...room,yaw:i*Math.PI/16},dt,true,true);
  shortest=Math.min(shortest,Math.hypot(v.x-room.x,v.z-room.z));
  assert.equal(v.inPalace,true);
}
assert.ok(shortest<3);
let count=0,triangles=0,calls=0,shadows=0;
const model=jozefModel(mesh=>{
  count++;
  triangles+=mesh.data.count/3;
  const {xyz}=mesh.data;
  for(let i=0;i<mesh.data.count;i++) assert.ok(Number.isFinite(xyz[i*5]+xyz[i*5+1]+xyz[i*5+2]));
},()=>calls++);
const exercise=detail=>model(walk.walker,detail,m=>assert.ok(m.every(Number.isFinite)),(_,alpha)=>{
  assert.ok(alpha>0 && alpha<=1);
  shadows++;
});
exercise(false);
assert.ok(triangles<14500);
const basic=triangles;
exercise(true);
const both=triangles;
exercise(true);
assert.equal(triangles,both);
assert.equal(count,21);
assert.equal(calls,50);
assert.equal(shadows,9);
assert.ok(triangles<46500);

// Each skirt pivots independently, but the seam stays at the waist.
// No extra geometry may be uploaded when changing pace or turning.
const matrices=[];
const pose=(phase,still=false)=>{
  matrices.length=0;
  model({...walk.walker,heading:0,phase,amount:1,still,time:0},true,(m,id)=>{matrices[id]=[...m];},()=>{});
  return [matrices[9],matrices[10]].map(m=>m[6]);
};
const left=pose(0),right=pose(Math.PI);
assert.ok(left[0]*left[1]<0);
assert.ok(Math.abs(left[0]-right[1])<1e-5);
assert.ok(pose(Math.PI/2,true).every(a=>a===0));
assert.equal(count,21);

// Test the whole cycle including both transitions between support legs.
for(const pace of [.5,1.35,2.65,4.4,5.1,6.6,8.5]) {
  let previous;
  for(let i=0;i<=360;i++) {
    const {legs,height}=walkingPose({pace,phase:i*Math.PI/180,amount:1});
    assert.ok(height>.83 && height<.95);
    if(previous) assert.ok(Math.abs(height-previous)<.003);
    previous=height;
    for(const {f,thigh,shin,bank,deltaX,drop,hipZ} of legs) {
      const extent=.437*Math.cos(thigh)+.425*Math.cos(shin);
      assert.ok(thigh>=shin);
      assert.ok(Math.abs(extent*Math.sin(bank)-deltaX)<1e-6);
      assert.ok(Math.abs(height+drop-extent*Math.cos(bank)-f.height)<1e-6);
      assert.ok(Math.abs(hipZ-.437*Math.sin(thigh)-.425*Math.sin(shin)-f.back)<1e-6);
      for(const tip of [-.078,.206])
        assert.ok(f.height-.085*Math.cos(f.angle)-tip*Math.sin(f.angle)>=-1e-6);
    }
  }
}
// One tenth of a stride on flat ground leaves the supporting sole fixed.
const planted=t=>walkingPose({pace:1.35,phase:2*Math.PI*t,amount:1}).legs[1].f.back;
assert.ok(Math.abs(planted(.25)-planted(.15)-.1423)<1e-6);

// A handover between bones must preserve the same seam on both meshes.
const geometry=[];
const rig=jozefModel(b=>geometry.push(b.data),()=>{});
rig(walk.walker,true,()=>{},()=>{});
const detailed=geometry.reduce((sum,d)=>sum+d.count/3,0);
assert.ok(detailed>basic && detailed<32000);
console.log('Stored triangles by quality', {basic,detailed});
// Test the matrices too. The solver and the boot must use opposite
// rotation signs because a toe lies on the negative local Z axis.
for(const pace of [1.35,5.2]) for(let i=0;i<60;i++){
  const p={...walk.walker,pace,amount:1,phase:i*Math.PI/30,heading:0};
  let shoe=0;
  const {legs}=walkingPose(p);
  rig(p,true,(m,id)=>{
    if(id!==4) return;
    const {f}=legs[shoe++];
    assert.ok(Math.abs(m[9]-Math.sin(f.angle))<1e-6);
    for(const z of [-.206,.078]) assert.ok(m[13]-.085*m[5]+z*m[9]>=p.floor-1e-5);
  },()=>{});
  assert.equal(shoe,2);
}
assert.equal(geometry.length,12);
function ring(data,level) {
  const points=new Set();
  for(let i=0;i<data.count;i++){
    const j=i*5;
    if(Math.abs(data.xyz[j+1]-level)<1e-6)
      points.add([data.xyz[j],data.xyz[j+2]].map(a=>Math.round(a*1e5)).join(','));
  }
  assert.ok(points.size>=12);
  return points;
}
assert.deepEqual(ring(geometry[5],-.437),ring(geometry[6],0));
assert.deepEqual(ring(geometry[8],-.30),ring(geometry[9],0));
const portrait=geometry[2],tags=new Set();
let tip=0;
for(let i=0;i<portrait.count;i++){
  const kind=portrait.bytes[20*i+19];
  tags.add(kind);
  if(kind===1 && Math.abs(portrait.xyz[i*5+1]-1.65)<.004)
    tip=Math.min(tip,portrait.xyz[5*i+2]);
}
assert.ok(tip<-.127 && tip>-.14);
assert.deepEqual(tags,new Set([1,2,3,4]));
// The shader reads width and length from the spare signed byte.
const widths=new Set(),rows=new Set();
for(let i=0;i<portrait.count;i++){
  const code=portrait.bytes[20*i+15];
  if(!code) continue;
  assert.equal(portrait.bytes[20*i+19],2);
  assert.ok(code<=119);
  widths.add((code-1)%7);
  rows.add(Math.floor((code-1)/7));
}
assert.equal(widths.size,7);
assert.ok(rows.has(0) && rows.has(16));
const idle=t=>{
  const p={...walk.walker,amount:0,carry:0,heading:0,turn:0,time:t};
  const joints=[];
  rig(p,true,(m,id)=>{if(id!==8) joints.push([id,...m]);},()=>{});
  return joints;
};
const atRest=idle(0),later=idle(2);
assert.deepEqual(atRest.filter(q=>q[0]===4),later.filter(q=>q[0]===4));
assert.ok(atRest[0][13]!==later[0][13]);

// The entrance faces the court. Its central lustre hangs farther inside.
import {roomLight} from '../src/walkerLight.js';
import {palaceFloor} from '../src/palaceThresholds.js';
const hall=(z,dusk)=>roomLight({inPalace:true,walker:{x:0,z,floor:palaceFloor}},{dusk});
assert.ok(hall(-20,0).day>hall(-16,0).day);
assert.ok(hall(-18,1).warm>hall(-18,0).warm);
assert.ok(hall(-18,1).warm>hall(-14,1).warm);
assert.ok(hall(-18,0).window[2]<-20);
assert.equal(roomLight({inPalace:true,walker:{x:0,z:-18,floor:palaceFloor-4}},{dusk:0}).day,0);
