import assert from 'node:assert/strict';
import {navigation,routeStep} from '../src/mapNav.js';
import {travel} from '../src/travel.js';
import {ground,canStand} from '../src/estate.js';
import {stationViews,X,Y,Z,rail,engine,consist} from '../src/stationPlan.js';

let now=500;
globalThis.performance={now:()=>now};
const platform=stationViews[2];
const vehicles=stationViews.filter(v=>v.train);
assert.equal(vehicles.length,5);
for(const [i,view] of vehicles.entries()){
  const car=[engine,...consist][i];
  assert.equal(ground(view.x,view.z),Y+car.level);
  assert.ok(!canStand(view.x,view.z,true));
  for(let j=0;j<=24;j++){
    const x=X+car.door,z=Z+rail+j*.1;
    assert.ok(canStand(x,z));
    assert.ok(!canStand(x,z,true));
    if(j)assert.ok(Math.abs(ground(x,z)-ground(x,z-.1))<.16);
  }
  assert.ok(!canStand(X+car.door+1,Z+rail+1.9));
  assert.ok(!canStand(view.x,Z+rail-1.24));
  for(const [start,target] of [[platform,view],[view,platform],[view,vehicles[(i+1)%5]]]){
    const camera={...start,y:ground(start.x,start.z)+1.69},motion={};
    const nav=navigation(camera,{},{});
    nav.start(target,true);
    for(let k=0;k<2400&&camera.mapRoute;k++){
      now+=50;
      const maxStep=routeStep(camera,.05,false,false);
      travel(camera,.05,{f:maxStep?1:0,maxStep,mounted:false,galloping:true,still:true},motion);
      nav.refresh();
    }
    assert.ok(!camera.mapRoute&&Math.hypot(camera.x-target.x,camera.z-target.z)<.17,
      start.label+' to '+target.label+' stopped at '+[camera.x-X,camera.z-Z]);
  }
}

// Check longitudinal spacing, clear steps, all compartment openings and
// access to the off-centre third-class aisle with both models of coach.
let previous=-9.435;
for(const car of consist){
  const third=car.rank===3;
  assert.ok(Math.abs(previous-car.x-car.length/2)<1e-7);
  previous=car.x-car.length/2;
  assert.equal(car.length,third?10.66:13.4);
  assert.equal(car.seats,[0,18,32,50][car.rank]);
  const clear=(u,v)=>canStand(X+car.x+u,Z+rail+v);
  for(let k=0;k<=100;k++)assert.ok(clear((car.door-car.x)*(k/50-1),car.aisle));
  const gaps=third?[-2,-1,0,1,2].map(i=>1.544*i):car.openings;
  for(const offset of gaps){
    for(let k=0;k<=40;k++)assert.ok(clear(offset,car.aisle-(car.aisle+.6)*k/40));
    const from={x:X+car.x+offset,z:Z+rail-.6,yaw:0,y:Y+3.04};
    const nav=navigation(from,{},{});
    nav.start(platform,true);
    const motion={};
    for(let k=0;k<1500&&from.mapRoute;k++){
      now+=50;
      const maxStep=routeStep(from,.05,false,false);
      travel(from,.05,{f:maxStep?1:0,maxStep,mounted:false,galloping:true,still:true},motion);
      nav.refresh();
    }
    assert.ok(!from.mapRoute,car.slug+' exit '+offset);
  }
  assert.ok(!clear(third?.65:.01,-.23));
  if(car.rank===1)assert.ok(!clear(.31,-1));
}
