import assert from 'node:assert/strict';
import {estateTree} from '../src/estateTrees.js';
import {localMesh,leafTile} from '../src/mesh.js';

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
    const material=bytes[i*20+19],tag=(bytes[i*20+15]<<24)>>24,tile=leafTile(tag);
    const species=Math.floor((-tag-6)/10);
    const weight=(-tag-6)%10;
    assert.ok(tag<=-6 && tag>=-115);
    if(material===39) {
      assert.equal(species+1,({oak:1,walnut:1,beech:2,chestnut:2,lime:3,hornbeam:3,
          fir:4,spruce:4,alder:5,birch:5,apple:5,pear:5,willow:6,pollard:6,hazel:7})[kind]);
      if(y<=0) assert.equal(weight,0,'Roots must remain fixed');
      if(y>=12) assert.ok(weight>=6,'Upper branches must flex');
      wood++;
      continue;
    }
    assert.ok(tile>=0 && tile<=4,'Solid crown on '+kind);
    width=Math.max(width,Math.hypot(x,z));
    tiles.add(tile);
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
