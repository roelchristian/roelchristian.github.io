import {palaceFloor} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {atticPlan} from '../src/atticPlan.js';
import {cellarPlan,cellarHeight,cellarViews,fittings} from '../src/cellarPlan.js';
import {atticRise,cellarRise} from '../src/backStairPlan.js';
import {palaceStep,palaceDoor} from '../src/palaceAccess.js';
import {palaceRoom} from '../src/indoorMap.js';
import {position,resumePosition} from '../src/tourState.js';
import {views} from '../src/estate.js';
import {palaceVisibility} from '../src/palaceRender.js';
import {storey,stairWells} from '../src/palaceStairs.js';

// Each placement has one solid footprint, shared with the indoor map.
// A standing rack must fit between the returns of the outer masonry.
assert.equal(cellarPlan.furniture.length,fittings.length);
const solids=[...cellarPlan.furniture,...cellarPlan.walls];
for(const [i,[a,b,c,d]] of cellarPlan.furniture.entries()) {
  for(const [l,t,r,u] of solids.slice(i+1))
    assert(c<=l||a>=r||b>=u||d<=t,'Overlapping cellar fitting '+fittings[i]);
}
for(const [,s,,,height] of Object.values(cellarViews)) assert.equal(height,cellarHeight(s));

// Flood from the north landing, with collision and the two changes
// of cellar height active. Do not use a stair to bypass a wall.
for(const plan of [atticPlan,cellarPlan]) {
  const height=plan===atticPlan?()=>atticRise:cellarHeight;
  const stride=640,grid=new Uint8Array(stride*1260);
  const cell=(e,s)=>Math.round((e+13)*10)+stride*Math.round((s+63)*10);
  const queue=[cell(11.8,-58.8)];
  grid[queue[0]]=1;
  for(const k of queue) for(const i of [k-1,k+1,k-stride,k+stride]) {
    if(grid[i]) continue;
    const e=i%stride/10-13,s=Math.floor(i/stride)/10-63;
    const c={palaceRise:height(Math.floor(k/stride)/10-63)};
    if(palaceStep(c,s,-11-e) && c.palaceRise===height(s)) {
      grid[i]=1;
      queue.push(i);
    } else grid[i]=255;
  }
  for(const [e,s,key,name] of plan.rooms) {
    assert.equal(grid[cell(e,s)],1,name);
    assert.equal(palaceRoom(s,-11-e,height(s)),key+' · '+name);
  }
  for(const [e,s] of plan.openings) assert.equal(grid[cell(e,s)],1,'Door '+[e,s]);
  for(const [e,s] of plan===atticPlan?[[4.69,-9.1],[-7.74,21.14]]:[...Object.values(cellarViews),[0,48],[0,-48]]) {
    assert.equal(grid[cell(e,s)],1);
    const c={...views[0],boats:[],inPalace:true,x:s,z:-11-e,palaceRise:height(s)};
    assert.equal(resumePosition(position(c,false,false))?.palaceRise,height(s));
  }
}
assert(!palaceStep({palaceRise:cellarRise},51,-33));
assert(!palaceStep({palaceRise:atticRise},25.45,-4.86));
assert.equal(palaceDoor({inPalace:true,palaceRise:cellarRise,x:61,z:-13.79}),null);
assert.equal(cellarHeight(55)-cellarHeight(0)>.35,true);

// The floors are solid above A and D. Only B and C have open wells
// down to the cellar and up into the roof.
for(const [eye,target] of [[1.69,-2.5],[-2.5,1.69],[storey+1.69,13],[13,7]]) {
  for(const [i,[a,b,c,d]] of stairWells.entries()) {
    const x=(b+d)/2,z=-11-(a+c)/2;
    const visible=palaceVisibility({x,y:palaceFloor+eye,z},()=>true);
    assert.equal(visible({l:x-.1,r:x+.1,n:z-.1,f:z+.1,b:palaceFloor+target-.1,t:palaceFloor+target+.1}),i===1||i===2);
  }
}
console.log('Plates XXXIII and XXXIV, room labels, routes, views, thresholds and sightlines passed.');
