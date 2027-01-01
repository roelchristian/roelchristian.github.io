import assert from 'node:assert/strict';
import {lakeStone,lakeHalfWidth} from '../src/parkSurface.js';
import {lakeAxis,lakeCrossing} from '../src/parkroads.js';

// The gravel begins at the foot of the lower lawn, clear of the
// reflecting pool and the cascade on the two terraces above it.
assert.deepEqual(lakeAxis[0],[0,318/1.1]);
assert(!lakeAxis.includes(lakeCrossing));
for(const [x,z] of lakeAxis){
  assert.equal(x,0);
  assert(z>=289);
  assert.equal(lakeHalfWidth(z),2.4);
}
for(let i=0;i<4;i++){
  const coverage=new Uint8Array(4),finish=new Uint8Array(4);
  coverage[i]=87;finish[i]=34;
  assert.equal(lakeStone(coverage,finish,0,.3,.7,2),0);
  finish[i]=133;
  assert(Math.abs(lakeStone(coverage,finish,0,.3,.7,2)-1)<1e-8);
}
assert.equal(lakeStone([255,255,0,0],[34,133,0,0],0,.5,.5,2),.5);
