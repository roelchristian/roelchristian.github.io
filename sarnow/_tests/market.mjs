import assert from 'node:assert/strict';
import test from 'node:test';
import {marketCarts,setMarketDay,marketMask,marketBlocked} from '../src/market.js';
import {canStand} from '../src/estate.js';
import {villageRoads,highRoad} from '../src/villagePlan.js';
import {buildCivic,civicPaths} from '../src/civic.js';
import {frame} from '../src/buildings.js';
import {localMesh} from '../src/mesh.js';

test('the two verges fill on harvest Thursdays and empty again, including wheels and shafts',()=>{
  const mesh=localMesh(()=>buildCivic(()=>{},()=>0,frame));
  const tags=new Set();
  const data=mesh.data??mesh;
  for(let i=0;i<data.count;i++) {
    const tag=data.bytes[20*i+15];
    if(data.bytes[20*i+19]===0 && tag>=235) tags.add(255-tag);
  }
  assert.deepEqual(tags,new Set(marketCarts.keys()));
  for(const day of [217,218,219,221,365,1]) {
    setMarketDay(day);
    let n=0;
    marketCarts.forEach(([x,z,,,a],i)=>{
      const present=!!(marketMask & (1<<i));
      assert.equal(canStand(x,z),!present);
      assert.equal(canStand(x,z,true),!present);
      assert.equal(marketBlocked(x+2.95*Math.sin(a),z-2.95*Math.cos(a)),present);
      if(present)n++;
    });
    if(day===218) assert.equal(n,21);
    else if(day===1||day===365) assert(n>=8 && n<=14);
    else if(day===221) assert.equal(n,6);
    else assert(n>=2 && n<=5);
  }
  const [x,z]=marketCarts[2];
  setMarketDay(218,{x,z});
  assert(canStand(x,z));
  setMarketDay(218);
  assert(!canStand(x,z));
});

test('market day keeps the through road, shop walk and school lane clear',()=>{
  setMarketDay(218);
  const sample=(line,offset,blocked)=>{
    for(let i=1;i<line.length;i++) {
      const [x,z]=line[i-1],[a,b]=line[i],length=Math.hypot(a-x,b-z);
      const c=(a-x)/length,s=(b-z)/length;
      for(let t=0;t<length;t+=.2) for(const v of [-offset,0,offset]) {
        const u=x+c*t-s*v,w=z+s*t+c*v;
        assert(!blocked(u,w),'blocked at '+[u,w]);
      }
    }
  };
  sample(highRoad,3.8,marketBlocked);
  sample(villageRoads[4][0],1.18,(x,z)=>!canStand(x,z,true));
  sample(civicPaths.find(([,width])=>width===2.25)[0],.45,(x,z)=>!canStand(x,z));
});
