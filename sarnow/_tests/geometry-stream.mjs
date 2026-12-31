import assert from 'node:assert/strict';
import {localMesh,quad,surface,tri} from '../src/mesh.js';
import {buildHierarchy,compactGeometry,prepareDetail} from '../src/detail.js';
import {horizonGrid,masonryScreens} from '../src/visibility.js';
import {wallVisibility} from '../src/indoorMesh.js';
import {preparePalace} from '../src/palaceRender.js';
import {packRoom,unpackRoom,roomPackURL} from '../src/roomPacks.js';

for(const n of [500,14000]) {
  const {data}=localMesh(()=>{
    for(let j=0;j<n;j++) {
      surface(16,j%120);
      const x=j%97,y=j%17,c=j%2?0x765346:0x454545;
      quad([x,y,0],[x+.15,y,0],[x+.15,y+.18,0],[x,y+.18,0],c);
    }
  });
  const original=data.bytes.slice(0,data.count*20),detail=prepareDetail(data);
  const packed=compactGeometry(data,detail);
  assert(packed);
  assert(packed.data.count*20+packed.indices.byteLength<original.length+detail.indices.byteLength);
  const bytes=packed.data.bytes;
  for(let i=0;i<packed.indices.length;i++){
    const target=packed.indices[i]*20;
    const source=(i<packed.base?i:detail.indices[i-packed.base])*20;
    for(let word=0;word<20;word++) assert.equal(bytes[target+word],original[source+word]);
  }
  const {groups,bounds}=buildHierarchy(detail.runs);
  for(const g of groups) for(const run of detail.runs.slice(g.start,g.end)) {
    for(const k of ['l','n','b']) assert(bounds[k]<=g[k]&&g[k]<=run[k]);
    for(const k of ['r','f','t']) assert(bounds[k]>=g[k]&&g[k]>=run[k]);
  }
}

const grid=horizonGrid();
const {data}=localMesh(()=>{
  surface(1);
  quad([140,17,120],[164,17,120],[164,17,158],[140,17,158],0);
});
const behind={l:211,r:221,n:136,f:137,b:2,t:10};
const eye=[100,11,136];
assert(grid.visibleFrom(eye,()=>true)(behind));
grid.include(data);
const visible=grid.visibleFrom(eye,()=>true);
assert(!visible(behind));
assert(visible({...behind,t:31}));
assert(visible({...behind,n:35}));
assert(visible({...behind,l:125,r:140}));

const screens=[];
const wall=localMesh(()=>{
  surface(12);
  quad([-3,0,0],[3,0,0],[3,4,0],[-3,4,0],0);
  tri([2,2,0],[3,2,0],[2,5,0],0);
});
masonryScreens(wall.data,screens);
assert.equal(screens.length,1);
const open=wallVisibility({x:0,y:2,z:5},()=>true,screens);
assert(!open({l:-1,r:1,n:-5,f:-4,b:0,t:3}));
assert(open({l:-1,r:12,n:-5,f:-4,b:0,t:3}));

let requests=0;
globalThis.Worker=class {};
globalThis.requestAnimationFrame=()=>requests++;
const get=preparePalace({},()=>{});
assert.equal(requests,0);
get.warm();
get.warm();
assert.equal(requests,1);
delete globalThis.Worker;
delete globalThis.requestAnimationFrame;

// Exercise the pack container without needing third-party codecs in CI.
const worker='https://example.org/sarnow/src/palaceWorker.js?v=estate-render-3&packs=1';
assert.equal(roomPackURL(worker,'palace').href,'https://example.org/sarnow/packs/estate-render-3/palace.bin');
assert.equal(roomPackURL(worker.replace('estate-render-3','../stale'),'palace'),undefined);
assert.equal(roomPackURL(worker,'../palace'),undefined);
assert.equal(roomPackURL(worker.split('?')[0],'kitchen'),undefined);
const codec={encodeVertexBuffer:bytes=>bytes,decodeVertexBuffer:(out,n,stride,src)=>out.set(src)};
const pack=packRoom({parts:[{data:{count:6,bytes:data.bytes.slice(0,120)}}],lights:new Uint8Array(16)},'plan','v1',codec);
assert.equal(unpackRoom(pack.buffer,'old','v1',codec),null);
assert.equal(unpackRoom(pack.buffer,'plan','v2',codec),null);
assert.deepEqual(unpackRoom(pack.buffer,'plan','v1',codec).parts[0].data.bytes,data.bytes.slice(0,120));
assert.throws(()=>unpackRoom(pack.buffer.slice(0,-1),'plan','v1',codec));
console.log('Exact packed geometry, hierarchy, terrain, walls, deferred preload and stale packs passed.');
