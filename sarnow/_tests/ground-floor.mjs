import {palaceFloor} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {openings,columns,windows} from '../src/palacePlan.js';
import {insidePalace,palaceDoor,crossPalace,thresholds} from '../src/palaceAccess.js';
import {buildInterior,lightMap} from '../src/palaceInterior.js';
import {palaceRoom,rooms,indoorTitle} from '../src/indoorMap.js';
import {latin,greek} from '../src/churchPlan.js';
import {canStand} from '../src/estate.js';
import {localMesh,batches} from '../src/mesh.js';
import {travel} from '../src/travel.js';

// Flood the plan on a 10 cm grid. The cellar entrance now opens
// onto the flower gallery and communicates with the south passage.
const stride=1040, grid=new Uint8Array(stride*2280);
const cell=(e,s)=>Math.round((e+52)*10)+stride*Math.round((s+114)*10);
function explore(e,s,id) {
  const start=cell(e,s);
  assert.equal(grid[start],0);
  const queue=[start];
  grid[start]=id;
  for(const k of queue) {
    for(const i of [k-1,k+1,k-stride,k+stride]) {
      if(grid[i]) continue;
      const east=(i%stride)/10-52,south=Math.floor(i/stride)/10-114;
      if(insidePalace(south,-11-east)) {
        grid[i]=id;
        queue.push(i);
      } else grid[i]=255;
    }
  }
}
explore(7,0,1);
assert.equal(grid[cell(2.79,60)],1);
assert.equal(rooms.length,59);
for(const [e,s,key,name] of rooms) {
  assert.equal(grid[cell(e,s)],1,name);
  assert.equal(palaceRoom(s,-11-e),key+' · '+name);
}
for(const [e,s] of columns) assert(!insidePalace(s,-11-e));
assert.equal(openings.length,105);
assert.equal(windows.length,104);
for(const [e,s,axis,width,depth] of openings) {
  for(const delta of [-1,0,1]) {
    const offset=delta*(depth/2+.3);
    assert.equal(grid[cell(e+(axis==='S'?offset:0),s+(axis==='E'?offset:0))],1);
  }
}
assert.equal(thresholds.length,10);
for(const door of thresholds) {
  const outside=crossPalace(false,door), inside=crossPalace(true,door);
  assert.equal(grid[cell(-11-inside.z,inside.x)],1);
  assert(canStand(outside.x,outside.z));
  assert(insidePalace(inside.x,inside.z));
  assert.equal(palaceDoor(outside),door);
  assert.equal(palaceDoor(outside,true),null);
  assert.equal(palaceDoor({...inside,x:door.ix-1.4*door.dx,z:door.iz-1.4*door.dz}),door);
  assert.equal(indoorTitle(inside),'Ground floor');
  assert.equal(indoorTitle(outside),null);
}
const walker={...crossPalace(true,thresholds.find(d=>d.court)),y:palaceFloor+1.69};
for(let i=0;i<24;i++) travel(walker,.1,{f:1,quick:true},{});
assert.equal(palaceRoom(walker.x,walker.z),'3 · Garden hall');
assert.equal(walker.y,palaceFloor+1.69);
assert.equal(palaceDoor(walker).z,2.5);
for(let i=0;i<6;i++) travel(walker,.1,{f:1,quick:true},{});
assert.equal(walker.inPalace,false);
assert.ok(Math.abs(walker.z-4.75)<1e-6);
for(const parish of [latin,greek])
  assert.equal(indoorTitle({inChurch:true,parish}),parish.label);
assert.equal(indoorTitle({x:-31,z:309}),'Boathouse');
assert.equal(indoorTitle({x:-31,z:309},true),null);
assert.equal(indoorTitle({x:-31,z:309,boat:{}}),null);

const {data}=localMesh(buildInterior);
assert.equal(batches.size,0);
assert(data.count>0 && data.count%3===0);
for(let i=0;i<data.count;i++) for(let j=0;j<3;j++) assert(Number.isFinite(data.xyz[i*5+j]));
// Shared outdoor vertex shader discards IDs 70–79 as the leaves fall.
const materials=new Set();
for(let i=0;i<data.count;i++) materials.add(data.bytes[i*20+19]);
assert(![...materials].some(id=>id>=70 && id<80));
for(const id of [67,68,100,101,102]) assert(materials.has(id));
assert.equal(lightMap().length,512*896*4);
console.log('Plate XXXI labels, openings, circulation, minimaps and interior mesh passed.');

import {furniture} from '../src/library.js';
for(const [a,b,u,v] of furniture) assert(!insidePalace((b+v)/2,-11-(a+u)/2));
for(const [e,s] of [[-5.99,-11.24],[-5.74,-21.96],[5.595,-10.82]]) assert(insidePalace(s,-11-e));
// The library aisle and the route between the map table and drawers.
const reader={inPalace:true,x:-9,z:-4.82,y:palaceFloor+1.69,palaceRise:0};
for(const [e,s] of [[-6.18,-11.24],[-6.18,-19],[-5.93,-21.96],[-5.93,-22.54],
  [-2.53,-22.54],[-2.53,-26.32],[-5.37,-26.32],[-5.37,-48.8]]) {
  const dx=s-reader.x,dz=-11-e-reader.z;
  reader.yaw=Math.atan2(dx,-dz);
  travel(reader,Math.hypot(dx,dz)/2.65,{f:1},{});
  assert(Math.hypot(reader.x-s,reader.z+11+e)<.001,'Obstruction towards '+[e,s]+' at '+[-11-reader.z,reader.x]);
}
assert.match(palaceRoom(reader.x,reader.z),/Family archive/);
console.log('Library, map drawers, furniture and archive route passed.');

// The ladder, stove and roll rack have footprints on the map. Keep their
// fronts approachable on foot and leave the long side of each table free.
for(const [e,s] of [[-3.28,-12.24],[-3.46,-19.23],[-6.71,-13.68],[-6.52,-24.43],
  [-5.2,-14.8],[-4.65,-24.6],[-6.56,-23.73]]) {
  assert(insidePalace(s,-11-e),'Cannot approach fitting at '+[e,s]);
}
for(const id of [103,104,105,106,107,108,109]) assert(materials.has(id));

// The west front has a single doorway. The two lights flanking it
// correspond to the seats and window curtains in the garden hall.
const west=palaceDoor({x:0,z:7.2});
assert(west?.terrace && !west.court);
assert.equal(west.width,2.54);
const hall=crossPalace(true,west);
assert.equal(palaceRoom(hall.x,hall.z),'3 · Garden hall');
assert(insidePalace(hall.x,hall.z));
assert.equal(palaceDoor(hall),west);
const terrace=crossPalace(false,west);
assert(canStand(terrace.x,terrace.z));
assert.equal(palaceDoor(terrace),west);
for(const x of [-4,4]) {
  assert.equal(palaceDoor({...hall,x}),null);
  assert.equal(palaceDoor({...terrace,x}),null);
}
console.log('Terrace entrance, garden hall return and adjacent windows passed.');
