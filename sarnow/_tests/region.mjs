import assert from 'node:assert/strict';
import {lowerRoad} from '../src/valleyPlan.js';
import {regionGround,regionHeight,regionalRoad,stationRoad,regionalSites,
  roadX,riverX,riverLevel,regionClear,monasteryLevel} from '../src/regionPlan.js';
import {hillProfiles} from '../src/outerHills.js';

assert.deepEqual(regionalRoad[0],lowerRoad.at(-1));
assert.deepEqual(stationRoad.slice(0,regionalRoad.length),regionalRoad);
for(const [x,z] of Object.values(regionalSites)) assert.ok(stationRoad.some(([u,v])=>u===x && v===z));
for(let x=-140;x<=35;x+=5) for(let z=-4620;z<=-4380;z+=5)
  assert.equal(regionHeight(x,z,0),monasteryLevel);
assert.equal(regionHeight(12,-2244,123),123);
assert.equal(regionGround(55,-3800),-27.955);
assert.ok(!regionClear(59,-3800));
assert.ok(!regionClear(riverX(-4000),-4000));
for(let e=2340;e<=12900;e++) {
  const x=roadX(-e);
  assert.ok(riverLevel(e)<riverLevel(e-1) || e===2340);
  assert.ok(regionHeight(riverX(-e),-e,0)<riverLevel(e),'Channel bed at '+e);
  assert.ok(regionClear(x,-e),'Road clearance at '+e);
  for(const s of [-1,0,1]) assert.ok(regionClear(x+2.5*s,-e));
  if(e>2340) {
    const roadHeight=d=>regionGround(roadX(-d),-d)??regionHeight(roadX(-d),-d,0);
    assert.ok(Math.abs(roadHeight(e)-roadHeight(e-1))<.06,'Grade at '+e);
  }
}
for(const ridge of hillProfiles()) for(let i=0;i<ridge.length;i+=4)
  if(Math.abs(ridge[i])<500 && ridge[i+2]<0) assert.ok(ridge[i+2]<-5500);

// The valley broadens around Kopania and Lisznia and closes again at the
// posting houses. Test both limits independently of the carriage spline.
import {regionEdges,throughRail,railLevel,fieldTint} from '../src/regionPlan.js';
import {kopaniaLane,kopaniaRails} from '../src/liszniaPlan.js';
import {canStand} from '../src/estate.js';
import {regionalWood} from '../src/landUse.js';
assert.deepEqual(regionEdges(-3300),[-810,990]);
for(let e=3300;e<=12900;e++){
  const [a,b]=regionEdges(-e),x=roadX(-e);
  assert.ok(a>=-3500&&b<=5400&&x-a>650&&b-x>650,'Regional limits at '+e);
  assert.equal(fieldTint(x,-e),0);
  assert.equal(fieldTint(riverX(-e),-e),0);
}
const [north,south]=regionEdges(-6300);
assert.ok(north<590&&south>3310);
assert.equal(regionHeight(590,-6300,0),0);
assert.ok(regionalWood(590,-6300)&&regionalWood(3310,-6300));
for(const [x,z] of kopaniaRails)assert.ok(!canStand(x,z));
for(let i=1;i<kopaniaLane.length;i++){
  const [x,z]=kopaniaLane[i-1],[a,b]=kopaniaLane[i];
  const dist=Math.hypot(a-x,b-z),steps=Math.ceil(dist*3);
  let h=regionHeight(x,z,0);
  for(let k=1;k<=steps;k++){
    const u=x+(a-x)*k/steps,v=z+(b-z)*k/steps,y=regionHeight(u,v,0);
    assert.ok(canStand(u,v,true)&&!regionalWood(u,v));
    assert.ok(Math.abs(y-h)*steps/dist<.09);
    h=y;
  }
}
for(let x=2620;x<=5260;x+=2){
  const z=throughRail(x);
  assert.ok(!regionalWood(x,z)&&!fieldTint(x,z));
  assert.ok(Math.abs(regionHeight(x,z,0)-railLevel(x))<.01);
  if(Math.abs(x-4020)>400)assert.ok(!regionClear(x,z));
}
