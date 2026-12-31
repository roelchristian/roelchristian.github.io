import assert from 'node:assert/strict';
import {crofts,edgeRoads,edgeFences,yards,fruitTrees} from '../src/villageEdgesPlan.js';
import {outLots,outRoads,outCentres,outFences,ranges,orchardTrees} from '../src/outfarmPlan.js';
import {villageLots,roads,fences} from '../src/grounds.js';
import {canStand} from '../src/estate.js';
import {cut} from '../src/roadWear.js';
const houses=crofts.filter(c=>!c.shed);
assert.equal(houses.length,95);
assert(houses.filter(c=>c.kind==='gable').length>=10);
assert(new Set(houses.map(c=>c.kind)).size>=4);
assert(yards.length>=50);
assert(new Set(yards.map(y=>y[2])).size>=6);
const mapped=new Set(villageLots);
for(const lot of [...crofts.map(c=>c.lot),...outLots]) assert(mapped.has(lot));
for(const route of [...outRoads,...edgeRoads]) assert(roads.includes(route));
for(const fence of [...edgeFences,...outFences]) assert(fences.includes(fence));
// First and last points alone miss fences cutting across the lane.
const lanes=edgeRoads.slice(0,-5);
for(const [points] of lanes) for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[a,b]=points[i],n=Math.ceil(Math.hypot(a-x,b-z)/.4);
  for(let j=0;j<=n;j++){
    const u=x+(a-x)*j/n,v=z+(b-z)*j/n;
    assert(canStand(u,v),'Obstructed approach '+[u,v]);
    assert(Math.abs(cut(u,v))<.01,'Open drain at '+[u,v]);
  }
}
for(const {lot:[x,z,w,d,a],doorU} of houses){
  const X=x+doorU*Math.cos(a)-(d/2+.84)*Math.sin(a),Z=z+doorU*Math.sin(a)+(d/2+.84)*Math.cos(a);
  assert(lanes.some(([line])=>Math.hypot(line.at(-1)[0]-X,line.at(-1)[1]-Z)<.001));
}
assert.equal(new Set(outCentres.map(([x,z],i)=>JSON.stringify(ranges.filter(r=>r[5]===i).map(([a,b])=>[a-x,b-z])))).size,7);
for(const [x,z] of [...fruitTrees,...orchardTrees]) for(const [a,b,w,d,r=0] of [...outLots,...crofts.map(c=>c.lot)]) {
  const u=(x-a)*Math.cos(r)+(z-b)*Math.sin(r),v=(z-b)*Math.cos(r)-(x-a)*Math.sin(r);
  assert(Math.abs(u)>w/2+.4 || Math.abs(v)>d/2+.4,'Tree in building '+[x,z]);
}
console.log('Village doors, drainage, farm entrances, map geometry and orchard clearances passed.');
