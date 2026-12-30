import assert from 'node:assert/strict';
import {miniFrame,miniPlacement,project} from '../src/map.js';

// Verify world alignment as the camera moves, including a change of zoom
// within one background and a wide survey where the arrow is off-centre.
const w=156,h=148;
for(const span of [215,390,1120,5100,7400]) {
  const initial=miniFrame({x:2150,z:-1300},span,w);
  const cache={...initial,w:w*1.5,h:h*1.5};
  const same=miniPlacement(cache,initial,w,h);
  assert.deepEqual(same,[-cache.w/2,-cache.h/2,cache.w,cache.h]);
  for(let i=-20;i<=20;i++) {
    const camera={x:2150+i*.732,z:-1300-i*.86};
    const current=miniFrame(camera,span+i*.17,w);
    const [left,top,width,height]=miniPlacement(cache,current,w,h);
    assert.ok(left< -w/2 && top< -h/2 && left+width>w/2 && top+height>h/2);
    for(const {x,z} of [camera,{x:2131,z:-1306}]) {
      const [u,v]=project(x,z,initial,initial.scale);
      const [a,b]=project(x,z,current,current.scale);
      assert.ok(Math.abs(left+width*(u/cache.w+.5)-a)<1e-8);
      assert.ok(Math.abs(top+height*(v/cache.h+.5)-b)<1e-8);
    }
  }
  assert.equal(miniPlacement({...cache,scale:null},initial,w,h),null);
  assert.equal(miniPlacement(cache,{...initial,scale:initial.scale*1.2},w,h),null);
  assert.equal(miniPlacement(cache,{...initial,x:initial.x+h/initial.scale},w,h),null);
  assert.equal(miniPlacement(cache,{...initial,z:initial.z-w/initial.scale},w,h),null);
}

// Simulate a fast ride from the gardens to the shore. Every frame must
// carry enough paper to cover the canvas, even during automatic zoom.
let cache={},rebuilds=0;
for(let i=0;i<900;i++) {
  const camera={x:6*Math.sin(i*.005),z:73+i*.31};
  const frame=miniFrame(camera,215+175*Math.min(1,Math.max(0,(camera.z-115)/200)),w);
  if(!miniPlacement(cache,frame,w,h)) {
    cache={...frame,w:1.5*w,h:1.5*h};
    rebuilds++;
  }
  assert.ok(miniPlacement(cache,frame,w,h));
}
assert.ok(rebuilds>1 && rebuilds<24);
console.log('Minimap alignment, margins, zoom and riding passed.',rebuilds,'backgrounds for 900 frames.');
