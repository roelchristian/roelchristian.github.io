import assert from 'node:assert/strict';
import {model,earFlick} from '../src/horse.js';
import {drawMammal} from '../src/mammalModels.js';
import {createMammals} from '../src/mammals.js';
import {studDetail,drawStudDetail} from '../src/studDetail.js';
import {firstJoint,joints,poseBuffer,poseStud,studPoint} from '../src/studMotion.js';
import {yardPlans} from '../src/yardPlan.js';
import {roomGeometry} from '../src/roomGeometry.js';
import {woodView} from '../src/valleyPlan.js';
import {terrain} from '../src/estate.js';

const basic=model(),counts={},extra=model(true,counts);
assert.equal(counts.basic,basic.length/13);
assert.deepEqual(extra.subarray(0,basic.length),basic);
assert(extra.length>basic.length && extra.length<basic.length*1.06);
assert(extra.every(Number.isFinite));
for(let i=0;i<1800;i++) assert(Math.abs(earFlick(i/30))<.05);

for(const id of ['stable','carriage','workhorses']) {
  const {rigs}=roomGeometry(id).mesh,yard=yardPlans.get(id);
  const coats=yard.items.filter(a=>a[0]==='stall' && a[5]>=0).map(a=>a[5]);
  assert.equal(coats.length,rigs.length);
  let uploads=0,draws=0;
  const render=drawStudDetail(()=>uploads++,()=>draws++);
  const [x,,z]=rigs[0].eye;
  render(yard,rigs,()=>false,x,z);
  render(yard,rigs,()=>true,x+100,z);
  assert.equal(uploads,0);
  for(let i=0;i<rigs.length+1;i++) {
    const before=uploads;
    render(yard,rigs,()=>true,x,z);
    assert(uploads-before<=1);
  }
  assert(uploads>0 && draws>uploads);
  const rows=poseBuffer(),pos=[];
  for(const [i,r] of rigs.entries()) {
    const {data}=studDetail(rigs,i,coats[i]);
    assert(data.count/3<=1250);
    const {bytes,xyz}=data;
    for(let step=0;step<100;step++){
      poseStud(rigs,.37*step,false,()=>true,rows);
      for(let n=step%20;n<data.count;n+=20){
        const tag=bytes[20*n+19];
        assert.equal(Math.floor((tag-firstJoint)/joints),i);
        studPoint(rows,tag,bytes[20*n+15]/127,xyz[5*n],xyz[5*n+1],xyz[5*n+2],pos);
        const [u,y,v]=pos,b=r.bounds;
        assert(u>=b.l && u<=b.r && y>=b.b && y<=b.t && v>=b.n && v<=b.f,id+' '+i+' '+pos);
      }
    }
  }
}
for(const kind of ['roe','hare','dog','cat','fox','boar']){
  for(const lod of [0,1,2]){
    for(let i=0;i<40;i++){
      const a={x:0,z:0,y:0,yaw:.42,kind,seed:i,alert:i%2,speed:i%3===0?0:1,
        time:i*.41,phase:i*.5,detailed:true,antlers:kind==='roe'};
      let n=0;
      drawMammal((...t)=>{
        assert(t.every(Number.isFinite));
        assert(Math.min(t[1],t[4],t[7])>=-.001,kind);
        n++;
      },a,lod);
      assert(n<=[1100,750,160][lod]);
    }
  }
}
for(const software of [false,true]){
  const collect=createMammals(1895,software);
  const eye={...woodView,y:terrain(woodView.x,woodView.z)+2.52,detailed:true,mounted:true};
  let bucks=0;
  collect(eye,0,360,false,()=>true,1,a=>{
    if(a.kind==='roe'){
      assert.equal(a.detailed,!software);
      if(a.antlers) bucks++;
    }
  },180);
  assert.equal(bucks,software?0:1);
  collect(eye,1,360,false,()=>true,1,a=>assert(!a.antlers),340);
  for(let i=1;i<20;i++) {
    eye.z+=.7;
    collect(eye,1+i*.05,360,false,()=>true,1,a=>{if(a.flight) assert(!a.detailed);});
  }
}
