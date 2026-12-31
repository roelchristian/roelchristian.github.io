import {loom} from '../src/looms.js';
import {covers} from '../src/upholstery.js';
import assert from 'node:assert/strict';
import {firstPlan,firstRooms} from '../src/palaceFirst.js';
import {firstFurniture,canWalkPalace} from '../src/palacePlan.js';
import {palaceStep,crossPalace,thresholds} from '../src/palaceAccess.js';
import {greatSaloonFurniture,buildGreatSaloon} from '../src/greatSaloon.js';
import {marble,metal,carved,field,wool,opal} from '../src/stairCraft.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import {familyMotto,stateArms} from '../src/stateArms.js';
import {storey,buildPalaceStairs,armsView} from '../src/palaceStairs.js';
import {buildUpperHall,upperHallFurniture} from '../src/upperHall.js';
import {buildCentralRooms,centralFurniture} from '../src/centralRooms.js';
import {buildMainPassage} from '../src/mainPassage.js';
import {buildHalls} from '../src/halls.js';
import {localMesh} from '../src/mesh.js';
import {upperDoors,doorAngle,clearDoorLeaves} from '../src/palaceDoors.js';
import {palaceRoom} from '../src/indoorMap.js';
import {lightMap} from '../src/palaceInterior.js';

// The arms must stay inside the half-landing arch and clear the walk.
assert.equal(familyMotto,'AD FONTES AQUARUM');
const relief=localMesh(()=>stateArms((x,y,d)=>[x,y,d])).data;
const vertices=relief.xyz;
let highest=0;
for(let i=0;i<relief.count;i++) {
  const x=vertices[i*5],y=vertices[i*5+1],d=vertices[i*5+2];
  assert(y>4.24 && Math.hypot(x,Math.max(0,y-7.06))<1.19);
  assert(d>0 && d+.285<.59);
  assert.equal(relief.bytes[20*i+19],carved);
  highest=Math.max(highest,d);
}
assert(highest>.24 && highest<.28);
assert(palaceStep({palaceRise:storey},-12.25,-16.595));
const [east,south,,,rise]=armsView, visitor={palaceRise:rise};
for(const delta of [.05,0,-.05]) assert(palaceStep(visitor,south+delta,-11-east));
assert(visitor.palaceRise>rise);

const doors=upperDoors.filter(({e,s})=>e<0 && Math.abs(s)<=10);
assert.equal(doors.length,2);
for(const d of doors) {
  assert.equal(d.hinges.length,2);
  assert.equal(doorAngle(d,d.s,-11-d.e),Math.PI/2);
  assert.equal(doorAngle(d,30,10),0);
}
const light=lightMap(firstPlan);
assert(greatSaloonFurniture.length>0);
assert(upperHallFurniture.length>0);
for(const rect of [...greatSaloonFurniture,...upperHallFurniture,...centralFurniture]) {
  assert(firstFurniture.includes(rect));
  const [a,b,c,d]=rect,e=(a+c)/2,s=(b+d)/2;
  assert(!canWalkPalace(s,-11-e,firstPlan));
  assert(light[4*(Math.floor(10*(e+15))+512*Math.floor(10*(s+44.8)))+3]>0);
}
for(const build of [buildGreatSaloon,buildUpperHall,buildCentralRooms,buildMainPassage,buildHalls,buildPalaceStairs]) {
  const {data}=localMesh(build);
  assert(data.count>0 && data.count%3===0);
  if(build===buildPalaceStairs) {
    // Two standards and two sconces. Keep every shade outside the
    // walking line and prevent finish changes leaking into stair D.
    const seen=new Set(),lamps=new Set();
    for(let i=0;i<data.count;i++) {
      const type=data.bytes[20*i+19];
      if(type<marble || type>field) continue;
      const x=data.xyz[5*i],z=data.xyz[5*i+2],height=data.xyz[5*i+1]-palaceFloor;
      assert(x< -9 && x> -20.7);
      seen.add(type);
      if(type===opal) {
        const standard=x> -16;
        assert(standard?height>1.92 && height<2.32:height>5.19 && height<5.53);
        assert(Math.abs(z+16.595)>(standard?1.12:2.49));
        lamps.add((standard?'foot':'wall')+Math.sign(z+16.595));
      }
    }
    assert.deepEqual(seen,new Set([marble,wool,metal,carved,opal,field]));
    assert.equal(lamps.size,4);
    assert(data.count<170000);
  }
  if(build===buildCentralRooms) {
    // Wool on the wall above the drinks table, wool on the chairs.
    let hanging=0, upholstery=0;
    const {xyz,bytes}=data;
    for(let i=0;i<data.count;i++) {
      const material=bytes[20*i+19];
      if(material===loom.verdure && xyz[5*i+1]>22+storey+1.3 && xyz[5*i]>9.5) hanging++;
      if(material===covers.wool || material===covers.wool+1) upholstery++;
    }
    assert(hanging>0 && upholstery>0);
  }
  for(let i=0;i<data.count;i++) {
    for(let j=0;j<3;j++) assert(Number.isFinite(data.xyz[i*5+j]));
    assert.equal(data.bytes[i*20+15],3);
  }
}

// For repeated plate keys use the partition between the two named spaces.
const divide={'5':(e,s)=>e>5.57,'29':(e,s)=>s>0,'31':(e,s)=>s>35,'32':(e,s)=>s>0};
const numbered=firstRooms.filter(([, ,key])=>Number(key));
assert.equal(numbered.length,39); // former study 16 is now part of bedroom 17
for(const [e,s,key,name] of numbered) {
  const part=divide[key];
  assert(firstFurniture.some(([a,b,c,d])=>{
    const x=(a+c)/2,y=(b+d)/2;
    return (!part || part(x,y)===part(e,s)) && palaceRoom(y,-11-x,storey)===key+' · '+name;
  }), 'No furniture in '+name+' at '+[e,s]);
}
for(const rect of centralFurniture) {
  const [a,b,c,d]=rect;
  for(const other of [...firstPlan.walls,...firstFurniture]) {
    if(other===rect) continue;
    const [l,t,r,u]=other;
    assert(a>=r || b>=u || c<=l || d<=t, 'Overlap '+rect+' with '+other);
  }
}
function clear(e,s) {
  assert(canWalkPalace(s,-11-e,firstPlan) && clearDoorLeaves(s,-11-e,true),'Blocked at '+[e,s]);
}
clear(7.62,7.3); // View of the tapestry from in front of the settee.
// The library gallery door opens outwards into the west half of the passage.
for(let s=-33.5;s<27.6;s+=.1) {
  for(const e of (Math.abs(s+16.02)<.3?[.15,.4,.62]:[-.54,.04,.62])) clear(e,s);
}
for(let e=0;e<9.2;e+=.1) clear(e,7.84);
for(let s=5.93;s<10.2;s+=.1) clear(5.7,s);
for(let s=7.84;s>7.02;s-=.05) clear(9.11,s);
for(let e=9.11;e<11.95;e+=.05) clear(e,7.02);
for(let s=7.02;s<=8.62;s+=.05) clear(11.91,s);
for(let e=11.91;e>11;e-=.05) clear(e,8.62);

// No furniture cuts across the reception route or the court window axis.
for(let t=-5.9;t<=5.9;t+=.1) {
  for(const offset of [-.5,0,.5]) {
    const e=5.55+.42*(t+5.9)/11.8+offset;
    assert(canWalkPalace(t,-11-e,firstPlan),'Stair to anteroom at '+[e,t]);
  }
}
for(let e=-2;e<=11.7;e+=.1) for(const s of [-.8,0,.8])
  assert(canWalkPalace(s,-11-e,firstPlan),'Saloon to court windows at '+[e,s]);
for(const [a,b,c,d] of upperHallFurniture) {
  assert(a>1.5 && c<12.29 && b> -5.76 && d<5.76);
  for(const e of [3.34,10.67]) for(const s of [-4.72,4.72])
    assert(Math.hypot(Math.max(a-e,0,e-c),Math.max(b-s,0,s-d))>.44);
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
