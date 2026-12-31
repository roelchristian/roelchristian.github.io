import test from 'node:test';
import assert from 'node:assert/strict';
import {travelModes} from '../src/travelModes.js';
import {carriagePoint,stages} from '../src/carriage.js';
import {setLanguage} from '../src/i18n.js';

test('travel menu switches in place, exposes only applicable paces and routes to a stop',t=>{
  const previous=globalThis.document, nodes=new Map();
  const element=()=>({
    children:[],append(b){this.children.push(b)},setAttribute(k,v){this[k]=v},
    focus(){},click(){if(!this.disabled)this.onclick()},
    querySelector(k){return this[k]??=element()}
  });
  const get=k=>{
    if(!nodes.has(k)) nodes.set(k,element());
    return nodes.get(k);
  };
  const doc=globalThis.document=Object.assign(new EventTarget(),{
    getElementById:get,createElement:element,documentElement:{}
  });
  t.after(()=>{setLanguage('en');globalThis.document=previous});
  let routes=0,atStop=false,chosen=false;
  doc.addEventListener('openplanner',e=>{assert.equal(e.detail.mode,'coach');routes++});
  const camera={...carriagePoint(stages[1]-100,1),mounted:false};
  const ride={click(){camera.mounted=!camera.mounted}};
  const state={footPace:1,horsePace:0};
  const pads={paces:()=>state,restorePaces:p=>Object.assign(state,p)};
  const coach={available:()=>atStop,choose:()=>chosen=atStop,cancel:()=>chosen=false,exit:()=>camera.carriage=null};
  const menu=travelModes(camera,coach,pads,ride,()=>({indoors:camera.inPalace}),()=>{});
  const bar=get('travel-paces'),horse=get('travel-horse'),foot=get('travel-foot');
  const open=()=>{menu.toggle();assert.ok(menu.open())};
  open();
  assert.equal(foot['aria-pressed'],'true');
  assert.equal(bar.children.length,5);
  bar.children[2].click();
  assert.equal(state.footPace,2);
  open();horse.click();
  assert.equal(camera.mounted,true);
  open();
  assert.deepEqual(bar.children.filter(b=>!b.hidden).map(b=>b.textContent),['Walk','Trot','Canter','Gallop']);
  bar.children[0].click();assert.equal(state.horsePace,3);open();bar.children[2].click();
  assert.deepEqual(state,{footPace:2,horsePace:1});
  open();get('travel-coach').click();
  assert.equal(routes,1);
  assert.equal(chosen,false);
  atStop=true;
  open();get('travel-coach').click();
  assert.equal(chosen,true);
  camera.carriage={};camera.mounted=false;
  open();
  assert.ok(bar.hidden);
  assert.equal(get('travel-coach')['aria-pressed'],'true');
  foot.click();
  assert.equal(camera.carriage,null);
  ride.disabled=true;camera.inPalace=true;
  open();
  assert.ok(horse.disabled && get('travel-coach').disabled);
  setLanguage('pl');
  assert.equal(get('travel-toggle').span.textContent,'Pieszo');
  setLanguage('de');
  assert.equal(get('travel-toggle').span.textContent,'Zu Fuß');
});
