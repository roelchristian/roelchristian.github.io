import assert from 'node:assert/strict';
import {lakeStone,lakeHalfWidth,gravelCourses} from '../src/parkSurface.js';
import {terrain} from '../src/estate.js';
import {lift} from '../src/gradeField.js';

const h=(x,z)=>terrain(x,z)+lift(x,z);
let end=108;
gravelCourses((a,b)=>{
  assert.equal(a,end);
  for(const x of [-4,-2,0,2,4])for(let j=0;j<=16;j++){
    const t=j/16;
    const gap=.051+h(x,a)*(1-t)+h(x,b)*t-h(x,a+t*(b-a));
    assert(gap>.025 && gap<.075,'The central walk must clear the grass '+[a,x,gap]);
  }
  end=b;
});
assert.equal(end,142.5);
assert.equal(lakeHalfWidth(146.5),4);
assert.equal(lakeHalfWidth(169),2.4);
for(let z=146.5;z<308;z+=.25) {
  const delta=lakeHalfWidth(z)-lakeHalfWidth(z+.25);
  assert(delta>=0 && delta<.028);
}
for(let i=0;i<4;i++){
  const coverage=new Uint8Array(4),finish=new Uint8Array(4);
  coverage[i]=87;finish[i]=34;
  assert.equal(lakeStone(coverage,finish,0,.3,.7,2),0);
  finish[i]=133;
  assert(Math.abs(lakeStone(coverage,finish,0,.3,.7,2)-1)<1e-8);
}
assert.equal(lakeStone([255,255,0,0],[34,133,0,0],0,.5,.5,2),.5);
