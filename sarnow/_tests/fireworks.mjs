import assert from 'node:assert/strict';
import {fireworkShells,fireworkFrame,showDuration,fireworkRenderer,softwareFireworks,fireworkBounds} from '../src/fireworks.js';

for(const t of [undefined,null,-1,NaN,showDuration]) assert.equal(fireworkFrame(t,false),null);
assert.equal(fireworkFrame(0,false),0);
assert.notEqual(fireworkFrame(1,true),fireworkFrame(30,true));
assert.equal(fireworkFrame(.1,true),0);
assert.equal(fireworkFrame(.05,false,12),0);

// Both the mirror and the primary pass must use the same physical sparks.
// Walk the entire display, checking the fixed upload budget and culling box.
const score=fireworkShells();
assert(!score.some(q=>['orbit','serpent','ring'].includes(q.shape)));
const closing=score.filter(q=>q.lift>=showDuration-17);
assert(closing.length>=80);
assert.equal(new Set(score.filter(q=>!q.parent).map(q=>q.launch)).size,9);
assert(closing.some(q=>q.parent && q.parent.h>=200));
for(const [i,q] of score.entries()) {
  if(i) assert(q.burst>=score[i-1].burst);
  if(q.parent) assert.equal(q.lift,q.parent.burst);
  assert(q.burst<showDuration);
}
// With the wings 224 m apart the crown should span the entire front,
// and still fit the opening terrace view on a tall phone.
const crown=score.find(s=>s.shape==='crown');
let checkCrown=false,left=Infinity,right=-Infinity;
let uploads=0,instances=0,peak=0;
const gl={
  createVertexArray(){},createBuffer(){},bindVertexArray(){},bindBuffer(){},bufferData(){},
  enableVertexAttribArray(){},vertexAttribPointer(){},vertexAttribDivisor(){},uniform2f(){},
  enable(){},blendFunc(){},depthMask(){},disable(){},
  bufferSubData(target,offset,data,start,n) {
    assert(n<=data.length);
    uploads++;
    instances=n/7;
    peak=Math.max(peak,instances);
    const {l,r,b,t,n:near,f}=fireworkBounds;
    for(let i=0;i<n;i+=7) {
      assert(data[i]>=l && data[i]<=r);
      assert(data[i+1]>=b && data[i+1]<=t);
      assert(data[i+2]>=near && data[i+2]<=f);
      if(checkCrown) {
        left=Math.min(left,data[i]);
        right=Math.max(right,data[i]);
        const x=data[i],y=data[i+1]-24.6,z=data[i+2]-7.2;
        const forward=x*Math.sin(.016)+z*Math.cos(.016);
        const depth=forward*Math.cos(.205)+y*Math.sin(.205);
        const half=depth*Math.tan(57*Math.PI/360);
        assert(Math.abs(x*Math.cos(.016)-z*Math.sin(.016))<half*Math.sqrt(9/19.5));
        assert(Math.abs(y*Math.cos(.205)-forward*Math.sin(.205))<half);
      }
    }
  },
  drawArraysInstanced(mode,start,size,count) {
    if(count) assert.equal(count,instances);
  }
};
const draw=fireworkRenderer(gl,()=>({u:{}}),gl),set=()=>{};
for(let i=0;i<showDuration*30;i++) {
  checkCrown=i/30>=crown.burst;
  draw(i/30,set,960,540);
  const before=uploads;
  draw(i/30,set,1920,1080);
  assert.equal(uploads,before);
}
assert(left<=-112 && right>=112);
checkCrown=false;
// A preference change must also invalidate the reflected particle buffer.
draw(3,set,960,540,false);
const before=uploads;
draw(3,set,960,540,true);
assert.equal(uploads,before+1);
for(let i=0;i<16*8;i++) draw(i/8,set,960,540,true);
console.log('Peak particles',peak);
assert(peak>3000 && peak<8192);

// A foreground wall must conceal the display in software as well.
const w=320,h=180,pixels=new Uint32Array(w*h),depth=new Float32Array(w*h),p=new Float64Array(3);
const project=(_,x,y,z)=>{p[0]=-x;p[1]=y-110;p[2]=z-7;};
const render=(t=0,still=true)=>softwareFireworks(fireworkFrame(t,still),project,p,pixels,depth,w,h,160,still);
depth.fill(.1);
render();
assert(!pixels.some(Boolean));
depth.fill(0);
render();
assert(pixels.filter(Boolean).length>100);
const first=pixels.slice();
pixels.fill(0);
render(4);
assert.notDeepEqual(pixels,first);
pixels.fill(0);
render(showDuration-4,false);
assert(pixels.filter(Boolean).length>100);
console.log('Fireworks, reflection reuse, reduced motion and software occlusion passed.');
