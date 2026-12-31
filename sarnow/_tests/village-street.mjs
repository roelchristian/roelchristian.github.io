import assert from 'node:assert/strict';
import {buildCivic} from '../src/civic.js';
import {frame} from '../src/buildings.js';
import {forge} from '../src/villageRoomsPlan.js';
import {canStand,terrain} from '../src/estate.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {marketCarts,cartPlaces} from '../src/market.js';
const [x,z,,,a]=forge;
const free=(u,v)=>{
  const [X,,Z]=frame(x,0,z,a).p(u,0,v);
  return canStand(X,Z);
};
for(const u of [-5.4,5.4]) assert(!free(u,5.8));
assert(!free(3.2,4.4));
for(let v=4;v<=7;v+=.25) assert(free(0,v));
let cells;
const {count,bytes,xyz}=localMesh(()=>{
  cells=collectExteriors(()=>buildCivic(()=>{},terrain,frame));
}).data;
assert(count/3<36500+700*(cartPlaces.length-marketCarts.length));
const heights=marketCarts.map(()=>0);
const sizes=marketCarts.map(()=>0);
for(let i=0;i<count;i++) {
  const tag=255-bytes[i*20+15];
  if(tag>=heights.length || bytes[i*20+19]) continue;
  sizes[tag]++;
  const [X,Z]=marketCarts[tag];
  heights[tag]=Math.max(heights[tag],xyz[i*5+1]-terrain(X,Z));
}
heights.forEach((h,i)=>assert(Math.abs(h-[1.573,1.6,1.41,1.41,1.41][i%5])<.002,[i,h]));
for(const cell of cells) {
  const data=localMesh(()=>cell.parts.forEach(f=>f())).data;
  for(let i=0;i<data.count;i++) assert(Number.isFinite(data.xyz[i*5]+data.xyz[i*5+1]+data.xyz[i*5+2]));
}
for(let i=0;i<sizes.length;i++) {
  assert.equal(sizes[i],sizes[i%5]);
  if(i%5!==4) assert(sizes[i]>sizes[4]);
}
