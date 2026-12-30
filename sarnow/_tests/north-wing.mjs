import {palaceFloor} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {northFirst,northGround,buildNorthWing} from '../src/northWing.js';
import {mirror,glaze,glass,linenWeave,quilted,carpetPile} from '../src/jozefLight.js';
import {jozef} from '../src/northJozef.js';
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

assert.equal(northDoors.length,30);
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
    const pixel=Math.floor((e+15)*10)+512*Math.floor((s+44.8)*10);
    assert(pixels[4*pixel+3]>0);
    for(const other of [...plan.walls,...stairWells,...all]) {
      if(other===rect) continue;
      const [l,t,r,u]=other;
      assert(a>=r || b>=u || c<=l || d<=t,'Overlap '+rect+' with '+other);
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
for(const [name,number] of [['coffee',15],['papers',16],['reading',17],['lake',17],['bedside',17],['washstand',18]]) {
  const [e,s]=northViews['jozef-'+name];
  assert(palaceRoom(s,-11-e,storey).startsWith(number+' · Józef'),name);
}
const {data}=localMesh(buildNorthWing);
assert(data.count>0);
for(let i=0;i<data.count;i++) {
  const s=data.xyz[5*i], y=data.xyz[5*i+1], e=-11-data.xyz[5*i+2];
  assert(s>=-42 && s<=-10 && e>=-12 && e<=34 && y>=Math.fround(palaceFloor) && y<palaceFloor+11);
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
// The former public doorway and the wall between desk and linen stay solid.
for(const s of [-35.5,-35.1,-34.7]) assert(!canWalkPalace(s,-11+3.32,firstPlan));
assert(!canWalkPalace(-38,-11+2,firstPlan));
assert.equal(palaceRoom(-37.11,-11+2,storey),'35 · Linen lobby');
assert.equal(palaceRoom(-37.11,-11+4.5,storey),'18 · Józef’s dressing room');
const entry=northDoors.find(d=>d.s===-36.18 && d.e===1.58);
assert.equal(entry.hinges.length,2);
assert.equal(entry.oak,false);
// A straight walk from the entrance view opens the pair and leaves
// the valet’s door shut, even on the diagonal approach.
{
  const [e,s,yaw]=northViews['jozef-entrance'];
  const move=doorMotion(), visitor={palaceRise:storey};
  const linen=northDoors.find(d=>d.e===-1.98 && d.s===-36.18);
  assert(linen);
  for(let i=0;i<=72;i++) {
    const x=s+.05*i*Math.sin(yaw),z=-11-e-.05*i*Math.cos(yaw);
    assert(palaceStep(visitor,x,z));
    const angles=move(x,z,storey);
    assert(!angles.has(linen));
    if(Math.abs(x-entry.s)<.15) assert.equal(angles.get(entry),Math.PI/2);
    if(i===72) assert.equal(palaceRoom(x,z,storey),'15 · Józef’s sitting room');
  }
}
// The full length of both cross passages and the aisles around the long table.
for(const [rise,route] of [
  [0,[[-10.5,-35.11],[32.4,-35.11]]], [storey,[[-2.9,-35.11],[32.4,-35.11]]],
  [0,[[14.68,-37.5],[14.68,-40.61],[23.47,-40.61],[23.47,-37.52],[14.68,-37.52]]],
  [storey,[[.04,-15.53],[-2.78,-15.53],[-2.78,-19.42],[-5.64,-19.42]]],
  // The valet turns through 35 without crossing the sitting room or study.
  [storey,[[11.65,-30.2],[11.65,-35.11],[-1.98,-35.11],[-1.98,-37.11],[-4.57,-37.11],[-4.57,-36.59],[-8.1,-36.59],[-9.11,-38.49]]],
  // Visitors arrive along the north passage and enter 15, then 16 and 17.
  [storey,[[0,-32],[0,-35.1],[1.58,-35.1],[1.58,-38.05],[1.30,-38.05],[1.30,-39.34],[-1,-39.34],[-1,-39.16],[-5.92,-39.16],[-6.72,-38.92],[-8.11,-38.92],[-8.11,-37.2]]]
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
console.log('North wing furnishings, door swings, routes, illumination and saved views passed.');
