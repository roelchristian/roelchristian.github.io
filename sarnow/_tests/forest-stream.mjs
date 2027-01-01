import {leafTile} from '../src/mesh.js';
import assert from 'node:assert/strict';
import {forestRender} from '../src/forestRender.js';
import {terrain,canStand} from '../src/estate.js';
import {insideBoundary} from '../src/forestPlan.js';
import {throughRail} from '../src/regionPlan.js';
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
const triangles=[],crowns=[];
const draw=forestRender(gl,b=>{
  b.vao=model++;
  b.count=b.data.count;
  triangles.push(b.count/3);
  const {xyz,bytes}=b.data;
  const crown={radius:0,height:0,hazel:false};
  for(let i=0;i<b.count;i++) {
    for(let k=0;k<3;k++) assert.ok(Number.isFinite(xyz[i*5+k]));
    const kind=bytes[i*20+19],tile=leafTile((bytes[i*20+15]<<24)>>24);
    if(kind===39) continue; // bare wood
    assert.ok(tile===0 || tile===1 || tile===3,'Solid crown in the woodland');
    assert.equal(kind,tile===1?69:94,'Evergreen and deciduous calendar');
    if(tile===3) { crown.hazel=true; continue; }
    crown.radius=Math.max(crown.radius,Math.hypot(xyz[i*5],xyz[i*5+2]));
    crown.height=Math.max(crown.height,xyz[i*5+1]);
  }
  crowns.push(crown);
},terrain,()=>redraws++);
// Four near/middle pairs, with a shared broadleaf and a fir at distance.
// Keep the geometry cost of a full stand below the old solid crowns.
assert.equal(triangles.length,10);
assert.ok(crowns[2].hazel);
for(const level of [0,1]) {
  const [beech,oak,hornbeam,fir]=crowns.filter((_,i)=>i%2===level);
  assert.ok(fir.height>beech.height && beech.height>oak.height && oak.height>hornbeam.height);
  assert.ok(oak.radius>beech.radius && beech.radius>hornbeam.radius);
}
assert.ok(Math.max(...triangles.slice(8))<=10);
assert.ok(triangles.filter((_,i)=>i<8 && i%2).every(n=>n<=39));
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
  const names=['beech','oak','hornbeam','fir'],stems=names.map(()=>[]);
  for(let u=0;u<cells;u++) for(let v=0;v<cells;v++) {
    const t=sapling(i*cells+u,j*cells+v);
    if(t) {
      assert.equal(t.fir,t.species==='fir');
      stems[names.indexOf(t.species)].push(Math.fround(t.x)+','+Math.fround(t.z));
    }
  }
  const count=stems.flat().length;
  assert.ok(count>175 && stems.every(list=>list.length));
  const cost=stems.reduce((sum,list,k)=>sum+list.length*triangles[2*k],0);
  assert.ok(cost<=395*(count-stems[3].length)+153*stems[3].length);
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
      .map(key=>[key,level===2?(species===3?9:8):species*2+level])));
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

  // Long jumps in each direction must not alias patches across the old
  // 100-row stride. Ground truth is the same sampler as trunk collision.
  const seen=new Set();
  // The wet woodland now follows the revised river terrace farther east.
  for(const [x,z] of [[590,-6300],[1038,-5292],[3310,-6300],[3980,-8900],[4740,-9780],
                      [3030,-12960],[3980,-8900],[590,-6300]]) {
    const i=Math.floor(x/size),j=Math.floor(z/size);
    const single=p=>p.i===i && p.j===j;
    drawn=null;
    draw(x,z,single);
    drain();
    assert.ok(buffers.size<=35*35);
    for(const buffer of buffers) assert.ok(buffer.data.byteLength<=4432);
    drawn=new Map();
    draw(x,z,single);
    const actual=new Set(drawn.keys()),expected=new Set();
    for(let u=0;u<cells;u++) for(let v=0;v<cells;v++) {
      const t=sapling(i*cells+u,j*cells+v);
      if(!t) continue;
      expected.add(Math.fround(t.x)+','+Math.fround(t.z));
      seen.add(t.species);
      if(insideBoundary(t.x,t.z)) {
        assert.ok(!canStand(t.x,t.z,false));
        assert.ok(!canStand(t.x,t.z,true));
      }
      if(z<-12500) assert.ok(Math.abs(t.z-throughRail(t.x))>=22);
    }
    assert.deepEqual(actual,expected);
  }
  for(const name of ['alder','birch','stump','spruce','fir','oak','beech','hornbeam'])
    assert.ok(seen.has(name),name+' missing on the regional ride');
} finally {
  if(callbacks) globalThis.requestIdleCallback=callbacks;
  else delete globalThis.requestIdleCallback;
}
console.log('Forest streaming, exact stem placement, progressive detail, galloping and eviction passed.');
