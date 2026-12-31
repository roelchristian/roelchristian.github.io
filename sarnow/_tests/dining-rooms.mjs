import assert from 'node:assert/strict';
import {localMesh} from '../src/mesh.js';
import {buildSalons,salonFurniture} from '../src/salons.js';
import {dining} from '../src/southDining.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import {storey} from '../src/palaceStairs.js';

// Count distinct porcelain wells at the level of the inner rim. The same
// test catches an incorrect floor, a lost end setting or a reversed frame.
for(const [build,items,e,s,rise,side,spacing,n] of [
  [buildSalons,salonFurniture,-5.19,22.6,0,.626,.912,5],
  [dining.build,dining.furniture,5.31,15.675,storey,.782,.76,10]
]) {
  const {xyz,count}=localMesh(build).data;
  const rims=[];
  for(let i=0;i<count*5;i+=5) {
    const x=-11-xyz[i+2]-e,z=xyz[i]-s,h=xyz[i+1]-palaceFloor-rise;
    assert(Number.isFinite(x+z+h));
    if(Math.abs(h-.856)<.0001) rims.push([x,z]);
  }
  function check(x,z,dx,dz) {
    assert(rims.some(([a,b])=>Math.hypot(x-a,z-b)<.0001),'Missing plate at '+[x,z]);
    assert(items.some(([a,b,c,d])=>a<e+dx && e+dx<c && b<s+dz && s+dz<d &&
      c-a<.7 && d-b<.7),'Missing chair at '+[dx,dz]);
  }
  for(const i of [-1,1]) {
    for(let j=0;j<n;j++) {
      const z=(j-(n-1)/2)*spacing;
      check(i*side,z,i*(rise?1.39:1.17),z);
    }
    if(!rise) check(0,i*2.06,0,i*2.667);
  }
}
