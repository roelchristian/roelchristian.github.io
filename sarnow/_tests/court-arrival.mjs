import assert from 'node:assert/strict';
import {planRoute} from '../src/mapRoutes.js';
import {views,canStand} from '../src/estate.js';
import {gateX,gateZ} from '../src/parkGate.js';
import {routePoint} from '../src/routeSnapshot.js';

const court=routePoint(views.find(v=>v.label==='Court'));
const atGate=([x,z])=>x===gateX && z===gateZ;
for(const mounted of [false,true]){
  for(const start of [views.find(v=>v.label==='Inn'),{x:650,z:-200},{x:252,z:-420},{x:gateX-1,z:gateZ}]){
    const {points}=planRoute({...start,mounted},court);
    const i=points.findIndex(atGate);
    assert(i>0 && points[i-1][0]<gateX && points[i+1][0]>gateX);
    assert.deepEqual(points.at(-1),[court.x,court.z]);
    for(let j=1;j<points.length;j++){
      const [x,z]=points[j-1],[u,v]=points[j];
      if(x>gateX && u<=gateX) assert(Math.abs(z+(v-z)*(gateX-x)/(u-x)-gateZ)>4);
      const n=Math.ceil(Math.hypot(u-x,v-z)/.2);
      for(let k=1;k<=n;k++) assert(canStand(x+(u-x)*k/n,z+(v-z)*k/n,mounted));
    }
  }
  for(const start of [{x:gateX+1,z:gateZ},views.find(v=>v.label==='Oval lawn')]){
    const {points}=planRoute({...start,mounted},court);
    assert.deepEqual(points.at(-1),[court.x,court.z]);
    assert(points.every(([x])=>x>gateX));
  }
}
