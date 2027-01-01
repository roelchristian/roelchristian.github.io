import assert from 'node:assert/strict';
import {buildPark} from '../src/park.js';
import {drains,cut,wearMask} from '../src/roadWear.js';
import {highRoad} from '../src/villagePlan.js';
import {canStand} from '../src/estate.js';
import {domesticLots,stations} from '../src/domesticPlan.js';
import {innYardLots} from '../src/innYardPlan.js';
import {world} from '../src/innPlan.js';
import {laundryOut} from '../src/laundry.js';
import {flues,plumes,draught} from '../src/hearths.js';

const summer={day:219,temp:23,sky:[0,0,0,0]},winter={...summer,temp:-10,day:10};
assert(laundryOut(summer,8));
assert(!laundryOut(summer,21));
assert(!laundryOut(winter,10));
assert(!laundryOut({...summer,sky:[.7,.5,0,0]},10));
assert(!laundryOut({...summer,temp:-2},10));
for(const d of drains) {
  const t=d.length/2,x=d.x+t*d.u,z=d.z+t*d.v;
  assert(cut(x,z)>.22);
  assert.equal(cut(x+d.v*1.4,z-d.u*1.4),0);
}
for(let i=1;i<highRoad.length;i++) {
  const [x,z]=highRoad[i-1],[u,v]=highRoad[i];
  for(let k=0;k<100;k++) assert.equal(cut(x+(u-x)*k/100,z+(v-z)*k/100),0);
}
const walk=new Uint8Array(1024**2).fill(73),mask=wearMask(walk,1024);
let wheels=0,feet=0;
for(let i=0;i<walk.length;i++) {
  assert.equal(mask[i*2],73);
  if(mask[i*2+1]>195) wheels++;
  if(mask[i*2+1]<60) feet++;
}
assert(wheels>2000 && feet>500);
// The eastern half of the mask covers the three farmyards and cottage walks.
function yardMark(x,z) {
  const i=Math.floor(1024*(.5+.5*(x+370)/659)),j=Math.floor(1024*(z+784)/767);
  return mask[2*(j*1024+i)+1];
}
// The loading run now passes both roadside stages. The threshing lane
// turns clear of the ricks, and the cooperage has its own short approach.
for(const [x,z] of [
  [-91,-615],[-90.6,-623],[-90.6,-633],
  [-178,-587],[-169,-588],[-161,-587.7],[-175,-539],
  [-229,-589],[-229,-636],[-218,-626]
]) assert.ok(yardMark(x,z)>190,'Missing wheel marks at '+[x,z]);
for(const [x,z] of [[-84,-622],[-175,-571],[-161,-590]])
  assert.equal(yardMark(x,z),128,'Superseded cart track at '+[x,z]);
for(const [x,z] of [[-330,-490],[-333,-524],[-330,-592]]) assert.ok(yardMark(x,z)<75);
assert.equal(yardMark(173,-275),128,'No farmyard tracks in the eastern meadow');
// Tyres at all three coach gates and the softer tracks to the horse boxes.
for(const [x,z] of [[100,-135],[99,-149],[97,-119]]) assert.ok(yardMark(x+65,z)>190);
for(const [x,z] of [[77,-94],[78,-121],[76,-131],[77,-150]]) assert.ok(yardMark(x+65,z)<75);
buildPark();
for(const use of ['forge','house','bake','range','wash','inn']) {
  const f=[...flues.values()].find(f=>f.use===use);
  assert(f,use);
  assert(draught(f,7,summer)>draught(f,1,summer) || use==='forge');
  if(use==='house') assert(draught(f,15,winter)>draught(f,15,summer));
}
const smoke=plumes();
assert(smoke.collect(-660,-160,()=>true,12,summer)>2);
assert.equal(smoke.collect(-660,-160,()=>false,12,summer),0);
assert.equal(smoke.collect(1870,1200,()=>true,12,summer),0);
for(const [x,z] of [...domesticLots,...innYardLots]) {
  assert(!canStand(x,z) && !canStand(x,z,true));
}
for(const kind of ['wood','line','bed','run','midden','produce','milk','barrow','tack','sacks'])
  assert(stations.some(s=>s[0]===kind),kind);
for(const mounted of [false,true]) for(let i=6.5;i<21;i+=.25)
  assert(canStand(...world(0,i),mounted),'inn entrance at '+i);
console.log(flues.size,'flues,',domesticLots.length,'domestic groups. Road wear, drainage, inn access and washing passed.');
