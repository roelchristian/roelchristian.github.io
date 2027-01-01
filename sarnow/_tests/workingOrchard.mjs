// Check the actual tree geometry, including low leaves and scaffold branches.
import assert from 'node:assert/strict';
import {buildFarm} from '../src/farm.js';
import {estateTree} from '../src/estateTrees.js';
import {filterTriangles} from '../src/mesh.js';
import {rooms,floorOf} from '../src/workingRooms.js';
import {terrain} from '../src/estate.js';
const ranges=rooms.filter(r=>r.family).map(r=>({...r,y:floorOf(r.lot,terrain)}));
let trees=0;
filterTriangles(()=>()=>{},()=>buildFarm((x,z,h)=>{
  if(x> -300)return; // The thirteen trained apples along the relocated cottage row.
  trees++;
  const inspect=([u,y,v])=>{
    for(const r of ranges){
      if(Math.abs(u-r.x)<r.W && Math.abs(v-r.z)<r.D && y>r.y && y<r.y+2.8)
        assert.fail('Tree inside '+r.kind+' at '+[u,y,v]);
    }
  };
  filterTriangles(()=>(a,b,c)=>{inspect(a);inspect(b);inspect(c)},()=>
    estateTree(x,terrain(x,z),z,h,h*.023,'apple'));
}));
assert.equal(trees,13);
console.log(trees,'apple trees clear of the family dwellings');
