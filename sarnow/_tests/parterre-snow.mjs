import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenCap,gardenWalk,clearedDistance,terraceBlocked,basinFreeze,stagZ} from '../src/terracePlan.js';
import {buildTerraces} from '../src/terraceGarden.js';
import {buildFountain} from '../src/fountain.js';
import {localMesh} from '../src/mesh.js';
import {meshFragment,lightFragment} from '../src/shaders.js';

test('The swept passages stay on gravel, flags and passable flights',()=>{
  for(const s of [-1,1]){
    const line=[[0,19.5],[0,20.5],[19.5,20.5],[19.5,96.75],[0,96.75],
      [0,138],[12,138],[12,162],[0,162],[0,179]];
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[u,v]=line[i];
      for(let j=0;j<=100;j++){
        const a=s*(x+(u-x)*j/100),b=z+(v-z)*j/100;
        assert.ok(clearedDistance(a,b)<.001 && !terraceBlocked(a,b),[a,b].join(','));
      }
    }
    for(let a=0;a<Math.PI*2;a+=.05){
      const x=7*Math.cos(a),z=stagZ+7*Math.sin(a);
      assert.ok(clearedDistance(x,z)<.001 && !terraceBlocked(x,z));
    }
    for(let x=7;x<=19.5;x+=.5)assert.equal(clearedDistance(x*s,stagZ),0);
    for(const [x,z] of [[0,38],[0,150],[58,147],[34,128],[17,169.5],[4,107]])
      assert.ok(clearedDistance(x*s,z)>1.6);
  }
});
test('Winter surfaces are independent of winding, flowering and jet animation',()=>{
  const {data}=localMesh(()=>{buildTerraces();buildFountain();});
  const seen=new Set();
  for(let i=0;i<data.count;i+=3){
    const mat=data.bytes[i*20+19],tag=data.bytes[i*20+15];
    if(mat===20)assert.equal(tag,gardenWalk);
    if(tag===gardenWalk || tag===gardenCap){
      if(mat===21)continue; // spray phases also use the spare byte
      assert.ok([5,16,20,34,36,67].includes(mat));
      seen.add(mat+'-'+tag);
    }
  }
  for(const mat of [5,16,20,67])assert.ok(seen.has(mat+'-'+gardenWalk));
  for(const mat of [16,34,36])assert.ok(seen.has(mat+'-'+gardenCap));
  for(const src of [lightFragment,meshFragment]){
    assert.match(src,/gardenCover\(\w+,abs\(n.y\)/);
    assert.match(src,/sheet\*cap\*settledSnow/);
  }
});
test('Basins freeze progressively with accumulated cold, independently of snowfall',()=>{
  assert.equal(basinFreeze({cold:0,cover:1}),0);
  assert.ok(basinFreeze({cold:2})>0 && basinFreeze({cold:2})<basinFreeze({cold:4}));
  assert.equal(basinFreeze({cold:6,cover:0}),1);
});
