import test from 'node:test';
import assert from 'node:assert/strict';
import {canStand,ground,terrain} from '../src/estate.js';
import {gardenWear} from '../src/gardenWear.js';

test('walk the raised beds on both banks and retain solid obstacles',()=>{
  for(const s of [-1,1]){
    for(const [x,z] of [[28,35],[65,65],[34,90],[17,128],[25,121],[17,169]]){
      assert.ok(canStand(s*x,z));
      assert.ok(!canStand(s*x,z,true));
      assert.ok(Math.abs(ground(s*x,z)-terrain(s*x,z)-.125)<1e-6);
    }
    for(const [x,z] of [[34,54],[34,128],[54,36],[48.95,45],[33,100]])
      assert.ok(!canStand(s*x,z));
  }
});
function walk(w,clock,x=17,enabled=true,extra={}){
  for(let i=0;i<=40;i++)w.update({x,z:126+i*.1,...extra},clock,enabled,.05);
}
test('individual steps fade in estate time, repeated steps last longer',()=>{
  const clock={weather:{lunarDay:184},minutes:1400,dateEdits:0},w=gardenWear();
  walk(w,clock);
  const initial=w.sample(17,128);
  assert.ok(initial>.2&&w.sample(18,128)===0);
  assert.ok(w.width<10&&w.height<24);
  w.uploaded();
  const rev=w.revision;
  w.update({x:17,z:130},clock,true,.1);
  assert.equal(rev,w.revision);
  clock.weather.lunarDay++;clock.minutes=80;
  w.update({x:0,z:0},clock,false,.1);
  assert.ok(w.sample(17,128)<initial);
  walk(w,clock);walk(w,clock);
  assert.ok(w.sample(17,128)>initial);
  clock.minutes+=280;
  w.update({x:0,z:0},clock,false,.1);
  assert.ok(w.active);
  clock.minutes+=230;
  w.update({x:0,z:0},clock,false,.1);
  assert.ok(!w.active&&w.data.every(n=>!n));
});
test('survey, riding, path travel and jumps between views leave no track',()=>{
  const w=gardenWear(),clock={weather:{},day:200,minutes:0,dateEdits:0};
  walk(w,clock,17,false);walk(w,clock,17,true,{mounted:true});walk(w,clock,0);
  w.update({x:17,z:128},clock,true,.05);
  assert.equal(w.active,false);
  walk(w,clock);
  assert.ok(w.active);
  clock.dateEdits++;
  w.update({x:17,z:130},clock,true,.05);
  assert.ok(!w.active);
});
