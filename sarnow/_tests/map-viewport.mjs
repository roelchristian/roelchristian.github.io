import {test} from 'node:test';
import assert from 'node:assert/strict';
// Keep this test's instrumented Path2D instances out of the road visibility tests.
import {drawRoads,paperMap} from '../src/map.js?viewport';

test('Both sheets defer unused road paths and keep features crossing the backing image',t=>{
  let allocated=0;
  class Path {
    constructor(){allocated++;}
    moveTo(){} lineTo(){} rect(){} closePath(){} quadraticCurveTo(){} addPath(){}
  }
  for(const [key,value] of [['Path2D',Path],['document',{documentElement:{dataset:{}}}]]) {
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
  }
  const boxes=[],ovals=[],path=[];
  const ctx={
    save(){},restore(){},translate(){},rotate(){},scale(){},clip(){},setLineDash(){},
    beginPath(){path.length=0;},moveTo(x,y){path.push([x,y]);},lineTo(x,y){path.push([x,y]);},
    closePath(){
      if(path.length!==4)return;
      const [[x,y],[x1,b],[r,b1],[r1,y1]]=path;
      if(x===x1 && b===b1 && r===r1 && y===y1)boxes.push([x,y,r-x,b-y]);
    },
    arc(){},stroke(){},fill(){},fillRect(){},
    rect(...args){boxes.push(args);},ellipse(...args){ovals.push(args);}
  };
  const centre={x:0,z:-60,scale:8};
  drawRoads(ctx,centre,.01);
  const coarse=allocated;
  assert.ok(coarse>0);
  drawRoads(ctx,centre,8);
  assert.ok(allocated>coarse,'local roads should only be traced on demand');
  const all=allocated;
  drawRoads(ctx,centre,8);
  assert.equal(allocated,all,'repeated pans reuse the same paths');

  for(const full of [true,false]) {
    boxes.length=ovals.length=0;
    paperMap(ctx,100,160,centre,{},full,null);
    // The court encloses this small window. None of its corners is visible.
    assert.ok(boxes.some(([x,y,w,h])=>x>50 && y< -80 && x+w< -50 && y+h>80));
    for(const [x,y,w,h] of boxes) {
      assert.ok(Math.abs(x+w/2)<=50+Math.abs(w)/2+2);
      assert.ok(Math.abs(y+h/2)<=80+Math.abs(h)/2+2);
    }
    for(const [x,y,a,b] of ovals) {
      assert.ok(Math.abs(x)<=50+Math.max(a,b)+2);
      assert.ok(Math.abs(y)<=80+Math.max(a,b)+2);
    }
  }
});
