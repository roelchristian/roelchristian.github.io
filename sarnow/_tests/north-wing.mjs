import {palaceFloor} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {northFirst,northGround,buildNorthWing} from '../src/northWing.js';
import {mirror,glaze,glass,linenWeave,quilted,carpetPile} from '../src/jozefLight.js';
import {jozef,jozefFine} from '../src/northJozef.js';
import {northViews} from '../src/northViews.js';
import {groundPlan,groundFurniture,firstFurniture,canWalkPalace} from '../src/palacePlan.js';
import {firstPlan} from '../src/palaceFirst.js';
import {doors,upperDoors,northDoors,doorAngle,doorMotion} from '../src/palaceDoors.js';
import {storey,stairWells} from '../src/palaceStairs.js';
import {palaceStep} from '../src/palaceAccess.js';
import {palaceRoom} from '../src/indoorMap.js';
import {lightMap} from '../src/palaceInterior.js';
import {localMesh} from '../src/mesh.js';
import {views} from '../src/estate.js';
import {position,resumePosition} from '../src/tourState.js';

assert.equal(northDoors.length,42);
for(const door of northDoors) {
  assert.equal(doorAngle(door,door.s,-11-door.e),Math.PI/2);
  assert.equal(doorAngle(door,0,0),0);
  assert.equal(doorAngle(door,0,0,true),Math.PI/2);
}
for(const [plan,items,all,leaves] of [[groundPlan,northGround,groundFurniture,doors],
    [firstPlan,northFirst,firstFurniture,upperDoors]]) {
  const pixels=lightMap(plan);
  for(const rect of items) {
    const [a,b,c,d]=rect, e=(a+c)/2,s=(b+d)/2;
    assert(all.includes(rect) && !canWalkPalace(s,-11-e,plan));
    const pixel=Math.floor((e+15)*7)+512*Math.floor((s+64)*7);
    assert(pixels[4*pixel+3]>0);
    for(const other of [...plan.walls,...stairWells,...all]) {
      if(other===rect) continue;
      const [l,t,r,u]=other;
      assert(a>=r-1e-10 || b>=u-1e-10 || c<=l+1e-10 || d<=t+1e-10,'Overlap '+rect+' with '+other);
    }
    // In the quadrant swept by each leaf, find the nearest point of
    // the expanded furniture rectangle to the hinge.
    for(const door of leaves) for(const side of door.hinges) {
      const range=(x,y)=>[door.east?x-door.e:y-door.s,door.east?y-door.s:x-door.e];
      const [l,t]=range(a-.04,b-.04), [r,u]=range(c+.04,d+.04);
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
// The private suite shares the north wing batch. Keep its packed vertices
// below 4 MiB, including the books, textiles and small fittings.
const suite=localMesh(jozef.build).data;
assert(suite.count>0 && suite.bytes.byteLength<4*1024*1024);
const finishes=new Set();
const packed=suite.bytes;
for(let i=0;i<packed.length;i+=60) {
  // Reflections and highlights need a normal even at curved seams.
  assert(packed[i+12] || packed[i+13] || packed[i+14],'Collapsed face in the private suite');
  finishes.add(packed[i+19]);
}
for(const finish of [mirror,glaze,glass,linenWeave,quilted,carpetPile]) assert(finishes.has(finish));
for(const [name,number] of [['coffee',26],['papers',15],['anteroom','26a'],['reading',16],['lake',17],['bedside',17],['washstand',18],['lobby',35],['study',15],['bedroom',17]]) {
  const [e,s]=northViews['jozef-'+name];
  assert(palaceRoom(s,-11-e,storey).startsWith(number+' · Józef'),name);
}
const {data}=localMesh(buildNorthWing);
assert(data.count>0);
for(let i=0;i<data.count;i++) {
  const s=data.xyz[5*i], y=data.xyz[5*i+1], e=-11-data.xyz[5*i+2];
  assert(s>=-62 && s<=-10 && e>=-12 && e<=49 && y>=Math.fround(palaceFloor) && y<palaceFloor+11);
}

for(const [name,[e,x,yaw,pitch,upper]] of Object.entries(northViews)) {
  const camera={...views[0],boats:[],inPalace:true,x,z:-11-e,yaw,pitch,palaceRise:upper?storey:0};
  assert(palaceStep(camera,x,camera.z),name);
  assert(palaceRoom(x,camera.z,camera.palaceRise),name);
  const saved=resumePosition(position(camera,false,false));
  assert.equal(saved?.palaceRise,camera.palaceRise,name);
  assert.equal(saved.x,x);
  assert.equal(saved.z,camera.z);
}
// Room 16 is the private reading cabinet. The former lake
// saloon is now the sole principal entrance, with its name on the plan.
function roomAt(e,s) { return palaceRoom(s,-11-e,storey); }
assert.equal(roomAt(-9,-57.11),'16 · Józef’s reading room');
assert.equal(roomAt(-2,-60),'17 · Józef’s bedroom');
assert.equal(roomAt(-5,-56.9),'18 · Józef’s dressing room');
assert.equal(roomAt(-2.16,-57.11),'35 · Józef’s private lobby');
assert.equal(roomAt(2.47,-58.01),'15 · Józef’s study and books');
assert.equal(roomAt(-6,-50.5),'26 · Józef’s private saloon');
assert.deepEqual(northViews['lake-saloon'],northViews.jozef);
assert.equal(firstPlan.windows.filter(([e,s,side])=>e===-12 && side==='W' && [-55,-59.52].includes(s)).length,2);
assert(!northDoors.some(d=>d.s===-56.18 && d.e===1.58));
const entry=northDoors.find(d=>d.e===-1.25 && d.s===-50.93);
assert.equal(entry.w,1.84);
assert.equal(entry.hinges.length,2);
assert.equal(entry.oak,false);
const service=northDoors.find(d=>d.e===-1.25 && d.s===-55.1);
assert(service && service.hinges.length===1 && service.oak);
// A straight walk from the entrance view opens the main pair, without
// opening the discreet service door farther along the passage.
{
  const [e,s,yaw]=northViews['jozef-entrance'];
  const move=doorMotion(), visitor={palaceRise:storey};
  for(let i=0;i<=72;i++) {
    const x=s+.05*i*Math.sin(yaw),z=-11-e-.05*i*Math.cos(yaw);
    assert(palaceStep(visitor,x,z),'Saloon approach obstructed at '+[-11-z,x]);
    const angles=move(x,z,storey);
    assert(!angles.has(service));
    if(Math.abs(-11-z-entry.e)<.15) assert.equal(angles.get(entry),Math.PI/2);
    if(i===72) assert.equal(palaceRoom(x,z,storey),'26 · Józef’s private saloon');
  }
}
// A walker turning north by the map drawers should never have the
// cupboard leaf across the approach, even if it was opened first.
const archiveDoor=doors.find(d=>d.e===-5.37 && d.s===-48);
const cupboardDoor=doors.find(d=>d.e===-6.33 && d.s===-26.35);
assert.equal(cupboardDoor.swing,-1);
assert.equal(archiveDoor.swing,-1);
for(const e of [-5.62,-5.37,-5.12]) {
  const move=doorMotion(), reader={palaceRise:0};
  for(let i=0;i<=524;i++) {
    const x=-26.3-i*.05,z=-11-e;
    assert(palaceStep(reader,x,z),'Obstructed archive entrance at '+[e,x]);
    const angles=move(x,z);
    if(Math.abs(x+48)<.25) assert.equal(angles.get(archiveDoor),Math.PI/2);
    if(i===524) assert.equal(palaceRoom(x,z),'10 · Family archive');
  }
}
// The full length of both cross passages and the aisles around the long table.
for(const [rise,route] of [
  // Turn either way after entering from the map room.
  // The paired leaves fold towards the passage. Keep its through route and opposite door clear.
  [0,[[.1,-49.6],[.1,-52.7],[.1,-50.26],[2.12,-50.26]]],
  // Walk the full circuit in both directions, including the open passage leaves.
  ...[false,true].map(reverse=>{
    const loop=[[-2.52,-50.93],[-2.52,-52.77],[-5.37,-52.77],[-5.37,-50.93],[-2.52,-50.93]];
    return [0,[[-.04,-50.93],...(reverse?loop.reverse():loop),[-.04,-50.93]]];
  }),
  [0,[[-5.37,-50.93],[-.04,-50.93]]],
  [0,[[-5.37,-50.93],[-5.37,-49.65],[-2.05,-49.65],[-2.05,-50.93],[-.04,-50.93]]],
  [0,[[-5.37,-50.93],[-6.68,-50.93],[-6.68,-52.67],[-9.75,-52.67],[-9.75,-55.11]]],
  [0,[[-5.37,-49.58],[-9.04,-49.58]]],
  [0,[[-10.5,-55.11],[32.4,-55.11]]], [storey,[[.05,-55.11],[32.4,-55.11]]],
  [0,[[14.68,-57.5],[14.68,-60.61],[23.47,-60.61],[23.47,-57.52],[14.68,-57.52]]],
  [storey,[[.04,-15.53],[-2.78,-15.53],[-2.78,-19.42],[-5.64,-19.42]]],
  // Service access from the back stair reaches 35 without crossing 26.
  [storey,[[11.65,-50.2],[11.65,-55.1],[-2.28,-55.1],[-2.28,-56.7]]],
  // A visitor reaches the saloon and its private lobby from the main passage.
  [storey,[[0,-27],[0,-50.93],[-3.25,-50.93],[-3.25,-52.25],[-2.28,-52.25],[-2.28,-56.7]]],
  // Inner doorways lead from the lobby to the bedroom and the separate study.
  [storey,[[-2.28,-56.7],[-2.28,-57.15],[-2.68,-57.15],[-2.68,-59.52],[-10.97,-59.52]]],
  [storey,[[-2.28,-57.1],[1.0,-57.1]]],
  // The cabinet and dressing room are reached through the bedroom.
  [storey,[[-5.14,-59.58],[-9.36,-59.58],[-9.36,-56.78],[-7.8,-56.78],[-7.8,-56.59]]],
  [storey,[[0,-49.8],[0,-51.65],[2.06,-51.65],[0,-51.65],[0,-55.11]]],
  [storey,[[-7.8,-56.59],[-5.1,-56.59],[-4.05,-56.59],[-4.05,-55.55],[-4.05,-56.59]]]

]) {
  const walker={palaceRise:rise,x:route[0][1],z:-11-route[0][0]};
  for(const [e,s] of route.slice(1)) {
    const dx=s-walker.x,dz=-11-e-walker.z,n=Math.ceil(Math.hypot(dx,dz)/.05);
    for(let j=0;j<n;j++) {
      const x=walker.x+dx/n,z=walker.z+dz/n;
      assert(palaceStep(walker,x,z),'Blocked near '+[-11-z,x]);
      walker.x=x;walker.z=z;
    }
  }
}

// North curtains project up to .38 m. Keep a little air behind every
// furniture footprint, including the night table and the writing desk.
for(const [west,north,east] of jozef.furniture) {
  for(const centre of [-9.56,-5.45,-1.32,2.79]) {
    if(west<centre+1.2 && east>centre-1.2)
      assert(north>=-61.29+.40,'Furniture reaches the north curtains at '+centre);
  }
}
const fine=localMesh(jozefFine.build).data;
assert(fine.count>0 && fine.bytes.byteLength<256*1024);
assert.equal(jozefFine.furniture.length,0);
for(let i=0;i<fine.bytes.length;i+=60)
  assert(fine.bytes[i+12] || fine.bytes[i+13] || fine.bytes[i+14],'Collapsed detail face');
console.log('North wing furnishings, door swings, routes, illumination and saved views passed.');
