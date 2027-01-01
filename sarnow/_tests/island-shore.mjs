import assert from 'node:assert/strict';
import {island,terrain,onIsland} from '../src/estate.js';

for(let i=0;i<island.length;i++){
  const [x,z]=island[i],[a,b]=island.at(i-1);
  const length=Math.hypot(a-x,b-z);
  assert.ok(length>0 && length<13);
  for(let j=0;j<10;j++){
    const u=x+(a-x)*j/10,v=z+(b-z)*j/10;
    assert.ok(Math.abs(terrain(u,v))<.001,'map and terrain must meet');
    const dx=(b-z)/length,dz=(x-a)/length;
    assert.ok(terrain(u+dx,v+dz)>0 && terrain(u-dx,v-dz)<0);
  }
}
for(const [x,z] of [[-98,450],[-99,407],[-12,491],[0,491]])assert.ok(onIsland(x,z));
for(const [x,z] of [[-99,390],[-82,418],[-119,409],[-118,451]])assert.ok(terrain(x,z)<0);
// All four corners of the lowest course must bed into the bank.
for(const x of [-1.05,1.05])for(const z of [489.95,492.05]){
  assert.ok(terrain(x,z)>.24 && terrain(x,z)<1.06);
}
for(let x=-15;x<=-1.5;x+=.1)for(const z of [490.4,491,491.6])assert.ok(onIsland(x,z));
