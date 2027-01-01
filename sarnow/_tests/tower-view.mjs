import assert from 'node:assert/strict';
import {test} from 'node:test';
import {CASTLE,observingLevel,observingFloor,lanternRadii} from '../src/castlePlan.js';
import {atLantern,compass,towerSight,windowView} from '../src/towerView.js';
import {terrain} from '../src/estate.js';
import {lift} from '../src/gradeField.js';
test('the panorama clears all eight sills and wraps through true north',()=>{
  assert(atLantern({inCastle:true,castleLevel:observingLevel}));
  assert(!atLantern({inCastle:true,castleLevel:observingLevel-1}));
  assert(!atLantern({inCastle:true,castleLevel:observingLevel,stair:{}}));
  for(let deg=-720;deg<=720;deg++){
    const v={yaw:deg*Math.PI/180};
    windowView(v);
    assert.equal(compass(v.yaw),(deg+810)%360);
    assert.equal(v.y,CASTLE.y+observingFloor+1.69);
    const dist=Math.hypot(v.x-CASTLE.x,v.z-CASTLE.z);
    assert(dist>lanternRadii[1]/Math.cos(Math.PI/8));
    assert(Math.abs(dist-3.35)<1e-6);
  }
});
test('panorama sights follow the estate axes and clear the crown of the hill',()=>{
  for(const [i,[x,z,h]] of [[0,-10,38],[-91,436,5],[-698,-96,14],[CASTLE.x-15,CASTLE.z+11.8,CASTLE.y+1]].entries()){
    const v=towerSight(i);windowView(v);
    const d=Math.hypot(x-v.x,z-v.z);
    for(let r=0;r<d;r++){
      const a=v.x+r*Math.sin(v.yaw),b=v.z-r*Math.cos(v.yaw);
      assert(v.y+r*Math.tan(v.pitch)>terrain(a,b)+lift(a,b),[i,r]);
    }
    assert(Math.abs(v.y+d*Math.tan(v.pitch)-h)<1e-6);
  }
  assert.equal(compass(towerSight(4).yaw),190);
});
