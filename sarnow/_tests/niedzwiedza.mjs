import assert from 'node:assert/strict';
import test from 'node:test';
import {station,northVerge} from '../src/northVerge.js';
import {northLane} from '../src/northLane.js';
import {canStand,terrain} from '../src/estate.js';
import {villages,districtBuildings} from '../src/districtVillages.js';
import {localMesh} from '../src/mesh.js';
import {valleyRoads} from '../src/valleyPlan.js';

test('Niedźwiedza farm wings have mapped foundations and accessible courts',()=>{
  const wings=villages.find(v=>v.slug==='niedzwiedza').lots.filter(p=>['byre','granary'].includes(p[4]));
  for(const kind of ['byre','granary'])assert.equal(wings.filter(p=>p[4]===kind).length,3);
  for(const [x,z,w,d,kind,side] of wings){
    assert.ok(districtBuildings.some(([a,b])=>a===x&&b===z));
    assert.ok(!canStand(x,z));
    const door=kind==="byre"?-1.42:0;
    for(const step of [1,2,3])
      assert.ok(canStand(x+(w<d?side*(w/2+step):door),z+(w>d?side*(d/2+step):door)));
  }
});
test('The lane is open in both directions up to the monastery fork',()=>{
  const [line]=valleyRoads[3];
  let distance=0;
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i];
    distance+=Math.hypot(x-line[i-1][0],z-line[i-1][1]);
    if(x===-1450&&z===-1150)break;
  }
  assert.ok(distance>1200&&distance<1400);
  for(const side of [-1,0,1])for(let i=0;i<=Math.ceil(distance);i++){
    const [x,z]=station(Math.min(i,distance),side);
    assert.ok(canStand(x,z,true),[x,z]);
  }
  const [x,z]=station(986,5.8);
  assert.ok(!canStand(x,z));
});
test('New lane geometry stays within the roadside budget',()=>{
  const {count,xyz}=localMesh(()=>{northLane(terrain);northVerge(terrain)}).data;
  console.log('Roadside triangles',count/3);
  assert.ok(count>0&&count<7000*3);
  for(let i=0;i<count*5;i+=5)assert.ok(Number.isFinite(xyz[i]+xyz[i+1]+xyz[i+2]));
});

test('Church gateway and timber loading gap stay open beside solid fixtures',()=>{
  const [x,z]=villages[0].lots[0];
  assert.ok(!canStand(x+3.55,z+12.8));
  for(let i=11;i<=18;i++)for(const offset of [-1,0,1])assert.ok(canStand(x+offset,z+i));
  for(const m of [1126,1136]){
    const [a,b]=station(m,-5.86);
    assert.ok(!canStand(a,b));
    const [u,v]=station(m,-4);
    assert.ok(canStand(u,v));
  }
  const [u,v]=station(1131,-5.86);
  assert.ok(canStand(u,v));
});
