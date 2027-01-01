import {palaceFloor} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {firstPlan,firstRooms} from '../src/palaceFirst.js';
import {clearDoorLeaves} from '../src/palaceDoors.js';
import {canWalkPalace} from '../src/palacePlan.js';
import {stairRise,storey} from '../src/palaceStairs.js';
import {palaceDoor} from '../src/palaceAccess.js';
import {palaceRoom,indoorTitle} from '../src/indoorMap.js';
import {position,resumePosition} from '../src/tourState.js';
import {views} from '../src/estate.js';
import {travel,eyeHeight} from '../src/travel.js';

// Walk the upper floor in decimetres from the hall, excluding open wells.
const stride=640, grid=new Uint8Array(stride*1260);
const cell=(e,s)=>Math.round((e+13)*10)+stride*Math.round((s+63)*10);
const queue=[cell(7,0)];
grid[queue[0]]=1;
for(const k of queue) {
  for(const i of [k-1,k+1,k-stride,k+stride]) {
    if(grid[i]) continue;
    const e=(i%stride)/10-13,s=Math.floor(i/stride)/10-63;
    if(canWalkPalace(s,-11-e,firstPlan) && clearDoorLeaves(s,-11-e,true) && stairRise(s,-11-e,storey)===storey) {
      grid[i]=1;
      queue.push(i);
    } else grid[i]=255;
  }
}
assert.equal(new Set(firstRooms.map(r=>Number(r[2])).filter(Boolean)).size,51);
assert(firstRooms.some(r=>r[2]==='16' && r[3]==='Józef’s reading room'));
for(const [e,s,key,name] of firstRooms) {
  assert.equal(grid[cell(e,s)],1,name);
  assert.equal(palaceRoom(s,-11-e,storey),key+' · '+name);
}
// Verify the revised apartment's actual clear plan area, not just the
// numbers on its labels. Sample the masonry-sealed map, before deducting
// movables, across the northern return. Count the reading room and
// anteroom separately from the bedroom and former Lake Saloon.
const area={};
for(let i=-60;i<170;i++) for(let j=-310;j< -240;j++) {
  const key=palaceRoom((j+.5)/5,-11-(i+.5)/5,storey).split(' · ')[0];
  area[key]=(area[key]??0)+.04;
}
const privateArea=keys=>keys.reduce((sum,key)=>sum+area[key],0);
// The north through passage is now screened from room 26a. Keep the
// furnished recess and the through route under separate checks.
assert(area['16']>12 && area['17']>33 && area['26']>50 && area['26a']>9);
assert.equal(palaceRoom(-51.65,-11,storey),'Palace · Passage');
assert(privateArea(['15','16','17','18','26','26a','35'])>137);
assert(privateArea(['15','16','17','18','26','26a','35'])>1.2*privateArea(['21','22','23','24']));
assert.equal(firstPlan.openings.length,105);
assert.equal(firstPlan.windows.length,106);
for(const [e,s,axis,width,depth] of firstPlan.openings) {
  for(const delta of [-1,0,1]) {
    const offset=delta*(depth/2+.3);
    assert.equal(grid[cell(e+(axis==='S'?offset:0),s+(axis==='E'?offset:0))],1,'Door '+[e,s,delta]);
  }
}

function walk(c,e,s) {
  const ds=s-c.x,de=e+11+c.z;
  c.yaw=Math.atan2(ds,de);
  travel(c,Math.hypot(ds,de)/2.65,{f:1},{});
  assert(Math.hypot(s-c.x,e+11+c.z)<1e-6,'Blocked going to '+[e,s]+' at '+[-11-c.z,c.x]);
  assert(Math.abs(c.y-(palaceFloor+eyeHeight(false)+c.palaceRise))<1e-6);
  const restored=resumePosition(position(c,false,false));
  assert.equal(restored?.palaceRise,c.palaceRise);
  assert(Math.abs(restored.y-c.y)<1e-6);
  assert.equal(palaceDoor(c),null);
}
const start=([e,s])=>({...views[0],boats:[],inPalace:true,palaceRise:0,x:s,z:-11-e,y:palaceFloor+1.69});
const routes=[
  ...[2.86,8.295].map(e=>[[5.595,-11.5],[5.595,-16],[5.595,-19.48],[e,-19.48],[e,-11.5]]),
  ...[-1,1].map(r=>[[11.8,r*57.55],[8,r*57.55],[5.55,r*57.55],[5.55,r*59.76],[11.8,r*59.76]]),
  [[-3.05,59.31],[-6,59.31],[-7.97,59.31],[-7.97,60.53],[-3.05,60.53]]
];
for(const route of routes) {
  const c=start(route[0]);
  for(const point of route.slice(1)) walk(c,...point);
  assert.equal(c.palaceRise,storey);
  assert.equal(indoorTitle(c),'First floor');
  for(const point of route.slice(0,-1).reverse()) walk(c,...point);
  assert.equal(c.palaceRise,0);
  assert.equal(indoorTitle(c),'Ground floor');
}
// Under the side flights the visitor must stay on the ground floor.
for(const e of [2.86,8.295]) {
  const c=start([e,-11.5]);
  walk(c,e,-16);
  assert.equal(c.palaceRise,0);
}
assert.equal(stairRise(-14,-16.595,storey),null);
assert.equal(palaceDoor({x:0,z:-23,inPalace:true,palaceRise:storey}),null);
console.log('Plate XXXII rooms, openings, five return routes and saved stair positions passed.');

// Follow the wall to the end of the landing at either walking pace.
// Even at full sideways travel, the return must still be in reach.
for(const r of [-1,1]) for(const quick of [false,true]) {
  const c=start([5.595,-11.5]);
  function move(yaw,seconds) {
    c.yaw=yaw;
    for(let i=0;i<seconds*20;i++) travel(c,.05,{f:1,quick},{});
  }
  move(-Math.PI/2,4);
  assert.equal(c.palaceRise,storey/2);
  assert(c.x>=-20 && c.x<=-19.5);
  move(r<0?Math.PI:0,2);
  assert(r*(-11-c.z-5.595)>2.55);
  move(Math.PI/2,4);
  assert.equal(c.palaceRise,storey);
  move(-Math.PI/2,4);
  assert.equal(c.palaceRise,storey/2);
  walk(c,5.595,c.x);
  walk(c,5.595,-11.5);
  assert.equal(c.palaceRise,0);
}
console.log('State stair turns beside the walls passed at walking and running pace.');
