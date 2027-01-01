import assert from 'node:assert/strict';
import {createHusbandry,drawHusbandry,farmSeason} from '../src/husbandry.js';
import {courtPlots} from '../src/farmCourtsPlan.js';
import {terrain} from '../src/estate.js';
import {lowerRoad} from '../src/valleyPlan.js';
import {stations} from '../src/domesticPlan.js';

assert.deepEqual([3,96,166,219,245,280].map(farmSeason),['logs','manure','hay','grain','hay','roots']);
for(const software of [false,true]){
  const collect=createHusbandry(software);
  function at(x,z,day=219,minutes=750,weather={},test=()=>true){
    const list=[];
    let triangles=0;
    collect({x,z,y:terrain(x,z)+1.6,detailed:true},21,minutes,{day,...weather},false,test,1,(a,lod)=>{
      list.push({...a});
      drawHusbandry((...args)=>{
        assert.ok(args.every(Number.isFinite));
        triangles++;
      },a,lod);
    });
    assert.ok(list.length<=(software?6:12));
    assert.ok(triangles<(software?1500:4300),triangles);
    return list;
  }
  for(const [x,z,kind] of [[410,-686,'sheep'],[909,-1625,'pig'],[-385,1493,'cow'],[-789,653,'ox'],[-582,-611,'cow'],[-457,1542,'cow']]){
    const actors=at(x,z);
    assert.ok(actors.some(a=>a.kind===kind),[x,z,kind,actors.map(a=>a.kind)]);
  }
  // A representative team must remain visible in each stable even after
  // outdoor stock is brought in. The raised straw floor is level throughout.
  const stables=courtPlots.filter(p=>p.kind==='stable');
  assert.equal(new Set(stables.map(p=>p.farm)).size,8);
  for(const p of stables){
    const horses=at(p.x,p.z,219,35).filter(a=>a.kind==='horse');
    assert.ok(horses.length);
    for(const a of horses){
      assert.equal(a.y,terrain(p.x,p.z)+.125);
      const u=(a.x-p.x)*p.c+(a.z-p.z)*p.s,v=(a.z-p.z)*p.c-(a.x-p.x)*p.s;
      assert(Math.abs(u)>2.55&&Math.abs(u)<p.w/2&&Math.abs(v)<p.d/2);
      assert(v*(Math.cos(a.yaw)*p.c-Math.sin(a.yaw)*p.s)>0);
    }
  }
  for(const p of courtPlots.filter(p=>p.kind==='fold')){
    const species=['cow','horse','sheep','cow','pig','cow','ox','horse'][p.farm];
    assert(at(p.x,p.z).some(a=>a.kind===species));
  }
  const [,x,z]=stations.find(s=>s[0]==='run');
  assert.ok(at(x,z).some(a=>a.kind==='hen'));
  assert.ok(!at(x,z,219,35).length);
  assert.ok(!at(x,z,219,745,{storm:.95}).length);
  assert.ok(!at(x,z,219,745,{},()=>false).length);
  const [u,v]=lowerRoad[2];
  for(const time of [385,1098])assert.ok(at(u,v,219,time).some(a=>a.kind==='cow'&&a.walk));
  assert.ok(at(-164,560,15,800,{ice:.85,frozen:true}).some(a=>a.tool==='ice'));
  assert.ok(!at(-164,560,15,800,{ice:.1,frozen:false}).some(a=>a.tool==='ice'));
  assert.ok(at(166,398.5,15,800,{ice:.85,frozen:true}).some(a=>a.tool==='ice'));
  assert.ok(!at(166,398.5,15,800,{ice:.1,frozen:false}).some(a=>a.tool==='ice'));
  assert.ok(at(-220,-888).some(a=>a.tool==='sickle'));
}

// Wheel rims and runners should be the only parts grazing the ground.
for(const sledge of [false,true]){
  let low=Infinity,high=-Infinity;
  drawHusbandry((...tri)=>{
    for(const i of [1,4,7]){
      low=Math.min(low,tri[i]);high=Math.max(high,tri[i]);
    }
  },{x:0,y:0,z:0,yaw:0,phase:0,scale:1,id:5,walk:1,kind:'cart',cargo:'logs',sledge},0);
  assert(low>-.065&&low<.08&&high<1.4);
}
