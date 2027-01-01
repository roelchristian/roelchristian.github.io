import assert from 'node:assert/strict';
import {test} from 'node:test';
import {holdingAt,holdingBounds,holdingInk} from '../src/holdingCover.js';
import {districtFruit,districtFieldBlocked,districtFieldTint} from '../src/districtFields.js';
import {fieldTile,cropAt} from '../src/cultivation.js';
import {pathIndex} from '../src/groundcover.js';
import {terrain} from '../src/estate.js';
import {holdingAreas} from '../src/holdingPlan.js';

test('The same parcels colour the ground and supply close grain in every holding',()=>{
  const road=pathIndex(),found=new Set();
  for(const {plot,l,r,n,f} of holdingBounds){
    if(plot.legacy||plot.kind!=='arable'||found.has(plot.farm))continue;
    const x=(l+r)/2,z=(n+f)/2;
    if(holdingAt(x,z)!==plot||cropAt(x,z,road)<0)continue;
    assert.equal(districtFieldTint(x,z),holdingInk(plot));
    const i=Math.floor(x/8),j=Math.floor(z/8);
    const tile=fieldTile(i,j,terrain,road);
    assert(tile&&tile.roots.length>0);
    assert.equal(cropAt(x,z,()=>true),-1);
    for(let k=0;k<tile.roots.length;k+=4){
      const [u,y,v,kind]=tile.roots.subarray(k,k+4);
      assert(Number.isFinite(y)&&!road(u,v));
      assert.equal(cropAt(u,v,road),Math.floor(kind)-10);
    }
    found.add(plot.farm);
  }
  assert.equal(found.size,holdingAreas.length);
});

test('Orchard rows have solid trunks, leave roads clear and respect the tree budget',()=>{
  const road=pathIndex();
  const rows=districtFruit.filter(([x,z])=>holdingAt(x,z)?.kind==='orchard');
  assert(rows.length>0&&rows.length<=180+56*(holdingAreas.length-1));
  for(const [x,z] of rows){
    assert(districtFieldBlocked(x,z));
    assert(!road(x,z),[x,z].join(','));
  }
});
