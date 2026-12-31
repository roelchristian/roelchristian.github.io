import test from 'node:test';
import assert from 'node:assert/strict';
import {mapDensity,labelBox,mapFrames,stationPriority} from '../src/map.js';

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

test('wheel and pinch events share a frame and presets cancel pending work',()=>{
  let id=0,position=0;
  const tasks=new Map(),drawn=[];
  const frames=mapFrames(()=>drawn.push(position),cb=>{
    tasks.set(id,cb);
    return id++;
  },key=>tasks.delete(key));
  for(let i=0;i<12;i++){
    position+=2;
    frames.schedule();
  }
  assert.equal(tasks.size,1);
  const draw=tasks.get(0);
  tasks.delete(0);
  draw();
  assert.deepEqual(drawn,[24]);
  frames.schedule();
  assert.equal(tasks.size,1);
  frames.clear();
  frames.clear();
  assert.equal(tasks.size,0);
  frames.schedule();
  assert.equal(tasks.size,1);
});

test('rail labels spread along the line without reordering the directory',()=>{
  const ids=[0,1,2,3,4,5,6];
  const order=stationPriority(ids,ids.map(i=>[i,0]),[0,2,6]);
  assert.deepEqual(order.slice(0,4),[0,2,6,4]);
  assert.deepEqual(ids,[0,1,2,3,4,5,6]);
  assert.deepEqual(order.slice().sort(),ids);
});
