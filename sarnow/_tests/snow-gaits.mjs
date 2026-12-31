import assert from 'node:assert/strict';
import {snowGaits} from '../src/snowGaits.js';

function run(c,frames,length=8,seconds=4) {
  const out=[],step=snowGaits((...args)=>out.push(args));
  for(let i=0;i<=frames;i++) step({...c,x:0,z:-length*i/frames},true,seconds/frames);
  return out;
}
for(const camera of [{},{mounted:true,pace:1},{carriage:{heading:0,steer:0,stride:2.22,velocity:2}}]) {
  const sample=n=>run(camera,n).filter(m=>m[0]!=='wheel').sort((a,b)=>a[2]-b[2]||a[1]-b[1]);
  const a=sample(16),b=sample(240);
  assert.equal(a.length,b.length);
  assert.ok(a.length>6);
  a.forEach(([kind,x,z],i)=>{
    assert.equal(kind,b[i][0]);
    assert.ok(Math.hypot(x-b[i][1],z-b[i][2])<1e-7);
    if(camera.mounted || camera.carriage) assert.equal(kind,'hoof');
    else assert.equal(kind,x<0?'left':'right');
  });
}
const c={heading:0,steer:0,stride:2.2};
const marks=run({carriage:c},16);
const wheels=marks.filter(m=>m[0]==='wheel');
assert.equal(wheels.length,128);
assert.equal(run({carriage:c},500).filter(m=>m[0]==='wheel').length,wheels.length);
for(const [,x,z,yaw,len] of wheels) {
  assert.equal(Math.abs(x),.94);
  assert.equal(yaw,0);
  assert.ok(len>.25 && len<.28);
}
assert.ok(marks.some(([kind,x])=>kind==='hoof' && x>.7));
assert.ok(marks.some(([kind,x])=>kind==='hoof' && x<-.7));
const events=[],step=snowGaits((...args)=>events.push(args));
const camera={x:0,z:0};
step(camera,true);
camera.yaw=1;
step(camera,true);
camera.x=350;
step(camera,true);
camera.mounted=true;
step(camera,true);
camera.x++;
step(camera,false);
camera.x++;
step(camera,true);
assert.equal(events.length,0);
camera.carriage=c;
step(camera,true);
camera.z-=.5;
c.steer=.22;
step(camera,true);
assert.equal(events.filter(m=>m[0]==='wheel').length,8);
assert.ok(events.some(m=>m[0]==='wheel' && Math.abs(m[3])>.01));
camera.z-=.12;
step(camera,true);
const stop=events.length;
step(camera,true);
assert.equal(events.length,stop+4);
step(camera,true);
assert.equal(events.length,stop+4);
camera.z-=.13;
step(camera,true);
const beforeExit=events.length;
camera.carriage=null;
step(camera,true);
assert.equal(events.length,beforeExit+4);
