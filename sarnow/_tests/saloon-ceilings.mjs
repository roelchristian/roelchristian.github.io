import assert from 'node:assert/strict';
import {localMesh} from '../src/mesh.js';
import {stateCeiling,privateCeiling,pavilionCeiling} from '../src/saloonCeilings.js';
import {e2Plan} from '../src/e2Plan.js';
import {roomAt} from '../src/schemePlan.js';

function check(draw,l,t,r,b,top){
  const {xyz,count}=localMesh(draw).data;
  assert(count>0);
  for(let i=0;i<count*5;i+=5){
    const x=xyz[i],y=xyz[i+1],z=xyz[i+2];
    assert(x>l && x<r && z>t && z<b && y>top-.15 && y<=top+.001);
  }
  return count/3;
}
let triangles=0;
for(const [draw,e,s] of [[stateCeiling,-5.63,0],[privateCeiling,-9,54.5]]){
  const [l,t,r,b]=roomAt(s,-11-e,1);
  triangles+=check(()=>draw({p:(u,v,h)=>[s+v,h,-11-e-u]}),l,-b,r,-t,5.6);
}
const {zones,lights}=e2Plan(false);
let lamps=0;
for(const {bounds:[l,t,r,b],label} of zones){
  if(!/ salon$/.test(label[3]))continue;
  for(const [e,s] of lights)if(e>l && e<r && s>t && s<b){
    triangles+=check(()=>pavilionCeiling(s,4.95,-11-e,label[2]),t,-11-r,b,-11-l,4.95);
    lamps++;
  }
}
assert.equal(lamps,8);
console.log(triangles,'triangles within six saloon soffits');
