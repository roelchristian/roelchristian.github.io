import assert from 'node:assert/strict';
import {firstPlan} from '../src/palaceFirst.js';
import {firstFurniture,canWalkPalace} from '../src/palacePlan.js';
import {palaceStep,crossPalace,thresholds} from '../src/palaceAccess.js';
import {greatSaloonFurniture,buildGreatSaloon} from '../src/greatSaloon.js';
import {storey,buildPalaceStairs} from '../src/palaceStairs.js';
import {buildHalls} from '../src/halls.js';
import {localMesh} from '../src/mesh.js';
import {upperDoors,doorAngle} from '../src/palaceDoors.js';
import {palaceRoom} from '../src/indoorMap.js';
import {lightMap} from '../src/palaceInterior.js';

const doors=upperDoors.filter(({e,s})=>e<0 && Math.abs(s)<=10);
assert.equal(doors.length,2);
for(const d of doors) {
  assert.equal(d.hinges.length,2);
  assert.equal(doorAngle(d,d.s,-11-d.e),Math.PI/2);
  assert.equal(doorAngle(d,30,10),0);
}
const light=lightMap(firstPlan);
assert(greatSaloonFurniture.length>0);
for(const rect of greatSaloonFurniture) {
  assert(firstFurniture.includes(rect));
  const [a,b,c,d]=rect,e=(a+c)/2,s=(b+d)/2;
  assert(!canWalkPalace(s,-11-e,firstPlan));
  assert(light[4*(Math.floor(10*(e+15))+512*Math.floor(10*(s+44.8)))+3]>0);
}
for(const build of [buildGreatSaloon,buildHalls,buildPalaceStairs]) {
  const {data}=localMesh(build);
  assert(data.count>0 && data.count%3===0);
  for(let i=0;i<data.count;i++) {
    for(let j=0;j<3;j++) assert(Number.isFinite(data.xyz[i*5+j]));
    assert.equal(data.bytes[i*20+15],3);
  }
}

// Follow both returns from the same court entry, also checking descent.
// Sampling in small increments exercises the change of level and the doors.
for(const side of [2.86,8.295]) {
  const walker=crossPalace(true,thresholds.find(d=>d.court));
  const walk=([e,s])=>{
    const x=walker.x,z=walker.z,dx=s-x,dz=-11-e-z;
    const n=Math.ceil(Math.hypot(dx,dz)/.06);
    for(let i=1;i<=n;i++) {
      const u=x+dx*i/n,v=z+dz*i/n;
      assert(palaceStep(walker,u,v),'Blocked near '+[-11-v,u]);
      walker.x=u; walker.z=v;
    }
  };
  const room=()=>palaceRoom(walker.x,walker.z,walker.palaceRise);
  assert.match(room(),/Entrance hall/);
  walk([-9.4,0]);
  assert.match(room(),/Garden hall/);
  const route=[[5.595,0],[5.595,-11.5],[5.595,-19.48],[side,-19.48],
    [side,-11.5],[5.55,-11.5],[5.55,0],[-6.2,0]];
  route.forEach(walk);
  assert.equal(walker.palaceRise,storey);
  assert.match(room(),/Great saloon/);
  walk([-6.2,-9.2]);
  assert(!palaceStep(walker,-10,-4.8));
  walk([-6.2,0]);
  walk([-6.2,10.65]);
  walk([-6.2,0]);
  route.reverse().forEach(walk);
  assert.equal(walker.palaceRise,0);
  assert.match(room(),/Entrance hall/);
}
console.log('Court, terrace axis, both return flights and the saloon doors and closed north wall passed.');
