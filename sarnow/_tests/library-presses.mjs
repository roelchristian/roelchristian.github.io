import test from 'node:test';
import assert from 'node:assert/strict';
import {libraryPress} from '../src/library.js';
import {localMesh,box} from '../src/mesh.js';

for(const [rows,w,d,h,min] of [[16,2.76,.54,5.10,1000],[7,4.38,.56,2.30,660],[6,4.38,.56,2.11,560],[8,3,.45,2.62,560],[12,2.76,.54,3.93,780]]){
  test('Library press carries '+rows+' supported tiers within its cornice',()=>{
    const p=(x,z,y)=>[x,y,z];
    const B=(x,z,y,w,d,h,c)=>box(...p(x,z,y),w,h,d,c);
    const {data}=localMesh(()=>libraryPress({B,p},w,d,rows));
    const {xyz,bytes}=data,tiers=new Set(),shelves=new Set();
    let vertices=0;
    for(let i=0;i<data.count;i++) {
      const x=xyz[5*i],y=xyz[5*i+1],z=xyz[5*i+2];
      assert.ok(y>=0&&y<=h+.001&&Math.abs(x)<=w/2+.025&&Math.abs(z)<=d/2+(rows===16?.15:.034));
      if(bytes[20*i+19]===61&&Math.abs(z-d/2)<.0001)shelves.add(y);
      if(bytes[20*i+19]!==67)continue;
      vertices++;
      if(bytes[20*i+17]===255)tiers.add(y);
    }
    assert.equal(tiers.size,rows);
    for(const y of tiers)assert.ok(shelves.has(y),'book rests on a shelf');
    assert.ok(vertices/6>=min);
    assert.ok(data.count/3<vertices,'shared boards keep the press below six triangles per volume');
  });
}
