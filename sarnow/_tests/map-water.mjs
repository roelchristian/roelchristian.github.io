import assert from 'node:assert/strict';
import {shoreline,drawWater,drawBridges} from '../src/mapWater.js';
import {shore,lake,island} from '../src/estate.js';
import {burns,burnBridges} from '../src/foothillWater.js';
import {updatePonds} from '../src/pondClimate.js';
import {channels,bridges} from '../src/waterways.js';

// Check every edge, including the seam. A partial loop around a small
// inlet can have a low local error but would miss the landing or island.
const ring=shoreline();
for(let i=0;i<ring.length;i++) {
  const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length];
  assert.ok(Math.abs(shore(x,z))<.8);
  assert.ok(Math.hypot(x-a,z-b)<3);
}
for(const [x,z] of lake) assert.ok(ring.some(([a,b])=>Math.hypot(a-x,b-z)<9));
function inside(x,z) {
  let hit=false;
  for(let i=0;i<ring.length;i++) {
    const [a,b]=ring[i],[u,v]=ring[(i+1)%ring.length];
    if((b>z)!==(v>z) && x<a+(u-a)*(z-b)/(v-b)) hit=!hit;
  }
  return hit;
}
for(const p of island) assert.ok(inside(...p));
for(const [river] of channels.slice(0,3)) assert.ok(inside(...river[0]));
assert.ok(inside(-9,347.5) && !inside(-9,304));

// Reuse the projected paths across pans and changes in lake ice.
let allocations=0;
globalThis.Path2D=class {
  constructor(){allocations++;}
  moveTo(){} lineTo(){} quadraticCurveTo(){} closePath(){} addPath(){}
};
const events=[],decks=[];
const ctx={
  save(){},restore(){},scale(){},translate(x,z){decks.push([x,z]);},rotate(){},
  stroke(){events.push(this.strokeStyle);},fill(){events.push(this.fillStyle);},
  clip(){},beginPath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},closePath(){},fillRect(){}
};
const ink={water:'water',ice:'ice',lakeInk:'edge',shallows:'shallows',lawn:'lawn'};
for(const scale of [.1,.48,4]) {
  const centre={scale,x:0,z:410};
  events.length=0;
  drawWater(ctx,centre,ink,false,350,350);
  const paths=allocations;
  assert.equal(events.includes('shallows'),scale>.15);
  events.length=0;
  drawWater(ctx,{...centre,z:418},ink,true,350,350);
  assert.equal(allocations,paths);
  assert.ok(events.includes('ice') && events.lastIndexOf('water')<events.indexOf('ice'));
  assert.ok(!events.includes('shallows'));
}
// Use a window on the western gully, away from the pond high-water marks.
// A dry gully should be visible only at close range, even on a frozen map.
const weather={lunarDay:0,sky:[0,0],temp:15,wet:0,snowLoss:0,ice:0};
const [x,z]=burns[5][0][4];
const dashes=[];
ctx.setLineDash=d=>dashes.push(d);
ink.stone='dry';
for(const [day,scale,expected] of [[232,.2,false],[232,1,true],[93,1,false]]){
  updatePonds({day,weather,minutes:0,dateEdits:day});
  dashes.length=events.length=0;
  drawWater(ctx,{x,z,scale},ink,true,62,62);
  assert.equal(events.includes('dry'),expected);
  assert.deepEqual(dashes,expected?[[3,3]]:[]);
}
for(const [x,z] of [...bridges,...burnBridges]) {
  decks.length=0;
  drawBridges(ctx,{x,z,scale:2},ink,120,120);
  assert.ok(decks.some(([a,b])=>a===0 && b===0));
}
console.log('Mapped shore, stream mouths, landing, ice, bridge centres and geometry reuse passed.');
