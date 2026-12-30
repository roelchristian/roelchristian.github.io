import assert from 'node:assert/strict';
import {forestRender} from '../src/forestRender.js';
import {terrain} from '../src/estate.js';
import {woodView} from '../src/valleyPlan.js';
import {sapling,spacing} from '../src/woodland.js';

// Exercise the actual renderer, including attribute strides and offsets.
// Retain the uploaded stem records so the far canopy can be compared
// against the original every-fourth selection for each species.
const tasks=[],buffers=new Set();
let uploads=0,redraws=0,model=0,bound,vao,stride,start,drawn;
const gl={
  enableVertexAttribArray(){}, vertexAttribDivisor(){},
  createBuffer(){return {};},
  bindBuffer(_,p){bound=p;},
  bufferData(_,data){uploads++;buffers.add(bound);bound.data=data;},
  deleteBuffer(b){assert.ok(buffers.delete(b));},
  bindVertexArray(value){vao=value;},
  vertexAttribPointer(i,width,type,n,s,offset){stride=s/4;start=offset/4;},
  drawArraysInstanced(kind,first,vertices,count) {
    assert.ok(buffers.has(bound));
    const {data}=bound;
    assert.ok(start>=0 && count>0 && start+stride*(count-1)+3<data.length);
    if(!drawn) return;
    for(let i=0;i<count;i++) {
      const j=start+i*stride;
      const key=data[j]+','+data[j+2];
      assert.ok(!drawn.has(key));
      drawn.set(key,vao);
    }
  }
};
const {x,z}=woodView;
const callbacks=globalThis.requestIdleCallback;
globalThis.requestIdleCallback=cb=>tasks.push(cb);
const draw=forestRender(gl,b=>{b.vao=model++;b.count=b.data.count;},terrain,()=>redraws++);
function drain() {
  while(tasks.length) {
    const before=uploads;
    tasks.shift()({timeRemaining:()=>0});
    assert.ok(uploads-before<=1);
  }
}
try {
  draw(x,z);
  const close=uploads;
  draw(x,z,p=>p.z>=z);
  assert.equal(uploads,close);
  assert.ok(close<30 && tasks.length===1);
  drain();
  assert.ok(redraws>0);
  const warmed=uploads;
  for(const visible of [p=>p.x<x,p=>p.z<z,p=>p.x>x,p=>p.z>z]) draw(x,z,visible);
  assert.equal(uploads,warmed);

  const cells=16,size=cells*spacing,i=Math.floor(x/size),j=Math.floor(z/size);
  const a=(i+.5)*size,b=(j+.5)*size;
  const stems=[[],[]];
  for(let u=0;u<cells;u++) for(let v=0;v<cells;v++) {
    const t=sapling(i*cells+u,j*cells+v);
    if(t) stems[+t.fir].push(Math.fround(t.x)+','+Math.fround(t.z));
  }
  const count=stems.flat().length;
  assert.ok(count>175);
  function at(distance) {
    drawn=new Map();
    draw(a+distance,b,p=>p.i===i && p.j===j);
    drain();
    drawn=new Map();
    draw(a+distance,b,p=>p.i===i && p.j===j);
    return drawn;
  }
  for(const [d,level] of [[0,0],[175,0],[300,1],[740,2]]) {
    const actual=at(d);
    const expected=new Map(stems.flatMap((list,species)=>list.filter((_,k)=>level!==2 || k%4===0)
      .map(key=>[key,species*3+level])));
    assert.deepEqual(actual,expected);
  }
  for(const [from,to] of [[180,280],[520,720],[1340,1520]]) {
    let previous=at(from);
    const middle=at((from+to)/2);
    for(let d=from+1;d<=to;d++) {
      const next=at(d);
      const changes=[...previous].filter(([k,v])=>next.get(k)!==v).length;
      assert.ok(changes<8,'Sudden stand replacement at '+d+' m');
      previous=next;
    }
    assert.deepEqual(at((from+to)/2),middle);
  }
  drawn=null;
  // A turn in the saddle after a 500 m gallop must require no synchronous
  // replanting, even when the shadow map is centred on a neighbouring cell.
  draw(x,z,()=>true);
  drain();
  for(let d=0;d<500;d+=2) {
    const before=uploads;
    if(d%80===0) draw(Math.round(x/80)*80,Math.round((z+d)/80)*80);
    draw(x,z+d,()=>true);
    assert.equal(uploads,before);
    drain();
  }
  draw(0,0,()=>true);
  drain();
  assert.ok(buffers.size<warmed);
} finally {
  if(callbacks) globalThis.requestIdleCallback=callbacks;
  else delete globalThis.requestIdleCallback;
}
console.log('Forest streaming, exact stem placement, progressive detail, galloping and eviction passed.');
