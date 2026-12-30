import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {createBirds} from '../src/birds.js';
import {createWaterfowl} from '../src/waterfowl.js';
import {boatClear} from '../src/rowing.js';

const landing={x:-8.43,y:2.6,z:339.88,yaw:3.55,pitch:-.16};
const day={day:145,ice:0};
const all=()=>true,none=()=>false;
for(const software of [true,false]) {
  const birds=createBirds(1895,software);
  const sample=(ms,test=all,still=false)=>birds.update(landing,ms/1000,810,day,still,test,ms);
  assert.ok(sample(0));
  assert.ok(birds.count>=38 && birds.swimmers>0);
  let n=0,w=0;
  birds.paint(()=>n++,()=>w++);
  assert.equal(w,birds.swimmers);
  assert.ok(n>500 && n<12000);
  assert.ok(!sample(12),'No immediate extra draw');
  assert.ok(sample(250,none),'One final frame clears the old poses');
  assert.equal(birds.count,0);
  assert.ok(!sample(500,none));
  sample(800,all,true);
  assert.equal(birds.swimmers,0);
  assert.ok(!sample(1550,all,true),'Still poses do not keep the renderer active');
  sample(1800,null);
  assert.equal(birds.count,0);
  assert.ok(!birds.update({...landing,x:1690,z:-1700},2,810,day,false,all,2000));
}
for(let i=0;i<256;i++) {
  createWaterfowl(i*16777213)(0,landing,810,day,false,b=>{
    if(b.kind==='swan' && b.index===0) assert.ok(boatClear({},b.x-8,b.z-2),'Clear skiff arrival');
  });
}
for(const voice of ['blackbird','crow','geese','mallard']) {
  const size=statSync(new URL('../calls/'+voice+'.mp3',import.meta.url)).size;
  assert.ok(size>1000 && size<32000);
}
