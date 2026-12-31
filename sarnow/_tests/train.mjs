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
