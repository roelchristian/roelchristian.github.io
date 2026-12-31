import assert from 'node:assert/strict';
import test from 'node:test';
import {model} from '../src/horse.js';
import {softwareCoach} from '../src/carriageView.js';
import {raster} from '../src/raster.js';

test('compact saddle view keeps all materials and reduces CPU triangle work',()=>{
  const compact=model(false,null,true);
  assert.ok(compact.every(Number.isFinite));
  assert.equal(compact.length%39,0);
  assert.ok(compact.length<model().length*.5);
  const materials=new Set();
  for(let i=8;i<compact.length;i+=13)materials.add(compact[i]);
  assert.deepEqual(materials,new Set([0,1,2,3]));
});

test('Software 3D draws both members of the pair, moving and at rest',()=>{
  const team=softwareCoach(),pixels=new Uint32Array(360*240),buffer=raster(360,240,pixels);
  const view={yaw:0,pitch:-.32,carriage:{heading:0,velocity:0,phase:0,motion:0,slope:0,bob:0}};
  function frame(){
    pixels.fill(0);
    buffer.begin(210);
    team(view,new Float32Array(9),buffer,()=>1,[1,1,1],{enabled:false});
    const occupied=[0,0];
    for(let i=0;i<360*135;i++)if(pixels[i])occupied[+(i%360>=180)]++;
    assert.ok(occupied.every(n=>n>300));
    return pixels.slice();
  }
  const still=frame();
  Object.assign(view.carriage,{velocity:3.2,motion:1,phase:1.4,steer:.12});
  assert.notDeepEqual(still,frame());
});

import {sceneBlocks,sceneSteps,finishSteps,box} from '../src/mesh.js';
import {sealUploadPage,uploadStaging} from '../src/sceneryCodec.js';
test('WebGL staging preserves every vertex byte across page and block boundaries',()=>{
  function build(){
    for(let i=0;i<1800;i++)box(5,1+i*.001,4,1,2,3,0xa35725+i);
  }
  const original=sceneBlocks(build),expandScenery=uploadStaging();
  const staged=finishSteps(sceneSteps(build,sealUploadPage));
  assert.equal(staged.length,original.length);
  staged.forEach(({data},i)=>{
    const copy=expandScenery(data);
    assert.deepEqual(copy.bytes,original[i].data.bytes.subarray(0,copy.bytes.length));
  });
});
