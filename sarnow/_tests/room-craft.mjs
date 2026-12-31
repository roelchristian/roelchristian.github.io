import assert from 'node:assert/strict';
import {test} from 'node:test';
import {localMesh} from '../src/mesh.js';
import {groundPlan} from '../src/palacePlan.js';
import {firstPlan} from '../src/palaceFirst.js';
import {craftSites,roomCraft} from '../src/roomCraft.js';

test('two levels of fitted brasswork stay within their culling bounds',()=>{
  const sites=craftSites();
  assert.equal(sites.length,groundPlan.windows.length+firstPlan.windows.length+4);
  for(const site of sites) {
    let previous=0;
    for(const max of [false,true]) {
      const {data:{count,xyz}}=localMesh(()=>site.build(max));
      assert(count>previous && count<12000);
      previous=count;
      for(let i=0;i<count*5;i+=5)
        assert(Math.hypot(xyz[i]-site.x,xyz[i+1]-site.y,xyz[i+2]-site.z)<site.r);
    }
  }
});
test('craft is local, independently gated, cached and released',()=>{
  let allocated=0,freed=0,drawn=0,released=0;
  const upload=b=>{allocated++;b.data=null;};
  upload.release=()=>released++;
  const render=roomCraft({deleteVertexArray(){},deleteBuffer(){freed++;}},
    upload,()=>drawn++);
  const sites=craftSites(),camera={...sites[0],inPalace:true,detailed:false};
  render(camera,()=>true);
  assert.equal(allocated,0);
  camera.detailed=true;
  render(camera,()=>false);
  assert.equal(allocated,0);
  render(camera,()=>true);
  assert(drawn>0 && drawn<=12);
  const first=allocated;
  render(camera,()=>true);
  assert.equal(first,allocated);
  camera.max=true;
  render(camera,()=>true);
  assert(freed>0);
  for(const site of sites) render({...camera,...site},()=>true);
  assert.equal(allocated-freed,32);
  assert.equal(freed,released);
});
