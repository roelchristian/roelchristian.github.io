import assert from 'node:assert/strict';
import {GraphicsError,graphicsRecovery,linkProgram} from '../src/graphics.js';
import {prepareDetail} from '../src/detail.js';

const page='https://example.org/sarnow/?view=bridge&ride&time=16:00#walk';
const attempts=[];
for(const mode of ['light','software','map',null]) {
  const before=attempts.length;
  const recovery=graphicsRecovery(attempts.at(-1)??page,url=>attempts.push(url));
  recovery.recover(); // synchronous compilation failure
  recovery.recover(); // deferred webglcontextlost event
  assert.equal(attempts.length,before+Number(!!mode));
  assert.equal(recovery.pending,!!mode);
  if(mode) {
    const url=attempts.at(-1);
    assert.equal(url.searchParams.get('graphics'),mode);
    assert.equal(url.searchParams.get('resume'),'1');
    assert.equal(url.searchParams.get('view'),'bridge');
    assert(url.searchParams.has('ride'));
    assert.equal(url.searchParams.get('time'),'16:00');
    assert.equal(url.hash,'#walk');
  }
}

const program={};
const gl={
  createProgram:()=>program,createShader:()=>({}),shaderSource(){},compileShader(){},
  getShaderParameter:()=>null,getShaderInfoLog:()=>null,isContextLost:()=>true,
  attachShader(){},deleteShader(){},linkProgram(){},getProgramParameter:()=>true,getProgramInfoLog:()=>null
};
const link=()=>linkProgram(gl,'vertex','fragment');
assert.throws(link,e=>e instanceof GraphicsError && /lost/.test(e.message));
gl.isContextLost=()=>false;
assert.throws(link,/compile the shader/);
gl.getShaderInfoLog=()=>'bad line 7';
assert.throws(link,/bad line 7/);
gl.getShaderParameter=()=>true;
assert.equal(link(),program);
gl.getProgramParameter=()=>false;
assert.throws(link,/link the shader program/);
gl.createShader=()=>null;
assert.throws(link,/create a shader/);

const data={xyz:new Float32Array(450),bytes:new Uint8Array(1800),count:90};
assert(prepareDetail(data).indices);
const light=prepareDetail(data,false);
assert.equal(light.indices,undefined);
assert.equal(light.runs[0].end,data.count);
console.log('Lost graphics context, shader diagnostics, bounded recovery and unindexed geometry passed.');
