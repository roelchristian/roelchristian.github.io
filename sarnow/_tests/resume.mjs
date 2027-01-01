import {palaceFloor} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {position,resumePosition,resumeClock,readVisit} from '../src/tourState.js';
import {views} from '../src/estate.js';
import {latin,greek,crossThreshold} from '../src/churchPlan.js';
import {thresholds,crossPalace} from '../src/palaceAccess.js';
import {createBoat,boardBoat,leaveBoat,boardingDock,stepBoat} from '../src/rowing.js';
import {estateClock} from '../src/daylight.js';
import {eyeHeight} from '../src/travel.js';

const boats=[createBoat(),createBoat(true)];
const encode=c=>JSON.parse(JSON.stringify(c));
function restore(view,riding=false,survey=false) {
  const saved=position({...views[0],boats,...view},riding,survey);
  return resumePosition(encode(saved));
}
for(const v of views) {
  const c=restore(v,false,!!v.y);
  assert.ok(c,v.label);
  for(const key of ['x','z','pitch','yaw','label']) assert.equal(c[key],v[key]);
  if(v.y) assert.equal(c.y,v.y);
}
const mounted=restore(views[0],true);
assert.ok(Math.abs(mounted.y-restore(views[0]).y-eyeHeight(true)+eyeHeight(false))<1e-9);
for(const site of [latin,greek]) assert.equal(restore(crossThreshold(true,site)).parish,site);
for(const site of thresholds) assert.ok(restore(crossPalace(true,site)).inPalace);
for(const b of boats) {
  boardBoat(b);
  stepBoat(b,1,1);
  const c=restore({x:b.x,z:b.z});
  assert.equal(c.boat,c.boats[Number(b.inside)]);
  assert.equal(c.boat.z,b.z);
  assert.equal(c.boat.speed,0);
  stepBoat(b,40,1);
  const dock=leaveBoat(b);
  assert.equal(dock.label,'Island');
  const island=restore({x:dock.x,z:dock.z});
  assert.ok(boardingDock(island.boats[Number(b.inside)],dock.x,dock.z));
  Object.assign(b,createBoat(b.inside));
}
assert.equal(restore({x:0,z:54}),undefined);
assert.equal(restore({x:NaN}),undefined);
assert.equal(restore({x:12000}),undefined);
assert.equal(restore({inPalace:true}),undefined);
const clock=estateClock(new URLSearchParams('time=01:00&lapse=1'),()=>0);
resumeClock(clock,{minutes:1240.2,speed:900,running:false});
assert.ok(Math.abs(clock.minutes-1240.2)<1e-9);
assert.equal(clock.speed,900);
assert.equal(clock.running,false);
resumeClock(clock,{minutes:12,speed:3600,running:true});
assert.ok(clock.running);
assert.equal(clock.speed,3600);
globalThis.location={pathname:'/sarnow/',search:'?view=village'};
let type='navigate';
Object.defineProperty(globalThis,'performance',{value:{getEntriesByType:()=>[{type}]}});
const saved={url:JSON.stringify(['/sarnow/','village',null,null,null,null,null])};
globalThis.sessionStorage={getItem:()=>JSON.stringify(saved)};
assert.equal(readVisit(),undefined);
type='reload';
assert.deepEqual(readVisit(),saved);
location.search='?view=palace';
assert.equal(readVisit(),undefined);
sessionStorage.getItem=()=>'{';
assert.equal(readVisit(),undefined);
sessionStorage.getItem=()=>{throw Error('disabled');};
assert.equal(readVisit(),undefined);
console.log('Reload, viewpoints, interiors, both skiffs, time and invalid saves passed.');

// Visits saved on the former half-height stair or gallery return to the upper landing.
for(const [x,z,palaceRise] of [[-24.38,-4.9,5.38],[-19.48,-5.42,2.8],[-12.39,-8.93,1.4]]) {
  const c=restore({inPalace:true,x,z,palaceRise});
  assert.ok(c.inPalace);
  assert.equal(c.palaceRise,5.38);
  assert.equal(c.y,palaceFloor+5.38+eyeHeight(false));
  assert.deepEqual([c.x,c.z],[-26.3,-4.9]);
}
