import assert from 'node:assert/strict';
import {currentSpeed} from '../src/current.js';
import {channels,bridges} from '../src/waterways.js';
import {riverRadius} from '../src/regionPlan.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {buildRiverBanks} from '../src/riverBanks.js';

const run=currentSpeed(.005,.6,7,7);
assert.ok(run>currentSpeed(.005,1.3,7,7));
assert.ok(run>currentSpeed(.005,.6,10,7));
assert.ok(run<currentSpeed(.014,.6,7,7));
assert.ok(currentSpeed(0,1.1,5,7)>0);
for(const [,,widths] of channels.slice(5,7)) {
  assert.ok(widths.reduce((a,b)=>a+b)/widths.length<2.3);
  assert.ok(Math.max(...widths)>2.4);
}
// The wide estate seam narrows into a brook before the first bridge.
// Ordinary wetted widths exclude the extensive dry flood meadow.
assert.equal(riverRadius(-2340)*2,7);
const widths=Array.from({length:1456},(_,i)=>riverRadius(-2850-i*10)*2);
assert.ok(Math.min(...widths)>1.2 && Math.max(...widths)<3.5);
assert.ok(Math.max(...widths)-Math.min(...widths)>1.3);
const mean=values=>values.reduce((a,b)=>a+b)/values.length;
assert.ok(mean(widths.slice(380))>mean(widths.slice(0,300)));
assert.ok(riverRadius(-3800)*2>1.6 && riverRadius(-3800)*2<2.6);
let cells;
const base=localMesh(()=>{cells=collectExteriors(()=>buildRiverBanks());}).data;
function inspect({count,xyz}) {
  for(let i=0;i<count*5;i+=5) {
    const x=xyz[i],z=xyz[i+2];
    assert.ok(Number.isFinite(x+xyz[i+1]+z));
    for(const [a,b,u,v,w] of bridges) {
      assert.ok(Math.abs((x-a)*u+(z-b)*v)>9.45 || Math.abs((z-b)*u-(x-a)*v)>w/2);
    }
  }
}
inspect(base);
let peak=0;
for(const cell of cells) {
  const detail=localMesh(()=>cell.parts.forEach(build=>build())).data;
  inspect(detail);
  peak=Math.max(peak,detail.count/3);
}
assert.ok(base.count>0 && base.count<30000);
assert.ok(peak>0 && peak<1600);
console.log({staticTriangles:base.count/3,detailCells:cells.length,peak});
