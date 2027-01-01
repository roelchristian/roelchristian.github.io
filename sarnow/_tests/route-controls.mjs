import assert from 'node:assert/strict';
import test from 'node:test';
import {routeControls,canGuide} from '../src/routeControls.js';
import {setLanguage} from '../src/i18n.js';

function controls() {
  const node=()=>({dataset:{},setAttribute(k,v){this[k]=v;}});
  const follow=node(),auto=node(),hold=node(),group=node();
  group.querySelectorAll=()=>[follow,auto];
  const actions=[];
  const sync=routeControls(group,hold,v=>actions.push(v),()=>actions.push('pause'));
  return {follow,auto,hold,group,sync,actions};
}
test('the map and the journey bar share labels, explicit mode choices and pause state',()=>{
  globalThis.document={documentElement:{lang:'en'},dispatchEvent(){}};
  const route={points:[[0,0],[20,0]],auto:false},camera={mapRoute:route};
  const panels=[controls(),controls()];
  for(const [lang,label] of [['en','Follow'],['pl','Prowadź'],['de','Folgen']]){
    setLanguage(lang);
    for(const p of panels) {
      route.paused=route.auto=false;
      p.sync(camera,route);
      assert.equal(p.follow.textContent,label);
      assert.equal(p.follow['aria-pressed'],'true');
      assert.equal(p.auto['aria-pressed'],'false');
      p.auto.onclick();
      p.hold.onclick();
      route.paused=route.auto=true;
      p.sync(camera,route);
      assert.equal(p.auto['aria-pressed'],'true');
      assert.equal(p.hold.dataset.paused,'true');
      p.follow.onclick();
      assert.deepEqual(p.actions.splice(0),[true,'pause',false]);
      p.sync(camera,null);
      assert.ok(p.hold.hidden && p.group.hidden);
    }
  }
  setLanguage('en');
});
test('guidance requires a usable route or a carriage',()=>{
  const route={points:[[0,0],[20,0]]};
  assert.ok(canGuide({},route));
  assert.ok(!canGuide({boat:{}},route));
  assert.ok(!canGuide({},{...route,via:'bearing'}));
  assert.ok(!canGuide({},{points:[[0,0]]}));
  const carriage={auto:true};
  assert.ok(canGuide({carriage},carriage));
});
