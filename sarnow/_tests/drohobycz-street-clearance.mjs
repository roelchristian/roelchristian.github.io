import test from 'node:test';
import assert from 'node:assert/strict';
import {townViews,townRoads,townBlocked,townLots,streetFurniture} from '../src/drohobyczPlan.js';
import {regionClear,roadX} from '../src/regionPlan.js';

test('Drohobycz stops, belfry passage and station road stay accessible',()=>{
  for(const {slug,x,z} of townViews)assert.ok(!townBlocked(x,z,true)&&regionClear(x,z),slug);
  for(let e=10425;e<=10460;e+=.25)assert.ok(!townBlocked(4318,-e,true));
  for(let e=9910;e<12650;e+=.5)assert.ok(!townBlocked(roadX(-e),-e,true));
});
test('Drohobycz streets leave room to ride on either side of the centre line',()=>{
  for(const [line] of townRoads)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],u=a-x,v=b-z,len=Math.hypot(u,v);
    for(let t=0;t<len;t+=.5)for(const side of [-1,0,1]){
      const p=x+(u*t+v*side)/len,q=z+(v*t-u*side)/len;
      assert.ok(!townBlocked(p,q,true)&&regionClear(p,q),'Obstruction near '+p+', '+q);
    }
  }
});
test('Drohobycz building footprints and street furniture do not overlap',()=>{
  const lots=[...townLots,...streetFurniture].filter(b=>!b.compound);
  for(let i=1;i<lots.length;i++)for(let j=0;j<i;j++){
    const a=lots[i],b=lots[j];
    if(Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.z-b.z)<(a.d+b.d)/2)
      assert.fail(a.kind+' overlaps '+b.kind+' near '+a.x+', '+a.z);
  }
});

test('The school arch and refinery gate open into their yards',()=>{
  for(const [start,end,z] of [[4494,4535,-10487],[4182,4380,-12416]]){
    for(let x=start;x<=end;x+=.25)for(const offset of [-1,0,1]){
      assert.ok(!townBlocked(x,z+offset,true),'Passage blocked near '+x);
    }
  }
  for(const [x,z] of [[4525,-10483],[4525,-10492],[4211,-12422],[4211,-12410]])
    assert.ok(townBlocked(x,z,false));
});

import {rynekCarts,setMarketDay,marketBlocked} from '../src/market.js';
import {canStand} from '../src/estate.js';

test('The town hall stands south-west of centre, the houses face inwards and the floor stays open',()=>{
  const hall=townLots.find(b=>b.kind==='hall');
  assert.ok(hall.x>4380&&hall.z> -10550);
  for(const b of townLots.filter(b=>b.kind==='house')){
    assert.ok(Math.abs(b.x-4380)>=63+b.w/2||Math.abs(b.z+10550)>=60+b.d/2);
    if(b.rynek)assert.ok((b.turned?b.z+10550:b.x-4380)*b.face<0);
  }
});

test('Monday standings are separate from the village market and leave the carriage road clear',()=>{
  try{
    for(const day of [5,6,8,12]){
      setMarketDay(day);
      for(const [x,z,,,a] of rynekCarts){
        const monday=day===5||day===12;
        assert.equal(canStand(x,z),!monday);
        assert.equal(marketBlocked(x+2.95*Math.sin(a),z-2.95*Math.cos(a)),monday);
      }
      for(let e=10490;e<10610;e+=.25)for(const offset of [-3,0,3])
        assert.ok(canStand(roadX(-e)+offset,-e,true));
      for(const v of townViews)assert.ok(canStand(v.x,v.z));
    }
    const [x,z]=rynekCarts[0];
    setMarketDay(5,{x,z});
    assert.ok(canStand(x,z));
  }finally{setMarketDay(1)}
});

test('The station road loses its upper floors before the open fields',()=>{
  const fronts=townLots.filter(b=>b.kind==='house'&&!b.back&&-b.z>=11020);
  const fields=fronts.filter(b=>-b.z>=11540&&-b.z<12280);
  assert.ok(fields.length>=8&&fields.length<fronts.length/4);
  assert.ok(fields.every(b=>b.levels===1&&b.home==='cottage'));
  assert.ok(fronts.every(b=>b.levels<=2));
  assert.ok(fronts.filter(b=>-b.z>=12280&&b.levels>1).every(b=>b.home==='shop'));
  const villas=fronts.filter(b=>b.home==='villa');
  assert.ok(villas.some(b=>b.levels===1)&&villas.some(b=>b.levels===2));
  for(const b of villas)assert.ok(Math.abs(b.x-roadX(b.z))-b.w/2>=19&&-b.z<11540);
  for(let e=11020;e<=12650;e+=.5)for(const side of [-1,1])
    assert.ok(!townBlocked(roadX(-e)+side*3.8,-e,true));
});

test('Church buttresses retain their outer faces and the three fence returns share corner posts',()=>{
  for(const side of [-1,1]){
    for(const [radius,e] of [[13,10410.36],[13.35,10433.5],[7.3,10449.82],[3.2,10453.8]]){
      const x=4291+side*radius;
      assert(townBlocked(x,-e,false));
      assert(townBlocked(x,-e,true));
    }
  }
  const fence=streetFurniture.filter(b=>b.kind==='church-fence');
  for(const [x,z] of [[4268,-10460],[4268,-10406],[4324,-10406]]){
    const rails=fence.filter(b=>b.w>b.d&&b.z===z&&Math.abs(b.x-x)===b.w/2);
    const returns=fence.filter(b=>b.x===x&&b.join&&Math.abs(b.z+b.join*(b.d/2+b.trim)-z)<1e-8);
    assert.equal(rails.length,1);
    assert.equal(returns.length,1);
    assert(townBlocked(x,z,false));
  }
});
