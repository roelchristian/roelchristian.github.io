import test from 'node:test';
import assert from 'node:assert/strict';
import {lightFragment,meshFragment} from '../src/shaders.js';
import {gardenCap} from '../src/terracePlan.js';

test('both estate shaders use the same survey-fixed glaze and moving lamp reflection',()=>{
  const finish=source=>source.slice(source.indexOf('vec3 icyPaving('),source.indexOf('float gardenCover('));
  assert.equal(finish(lightFragment),finish(meshFragment));
  for(const source of [lightFragment,meshFragment]) {
    const fn=finish(source);
    assert.match(fn,/groundGlaze<\.005 .*interior\.w!=0\. .*N\.y<\.78/);
    assert.ok(fn.includes('id==14.') && fn.includes('id==1.') && fn.includes('-'+gardenCap+'.'));
    assert.match(fn,/vec2 q=pos\.xz;/);
    assert.match(fn,/1\.-\.94\*cycle\.w/);
    assert.match(fn,/reflect\(-V/);
    assert.match(fn,/handLamp\.xyz-pos/);
    assert.match(fn,/handLamp\.w>0\./);
    assert.match(source,/lit=icyPaving\(lit,(t,road|type,pathCover),N,view/);
  }
});
