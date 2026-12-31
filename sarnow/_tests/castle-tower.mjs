import assert from 'node:assert/strict';
import {CASTLE,castlePath,towerFloors,lanternRadii} from '../src/castlePlan.js';
import {walkCastleStair,enterCastleStair,castleStep} from '../src/castleTower.js';
import {atRefractor} from '../src/castleScope.js';
import {views,canStand} from '../src/estate.js';
import {travel} from '../src/travel.js';
import {mapFloors,indoorTitle} from '../src/indoorMap.js';
import {position,resumePosition} from '../src/tourState.js';
import {planRoute} from '../src/mapRoutes.js';
const view=views.find(v=>v.slug==='belweder'),c={...view,y:CASTLE.y+1.69,boats:[]};
const {x:X,z:Z,y:Y}=CASTLE;
assert(canStand(c.x,c.z) && canStand(c.x,c.z,true));
assert(!canStand(X+4,Z,true));
for(const mounted of [true,false]){
  const route=planRoute({...views[0],mounted},view);
  assert.ok(route.points.length>1 && !route.via);
}
function walk(a,b){
  const x=X+a,z=Z+b;
  for(let i=0;i<500;i++){
    const d=Math.hypot(x-c.x,z-c.z);
    if(d<.001||c.stair)return;
    c.yaw=Math.atan2(x-c.x,c.z-z);
    travel(c,.025,{touch:true,f:1,maxStep:d},{});
  }
  assert.fail('Blocked on '+indoorTitle(c,false)+' heading to '+[a,b]);
}
for(const [x,z] of castlePath) walk(x-X,z-Z);
walk(.79,0);
for(let level=0;level<6;level++){
  assert.equal(c.castleLevel,level);
  assert.equal(mapFloors(c,false).current,level);
  assert.equal(resumePosition(position(c,false,false)).castleLevel,level);
  assert.equal(mapFloors(c,false).levels.length,6);
  assert.equal(atRefractor(c),level===5);
  assert(Math.abs(c.y-Y-1.69-towerFloors[level])<.01);
  if(level===3) {
    walk(-4.28,0);
    for(let i=1;i<=80;i++)walk(-4.28*Math.cos(i*Math.PI/40),4.28*Math.sin(i*Math.PI/40));
    walk(-.79,0);
  }
  if(level===5)break;
  walk(.79,.45);
  walk(.79,1);
  assert(c.stair?.castle);
  while(c.stair)walkCastleStair(c,.03,1.69);
}
walk(-1.3,-.4);
assert(atRefractor(c));
assert(lanternRadii[0]>lanternRadii[1] && lanternRadii[1]>lanternRadii[2]);
for(let level=5;level>=0;level--){
  const route=planRoute(c,views[0]);
  assert.equal(route.via,level?'stairs-down':'exit');
  for(const [x,z] of route.points)walk(x-X,z-Z);
  if(level){
    assert(c.stair?.down);
    walkCastleStair(c,.01,1.69,true);
    assert.equal(c.y,Y+4*(level-1)+1.69);
  }
}
assert(!c.inCastle);

// Approach each of the two narrower flights along the centres of its
// own treads. Descent must finish on clear floor, including after a skip.
for(const [to,scale] of [[4,.79],[5,.71]]) for(const down of [false,true]){
  const level=down?to:to-1;
  const stair={inCastle:true,castleLevel:level,x:X+(down?-1:1)*.79*scale,
    y:Y+towerFloors[level]+1.69,z:Z+.73,yaw:Math.PI,pitch:0};
  assert(castleStep(stair,stair.x,stair.z));
  assert(enterCastleStair(stair,0,.10));
  assert.equal(stair.stair.down,down);
  while(stair.stair)walkCastleStair(stair,.025,1.69,down);
  assert.equal(stair.castleLevel,down?to-1:to);
  assert(castleStep(stair,stair.x,stair.z));
}
