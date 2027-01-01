import assert from 'node:assert/strict';
import {ground,canStand,wadeDepth} from '../src/estate.js';
import {roads,surfacedRoads} from '../src/grounds.js';
import {park} from '../src/landPlan.js';
import {inside} from '../src/groundcover.js';
import {planRoute} from '../src/mapRoutes.js';
import {outCentres} from '../src/outfarmPlan.js';
import {farmExit} from '../src/farmPlan.js';
import {roadRoutes} from '../src/roadRoutes.js';
import {holdingRoads} from '../src/holdingRoads.js';

assert.equal(holdingRoads.length,14);
const lanes=roads.filter(r=>!holdingRoads.includes(r)&&r[1]>=3);
const junction=([x,z])=>lanes.some(([line])=>line.some(([u,v])=>x===u&&z===v));
let total=0,peak=0;
const yards=[farmExit[0],...outCentres,outCentres[4],outCentres[4],farmExit[0],
  farmExit[0],outCentres[5],outCentres[3]];
const rider=([x,z])=>({x,z,y:ground(x,z)+2.5,mounted:true});
for(const [index,route] of holdingRoads.entries()){
  const [line,width]=route;
  assert(surfacedRoads.includes(route));
  assert(roadRoutes.some(r=>r.points===line && r.width===width));
  assert(junction(line[0]),'Detached field track at '+line[0]);
  const plan=planRoute(rider(yards[index]),rider(line.at(-1)));
  assert(!plan.via && plan.points.length>2,'No mounted connection from '+yards[index]);
  assert.deepEqual(plan.points.at(-1),line.at(-1));
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z,d=Math.hypot(dx,dz);
    const n=Math.ceil(2*d);
    let h=ground(x,z);
    total+=d;
    for(let k=1;k<=n;k++){
      const u=x+dx*k/n,v=z+dz*k/n,y=ground(u,v);
      peak=Math.max(peak,Math.abs(y-h)*n/d);
      assert(peak<.10,'Steep pitch at '+[u,v]);
      h=y;
      assert.equal(wadeDepth(u,v),null);
      assert(!inside(park,u,v));
      for(const offset of [-1,0,1])
        assert(canStand(u+offset*dz/d,v-offset*dx/d,true),'Blocked cart at '+[u,v]);
    }
  }
}
assert.deepEqual(holdingRoads[0][0].at(-1),holdingRoads[2][0].at(-1));
assert(junction(holdingRoads[0][0].at(-1)));
console.log('Fourteen dry cart tracks,',Math.round(total),'metres, peak grade',(peak*100).toFixed(2)+'%');
