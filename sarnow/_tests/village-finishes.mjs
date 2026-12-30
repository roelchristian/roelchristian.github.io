import assert from 'node:assert/strict';
import {buildHouses} from '../src/houses.js';
import {buildVillageEdges} from '../src/villageEdges.js';
import {localMesh} from '../src/mesh.js';
import {terrain,canStand} from '../src/estate.js';

for(const build of [buildHouses,buildVillageEdges]) {
  const {count,bytes,xyz}=localMesh(()=>build(()=>{},terrain)).data;
  const totals=new Map();
  for(let i=0;i<count;i+=3) {
    const k=i*20,kind=bytes[k+19],tag=bytes[k+15];
    totals.set(kind,(totals.get(kind)||0)+1);
    if(kind>=50 && kind<=56) {
      assert.ok(bytes[k+12] || bytes[k+13] || bytes[k+14],'Non-degenerate face');
      for(let j=i*5;j<i*5+15;j+=5)
        assert.ok(Number.isFinite(xyz[j]+xyz[j+1]+xyz[j+2]));
      if(kind===50) assert.ok(tag<=127,'Footing fits in a signed byte');
      else if(kind===56) assert.ok(tag<=60,'Valid window light group');
      else assert.equal(tag,0,'Unlit building fabric');
    }
  }
  for(let id=50;id<=56;id++) assert.ok(totals.get(id)>0,'Material '+id);
  assert.ok(count/3<75000,'Keep the street within the static mesh budget');
}
assert.ok(canStand(-540.89,-319.51) && canStand(-659.7,-217.8));
