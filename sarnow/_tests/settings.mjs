import assert from 'node:assert/strict';
import {COATS} from '../src/coats.js';
import {preferences,parsePreferences} from '../src/preferences.js';

assert.deepEqual(COATS.map(c=>c.id),['bay','chestnut','black','grey','palomino']);
assert.equal(new Set(COATS.map(c=>c.stableName)).size,COATS.length);
for(const c of COATS) {
  assert.ok(c.stableName.trim());
  assert.equal(c.mane.length,5);
  for(const rgb of [c.body,c.crest,c.face,c.muzzle,c.tip,...c.mane])
    assert.ok(Number.isInteger(rgb) && rgb>=0 && rgb<=0xffffff);
  assert.equal(parsePreferences(JSON.stringify({coat:c.id})).coat,c.id);
}

for(const t of [null,'not JSON','null','{}','{"coat":"other","pads":"no","followRoads":"false","fov":-1,"sensitivity":99}'])
  assert.deepEqual(parsePreferences(t),{});
assert.deepEqual(parsePreferences('{"fov":180,"minimap":false,"hints":true,"coat":"grey","__proto__":1}'),
  {minimap:false,hints:true,coat:'grey'});

assert.deepEqual(parsePreferences('{"mapSize":"compact","mapOrientation":"heading"}'),{mapSize:'compact',mapOrientation:'heading'});
assert.deepEqual(parsePreferences('{"mapSize":"invalid","mapOrientation":"invalid"}'),{});
const store=new Map();
globalThis.localStorage={
  getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)
};
const system={matches:false};
const prefs=preferences(true,system);
assert.equal(prefs.current().pads,true);
assert.equal(prefs.current().swipeLook,true);
assert.deepEqual(parsePreferences('{"swipeLook":"on"}'),{});
prefs.set('swipeLook',false);
assert.equal(preferences(true,system).current().swipeLook,false);
prefs.reset();
assert.equal(prefs.current().renderStats,false);
assert.deepEqual(parsePreferences('{"renderStats":"false"}'),{});
assert.equal(prefs.current().birdCalls,true);
prefs.set('birdCalls',false);
prefs.set('renderStats',true);
assert.equal(prefs.current().lockResolution,false);
prefs.set('lockResolution',true);
assert.equal(prefs.current().followRoads,true);
prefs.set('coat','grey');
prefs.set('sensitivity',140);
assert.equal(preferences(false,system).current().followRoads,true);
prefs.set('followRoads',false);
system.matches=true;
assert.equal(prefs.current().reducedMotion,true);
prefs.set('reducedMotion',false);
const restored=preferences(false,system);
assert.deepEqual(restored.current(),{detail:'basic',minimap:true,mapElevation:false,mapSize:'standard',mapOrientation:'auto',pads:false,swipeLook:false,hints:true,birdCalls:false,renderStats:true,lockResolution:true,thirdPerson:false,followRoads:false,reducedMotion:false,
  coat:'grey',fov:57,sensitivity:140});
restored.set('detail','detailed');
assert.equal(preferences(true,system).current().detail,'detailed');
assert.deepEqual(parsePreferences('{"detail":"max"}'),{detail:'max'});
restored.reset();
assert.equal(restored.current().detail,'basic');
assert.equal(store.size,0);
assert.equal(restored.current().renderStats,false);
assert.equal(restored.current().reducedMotion,true);
assert.equal(restored.current().followRoads,true);
assert.equal(restored.current().coat,'bay');
Object.defineProperty(globalThis,'localStorage',{get(){ throw Error('Storage unavailable'); }});
const privateVisit=preferences(true,system);
privateVisit.set('coat','black');
assert.equal(privateVisit.current().coat,'black');
privateVisit.reset();
assert.equal(privateVisit.current().coat,'bay');
console.log('Coats, settings, device defaults, invalid and unavailable storage passed.');