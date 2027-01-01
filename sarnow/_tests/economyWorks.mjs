import assert from 'node:assert/strict';
import {canStand,wadeDepth,views} from '../src/estate.js';
import {villageLots,roads} from '../src/grounds.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {worksLots,worksRoads,worksViews,worksNames,worksBuildings,worksEquipment} from '../src/economyWorksPlan.js';
import {buildEconomyWorks} from '../src/economyWorks.js';

assert.equal(worksBuildings.filter(b=>['quarters','tenement'].includes(b.kind)).length,4);
assert.equal(worksViews.length,15);
for(const v of worksViews){
  assert(views.includes(v)&&worksNames[v.label].length===2);
  assert(canStand(v.x,v.z,v.label!=='Counting room'),v.label);
}
for(const lot of worksLots){
  const [x,z]=lot;
  assert(villageLots.includes(lot));
  assert.equal(wadeDepth(x,z),null,'dry lot '+lot);
  if(worksEquipment.some(e=>e.lot===lot))assert(!canStand(x,z),'reserved '+lot);
  else assert(!canStand(x,z,true),'indoor '+lot);
}
for(const road of worksRoads){
  assert(roads.includes(road));
  const [points,width]=road;
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i],L=Math.hypot(a-x,b-z),n=Math.ceil(L);
    for(let k=0;k<=n;k++){
      const u=x+(a-x)*k/n,v=z+(b-z)*k/n;
      assert(canStand(u,v,width>=3),'blocked approach '+[u,v]);
      assert.equal(wadeDepth(u,v),null,'wet approach '+[u,v]);
    }
  }
}
let cells;
const {data}=localMesh(()=>{cells=collectExteriors(buildEconomyWorks);});
assert(data.count>0&&data.count/3<30000);
assert(cells.length>10&&cells.length<120);
const xyz=data.xyz;
for(let i=0;i<data.count*5;i+=5)assert(Number.isFinite(xyz[i]+xyz[i+1]+xyz[i+2]));
console.log('Estate dependencies',worksLots.length,'lots',worksRoads.length,'roads',data.count/3,'triangles',cells.length,'deferred cells');
