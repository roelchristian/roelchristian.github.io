import assert from 'node:assert/strict';
import {daylight,estateClock} from '../src/daylight.js';
import {sunPath} from '../src/seasons.js';

for(const date of ['03-21','06-21','09-23','12-21']) {
  for(const view of ['sunrise','sunset']) {
    let now=0;
    const query='date='+date+'&view='+view;
    const clock=estateClock(new URLSearchParams(query+'&lapse=300'),()=>now);
    const {rise,set}=sunPath(clock.day);
    const start=view==='sunrise'?rise-22:set-54;
    assert.equal(clock.minutes,start);
    now+=1500;
    assert.equal(clock.tick(),start+7.5);
    const held=estateClock(new URLSearchParams(query+'&time=18:10&lapse=0'),()=>now);
    now+=9000;
    assert.equal(held.tick(),1090);
  }
}

for(let day=1;day<=365;day++) {
  const {rise,set}=sunPath(day);
  const dawn=daylight(rise,day),dusk=daylight(set,day);
  assert.ok(dawn.solar[2]<0 && dusk.solar[2]>0);
  assert.ok(dawn.ambient[2]>dusk.ambient[2] && dawn.ambient[0]<dusk.ambient[0]);
  assert.equal(daylight(720,day).sunBand[0],0);
  assert.equal(daylight(0,day).sunBand[2],0);
  for(const t of [rise,set]) {
    const clear=daylight(t,day);
    assert.ok(clear.sunBand[0]>.007 && clear.sunBand[0]<.01);
    assert.ok(daylight(t,day,{fog:.85}).sunBand[3]<.3);
    assert.equal(daylight(t,day,{sky:[1,0,0,0]}).sunBand[3],0);
    // The direction used for shadows changes at the horizon. The light
    // itself must fade continuously, including during fractional minutes.
    let last;
    for(let i=-24;i<=24;i++) {
      const {ambient,beam,sunBand,solar}=daylight(t+i/4,day);
      assert.ok(sunBand.every(v=>v>=0 && v<=1));
      const sample=[...ambient,...beam,...sunBand,...solar];
      if(last) assert.ok(sample.every((v,k)=>Math.abs(v-last[k])<.01));
      last=sample;
    }
  }
}
