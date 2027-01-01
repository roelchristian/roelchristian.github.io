import test from 'node:test';
import assert from 'node:assert/strict';
import {jozefModel,globeY} from '../src/jozefWalk.js';
import {handLampPower} from '../src/walkerLight.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import {crypt,vault} from '../src/churchPlan.js';

test('twilight fades the flame and underground rooms keep it lit at noon',()=>{
  const day={dusk:0},outside={walker:{floor:0}};
  assert.equal(handLampPower(outside,day),0);
  assert.equal(handLampPower(outside,{dusk:1}),1);
  const dusk=handLampPower(outside,{dusk:.53});
  assert.ok(dusk>0 && dusk<1);
  for(const parish of [crypt,vault]) assert.equal(handLampPower({...outside,parish},day),1);
  for(const floor of [palaceFloor,palaceFloor-4])
    assert.equal(handLampPower({inPalace:true,walker:{floor}},day),Number(floor<palaceFloor));
});

test('the lamp follows the right cuff without a new draw or per-stride uploads',()=>{
  let uploads=0;
  const model=jozefModel(()=>uploads++,()=>{});
  for(const detail of [false,true]) for(const winterCoat of [false,true]){
    let warmed;
    for(let i=0;i<=48;i++){
      const pose={phase:i*.3,time:i*.07,amount:1,turn:.45,x:0,z:0,floor:0,heading:i*.13,
        pace:i<24?1.35:8.5,winterCoat,handLamp:i!==0};
      let cuff,lamp,count=0;
      model(pose,detail,(m,id)=>{
        count++;
        if(id===6) cuff=[...m];
        if(id===12) lamp=[...m];
      },()=>{});
      assert.ok(count<=20);
      if(!i){assert.equal(lamp,undefined);continue;}
      if(i===1) warmed=uploads;
      assert.equal(uploads,warmed);
      for(let j=0;j<3;j++)
        assert.ok(Math.abs(cuff[12+j]-.265*cuff[4+j]-lamp[12+j])<1e-5);
      assert.ok(lamp[5]>.99 && lamp[13]+globeY*lamp[5]>.45);
    }
  }
});
