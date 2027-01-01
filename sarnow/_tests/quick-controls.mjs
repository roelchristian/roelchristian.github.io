import {test} from 'node:test';
import assert from 'node:assert/strict';
import {estateClock} from '../src/daylight.js';
import {timeControls} from '../src/timeControls.js';
import {setLanguage} from '../src/i18n.js';

test('toolbar, clock and sky picker share one clock and refresh translated states',t=>{
  const original=globalThis.document,option=globalThis.Option;
  const nodes=new Map();
  function el(id) {
    if(!nodes.has(id)) nodes.set(id,{
      hidden:true,dataset:{},style:{setProperty(){}},children:[{},{}],lastElementChild:{},firstElementChild:{},
      classList:{toggle(key,value){this[key]=value;}},
      setAttribute(key,value){this[key]=String(value);},
      add(){},append(button){this.children.push(button);},replaceChildren(){},insertAdjacentHTML(){},
      querySelector:key=>el(id+' '+key),querySelectorAll:()=>[]
    });
    return nodes.get(id);
  }
  globalThis.document=Object.assign(new EventTarget(),{
    documentElement:{lang:'en'},getElementById:el,querySelector:el,querySelectorAll:()=>[],createElement:()=>el(Symbol())
  });
  globalThis.Option=class {};
  t.after(()=>{setLanguage('en');globalThis.document=original;globalThis.Option=option;});
  el('weather-mode').children=[];
  const clock=estateClock(new URLSearchParams('lapse=900&weather=clear&time=12:00'),()=>0);
  const refresh=timeControls(clock,()=>{});
  const lapse=el('quick-lapse'),sky=el('quick-weather');
  assert(!lapse.hidden && !sky.hidden);
  assert.equal(lapse.querySelector('span').textContent,'900×');
  lapse.onclick();
  assert.equal(clock.running,false);
  assert.equal(el('time-lapse')['aria-checked'],'false');
  el('time-lapse').onclick();
  assert.equal(lapse['aria-checked'],'true');
  assert.equal(clock.speed,900);
  clock.setMinutes(960);
  clock.setSpeed(300);
  refresh();
  assert.equal(lapse['aria-checked'],'false');
  assert.equal(lapse.querySelector('span').textContent,'300×');
  const choose=key=>el('weather-mode').children.find(b=>b.dataset.mode===key).onclick();
  choose('storm');
  assert.equal(clock.weatherMode,'storm');
  assert.equal(sky.innerHTML,el('air-sky').innerHTML);
  assert.equal(sky.classList['fixed-sky'],true);
  setLanguage('pl');
  assert.match(sky.title,/Pogoda/);
  assert.match(lapse.title,/Wznów/);
  choose('auto');
  assert.equal(sky.classList['fixed-sky'],false);
  assert.equal(clock.running,false);
});
