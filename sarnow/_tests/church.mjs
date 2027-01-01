import assert from 'node:assert/strict';
import {walls,fences} from '../src/grounds.js';
import {highRoad,latinApproach,latinBoundary,latinWalls,churchFences} from '../src/villagePlan.js';
import {latin,churchX,churchZ,churchView,parishViews,parishPlace,churchDoor,greek,crossThreshold,inNave,naveFloor,pewRows,onSteps} from '../src/churchPlan.js';
import {ground,canStand,terrain,views} from '../src/estate.js';
import {travel,eyeHeight} from '../src/travel.js';
import {registerPark} from './park-register.js';
import {buildPalace} from '../src/palace.js';
import {frame} from '../src/buildings.js';
import {localMesh} from '../src/mesh.js';
import {marianNiche} from '../src/parishExterior.js';
import {lamps,landscapeLights} from '../src/illumination.js';

// Keep the whole niche above the IHS, outside the west stair and below
// the string course. Check the gilded details separately from the stone.
const niche=localMesh(()=>marianNiche(frame(0,0,0))).data;
let stars=false,crescent=false;
for(let i=0;i<niche.count;i++) {
  const x=niche.xyz[5*i],y=niche.xyz[5*i+1],z=niche.xyz[5*i+2];
  assert(Math.abs(x)<1.5 && y>5.77 && y<9.96 && z>17.46 && z<18.47);
  if(niche.bytes[20*i+19]===18) {
    if(y>8.85) stars=true;
    if(y<6.4) crescent=true;
  }
}
assert.ok(stars && crescent);
registerPark();
buildPalace();
const lightsAt=landscapeLights();
for(const [x,y,z,r] of lamps.values()) {
  const lights=landscapeLights()(x,z);
  assert.ok(lights.length<=24*4);
  assert.ok(lights.some((v,i)=>i%4===0 && v===Math.fround(x) &&
    lights[i+1]===Math.fround(y) && lights[i+2]===Math.fround(z) && lights[i+3]===Math.fround(r)));
}
const palaceLights=lightsAt(0,-25);
assert.equal(lightsAt(1,-25),null);
assert.notDeepEqual(lightsAt(4364,-10521),palaceLights);
assert.deepEqual(lightsAt(0,-25),palaceLights);
// The Latin wall follows the same plan in the walk and on the map.
// Sample both side passages as well as the main iron gate.
assert.equal(latinWalls.length,10);
assert.ok(churchFences.length && churchFences.every(line=>fences.includes(line)));
for(const line of latinWalls) {
  const [x,z,a,b]=line;
  assert.ok(walls.includes(line) && !fences.some(f=>f.every((v,i)=>v===line[i])));
  for(const ride of [false,true]) assert.ok(!canStand((x+a)/2,(z+b)/2,ride));
}
assert.equal(latinBoundary.length,3);
for(const [i,run] of latinBoundary.entries()) {
  const [x,z]=run.at(-1),[a,b]=latinBoundary[(i+1)%latinBoundary.length][0];
  const length=Math.hypot(a-x,b-z),dx=(a-x)/length,dz=(b-z)/length;
  for(let t=-1;t<=1;t+=.25) for(const side of [-.75,0,.75]) {
    const u=(x+a)/2+side*dx-t*dz,v=(z+b)/2+side*dz+t*dx;
    assert.ok(canStand(u,v) && canStand(u,v,true),'Churchyard gate blocked at '+[u,v]);
  }
}
for(const [name,[v,z]] of Object.entries(parishViews)) {
  const point={x:churchX+v,z:churchZ+z};
  for(const ride of [false,true]) assert(canStand(point.x,point.z,ride),name);
  assert.equal(parishPlace(point),name==='presbytery'?'Presbytery':latin.label);
}
assert.equal(parishPlace({x:churchX-15,z:churchZ-9}),'Sacristy');
assert.equal(parishPlace({x:-822,z:-79}),null);
assert.ok(!views.some(v=>churchDoor(v)));
for(const side of [-1,1]) {
  const accessible=(u,v)=>inNave(churchX+side*v,churchZ-u);
  assert.ok(!accessible(10,2.57) && accessible(11.15,2.57));
  assert.ok(!accessible(-14.3,1.85));
  assert.equal(accessible(-14.3,1.4),side>0); // north stair, south stoup
  assert.ok(!accessible(-12.39,3.92));
}
// Check the actual route from the high road through the open gates. Include
// the verges so a tree or cart cannot leave only the centreline passable.
assert.ok(highRoad.includes(latinApproach[0]));
for(let i=1;i<latinApproach.length;i++) {
  const [x,z]=latinApproach[i-1],[a,b]=latinApproach[i];
  const d=Math.hypot(a-x,b-z),dx=(a-x)/d,dz=(b-z)/d;
  for(let t=0;t<d;t+=.2) for(const side of [-1.6,0,1.6]) {
    const u=x+t*dx-side*dz,v=z+t*dz+side*dx;
    assert.ok(canStand(u,v) && canStand(u,v,true),'Church lane blocked at '+[u,v]);
  }
}
assert.equal(churchDoor({x:latinApproach.at(-1)[0],z:latinApproach.at(-1)[1]}),latin);
for(const gait of [{},{quick:true},{galloping:true}]) {
  const [[x,z],[a,b]]=latinApproach;
  const rider={x,z,y:ground(x,z)+eyeHeight(true),yaw:Math.atan2(a-x,z-b)};
  const ride={mounted:true,followRoads:true,f:1,...gait},motion={};
  for(let i=0;i<180;i++) travel(rider,.1,ride,motion);
  assert.equal(churchDoor(rider),latin);
  assert.ok(!onSteps(rider.x,rider.z));
  const back=crossThreshold(false,latin),out={};
  for(let i=0;i<180 && Math.hypot(back.x-x,back.z-z)>2;i++) travel(back,.1,ride,out);
  assert.ok(Math.hypot(back.x-x,back.z-z)<=2,'Return from church to high road');
}

const floor=terrain(churchX,churchZ)+naveFloor;
for(const mounted of [true,false]) {
  const camera={...churchView,mounted,y:ground(churchView.x,churchView.z)+eyeHeight(mounted)};
  const motion={};
  const move=(f,r,n=70)=>{
    for(let j=0;j<n;j++) travel(camera,.1,{f,r,mounted:camera.mounted,still:true,quick:true,galloping:true},motion);
  };
  for(let i=0;i<70 && !churchDoor(camera);i++) move(1,0,1);
  if(!mounted) for(let i=0;i<15 && !onSteps(camera.x,camera.z);i++) move(1,0,1);
  assert.ok(churchDoor(camera));
  assert.equal(onSteps(camera.x,camera.z),!mounted);
  assert.ok(!churchDoor(camera,true));
  assert.ok(!churchDoor({...camera,x:churchX+4}));
  camera.mounted=false;
  for(let i=0;i<20 && (!camera.inChurch || churchDoor(camera));i++) move(1,0,1);
  assert.equal(camera.parish,latin);
  assert.equal(camera.y,floor+eyeHeight(false));
  assert.ok(!churchDoor(camera));
  assert.ok(inNave(camera.x,camera.z));
  move(1,0);
  assert.ok(churchZ-camera.z>11.25 && churchZ-camera.z<=11.46);
  assert.equal(camera.y,floor+eyeHeight(false));
  assert.ok(!churchDoor(camera));
  for(const side of [-1,1]) {
    for(const u of pewRows) {
      assert.ok(!inNave(churchX+side*2,churchZ-u));
      assert.ok(inNave(churchX+side*4.55,churchZ-u));
    }
    move(0,side);
    assert.ok(Math.abs(camera.x-churchX)>(side<0?4.4:4.7));
    move(-1,0);
    assert.ok(Math.abs(churchZ-camera.z+10.4)<.2);
    camera.x=churchX;
    move(1,0);
  }
  for(let i=0;i<70 && camera.inChurch;i++) move(-1,0,1);
  assert.equal(camera.inChurch,false);
  assert.ok(churchDoor(camera));
  const exit=crossThreshold(false);
  assert.ok(canStand(exit.x,exit.z,true));
  assert.ok(canStand(exit.x,exit.z));
}
console.log('Latin church approach, threshold, sanctuary rail, pews and exit passed.');

// Approach the other west door from the map on foot and from the saddle.
// Its passage must not switch back to Latin collisions on crossing the threshold.
for(const mounted of [false,true]) {
  const camera={...views.find(v=>v.label===greek.label),mounted};
  camera.y=ground(camera.x,camera.z)+eyeHeight(mounted);
  const motion={};
  function walk(f,r,n) {
    for(let i=0;i<n;i++) travel(camera,.1,{f,r,mounted:camera.mounted,still:true,followRoads:true},motion);
  }
  for(let i=0;i<100 && !churchDoor(camera);i++) walk(1,0,1);
  assert.equal(churchDoor(camera),greek);
  assert.equal(churchDoor(camera,true),null);
  camera.mounted=false;
  for(let i=0;i<60 && (!camera.inChurch || churchDoor(camera));i++) walk(1,0,1);
  assert.equal(camera.parish,greek);
  assert.equal(camera.y,terrain(greek.x,greek.z)+greek.floor+eyeHeight(false));
  assert.equal(churchDoor(camera),null);
  walk(1,0,90);
  const distance=Math.hypot(camera.x-greek.x,greek.z-camera.z-1.3);
  assert.ok(distance>=.91 && distance<1.06,'stop by the tetrapod');
  walk(0,1,6);
  walk(1,0,30);
  assert.ok(greek.z-camera.z>3.2 && greek.z-camera.z<=3.4,'stop at the solea');
  walk(-1,0,90);
  assert.equal(churchDoor(camera),greek);
  assert(camera.inChurch,'The narthex wall beside the door must stop the walker');
  for(let i=0;i<12 && camera.x-greek.x>.15;i++) walk(0,-1,1);
  for(let i=0;i<12 && camera.inChurch;i++) walk(-1,0,1);
  assert.equal(camera.inChurch,false);
  const exit=crossThreshold(false,greek);
  assert.ok(canStand(exit.x,exit.z,true));
  assert.ok(canStand(exit.x,exit.z));
  assert.ok(!exit.inChurch && !exit.parish);
}
console.log('Cerkiew approach, narthex, furnishings, solea and exit passed.');

// Both approaches use ordinary movement. Save and resume in the middle
// of each flight as well as on the bell deck.
import {deck,onDeck,walkTower,bellU,bellV,shaftU,shaftV} from '../src/belfry.js';
import {indoorTitle,indoorBounds} from '../src/indoorMap.js';
import {position,resumePosition} from '../src/tourState.js';
const base=terrain(churchX,churchZ),eye=eyeHeight(false);
for(const still of [true,false]) {
  const c={...churchView,...crossThreshold(true),boats:[],y:floor+eye};
  const saved=()=>resumePosition(position(c,false,false));
  const move=(f,r)=>travel(c,.05,{f,r,still},{});
  for(const down of [false,true]) {
    if(down) {
      for(let j=0;j<12;j++) move(1,0);
      c.yaw=Math.PI;
    }
    for(let i=0;i<18&&!c.stair;i++) down?move(1,0):move(0,-1);
    assert.ok(c.stair?.tower && c.stair.down===down);
    assert.equal(indoorTitle(c,false),'Belfry stair');
    assert.equal(churchDoor(c),null);
    for(let i=0;i<500&&c.stair;i++) {
      const h=c.y;
      walkTower(c,.05,eye,still);
      assert.ok(down?c.y<=h+.00001:c.y>=h-.00001);
      if(i===153) {
        const copy=saved();
        assert.ok(copy?.stair?.tower);
        for(const key of ['x','y','z','yaw','pitch']) assert.ok(Math.abs(copy[key]-c[key])<1e-7);
      }
    }
    assert.equal(c.stair,null);
    assert.equal(c.belfry,!down);
    assert.ok(Math.abs(c.y-(base+eye+(down?naveFloor:deck)))<1e-6);
    assert.equal(saved()?.belfry,!down);
    if(!down) {
      assert.equal(churchDoor(c),null);
      assert.ok(onDeck(c.x,c.z));
      assert.equal(indoorBounds(c).title,'Latin church · Belfry');
      assert.ok(!onDeck(churchX+bellV,churchZ-bellU));
      assert.ok(!onDeck(churchX+shaftV,churchZ-shaftU));
      assert.ok(!onDeck(churchX,churchZ+17.4));
      assert.ok(!resumePosition({...position(c,false,false),parish:greek.label}));
    }
  }
  c.yaw=Math.PI;
  for(let i=0;i<15;i++) move(1,0);
  assert.equal(churchDoor(c),latin);
}
console.log('Belfry ascent, return, stair and deck saves, frame and wall clearances passed.');
