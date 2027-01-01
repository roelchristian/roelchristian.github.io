import assert from 'node:assert/strict';
import {localMesh,surface,tri,uploadWorkspace} from '../src/mesh.js';
import {compactGeometry,prepareDetail} from '../src/detail.js';
import {villageNear} from '../src/districtLand.js';
import {districtSites,northSites,nahujSites,luzekSites} from '../src/districtPlan.js';

// A partially used page follows a full cell. Compare the actual packed
// bytes and both index streams, including after an intervening upload.
const work=uploadWorkspace();
assert.equal(work.vertices.bytes.byteLength,55296*20);
assert.equal(work.map.length,55296);
assert.equal(work.slots.length,32768);
function build(n){
  return localMesh(()=>{
    surface(18,42);
    for(let i=0;i<n;i++){
      const j=i%5;
      tri([j,0,0],[j,.1,0],[j,0,.1],0xffddaa,0xaa7733,0x123456);
    }
  }).data;
}
for(const n of [18432,47,32,1441,18433,47]){
  const original=build(n);
  const actual=original.forUpload(work);
  const expected=build(n);
  assert.equal(actual.bytes.buffer===work.vertices.bytes.buffer,n>32 && n<=18432);
  assert.deepEqual(actual.bytes,expected.bytes);
  assert.equal(actual.xyz.length,expected.xyz.length);
  const detail=prepareDetail(actual);
  const baseline=prepareDetail(expected);
  const packed=compactGeometry(actual,detail,work);
  assert.ok(packed);
  assert.deepEqual(packed,compactGeometry(expected,baseline));
  assert.deepEqual(detail.runs,baseline.runs);
  if(actual!==original)assert.deepEqual(original.bytes,build(n).bytes);
}
assert.equal(build(47).forUpload(null).count,141);

// Stable descending priority, including pinned faces, ties, zero and
// a partial run following a full one. Match the original numeric sort.
const weights=[];
const faces=localMesh(()=>{
  for(let i=0;i<862;i++){
    const size=(i%5)/8,pinned=i%3===0;
    surface(pinned?1:18);
    tri([i,0,0],[i,size,0],[i,0,size],0xffddaa);
    const hash=Math.imul(15*i+1,0x9e3779b1)>>>0;
    weights.push(pinned?Infinity:Math.fround(Math.sqrt(2*size*size)*(.89+.32*hash/4294967296)));
  }
}).data;
const expectedOrder=[];
for(let i=0;i<weights.length;i+=768){
  const ids=weights.slice(i,i+768).map((_,j)=>i+j);
  ids.sort((a,b)=>weights[b]-weights[a]);
  for(const id of ids)expectedOrder.push(3*id,3*id+1,3*id+2);
}
assert.deepEqual(prepareDetail(faces).indices,Uint16Array.from(expectedOrder));

// Compare indexed village searches with a full survey scan at cell and
// village edges. Include the large-radius fallback and both station pads.
const sites=[...Object.values(districtSites),...Object.values(northSites),
  ...Object.values(nahujSites),...Object.values(luzekSites),[-5100,-15100],[-10500,-2750]];
function scan(x,z,r){
  if(r>=145 && x<=-4700){
    const along=x< -9000?z+2750:x+5100,across=x< -9000?x+10500:z+15100;
    if(Math.abs(along)<370 && Math.abs(across-22)<224)return true;
  }
  return sites.some(([a,b])=>Math.abs(x-a)<r && Math.abs(z-b)<r);
}
for(const [a,b] of sites)for(const r of [45,145,205,216,225,490,651]){
  for(const d of [-r-.01,-r,-r+.01,0,r-.01,r,r+.01]){
    const x=Math.floor((a+d)/96)*96,z=Math.floor((b+d)/96)*96;
    for(const [u,v] of [[a+d,b],[a,b+d],[x,z],[x-.01,z+.01]])
      assert.equal(villageNear(u,v,r),scan(u,v,r),[u,v,r].join(','));
  }
}
