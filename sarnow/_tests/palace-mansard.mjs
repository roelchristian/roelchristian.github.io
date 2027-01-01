import assert from 'node:assert/strict';
import {atticPlan,fittings} from '../src/atticPlan.js';
import {buildAttic} from '../src/attic.js';
import {atticRise} from '../src/backStairPlan.js';
import {palaceTemperature} from '../src/palaceHeat.js';
import {localMesh} from '../src/mesh.js';
import {canWalkPalace} from '../src/palacePlan.js';

const {rooms,windows,furniture}=atticPlan;
for(const [i,[a,b,c,d]] of furniture.entries()) {
  for(const [l,t,r,u] of furniture.slice(i+1)) assert(a>=r||c<=l||d<=t||b>=u,'Overlapping furnishing '+[a,b,c,d]);
}
const at=id=>rooms.find(([,,key])=>key===String(id));
for(let n=21;n<=38;n++) {
  const [e,s]=at(n);
  assert(canWalkPalace(s,-11-e,atticPlan));
  if(n>26) continue;
  const [x,y]=at(n+'a');
  assert(x>e&&y===s);
  for(let a=-7.66;a<x;a+=.12) assert(canWalkPalace(s,-11-a,atticPlan),'Blocked apartment '+n);
  assert(fittings.some(([k,a,b])=>k==='bed' && a<0 && Math.abs(s-b)<3));
  assert(fittings.some(([k,a,b])=>k==='vanity' && a<0 && Math.abs(s-b)<3));
}
assert.equal(windows.filter(([e,s])=>e===-12&&Math.abs(s)<10).length,5);
for(let a=-11.12;a<-1.7;a+=.1) assert(canWalkPalace(0,-11-a,atticPlan));
const heat=id=>{
  const [e,s]=at(id);
  return palaceTemperature({inPalace:true,palaceRise:atticRise,x:s,z:-11-e},-5,960);
};
assert(heat(33)>heat(21)&&heat(21)>heat(9));
assert(localMesh(buildAttic).data.bytes.byteLength < 5.25*1024*1024);
