import {test} from 'node:test';
import assert from 'node:assert/strict';
import {iceWidth,iceHeight,iceStrip} from '../src/windowIce.js';

test('the casement frost is repeatable, with dense roots and sparse tips',()=>{
  const ice=iceStrip();
  assert.equal(ice.length,iceWidth*iceHeight);
  assert.equal(ice.byteLength,128*1024);
  assert.deepEqual(ice,iceStrip());
  const density=y=>ice.subarray(y*iceWidth,(y+32)*iceWidth).reduce((a,b)=>a+b,0);
  assert.ok(density(0)>density(96) && density(96)>density(192));
  assert.ok(density(160)>0);
  assert.ok(ice.subarray(-iceWidth).every(v=>v===0));
});
