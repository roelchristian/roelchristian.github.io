import assert from 'node:assert/strict';
import {exteriorCache} from '../src/renderer.js';
for(const [bytes,count] of [[40,8],[1000,2]]) {
  const released=[],deleted=[],removed=[];
  const gl={deleteVertexArray:x=>removed.push(x),deleteBuffer:x=>deleted.push(x)};
  const upload={release:x=>released.push(x)};
  let sends=0;
  const cache=exteriorCache(gl,upload,b=>{
    b.vao=++sends;
    b.buffer={};
    b.indexBuffer={};
    b.runs=[1,2];
    return 20;
  },bytes,count);
  const a={boundsOnly:[]},b={boundsOnly:[]},c={boundsOnly:[]};
  for(const block of [a,b,a,c]) cache.use(block);
  assert.deepEqual(removed,[2]);
  assert.equal(b.vao,null);
  assert.equal(b.runs,b.boundsOnly);
  assert.equal(released.length,2);
  assert.deepEqual(released,deleted);
  cache.use(b);
  assert.equal(b.vao,4);
  assert.deepEqual(removed,[2,1]);
  assert.equal(released.length,4);
}
