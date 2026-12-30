import assert from 'node:assert/strict';
import {atStair,startStair,walkStair,lower,upper,centre,spiral,benches,clearFloor} from '../src/belvedere.js';
import {buildPark} from '../src/park.js';
import {ground,canStand,onIsland,views} from '../src/estate.js';
import {eyeHeight,travel} from '../src/travel.js';
import {indoorTitle} from '../src/indoorMap.js';
import {matches} from '../src/map.js';
import {createBoat,moorAtIsland,boardingDock} from '../src/rowing.js';
import {islandPier} from '../src/island.js';

buildPark();
const index=views.findIndex(v=>v.label==='Island Belvedere'),view=views[index];
assert.deepEqual(matches('belvedere'),[index]);
assert.deepEqual(matches('spiral stair'),[index]);
assert.ok(onIsland(view.x,view.z) && !atStair(view));
assert.equal(indoorTitle(view),null);
assert.ok(!canStand(spiral.x,spiral.z));
assert.equal(benches.length,4);
for(const b of benches) {
  assert.ok(!canStand(b.x,b.z));
  assert.ok(clearFloor(b.x,b.z,true));
}
const eye=eyeHeight(false);
for(const skip of [false,true]) {
  const c={...view,y:ground(view.x,view.z)+eye};
  const motion={};
  const move=(f,n)=>{for(let i=0;i<n;i++) travel(c,.1,{f,still:skip},motion);};
  move(1,74);move(0,5);
  assert.ok(atStair(c));
  assert.equal(indoorTitle(c),'Belvedere');
  for(const up of [true,false]) {
    assert.ok(startStair(c));
    assert.equal(startStair(c),false);
    assert.equal(indoorTitle(c),'Spiral stair');
    let frames=0,rotation=0;
    while(c.stair && frames++<900) {
      const before={...c};
      walkStair(c,1/60,eye,skip);
      assert.ok(Number.isFinite(c.yaw+c.pitch+c.y+c.x+c.z));
      if(!skip) {
        assert.ok(Math.abs(c.y-before.y)<.025);
        assert.ok(Math.hypot(c.x-before.x,c.z-before.z)<.055);
        const a=p=>Math.atan2(p.z-spiral.z,p.x-spiral.x);
        const delta=a(c)-a(before);
        rotation+=Math.atan2(Math.sin(delta),Math.cos(delta));
      }
    }
    if(skip) assert.equal(frames,1);
    else assert.ok(Math.abs(rotation)>Math.PI*3);
    assert.equal(c.gallery,up);
    assert.equal(c.y,(up?upper:lower)+eye);
    assert.ok(atStair(c));
    assert.equal(indoorTitle(c),up?'Upper gallery':'Belvedere');
    assert.equal(indoorTitle(c,true),null);
    if(up) {
      const landing={...c};
      for(let i=0;i<48;i++) {
        Object.assign(c,landing,{yaw:i*Math.PI/24});
        move(1,16);
        assert.equal(c.y,upper+eye);
        assert.ok(clearFloor(c.x,c.z,true));
        assert.ok(onIsland(c.x,c.z));
        assert.ok(Math.hypot(c.x-centre.x,c.z-centre.z)<=4.47);
      }
      Object.assign(c,landing);
      move(1,10);
      assert.ok(!atStair(c));
      move(-1,10);
      assert.ok(atStair(c));
    }
  }
  c.yaw=0;
  move(1,74);
  assert.ok(c.z<432 && !c.gallery);
}
const boat=createBoat();
moorAtIsland(boat);
assert.equal(boardingDock(boat,islandPier.x,islandPier.z).label,'Island');
console.log('Island Belvedere approach, seats, stair, gallery, minimap and return passed.');

const {position,resumePosition}=await import('../src/tourState.js');
const guest={...view,x:centre.x,z:centre.z,y:lower+eye,boats:[boat,createBoat(true)]};
const reload=()=>resumePosition(JSON.parse(JSON.stringify(position(guest,false,false))));
for(const up of [true,false]) {
  assert.ok(startStair(guest));
  walkStair(guest,3.4,eye);
  const restored=reload();
  assert.equal(restored.stair.down,!up);
  assert.equal(restored.y,guest.y);
  walkStair(guest,10,eye);
  assert.equal(reload().gallery,up);
  assert.equal(reload().y,guest.y);
}
console.log('Reloading on either flight and landing passed.');
