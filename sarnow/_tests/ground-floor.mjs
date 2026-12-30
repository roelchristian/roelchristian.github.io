import assert from 'node:assert/strict';
import {openings,columns,windows} from '../src/palacePlan.js';
import {insidePalace,palaceDoor,crossPalace,thresholds} from '../src/palaceAccess.js';
import {buildInterior,lightMap} from '../src/palaceInterior.js';
import {palaceRoom,rooms,indoorTitle} from '../src/indoorMap.js';
import {latin,greek} from '../src/churchPlan.js';
import {canStand} from '../src/estate.js';
import {localMesh,batches} from '../src/mesh.js';
import {travel} from '../src/travel.js';

// Flood the plan on a 10 cm grid. The cellar slide is accessible only
// from the south yard. All other spaces must communicate with the hall.
const stride=500, grid=new Uint8Array(stride*860);
const cell=(e,s)=>Math.round((e+13)*10)+stride*Math.round((s+43)*10);
function explore(e,s,id) {
  const start=cell(e,s);
  assert.equal(grid[start],0);
  const queue=[start];
  grid[start]=id;
  for(const k of queue) {
    for(const i of [k-1,k+1,k-stride,k+stride]) {
      if(grid[i]) continue;
      const east=(i%stride)/10-13,south=Math.floor(i/stride)/10-43;
      if(insidePalace(south,-11-east)) {
        grid[i]=id;
        queue.push(i);
      } else grid[i]=255;
    }
  }
}
explore(7,0,1);
explore(2.79,40,2);
assert.equal(rooms.length,43);
for(const [e,s,key,name] of rooms) {
  assert.equal(grid[cell(e,s)],key==='29'?2:1,name);
  assert.equal(palaceRoom(s,-11-e),key+' · '+name);
}
for(const [e,s] of columns) assert(!insidePalace(s,-11-e));
assert.equal(openings.length,77);
assert.equal(windows.length,69);
for(const [e,s,axis,width,depth] of openings) {
  for(const delta of [-1,0,1]) {
    const offset=delta*(depth/2+.3);
    assert.equal(grid[cell(e+(axis==='S'?offset:0),s+(axis==='E'?offset:0))],1);
  }
}
assert.equal(thresholds.length,6);
for(const door of thresholds) {
  const outside=crossPalace(false,door), inside=crossPalace(true,door);
  assert(canStand(outside.x,outside.z));
  assert(insidePalace(inside.x,inside.z));
  assert.equal(palaceDoor(outside),door);
  assert.equal(palaceDoor(outside,true),null);
  assert.equal(palaceDoor({...inside,x:door.ix-1.4*door.dx,z:door.iz-1.4*door.dz}),door);
  assert.equal(indoorTitle(inside),'Ground floor');
  assert.equal(indoorTitle(outside),null);
}
const walker={...crossPalace(true,thresholds.find(d=>d.court)),y:23.69};
for(let i=0;i<30;i++) travel(walker,.1,{f:1,quick:true},{});
assert.equal(palaceRoom(walker.x,walker.z),'3 · Garden hall');
assert.equal(walker.y,23.69);
assert.equal(palaceDoor(walker).z,2.5);
for(const parish of [latin,greek])
  assert.equal(indoorTitle({inChurch:true,parish}),parish.label);
assert.equal(indoorTitle({x:-31,z:309}),'Boathouse');
assert.equal(indoorTitle({x:-31,z:309},true),null);
assert.equal(indoorTitle({x:-31,z:309,boat:{}}),null);

const {data}=localMesh(buildInterior);
assert.equal(batches.size,0);
assert(data.count>0 && data.count%3===0);
for(let i=0;i<data.count;i++) for(let j=0;j<3;j++) assert(Number.isFinite(data.xyz[i*5+j]));
assert.equal(lightMap().length,512*896*4);
console.log('Plate XXXI labels, openings, circulation, minimaps and interior mesh passed.');
