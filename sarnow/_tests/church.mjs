import assert from 'node:assert/strict';
import {churchX,churchZ,churchView,atChurchDoor,crossThreshold,inNave,naveFloor,pewRows,onSteps} from '../src/churchPlan.js';
import {ground,canStand,terrain,views} from '../src/estate.js';
import {travel,eyeHeight} from '../src/travel.js';
import {buildPark} from '../src/park.js';
import {buildPalace} from '../src/palace.js';
import {lamps} from '../src/illumination.js';

buildPark();
buildPalace();
assert.ok(lamps.size<=24);
assert.ok(!views.some(v=>atChurchDoor(v)));
const floor=terrain(churchX,churchZ)+naveFloor;
for(const mounted of [true,false]) {
  const camera={...churchView,mounted,y:ground(churchView.x,churchView.z)+eyeHeight(mounted)};
  const motion={};
  const move=(f,r,n=70)=>{
    for(let j=0;j<n;j++) travel(camera,.1,{f,r,mounted:camera.mounted,still:true,quick:true,galloping:true},motion);
  };
  move(1,0);
  assert.ok(atChurchDoor(camera));
  assert.equal(onSteps(camera.x,camera.z),!mounted);
  assert.ok(!atChurchDoor(camera,true));
  assert.ok(!atChurchDoor({...camera,x:churchX+4}));
  if(!mounted) assert.equal(camera.y,floor+eyeHeight(false));
  Object.assign(camera,crossThreshold(true),{mounted:false,y:floor+eyeHeight(false)});
  assert.ok(!atChurchDoor(camera));
  assert.ok(inNave(camera.x,camera.z));
  move(1,0);
  assert.ok(churchZ-camera.z>11.25 && churchZ-camera.z<=11.46);
  assert.equal(camera.y,floor+eyeHeight(false));
  assert.ok(!atChurchDoor(camera));
  for(const side of [-1,1]) {
    for(const u of pewRows) {
      assert.ok(!inNave(churchX+side*2,churchZ-u));
      assert.ok(inNave(churchX+side*4.55,churchZ-u));
    }
    move(0,side);
    assert.ok(Math.abs(camera.x-churchX)>4.7);
    move(-1,0);
    assert.ok(Math.abs(churchZ-camera.z+10.4)<.2);
    camera.x=churchX;
    move(1,0);
  }
  move(-1,0);
  assert.ok(atChurchDoor(camera));
  const exit=crossThreshold(false);
  assert.ok(canStand(exit.x,exit.z,true));
  assert.ok(canStand(exit.x,exit.z));
}
console.log('Latin church approach, threshold, sanctuary rail, pews and exit passed.');
