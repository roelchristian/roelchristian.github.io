import assert from 'node:assert/strict';
import {createWaterfowl,buildNests} from '../src/waterfowl.js';
import {canStand,terrain,lakeMargin} from '../src/estate.js';
import {boardBoat,createBoat,stepBoat} from '../src/rowing.js';
import {localMesh} from '../src/mesh.js';

const birds=createWaterfowl(1),landing={x:-9,z:342},farm={x:-182,z:-595},all={scope:true};
function sample(t,day=219,ice=0,camera=all,minutes=900,still=false) {
  const out=[];
  birds(t,camera,minutes,{day,ice},still,b=>out.push({...b}));
  return out;
}
const count=(arr,kind)=>arr.filter(b=>b.kind===kind).length;
const summer=sample(0);
assert.equal(summer.length,64);
assert.equal(count(summer,'coot'),9);
assert.equal(count(summer,'drake')+count(summer,'hen'),41);
assert.equal(count(summer,'swan'),4);
assert.equal(sample(0,219,0,landing).length,33);
assert.equal(sample(0,219,0,farm).length,10);
assert.equal(sample(0,219,0,farm,600).length,6);
assert.equal(sample(0,219,0,landing,600).length,37);
assert.equal(sample(0,219,0,{x:1,z:0}).length,0);
assert.equal(sample(0,10,0,landing).length,21);
assert.equal(sample(0,10,.65,landing).length,2);
assert.equal(sample(0,10,1,landing).length,0);
assert.equal(sample(0,10,1,farm).length,10);
assert.deepEqual(sample(12,219,0,all,900,true),sample(98,219,0,all,900,true));

assert(localMesh(buildNests).data.count>0);
const incubating=sample(0,114).filter(b=>b.kind==='hen' && !b.swim);
assert.equal(incubating.length,2);
for(const hen of incubating) assert(hen.y>terrain(hen.x,hen.z));
assert.equal(count(sample(0,125),'duckling'),5);
const broods=sample(0,143);
assert.equal(count(broods,'duckling'),10);
for(const chick of broods.filter(b=>b.kind==='duckling')) {
  assert(broods.some(b=>b.kind==='hen' && Math.hypot(chick.x-b.x,chick.z-b.z)<1.6));
}

let preen=false,feed=false;
for(const [day,ice] of [[143,0],[219,0],[250,0],[280,0],[12,.12],[12,.26],[12,.5],[12,.78]]) {
  for(let t=0;t<300;t+=7) {
    for(const b of sample(t,day,ice,all,600)) {
      assert(Number.isFinite(b.x+b.y+b.z+b.pitch+b.yaw+b.bank+b.flap+b.turn+b.speed));
      if(b.stand) {
        assert(canStand(b.x,b.z));
        assert.equal(b.y,terrain(b.x,b.z));
      } else if(b.swim) {
        const edge=ice*14+88*Math.max(0,(ice-.36)/.64)**1.45;
        assert(lakeMargin(b.x,b.z)>edge);
        assert(terrain(b.x,b.z)<0);
        assert(!(b.x> -16 && b.x< -2 && b.z>340 && b.z<344));
        assert(!(b.x> -102 && b.x< -96 && b.z>394 && b.z<396));
        preen ||= b.preen>.65;
        feed ||= b.dip>.65;
      }
    }
  }
}
assert(preen && feed);

// A fast approach scatters the group. One drake lifts, banks and settles.
const target=summer.find(b=>b.kind==='drake'),boat={x:target.x,z:target.z+7,yaw:0,speed:3};
sample(0);
let peak=0,fleeing=false,drake;
for(let i=1;i<=180;i++) {
  const flock=sample(i/20,219,0,i<32?{...landing,boat}:landing);
  boat.z-=boat.speed/20;
  drake=flock.find(b=>b.id===target.id);
  if(drake.flight>.8 && !drake.swim) peak=Math.max(peak,drake.y);
  fleeing ||= flock.some(b=>b.kind==='hen' && b.swim && b.speed>1.2);
}
assert(peak>3 && fleeing);
assert(drake.swim && !drake.flight && Math.abs(drake.y)<.02);
// An island hen's feeding circuit crosses the direct course from the
// landing. She must not double back under the bow as the boat passes.
const crossing=createWaterfowl(14),skiff=createBoat(),rower={...landing,boat:skiff};
boardBoat(skiff);
for(let i=0;i<=300;i++) {
  if(i) stepBoat(skiff,.1,1);
  crossing(i*.1,rower,600,{day:143},false,b=>{
    if(!b.swim) return;
    const dx=b.x-skiff.x,dz=b.z-skiff.z,cos=Math.cos(skiff.yaw),sin=Math.sin(skiff.yaw);
    assert(Math.abs(dx*cos+dz*sin)>1 || Math.abs(dx*sin-dz*cos)>3.1);
  });
}
console.log('Lake birds, farm geese, broods, seasonal ice and boat avoidance passed');
