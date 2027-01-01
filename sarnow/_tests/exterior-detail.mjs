import assert from 'node:assert/strict';
import {buildPalace} from '../src/palace.js';
import {buildPark} from '../src/park.js';
import {views,terrain} from '../src/estate.js';
import {localMesh,batches} from '../src/mesh.js';
import {collectExteriors,exteriorPass,leafDetail,ornamentBudget} from '../src/exteriorDetail.js';
import {portals as thresholds} from '../src/palaceThresholds.js';
import {palacePortals} from '../src/palacePortals.js';
import {viewTest} from '../src/visibility.js';

const cells=collectExteriors(()=>{buildPark();buildPalace();});
batches.clear();
const types=new Set();
function validate({data:{xyz,bytes,count}}) {
  assert.ok(count>0 && count%3===0);
  for(let i=0;i<count;i++) {
    assert.ok(Number.isFinite(xyz[i*5]+xyz[i*5+1]+xyz[i*5+2]));
    assert.ok(bytes[20*i+12] || bytes[20*i+13] || bytes[20*i+14]);
    types.add(bytes[20*i+19]);
  }
}
let total=0,max=0;
for(const cell of cells) {
  const mesh=localMesh(()=>cell.parts.forEach(f=>f()));
  validate(mesh);
  if(cell.finish.length) validate(localMesh(()=>cell.finish.forEach(f=>f())));
  total+=mesh.data.count/3;
  max=Math.max(max,mesh.data.count/3);
}
console.log(cells.length,'cells,',total,'triangles, heaviest cell',max);
for(const id of [11,16,18,52,53,54]) assert.ok(types.has(id));
for(const {width,court,terrace} of thresholds)
  validate(localMesh(()=>leafDetail(width/2-.042,court,terrace)));
const poses=[];
const portals=palacePortals(validate,(_,matrix)=>poses.push([...matrix]));
const door=thresholds.find(t=>t.court);
for(const d of [4,1.6,.6]) {
  poses.length=0;
  portals(door.x,door.z-d,false,0,()=>true,true);
  assert.equal(poses.length,4*thresholds.length);
  for(let i=0;i<poses.length;i+=2) assert.deepEqual(poses[i],poses[i+1]);
}

let bytes=0,uploads=0,calls=0,tris=0;
const gl={deleteBuffer(n){bytes-=n;},deleteVertexArray(){}};
const draw=exteriorPass(cells,gl,b=>{
  uploads++;
  b.count=b.data.count;
  b.buffer=b.count*20;
  bytes+=b.buffer;
},b=>{calls++;tris+=b.count/3;});
function render(eye,seen,max=false) {
  const policy=ornamentBudget(max);
  let pending,frames=0;
  do {
    uploads=calls=tris=0;
    pending=draw(eye,seen,0,max);
    assert.equal(draw.bytes,bytes);
    assert.ok(bytes<=policy.bytes && draw.cells<=policy.resident);
    assert.ok(uploads<=2 && calls<=policy.visible && ++frames<=1+policy.visible/2);
  } while(pending);
  assert.equal(draw(eye,seen,0,max),false);
  assert.ok(calls<=2*policy.visible);
  return tris/2;
}
for(const {label,x,z,yaw} of views) {
  if(!['Court','Parterre','Well','Inn','Terrace','Schoolhouse','Estate dispensary'].includes(label)) continue;
  const eye=[x,terrain(x,z)+1.7,z];
  const bearing=label==='Terrace'?0:yaw; // Stand on the terrace facing back towards the house.
  const seen=viewTest(eye,[Math.sin(bearing),0,-Math.cos(bearing)],[Math.cos(bearing),0,Math.sin(bearing)],[0,1,0],.93,1.8);
  const n=render(eye,seen);
  const baseCalls=calls/2;
  let previous=n;
  for(const bonus of [.25,.5,0]) {
    uploads=calls=tris=0;
    assert.equal(draw(eye,seen,bonus),false);
    assert.equal(uploads,0);
    assert.equal(calls,baseCalls);
    assert.ok(tris<=n*(1+bonus));
    if(bonus) assert.ok(tris>=previous);
    else assert.equal(tris,n);
    if(bonus===.5) {
      console.log(label,n,'to',tris,'triangles,',calls,'draw calls');
      assert.ok(tris>n);
    }
    previous=tris;
  }
  assert.ok(n>0 && n<90000);
}
assert.equal(render([0,0,0],()=>false),0);
for(const c of cells) {
  render([c.l,c.b,c.n],()=>true);
  assert.ok(bytes<=24*1024*1024);
}

assert.equal(ornamentBudget().visible,48);
assert.equal(ornamentBudget(true).visible,72);
for(const c of cells.slice(0,80)) render([c.l,c.b,c.n],()=>true,true);
draw.clear();
assert.equal(bytes,0);
assert.equal(draw.cells,0);
