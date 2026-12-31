import assert from 'node:assert/strict';
import {walkingCamera,jozefModel} from '../src/jozefWalk.js';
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
let count=0,triangles=0,calls=0;
const model=jozefModel(mesh=>{
  count++;
  triangles+=mesh.data.count/3;
  const {xyz}=mesh.data;
  for(let i=0;i<mesh.data.count;i++) assert.ok(Number.isFinite(xyz[i*5]+xyz[i*5+1]+xyz[i*5+2]));
},()=>calls++);
for(const detail of [false,true,true]) model(walk.walker,detail,m=>assert.ok(m.every(Number.isFinite)),()=>calls++);
assert.equal(count,9);
assert.equal(calls,41);
assert.ok(triangles<6500);
console.log(count,'shared meshes,',triangles,'stored triangles');
