import assert from 'node:assert/strict';
import {setLandscape} from '../src/orientation.js';

const calls=[];
const doc=globalThis.document=new EventTarget();
doc.fullscreenEnabled=true;
const root=doc.documentElement={
  async requestFullscreen(){calls.push('enter');doc.fullscreenElement=root;}
};
doc.exitFullscreen=async()=>{calls.push('exit');doc.fullscreenElement=null;};
globalThis.screen={};
assert.equal(await setLandscape(true),false);
assert.deepEqual(calls,[]);

const orientation=screen.orientation={
  async lock(mode){calls.push(mode);},
  unlock(){calls.push('unlock');}
};
assert.equal(await setLandscape(true),true);
assert.equal(await setLandscape(true),true);
assert.equal(await setLandscape(false),true);
assert.deepEqual(calls.splice(0),['enter','landscape','unlock','exit']);

doc.fullscreenElement=root;
await setLandscape(true);
await setLandscape(false);
assert.deepEqual(calls.splice(0),['landscape','unlock']);

doc.fullscreenElement=null;
await setLandscape(true);
await doc.exitFullscreen();
doc.dispatchEvent(new Event('fullscreenchange'));
await root.requestFullscreen();
await setLandscape(false);
assert.equal(doc.fullscreenElement,root);
calls.length=0;

doc.fullscreenElement=null;
orientation.lock=async()=>{throw Error('Unsupported');};
assert.equal(await setLandscape(true),false);
assert.deepEqual(calls.splice(0),['enter','exit']);

doc.fullscreenEnabled=false;
let finish;
orientation.lock=()=>new Promise(resolve=>{finish=resolve;});
const request=setLandscape(true);
await setLandscape(false);
finish();
assert.equal(await request,false);
assert.deepEqual(calls,['unlock']);
console.log('Landscape lock, manual rotation fallback, cancellation and full-screen ownership passed.');
