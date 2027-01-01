import assert from 'node:assert/strict';
import {test} from 'node:test';
import {courtPlots,courtLanes,courtStops} from '../src/farmCourtsPlan.js';
import {courtRows} from '../src/courtFixtures.js';
import {holdingAt} from '../src/holdingCover.js';
import {canStand,terrain,ground,wadeDepth,views} from '../src/estate.js';
import {outCentres} from '../src/outfarmPlan.js';
import {surfacedRoads,roads,villageLots} from '../src/grounds.js';
import {roadRoutes} from '../src/roadRoutes.js';
import {planRoute} from '../src/mapRoutes.js';
import {suggestPlaces} from '../src/map.js';

test('Working standings, harvest buildings and labourers’ doorways use dry, level sites',()=>{
  const stock=['stable','ox','byre','sheep','calves','pigs'];
  const farms=Array.from({length:8},()=>({}));
  for(const b of courtPlots){
    const {x,z,w,d,n,kind,c,s}=b;
    const site=farms[b.farm];
    assert(villageLots.includes(b.lot));
    if(stock.includes(kind)){
      let count=0;
      courtRows(b,(_x,_z,_a,_v,_b,_q,_d,places)=>count+=places);
      assert.equal(count,n);
    }
    site[kind]=(site[kind]||0)+n;
    for(let u=-w/2;u<=w/2;u++)for(let v=-d/2-(kind==='quarters'?6:0);v<=d/2;v++){
      const a=x+c*u-s*v,r=z+s*u+c*v;
      const plot=holdingAt(a,r);
      assert(!plot||plot.kind==='yard',kind+' in '+plot?.crop);
      assert.equal(wadeDepth(a,r),null);
      assert.equal(terrain(a,r),terrain(x,z));
    }
    if(b.open||b.home)continue;
    for(let v=d/2+2;v>=0;v-=.2){
      assert(canStand(x-s*v,z+c*v),kind+' doorway '+[x,z]);
    }
    assert(!canStand(x,z,true));
  }
  assert.deepEqual(farms.map(p=>p.stable),[36,18,16,16,8,10,8,28]);
  assert.deepEqual(farms.map(p=>p.ox),[20,8,12,10,10,6,16,14]);
  assert.deepEqual(farms.map(p=>p.quarters),[8,8,16,16,12,16,12,24]);
  assert.equal(farms[0].lodging,24);
  assert.equal(farms[2].sheep,400);
});

test('Cart lanes join the mapped roads, with a metre of clearance either side',()=>{
  let length=0,peak=0;
  for(const route of courtLanes){
    const [line]=route;
    assert(surfacedRoads.includes(route)&&roadRoutes.some(r=>r.points===line));
    assert(roads.some(([p])=>p!==line&&p.some(([u,v])=>line[0][0]===u&&line[0][1]===v)));
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],u=line[i][0]-x,v=line[i][1]-z,d=Math.hypot(u,v),n=Math.ceil(2*d);
      let h=ground(x,z);
      length+=d;
      for(let j=1;j<=n;j++){
        const a=x+u*j/n,b=z+v*j/n,y=ground(a,b);
        peak=Math.max(peak,Math.abs(y-h)*n/d);
        h=y;
        for(const t of [-1,0,1]){
          const X=a+t*v/d,Z=b-t*u/d;
          assert(canStand(X,Z,true),[X,Z]);
          assert.equal(wadeDepth(X,Z),null);
        }
      }
    }
  }
  console.log(courtLanes.length,'lanes, metres',Math.round(length),'peak %',(100*peak).toFixed(2));
  assert(peak<.1);
  const rider=([x,z])=>({x,z,y:ground(x,z)+2.5,mounted:true});
  for(const [i,v] of courtStops.entries()){
    assert(suggestPlaces(v.label).includes(views.indexOf(v)),v.label);
    const dest=[v.x,v.z],from=i<3?[-190,-590]:outCentres[i-3];
    const plan=planRoute(rider(from),rider(dest));
    assert.deepEqual(plan.points.at(-1),dest,v.label);
  }
});
