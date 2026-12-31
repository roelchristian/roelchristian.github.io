import test from 'node:test';
import assert from 'node:assert/strict';
import {mapDensity,labelBox} from '../src/map.js';

test('regional sheets thin pins and type progressively, including narrow windows',()=>{
  const levels=[[220,2],[820,.63],[3100,.14],[24000,.019]].map(args=>mapDensity(...args));
  for(let i=1;i<levels.length;i++){
    const prev=levels[i-1],next=levels[i];
    assert(next.limit<prev.limit && next.spacing>prev.spacing);
    assert(next.pad>prev.pad && next.area>prev.area);
  }
  assert(mapDensity(980,.24).spacing>mapDensity(980,.75).spacing);
  assert(mapDensity(2000,.04).spacing>mapDensity(2000,.24).spacing);
});
test('long settlement names avoid the rider, controls and adjacent type',()=>{
  const occupied=[[330,0,390,115],[155,190,180,215]];
  const box=labelBox(280,105,136,26,390,650,occupied,9,true);
  assert(box && box[2]<330);
  assert.equal(labelBox(110,96,155,26,220,180,[[0,0,220,180]],9,true),undefined);
});
test('estate palace caption clears the lake to its west',()=>{
  const box=labelBox(188,340,48,26,390,650,[[185,330,205,350]],16,true,true);
  assert(box[1]>350 && box[0]>155);
});
