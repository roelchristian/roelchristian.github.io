import assert from 'node:assert/strict';
import {test} from 'node:test';
import {localMesh} from '../src/mesh.js';
import {groundPlan,canWalkPalace} from '../src/palacePlan.js';
import {firstPlan} from '../src/palaceFirst.js';
import {craftSites,roomCraft} from '../src/roomCraft.js';

test('two levels of fitted brasswork stay within their culling bounds',()=>{
  const sites=craftSites();
  assert.equal(sites.length,groundPlan.windows.length+firstPlan.windows.length+7);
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


test('map-room approach and both faces of the archive press remain accessible',()=>{
  const clear=(e,s)=>canWalkPalace(s,-11-e);
  assert(!clear(-3.9,-51.86));
  for(let i=0;i<=100;i++) {
    const t=i/100;
    assert(clear(-5.37,-27.4-25.25*t));
    assert(clear(-2.05,-49.65-3.12*t));
    for(const s of [-49.65,-52.77]) assert(clear(-5.37+3.32*t,s));
    assert(clear(-2.05+2.05*t,-50.93));
    assert(clear(-5.37-2.51*t,-50.93));
  }
});
import {archiveSites} from '../src/northGround.js';

test('archive close work remains registered with the shelves and inside the draw bounds',()=>{
  assert(archiveSites.length>=12);
  for(const site of archiveSites) {
    let previous=0;
    for(const max of [false,true]) {
      const {data}=localMesh(()=>site.build(max));
      assert(data.count>previous && data.count<=6000);
      assert.deepEqual(data.bytes,localMesh(()=>site.build(max)).data.bytes);
      previous=data.count;
      for(let i=0;i<data.count;i++){
        const j=i*5;
        assert(Math.hypot(data.xyz[j]-site.x,data.xyz[j+1]-site.y,data.xyz[j+2]-site.z)<site.r);
        assert(data.bytes.subarray(i*20+12,i*20+15).some(Boolean));
      }
    }
  }
});