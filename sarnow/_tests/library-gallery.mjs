import {palaceFloor} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {galleryHeight as H,spiral} from '../src/libraryGallery.js';
import {insidePalace,palaceStep} from '../src/palaceAccess.js';
import {northViews} from '../src/northViews.js';
import {buildLibrary} from '../src/library.js';
import {localMesh} from '../src/mesh.js';
import {storey} from '../src/palaceStairs.js';
import {travel,eyeHeight} from '../src/travel.js';
import {indoorTitle,palaceRoom} from '../src/indoorMap.js';
import {position,resumePosition} from '../src/tourState.js';

const start=()=>({x:-11.44,z:-5.01,y:palaceFloor+eyeHeight(false),yaw:0,pitch:0,
  inPalace:true,label:'Court',palaceRise:0,boats:[]});
const reload=c=>resumePosition(JSON.parse(JSON.stringify(position(c,false,false))));
function step(c,f=1,footPace=1,dt=.05) {
  travel(c,dt,{f,footPace},{});
  assert.ok(Math.abs(c.y-(palaceFloor+eyeHeight(false)+c.palaceRise))<1e-6);
}
function move(c,yaw,metres) {
  c.yaw=yaw;
  const n=Math.ceil(metres/.10);
  for(let i=0;i<n;i++) step(c,1,1,metres/n/2.65);
}
function approach() {
  const c=start();
  move(c,0,2.76);
  assert.ok(Math.abs(c.z+7.77)<1e-5);
  c.yaw=-Math.PI/2;
  return c;
}
function flight(c,pace,up,f=1) {
  const target=up?H:0;
  let count=0;
  while(c.palaceRise!==target) {
    const prev=c.palaceRise;
    step(c,f,pace);
    assert.ok(++count<360,'stuck at '+[c.x,c.z,c.palaceRise]);
    assert.ok(up?c.palaceRise>=prev:c.palaceRise<=prev);
    if(c.palaceRise>0 && c.palaceRise<H) {
      assert.equal(indoorTitle(c,false),'Library stair');
      assert.equal(palaceRoom(c.x,c.z,c.palaceRise),'8 · Library stair');
      assert.equal(reload(c)?.palaceRise,c.palaceRise);
    }
  }
}
for(const pace of [0,1,4]) {
  const c=approach();
  flight(c,pace,true);
  assert.equal(indoorTitle(c,false),'Library gallery');
  assert.equal(palaceRoom(c.x,c.z,H),'8 · Library gallery');
  assert.equal(reload(c)?.palaceRise,H);
  move(c,-Math.PI/2,7.06);
  assert.ok(Math.abs(c.x+19.45)<.18);
  move(c,Math.PI,4.8);
  const west=c.z;
  assert.ok(west>-3.2 && west<-2.8);
  move(c,Math.PI/2,3);
  assert.ok(c.x<-19.02 && c.x>-19.28);
  assert.equal(c.palaceRise,H);
  assert.ok(!palaceStep(c,-15,-5.5));
  assert.ok(!palaceStep(c,-20.8,-5.26));
  move(c,0,west+7.77);
  c.yaw=Math.PI/2;
  flight(c,pace,false);
  assert.equal(indoorTitle(c,false),'Ground floor');
  assert.equal(reload(c)?.palaceRise,0);
  step(c);
  assert.ok(c.x>spiral.s);
}
const halfway=approach();
for(let i=0;i<46;i++) step(halfway);
const stopped=reload(halfway);
step(halfway,0);
assert.ok(halfway.palaceRise>1 && halfway.palaceRise<2);
assert.equal(halfway.palaceRise,stopped.palaceRise);
flight(stopped,1,false,-1);
assert.ok(!insidePalace(spiral.s,-11-spiral.e));
assert.ok(insidePalace(-11.44,-5.01));
assert.ok(palaceRoom(-19.48,-5.42,storey).includes('gallery'));
assert.equal(palaceRoom(-21.96,-5.26,0),'9 · Map room');
// The reading positions must stand in free space on the correct level.
for(const [name,number] of Object.entries({
  'library-table':8,'library-catalogue':8,'library-bindings':8,'library-chair':8,
  'map-table':9,'map-globe':9,'map-instruments':9,'map-survey':9
})) {
  const [e,x,,,upper]=northViews[name];
  assert(!upper && insidePalace(x,-11-e),name);
  assert(palaceRoom(x,-11-e,0).startsWith(number+' · '),name);
}
const packed=localMesh(buildLibrary).data.bytes;
assert(packed.length<8*1024*1024,'Library and gallery geometry');
const count=new Map();
for(let i=0;i<packed.length;i+=60) {
  assert(packed[i+12] || packed[i+13] || packed[i+14],'Collapsed library face');
  const type=packed[i+19];
  count.set(type,(count.get(type)??0)+1);
}
// Each of the globe's 51 longitudes has two polar caps and 49 quads.
// Check that the curled sheet still uses the printed survey throughout.
assert.equal(count.get(103),51*(2+49*2));
assert(count.get(102)>2);
for(const id of [67,68,101,104,105,106,108,109]) assert(count.get(id)>0);
console.log('Library gallery, both landings, handrails, refresh and return passed.');
