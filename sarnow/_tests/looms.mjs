import assert from 'node:assert/strict';
import {test} from 'node:test';
import {localMesh,surface} from '../src/mesh.js';
import {drop,loom,swag,textile} from '../src/looms.js';
import {carpet} from '../src/palaceTextiles.js';

const p=(x,z,y)=>[x,y,z],turned=(x,z,y)=>[z,y,-x];
const tags=data=>new Set(Array.from({length:data.count},(_,i)=>data.bytes[20*i+19]));
test('weave orientation follows the rail and stays fixed across the folds',()=>{
  for(const name of ['velvet','damask','taffeta','holland','rep']){
    assert.equal(textile(x=>x,p,name),loom[name]);
    assert.equal(textile(x=>x,turned,name),loom[name]+1);
  }
  assert.throws(()=>textile(surface,p,'unlisted'),RangeError);
});
test('gathered drops keep the view open and the hem above the floor',()=>{
  const {data}=localMesh(()=>{
    for(const side of [-1,1]) drop(p,surface,side,.29,[[.044,1,.52,.049],[1.52,1,.22,.022],[4.4,1,.62,.049]],0x674332,'velvet');
    swag(p,surface,2.48,.348,4.44,.26,0x674332,'velvet');
  });
  assert.deepEqual(tags(data),new Set([loom.velvet,loom.braid]));
  assert(data.count>0 && data.count<2400);
  let waist=0,foot=0;
  for(let i=0;i<data.count;i++){
    const [x,y,z]=data.xyz.subarray(i*5,i*5+3);
    assert(y>0 && y<4.45 && z>.23 && z<.38);
    if(y<4) assert(Math.abs(x)>.65);
    if(Math.abs(y-1.52)<.002) waist=Math.max(waist,Math.abs(x));
    if(y<.1) foot=Math.max(foot,Math.abs(x));
  }
  assert(waist>1 && waist<1.13 && foot>1.24);
});
test('runner ends stay inside the plan and loose rugs have bound ends',()=>{
  for(const [w,d,name] of [[1.1,12,'wilton'],[2,3,'kilim'],[3,4,'knotted']]){
    const {data}=localMesh(()=>carpet({p,use:surface},w,d));
    assert.deepEqual(tags(data),new Set([loom.braid,loom[name]]));
    let end=0;
    for(let i=0;i<data.count;i++){
      const [x,y,z]=data.xyz.subarray(i*5,i*5+3);
      assert(Math.abs(x)<=w/2+.0001 && y>0 && y<.025);
      end=Math.max(end,Math.abs(z));
    }
    assert(end<=d/2+.041);
    assert.equal(end>d/2+.001,name==='knotted');
  }
});
