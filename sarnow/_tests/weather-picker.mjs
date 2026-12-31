import assert from 'node:assert/strict';
import {weatherModes} from '../src/weather.js';
import {weatherPicker} from '../src/weatherIcons.js';
import {setLanguage} from '../src/i18n.js';

const buttons=[],symbols=[{},{}],needle={style:{}};
globalThis.document=Object.assign(new EventTarget(),{
  documentElement:{lang:'en'},
  getElementById:()=>({append:button=>buttons.push(button)}),
  querySelectorAll:()=>symbols,
  querySelector:selector=>selector.endsWith('svg')?needle:{insertAdjacentHTML(){}},
  createElement:()=>({dataset:{},lastElementChild:{},setAttribute(key,value){this[key]=String(value);}})
});
let mode;
const picker=weatherPicker(weatherModes,value=>{mode=value;});
assert.equal(buttons.length,Object.keys(weatherModes).length);
assert.equal(new Set(buttons.map(b=>b.innerHTML)).size,buttons.length);
for(const button of buttons) {
  button.onclick();
  assert.equal(mode,button.dataset.mode);
  picker.show(mode,{condition:weatherModes[mode],windFrom:225});
  assert.equal(button['aria-pressed'],'true');
  assert.equal(buttons.filter(b=>b['aria-pressed']==='true').length,1);
  assert.ok(button.innerHTML.includes(symbols[0].innerHTML));
  assert.doesNotMatch(button.innerHTML,/undefined/);
}
picker.show('heavy',{condition:'Snowfall',windFrom:90});
assert.equal(needle.style.transform,'rotate(90deg)');
assert.ok(buttons.find(b=>b.dataset.mode==='snow').innerHTML.includes(symbols[1].innerHTML));
assert.equal(buttons.find(b=>b.dataset.mode==='heavy')['aria-pressed'],'true');
for(const lang of ['pl','de','en']) {
  setLanguage(lang);
  picker.translate();
  for(const b of buttons) {
    assert.ok(b.lastElementChild.textContent);
    assert.equal(b.title,b['aria-label']);
    if(lang!=='en') assert.notEqual(b.title,weatherModes[b.dataset.mode]);
  }
}

const reading={setAttribute(key,value){this[key]=value}};
const original=document.getElementById;
document.getElementById=id=>id==='air-sky'?reading:original(id);
const hud=weatherPicker(weatherModes,()=>{});
for(const mode of ['clear','partly','haze','heavy','storm','snow','fog','sleet']){
  const condition=weatherModes[mode];
  hud.show('auto',{condition},false);
  const day=reading.innerHTML;
  assert.equal(reading['aria-label'],condition);
  assert.doesNotMatch(day,/undefined/);
  hud.show('auto',{condition},true);
  assert.equal(day!==reading.innerHTML,['clear','partly','haze'].includes(mode));
}
hud.show('auto',{condition:'Severe frost',sky:[.1,0,0]},true);
const frostyNight=reading.innerHTML;
hud.show('clear',{condition:'Clear'},true);
assert.equal(reading.innerHTML,frostyNight);
setLanguage('pl');
hud.show('heavy',{condition:'Snowfall'});
assert.equal(reading.title,'Opady śniegu');
