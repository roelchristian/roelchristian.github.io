import assert from 'node:assert/strict';
import {terrain} from '../src/estate.js';
import {localMesh} from '../src/mesh.js';
import {summitWalks} from '../src/castlePlan.js';
import {roads,privateWalks,roadMaterial,finish} from '../src/grounds.js';
import {hillRoads} from '../src/hillWalk.js';
import {roadSheet,roadSection} from '../src/roadSurface.js';
import {aggregate,buildShore} from '../src/shoreline.js';

// Limit geometry, including the stone skirts below the water. Allow
// variation when the terrain or riding clearances change.
const {count,xyz,bytes}=localMesh(()=>buildShore(terrain)).data;
assert.ok(count<30000*3);
let island=0,mainland=0,pads=0,submerged=0;
for(let i=0;i<count;i++) {
  const x=xyz[5*i],y=xyz[5*i+1],z=xyz[5*i+2],kind=bytes[20*i+19];
  assert.ok(Number.isFinite(x+y+z));
  assert.ok(z>350 || Math.abs(x+3)>1.05,'horse entry');
  assert.ok(z<385 || z>409 || Math.abs(x+99)>4,'island pier');
  if(kind===247) {
    assert.ok(y>0 && y<.05);
    pads++;
  } else {
    assert.equal(kind,248);
    if(y<0) submerged++;
    if(z>385 && z<515 && x> -157 && x< -36) island++;
    else mainland++;
  }
}
assert.ok(island && mainland && submerged && pads);
const grain=new Uint8Array(256*256*4).fill(61);
aggregate(grain);
assert.ok(grain.every((v,i)=>i%4>=2 || v===61));

// Preserve the forest and hill channels, even beneath the directory.
// Every surveyed carriage road must fit in the sparse texture.
const cover=new Uint8Array(2*1024*1024).fill(93);
const sheet=roadSheet(cover),section=[];
assert.ok(sheet.every((v,i)=>i%4>=2 || v===93));
assert.equal(roadSection(sheet,-4000,0,section),false);
let samples=0;
for(const route of roads.concat(hillRoads)) {
  const [line,width]=route;
  // The horse standing and terrace flare are broad gravel walks.
  // They meet the bridleway, but their centres must stay clear of ruts.
  if(summitWalks.includes(route) && width>=2.8) {
    assert.equal(roadMaterial(route),finish.foot);
    const [x,z]=line[Math.floor(line.length/2)];
    // Samples include the verge of the neighbouring bridleway.
    // Even there, the gravel centre must be beyond its half-width.
    if(roadSection(sheet,x,z,section))
      assert.ok(Math.abs(section[0])>section[1],'wheel ruts on summit gravel at '+[x,z]);
    continue;
  }
  if(privateWalks.has(line) || width<2.8 || width>8) continue;
  for(const [x,z] of line) {
    assert.ok(roadSection(sheet,x,z,section),'missing road at '+[x,z]);
    assert.ok(section[1]<=4 && Math.abs(section[0])<1.6);
    samples++;
  }
}
assert.ok(samples>1000);
console.log('Shore detail, launch clearances and road texture coverage passed.');
