import assert from 'node:assert/strict';
import {estateTree} from '../src/estateTrees.js';
import {localMesh} from '../src/mesh.js';

function specimen(kind,detail=true) {
  return localMesh(()=>estateTree(0,0,0,14,.32,kind,detail)).data;
}
const widths={};
for(const kind of ['beech','oak','hornbeam','lime','chestnut','alder','willow','pollard',
    'apple','pear','walnut','hazel','fir','spruce']) {
  const {bytes,xyz,count}=specimen(kind);
  assert.deepEqual(bytes,specimen(kind).bytes);
  const leaves=new Set(),tiles=new Set();
  let width=0,wood=0;
  for(let i=0;i<count;i++) {
    const x=xyz[i*5],y=xyz[i*5+1],z=xyz[i*5+2];
    assert.ok(Number.isFinite(x+y+z));
    const material=bytes[i*20+19],tile=bytes[i*20+15];
    if(material===39) {
      wood++;
      continue;
    }
    assert.ok(tile>=251 && tile<=255,'Solid crown on '+kind);
    width=Math.max(width,Math.hypot(x,z));
    tiles.add(255-tile);
    leaves.add(material);
  }
  widths[kind]=width;
  assert.ok(wood>0);
  assert.equal(leaves.size,1,'Asynchronous shedding on '+kind);
  if(kind==='fir'||kind==='spruce') {
    assert.deepEqual([...leaves],[69]);
    assert.deepEqual([...tiles],[1]);
  } else {
    assert.ok([...leaves][0]>=70 && [...leaves][0]<=79);
    assert.equal(tiles.has(4),kind==='apple'||kind==='pear');
    if(kind==='willow') assert.ok(tiles.has(2));
    if(kind==='hazel') assert.ok(tiles.has(3));
  }
}
assert.ok(widths.oak>widths.beech && widths.beech>widths.hornbeam);
assert.ok(widths.chestnut>widths.lime && widths.apple>widths.pear);
for(const kind of ['beech','oak','hornbeam','fir'])
  assert.ok(specimen(kind,false).count/3<=45,'Check the cost of static stands');
console.log('Estate species, spread, cut-outs, seasonal identity and woodland cost passed.');
