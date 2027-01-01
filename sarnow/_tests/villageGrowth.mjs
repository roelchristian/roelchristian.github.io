import assert from 'node:assert/strict';
import {test} from 'node:test';
import {growthHomes,growthLots,growthRoads,growthViews,settlementViews} from '../src/villageGrowthPlan.js';
import {buildVillageGrowth} from '../src/villageGrowth.js';
import {views,canStand,wadeDepth} from '../src/estate.js';
import {villageLots,roads} from '../src/grounds.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {localMesh} from '../src/mesh.js';
import {setMarketDay,marketMask} from '../src/market.js';
import {civilDate} from '../src/seasons.js';

test('village infill uses dry accessible frontages, indexed lots and mapped paths',()=>{
  assert.equal(growthHomes.length,210);
  assert.equal(growthViews.length,6);
  assert.equal(settlementViews.length,4);
  for(const view of [...growthViews,...settlementViews])assert(views.includes(view)&&canStand(view.x,view.z,true),view.label);
  for(const lot of growthLots) assert(villageLots.includes(lot)&&!canStand(lot[0],lot[1]),lot.join());
  const failures=[];
  for(const route of growthRoads){
    assert(roads.includes(route));
    const [points,width]=route;
    for(let j=1;j<points.length;j++){
      const [x,z]=points[j-1],[a,b]=points[j],n=Math.ceil(Math.hypot(x-a,z-b)*2);
      for(let k=0;k<=n;k++){
        const X=x+(a-x)*k/n,Z=z+(b-z)*k/n;
        if(!canStand(X,Z,width>2.5)||wadeDepth(X,Z)!==null){
          failures.push([growthRoads.indexOf(route),X,Z]);break;
        }
      }
    }
  }
  assert.deepEqual(failures,[]);
});

test('basic village meshes remain small and near detail builds independently',()=>{
  let cells;
  const {count}=localMesh(()=>{cells=collectExteriors(buildVillageGrowth);}).data;
  console.log('village infill triangles',count/3,'cells',cells.length);
  assert(count/3>10000 && count/3<32000);
  assert(cells.length>50);
  for(const cell of cells) {
    const {count,xyz}=localMesh(()=>{for(const f of [...cell.parts,...cell.finish])f();}).data;
    assert(count>0&&count<30000);
    for(let i=0;i<count;i++)assert(Number.isFinite(xyz[i*5]+xyz[i*5+1]+xyz[i*5+2]));
  }
});

test('ordinary Thursdays use 8–14 places, two seasonal markets fill both verges',()=>{
  const busy=[];
  for(let day=1;day<=365;day++){
    setMarketDay(day);
    const n=(marketMask&0x1fffff).toString(2).replaceAll('0','').length;
    assert.equal(!!(marketMask>>>21),civilDate(day).getUTCDay()===1);
    if(civilDate(day).getUTCDay()===4){
      if(n===21)busy.push(day);
      else assert(n>=8&&n<=14);
    }
  }
  assert.deepEqual(busy,[218,274]);
});
