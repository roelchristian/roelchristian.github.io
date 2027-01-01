import {test} from 'node:test';
import assert from 'node:assert/strict';
import {firePlan,fireBlocked} from '../src/firePlan.js';
import {fireView} from '../src/fireView.js';
import {firing} from '../src/firing.js';
import {flues,plumes} from '../src/hearths.js';

const ground=()=>22;
const {fires}=firePlan(ground);
const frost={day:12,temp:-8},summer={day:186,temp:24};
test('household hours, wet weather, summer kitchens and reserved apartments',()=>{
  const at=(use,h,w=frost)=>firing({use,kind:'open',seed:.5},h,w);
  assert.ok(at('library',11)>at('saloon',11));
  assert.ok(at('saloon',16)>at('dining',16));
  assert.ok(at('dining',19)>0 && at('guest',19)===0);
  assert.ok(at('bake',6,summer)>0 && at('saloon',16,summer)===0);
  assert.ok(at('study',10,{temp:16,sky:[1,.9,0]})>at('study',10,{temp:16}));
  assert.equal(at('riding',23),0);
});
test('all fires have valid outlets and the grate and plume agree',()=>{
  for(const f of fires){
    assert.ok([f.x,f.y,f.z,...f.flue].every(Number.isFinite));
    assert.ok(flues.get(f.flue[0]+','+f.flue[2]).sources.has(f));
  }
  const f=fires.find(f=>f.use==='saloon' && f.kind==='open');
  const [x,,z]=f.flue,smoke=plumes();
  const seen=a=>a.x===x && a.z===z;
  assert.equal(smoke.collect(x,z,seen,17,frost),1);
  assert.equal(smoke.data[3],firing(f,17,frost));
  assert.equal(smoke.collect(x,z,seen,17,summer),0);
  const c={inPalace:true,y:f.y+1.6};
  assert.ok(fireBlocked(c,f.x+.3*f.dx,f.z+.3*f.dz,ground));
  assert.ok(!fireBlocked(c,f.x+1.5*f.dx,f.z+1.5*f.dz,ground));
});
test('near and basic models remain finite, bounded and still when paused',()=>{
  let live=0,peak=0;
  const v=fireView(ground,b=>{
    const {xyz,count}=b.data;
    for(let i=0;i<count*5;i+=5) assert.ok(Number.isFinite(xyz[i]+xyz[i+1]+xyz[i+2]));
    peak=Math.max(peak,live+=count*20);
    return b;
  },b=>live-=b.data.count*20);
  for(const detailed of [false,true])for(const f of fires){
    if(f.kind==='insert')continue;
    const c={x:f.x+2*f.dx,y:f.y+1.6,z:f.z+2*f.dz,inPalace:f.palace,service:f.service,inSee:f.see,detailed};
    let n=0;
    v.paint(c,b=>b===f.bounds,18,frost,1,true,(b,m)=>{
      assert.ok(b.data.count && (!m || m.every(Number.isFinite)));
      n++;
    });
    assert.ok(n || f.kind==='grate');
    assert.ok(!v.due(true,1));
  }
  assert.ok(peak<2600000);
});
test('a visible winter fire animates without moving a paused or summer view',()=>{
  const v=fireView(ground,b=>b,()=>{});
  const f=fires.find(f=>f.use==='family' && f.kind==='open');
  const c={x:f.x+2*f.dx,y:f.y+1.6,z:f.z+2*f.dz,inPalace:true};
  const sample=(weather,t)=>{
    let shape;
    v.paint(c,b=>b===f.bounds,16,weather,t,false,(b,m)=>{if(m)shape=b;});
    return shape;
  };
  const a=sample(frost,0);
  assert.ok(a && v.due(false,.09) && !v.due(true,1));
  assert.notEqual(a,sample(frost,.1));
  assert.ok(sample(summer,.1) && !v.due(false,1));
});
