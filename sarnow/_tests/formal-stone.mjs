import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildTerraces} from '../src/terraceGarden.js';
import {flights,terraceBlocked,gardenWalk,gardenCap} from '../src/terracePlan.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {localMesh} from '../src/mesh.js';
import {lift} from '../src/gradeField.js';

test('formal paving, open stair mouths and grade-correct palace rails',()=>{
  let cells;
  const {data}=localMesh(()=>{cells=collectExteriors(buildTerraces);});
  const {bytes,xyz}=data.pack();
  const flags=new Set(),rails=new Set(),inlay=new Set();
  for(let i=0;i<data.count;i++){
    const x=xyz[i*5],z=xyz[i*5+2],y=xyz[i*5+1]+lift(x,z);
    const room=bytes[i*20+15],mat=bytes[i*20+19];
    assert.ok(Number.isFinite(x+y+z));
    if(mat===14 && room===gardenWalk)flags.add(Math.round((y-.064)*10));
    if(mat===16 && room===gardenWalk && bytes[i*20+16]===0x68 && bytes[i*20+17]===0x6b)
      inlay.add(Math.round(z));
    for(const f of flights)if(room===gardenCap && Math.abs(z-f.top)<.31 &&
      Math.abs(y-f.level-.064-1.174)<.001){
      assert.ok(terraceBlocked(x,z));
      rails.add(Math.sign(x)*f.top);
    }
  }
  assert.deepEqual(flags,new Set([263,215,155]));
  for(const f of flights){
    for(const sign of [-1,1])assert.ok(rails.has(sign*f.top));
    for(const [l,r] of f.runs)assert.equal(terraceBlocked((l+r)/2,f.top),false);
    assert.ok(inlay.has(f.top)&&inlay.has(f.foot));
  }
  const detail=localMesh(()=>{for(const cell of cells)for(const draw of [...cell.parts,...cell.finish])draw();});
  assert.ok(detail.data.count>0);
});
