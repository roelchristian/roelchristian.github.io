import assert from 'node:assert/strict';
import {test} from 'node:test';
import {localMesh,surface} from '../src/mesh.js';
import {cover,covers,squab} from '../src/upholstery.js';

const straight=(x,z,y)=>[x,y,z], turned=(x,z,y)=>[z,y,-x];
test('each covering owns a distinct pair of warp directions',()=>{
  const tags=new Set();
  for(const name of Object.keys(covers)){
    const id=cover(name,straight);
    assert.equal(id%2,0);
    assert.equal(cover(name,turned),id+1);
    tags.add(id);
  }
  assert.deepEqual([...tags],[140,142,144,146,148,150]);
  assert.throws(()=>cover('unknown',straight),RangeError);
});

test('piped seats retain their covering, height and footprint',()=>{
  for(const places of [1,2,3]){
    const w=.63*places;
    const {data}=localMesh(()=>{
      surface(covers.velvet,3);
      squab(straight,0,0,.4,w,.56,.12,0x485878,places);
    });
    assert(data.count>0 && data.count<=1260);
    let top=0;
    for(let i=0;i<data.count;i++){
      const [x,y,z]=data.xyz.subarray(5*i,5*i+3);
      assert(Math.abs(x)<=w/2+.00001 && Math.abs(z)<=.28001);
      assert(y>=.4 && y<=.52001);
      assert.equal(data.bytes[20*i+19],covers.velvet);
      top=Math.max(y,top);
    }
    assert(top>.51);
  }
});
