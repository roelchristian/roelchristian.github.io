import test from 'node:test';
import assert from 'node:assert/strict';
import {outings,journeyFor} from '../src/excursions.js';
import {planRoute} from '../src/mapRoutes.js';
import {lakeFoot} from '../src/parkroads.js';
import {canStand} from '../src/estate.js';
import {buildResidence} from '../src/residence.js';
import {buildLakeWalks} from '../src/lakeWalks.js';
import {buildHouseGardens} from '../src/houseGardens.js';
import {buildParkCollection} from '../src/parkCollection.js';

test('All arrivals and excursions use passable ground and connected stops',()=>{
  buildResidence();buildLakeWalks();buildHouseGardens();buildParkCollection();
  const ids=new Set(outings.map(o=>o[0]));
  for(const id of 'west-drive west-ride west-ravine lower-turn mill-meadow orchard-walk hay-walk glade-walk forester-walk arrival residence walk morning-walk glasshouses devotions promenade inlet-walk lake-return pleasure-drive east-drive north-drive grand-drive western-heights wood-return old-fruit-trees guest-drive deer-walk western-sunset evening-gardens south-lawn outer-beeches upper-pasture upper-village establishments'.split(' '))assert(ids.has(id),id);
  assert.equal(ids.size,outings.length);
  for(const [id] of outings){
    const {start,trip}=journeyFor(id);
    assert.ok(canStand(start.x,start.z),id);
    if(!trip){assert.equal(id,'residence');continue;}
    if(trip.mode==='coach'){
      assert.equal(trip.to,0);
      assert.equal(trip.lake,id==='west-drive'?'west':id==='north-drive'?'north':id==='grand-drive'?'grand':id==='east-drive'?'east':id==='guest-drive'?'guest':id==='pleasure-drive');
      assert.equal(trip.from,trip.lake?0:6);
      continue;
    }
    let a=start,d=0;
    for(const b of trip.legs){
      const r=planRoute(a,b);
      if(b.crossing){
        assert.equal(r.via,"board",id);
        assert.ok(canStand(b.x,b.z),b.label);
        a=b;continue;
      }
      assert.equal(r.via,null,id+" to "+b.label);
      assert.ok(r.points.length>1 || Math.hypot(a.x-b.x,a.z-b.z)<.01,id+" empty leg to "+b.label);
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
      const circuit=lakeFoot.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(x-lakeFoot[i][0],z-lakeFoot[i][1]),0);
      assert.ok(circuit>2900 && Math.abs(d-circuit)<.01);
    }
    if(id==='evening-gardens'){
      assert.deepEqual([a.x,a.z],[start.x,start.z]);
      assert.ok(trip.legs.some(v=>v.slug==='lime-lawn'));
      assert.ok(d>700);
    }
  }
});
