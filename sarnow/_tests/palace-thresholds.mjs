import {palaceFloor} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {doors,upperDoors,doorMotion} from '../src/palaceDoors.js';
import {storey} from '../src/palaceStairs.js';
import {palaceWindows} from '../src/palaceRender.js';
import {cross,batches} from '../src/mesh.js';
import {viewTest} from '../src/visibility.js';
import {northViews} from '../src/northViews.js';
import {buildPark} from '../src/park.js';

const open=Math.PI/2;
function walk(door) {
  const move=doorMotion();
  return (along,across=0,rise=door.upper?storey:0)=>{
    const x=door.s+(door.east?along+door.offset:across);
    const z=-11-door.e-(door.east?across:along+door.offset);
    return move(x,z,rise).get(door)||0;
  };
}
// Every ground- and first-floor opening must clear a direct approach
// from either side before the eye reaches the plane of the door.
for(const door of [...doors,...upperDoors]) for(const sign of [-1,1]) {
  const step=walk(door);
  let last=0;
  for(let i=18;i>=4;i--) {
    const angle=step(sign*i/10);
    assert(angle>=last);
    last=angle;
  }
  assert.equal(last,open);
  assert.equal(step(0,0,door.upper?0:storey),0);
}
const small=doors.find(d=>d.s===7.84 && d.e===1.33);
const passing=walk(small);
for(let i=-20;i<=20;i++) assert.equal(passing(.38,i/10),0);
const step=walk(small);
assert.equal(step(-1.8),0);
const halfway=step(-1);
assert(halfway>0 && halfway<open);
assert.equal(step(-1),halfway);
for(const d of [-.4,0,.35,1,1.8,2,1.9,2,2,1,.2,-.2,0,1,2,3]) assert.equal(step(d),open);
let last=open;
for(let i=35;i<56;i++) {
  const angle=step(i/10);
  assert(angle<=last && last-angle<.13);
  last=angle;
}
assert.equal(last,0);

function windowView([e,x,yaw,pitch,upper]) {
  const y=palaceFloor+1.69+(upper?storey:0),z=-11-e;
  const f=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];
  const r=[Math.cos(yaw),0,Math.sin(yaw)],fy=1/Math.tan(57*Math.PI/360);
  return palaceWindows({x,y,z},viewTest([x,y,z],f,r,cross(r,f),fy*9/16,fy));
}
assert.equal(windowView([9.75,0,Math.PI,-.62]),null);
assert.equal(windowView([2.29,7.83,.09,-1.15]),null);
for(const key of ['jozef-lake','jozef-lake-south']) {
  const lake=windowView(northViews[key]);
  assert(lake && lake({l:-62,r:-60,n:422,f:424,b:0,t:0}),key);
}

// Grass used to share the floor's depth. Check the actual terrain on
// both sides of each return, retaining the open courts between wings.
buildPark();
let court=false;
for(const {data:{bytes,xyz,count}} of batches.values()) {
  for(let i=0;i<count;i+=3) {
    if(bytes[i*20+19]!==1) continue;
    const p=i*5;
    const l=Math.min(xyz[p],xyz[p+5],xyz[p+10]),r=Math.max(xyz[p],xyz[p+5],xyz[p+10]);
    if(l>66 || r< -66) continue;
    const n=Math.min(xyz[p+2],xyz[p+7],xyz[p+12]),f=Math.max(xyz[p+2],xyz[p+7],xyz[p+12]);
    if(n>1 || f< -77) continue;
    if(l<=16 && r>=16 && n<=-43 && f>=-43) court=true;
    const intersects=(a,b,c,d)=>r>a && l<b && f>c && n<d;
    assert(!intersects(-16.7,16.7,-41.7,.7));
    assert(!intersects(-12.7,12.7,-44.2,.7));
    assert(!intersects(-65.7,65.7,-41.7,-2.3));
    assert(!intersects(-65.7,-52.3,-76.7,.7));
    assert(!intersects(52.3,65.7,-76.7,.7));
  }
}
assert(court);
console.log('Palace thresholds, floor clearance and window views passed.');
