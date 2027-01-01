import test from 'node:test';
import assert from 'node:assert/strict';
import {outings,journeyFor} from '../src/excursions.js';
import {planRoute} from '../src/mapRoutes.js';
import {canStand} from '../src/estate.js';
import {buildResidence} from '../src/residence.js';
import {buildLakeWalks} from '../src/lakeWalks.js';
import {buildHouseGardens} from '../src/houseGardens.js';
import {buildParkCollection} from '../src/parkCollection.js';

test('Three arrivals and eight excursions use passable ground and connected stops',()=>{
  buildResidence();buildLakeWalks();buildHouseGardens();buildParkCollection();
  assert.equal(new Set(outings.map(o=>o[0])).size,11);
  for(const [id] of outings){
    const {start,trip}=journeyFor(id);
    assert.ok(canStand(start.x,start.z),id);
    if(!trip){assert.equal(id,'residence');continue;}
    if(trip.mode==='coach'){
      assert.equal(trip.to,0);
      assert.equal(trip.lake,id==='pleasure-drive');
      assert.equal(trip.from,trip.lake?0:6);
      continue;
    }
    let a=start,d=0;
    for(const b of trip.legs){
      const r=planRoute(a,b);
      assert.equal(r.via,null,id);
      assert.ok(canStand(b.x,b.z),b.label);
      for(let i=1;i<r.points.length;i++){
        const [x,z]=r.points[i-1],[u,v]=r.points[i],l=Math.hypot(x-u,z-v);
        d+=l;
        for(let t=0;t<l;t+=.55)
          assert.ok(canStand(x+(u-x)*t/l,z+(v-z)*t/l),id+' to '+b.label);
      }
      a=b;
    }
    if(id==='promenade'){
      assert.deepEqual([a.x,a.z],[start.x,start.z]);
      assert.ok(Math.abs(d-2075)<2);
    }
  }
});
