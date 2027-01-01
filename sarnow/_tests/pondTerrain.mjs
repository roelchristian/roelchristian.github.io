import assert from 'node:assert/strict';
import {ponds,pondWater,pondOutline,pondMargin} from '../src/ponds.js';
import {terrain,wadeDepth,canStand} from '../src/estate.js';
import {bank} from '../src/waterways.js';
import {updatePonds,pondDrop} from '../src/pondClimate.js';
import {roads} from '../src/grounds.js';
import {northOverflow,longIndex} from '../src/longPond.js';

for(const p of ponds) {
  const {x,z,i,depth,level}=p;
  assert(Math.abs(terrain(x,z)+depth-level)<1e-6);
  assert(!canStand(x,z));
  assert(Math.abs(wadeDepth(x,z)-depth)<1e-6);
  for(const [u,v] of pondOutline(i,0)) {
    assert(bank(u,v)>12);
    const [sx,sz]=northOverflow[0];
    if(i===longIndex && Math.hypot(u-sx,v-sz)<.01) {
      // The recessed northern sluice is the one cut through the rim.
      assert(Math.abs(level-terrain(u,v)-.21)<1e-5);
    } else assert(Math.abs(terrain(u,v)-level)<1e-6);
  }
  for(const [line,width] of roads) for(let j=1;j<line.length;j++) {
    const [u,v]=line[j-1],[a,b]=line[j];
    if(x<Math.min(a,u)-195 || x>Math.max(a,u)+195 || z<Math.min(b,v)-195 || z>Math.max(b,v)+195) continue;
    const n=Math.ceil(Math.hypot(a-u,b-v));
    for(let k=0;k<=n;k++) assert(pondMargin(u+(a-u)*k/n,v+(b-v)*k/n)>width/2+(i===7?1:11));
  }
}
for(const [j,[x,z,y]] of northOverflow.entries()) {
  if(j>0) assert(y<northOverflow[j-1][2]);
  assert(terrain(x,z)<y-.1);
}
updatePonds({dateEdits:1,day:232,minutes:0,weather:{lunarDay:232,wet:0,snowLoss:0,ice:0,temp:20,sky:[0,0]}});
for(const {x,z,i,level} of ponds) {
  if(i===5 || i===6) {
    assert.equal(pondWater(x,z),null);
    assert.equal(wadeDepth(x,z),null);
    assert(canStand(x,z));
  } else {
    assert.equal(pondWater(x,z),level-pondDrop(i));
    for(const [u,v] of pondOutline(i)) assert(Math.abs(terrain(u,v)-level+pondDrop(i))<1e-6);
  }
}
console.log('Pond shore elevations, stream and road clearance, and exposed beds passed.');
