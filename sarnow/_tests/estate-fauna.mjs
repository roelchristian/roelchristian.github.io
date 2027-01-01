import assert from 'node:assert/strict';
import {gardenBirds} from '../src/gardenBirds.js';
import {createFlights} from '../src/birdFlight.js';
import {createBirds} from '../src/birds.js';
import {createWaterfowl} from '../src/waterfowl.js';
import {terrain,views} from '../src/estate.js';
import {paintBird} from '../src/birdModels.js';

const garden=gardenBirds(1895),weather={day:219,ice:0};
const path={x:0,z:131,y:terrain(0,131)+1.7};
const poses=(t,c,still=false,minutes=900)=>{
  const result=[];
  garden(t,c,minutes,weather,still,b=>result.push({...b}));
  return result;
};
const wagtail=poses(0,path).find(b=>b.kind==='wagtail');
assert(wagtail && wagtail.stand===1);
const close={...path,x:wagtail.x,z:wagtail.z};
poses(.1,close);
assert(poses(.6,close).some(b=>b.id===wagtail.id&&b.flight>.5));
assert.deepEqual(poses(1,path,true),poses(100,path,true));
assert.equal(poses(1,path,false,0).length,0);
const lake=createWaterfowl(1895);
let ducks=0;
lake(0,{x:-46,z:659},900,weather,false,b=>{
  if(b.swim&&b.kind==='hen'&&Math.hypot(b.x+46,b.z-659)<32)ducks++;
});
assert(ducks>=2);
function finite(...args) {assert(args.every(Number.isFinite));}
for(const kind of ['pigeon','wagtail','sparrow','thrush','pheasant','kingfisher','coot','heron'])
  for(const lod of [0,1,2])for(const flight of [0,.5,1])
    paintBird({kind,x:0,y:0,z:0,flight,stand:1-flight},lod,finite);

const labels=['Flower parterre','Grass terraces','Lake house','Main park gate','Deer park','Stable yard','Home farm','Lake house landing','Landing'];
for(const software of [true,false]) {
  const batch=createBirds(1895,software),sky=createFlights(1895);
  let t=0;
  for(const label of labels) {
    const v=views.find(v=>v.label===label);
    const c={...v,y:terrain(v.x,v.z)+1.7,detailed:!software};
    let near=0;
    for(let s=0;s<60;s++) {
      sky(t+s,c,900,weather,false,b=>{
        if(Math.hypot(b.x-c.x,b.z-c.z,b.y-c.y)<60)near++;
      });
    }
    assert(near>0,label);
    for(let i=0;i<3;i++){
      batch.update(c,t,900,weather,false,()=>true,t*1000);
      assert(batch.count>0,label);
      let n=0;
      batch.paint((...p)=>{finite(...p);n++});
      assert(n>0 && n<18000,label+' triangles '+n);
      t+=.5;
    }
  }
}
console.log('Ground feeding, escape, still mode, lake, meshes and both wildlife budgets passed');
