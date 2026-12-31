import assert from 'node:assert/strict';
import {ground,canStand} from '../src/estate.js';
import {roads,villageLots} from '../src/grounds.js';
import {outRoads,bereznicaTracks,bereznicaSheds,bereznicaLots} from '../src/outfarmPlan.js';
import {travel,eyeHeight} from '../src/travel.js';
import {planRoute} from '../src/mapRoutes.js';

const route=outRoads[2];
for(const lot of bereznicaLots) {
  assert(villageLots.includes(lot));
  assert(!canStand(lot[0],lot[1],true));
}
for(const {lot:[x,z,w,d,a]} of bereznicaSheds) {
  for(let i=-d/2+.65;i<d/2+2;i+=.15)
    for(let t=-1;t<=1;t++) assert(canStand(x+t,z+(a?-i:i)));
  assert(!canStand(x+w/2,z));
}
for(const track of [route,...bereznicaTracks]) {
  const [line,width]=track;
  assert(roads.includes(track));
  for(let j=1;j<line.length;j++) {
    const [x,z]=line[j-1],[u,v]=line[j],d=Math.hypot(u-x,v-z),n=Math.ceil(d*5);
    let last=ground(x,z);
    for(let i=1;i<=n;i++) {
      const X=x+(u-x)*i/n,Z=z+(v-z)*i/n,h=ground(X,Z);
      assert(Math.abs(h-last)*n/d<(width>3?.125:width>2?.15:.2),[X,Z]);
      last=h;
      for(const t of [-.64,0,.64]) assert(canStand(X+t*(v-z)/d,Z-t*(u-x)/d,width>2),[X,Z]);
    }
  }
}
for(const side of [-1,1]) for(let i=0;i<200;i++) {
  const z=552+side*(7+i*.02);
  assert(Math.abs(ground(691,z)-ground(691,z+.02))<.0023);
}
const camera=([x,z],mounted)=>({x,z,mounted,y:ground(x,z)+eyeHeight(mounted)});
for(const path of [route[0],route[0].slice().reverse()]) {
  const [x,z]=path[0],[a,b]=path[1],d=Math.hypot(a-x,b-z),[tx,tz]=path.at(-1);
  for(const ride of [false,true]) {
    const plan=planRoute(camera(path[0],ride),camera(path.at(-1),ride));
    assert(!plan.via && plan.points.length>2);
  }
  const rider=camera([x+5*(a-x)/d,z+5*(b-z)/d],true),motion={speed:16};
  rider.yaw=Math.atan2(a-x,z-b);
  for(let i=0;i<1200 && Math.hypot(rider.x-tx,rider.z-tz)>4;i++) {
    travel(rider,.1,{f:1,mounted:true,galloping:true,followRoads:true},motion);
    assert(motion.road && !motion.wading && canStand(rider.x,rider.z,true));
  }
  assert(Math.hypot(rider.x-tx,rider.z-tz)<=4);
}
