import assert from 'node:assert/strict';
import {localMesh} from '../src/mesh.js';
import {buildIsland,islandWalk,islandAccess} from '../src/island.js';
import {islandFeast} from '../src/seasons.js';
import {curtainRound,curtainRows,curtainState} from '../src/curtains.js';
import {daylight} from '../src/daylight.js';
import {fireworkShells,fireworkFlash,flashStrength} from '../src/fireworks.js';

for(const day of [78,240,347,358,359,360,365,1,6]) assert.ok(islandFeast(day));
assert.equal(islandFeast(219),false);
assert.ok(islandFeast(219,true));
const round=curtainRound();
const bays=curtainRows.filter(r=>r.name==='Józef’s bedroom').flatMap(r=>r.bays);
for(const [day,time,expected] of [[219,1305,0],[240,1305,1],[78,1260,1],[240,1380,0]]) {
  const weather={day,temp:14,sky:[0,0,0,0],storm:0};
  const mask=round(daylight(time,day,weather),weather);
  const open=bays.filter(b=>!curtainState(mask,b.id));
  assert.equal(open.length,expected);
  if(expected) assert.equal(open[0].x,64.25);
}
const {data}=localMesh(()=>buildIsland(()=>.24));
const {bytes,xyz}=data.pack();
const glass=new Set(),standards=new Set();
let count=0;
for(let i=0;i<data.count;i++) {
  const tag=bytes[i*20+15];
  if(bytes[i*20+19]!==0 || tag<122 || tag>124) continue;
  count++;
  const x=xyz[i*5],y=xyz[i*5+1],z=xyz[i*5+2];
  if(tag===122) {
    assert.ok(Math.abs(z-489.47)<.22 && Math.abs(y-1.75)<.25);
    glass.add(Math.sign(x));
  }
  if(tag===124 && y>2.5) standards.add(Math.sign(x)+','+Math.sign(z-491));
}
assert.equal(glass.size,2);
assert.equal(standards.size,4);
assert.ok(count<3600);
for(let i=1;i<islandWalk.length;i++) {
  const [x,z]=islandWalk[i-1],[a,b]=islandWalk[i];
  for(let j=0;j<=32;j++) assert.notEqual(islandAccess(x+(a-x)*j/32,z+(b-z)*j/32),false);
}
const crown=fireworkShells().find(shell=>shell.shape==='crown');
const flash=fireworkFlash(crown.burst,false);
assert.ok(flashStrength(flash,0,15,491,0,1,0)>0);
assert.equal(fireworkFlash(crown.burst,true),null);
