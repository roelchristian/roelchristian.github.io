import test from 'node:test';
import assert from 'node:assert/strict';
import {forkAprons,roads,roadMask} from '../src/grounds.js';
import {coachTurn,approachRoads} from '../src/approach.js';
import {cut} from '../src/roadWear.js';

test('a cart turn rounds both inner corners without joining passing lanes or footpaths',()=>{
  const trunk=[[[-20,0],[0,0],[20,0]],5],branch=[[[0,0],[0,20]],4];
  const curves=forkAprons([trunk,branch]);
  assert.equal(curves.length,2);
  for(const [outline] of curves) {
    const [x,z]=outline[6];
    assert.ok(Math.abs(x)>2.7 && z>3.2);
    for(const [a,b] of [outline[1],outline.at(-1)]) assert.ok(Math.abs(a)<2 || b<2.5);
  }
  assert.deepEqual(forkAprons([trunk,[branch[0],1.8]]),[]);
  assert.deepEqual(forkAprons([trunk,[[[0,1],[0,20]],4]]),[]);
  assert.deepEqual(forkAprons([trunk,[[[0,0],[20,1]],4]]),[]);
});

test('swept verges stay local and clear the open drains',()=>{
  const aprons=forkAprons(roads);
  assert.ok(aprons.length>0);
  for(const [outline] of aprons) {
    const [[x,z]]=outline;
    for(const [a,b] of outline) {
      assert.ok(Math.hypot(a-x,b-z)<18);
      assert.ok(cut(a,b)<.05);
    }
  }
});

test('bridge apron follows the coach arc in both road masks without a duplicate route',()=>{
  assert.deepEqual(coachTurn[0],approachRoads[0][0][16]);
  assert.ok(!roads.some(([line])=>line===coachTurn));
  const ctx={
    setTransform(){},fillRect(){},beginPath(){this.line=[];},lineTo(x,z){this.line.push([x,z]);},
    stroke(){if(this.line.length===coachTurn.length && this.line[0][0]===coachTurn[0][0]) {
      assert.deepEqual(this.line,coachTurn);
      assert.ok(this.lineWidth>=4.4);
      this.found=true;
    }},
    ellipse(){},arc(x,z,r){assert.ok(Number.isFinite(x+z) && r>0);},fill(){},getImageData(){return {data:new Uint8Array(16)};}
  };
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  try {
    for(const mode of [true,'software']) {
      ctx.found=false;
      roadMask(2,1600,-190,172,mode);
      assert.ok(ctx.found);
    }
  } finally {delete globalThis.document;}
});
