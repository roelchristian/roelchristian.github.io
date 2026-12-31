import assert from 'node:assert/strict';
import {grotto,blockedFolly} from '../src/follies.js';
import {localMesh} from '../src/mesh.js';
import {terrain,views,canStand} from '../src/estate.js';
import {placeText} from '../src/placeText.js';

const view=views.find(v=>v.label==='Marian grotto');
assert.deepEqual(placeText[view.label],['Grota Matki Bożej','Mariengrotte']);
for(let z=view.z;z>=258;z-=.05) assert(canStand(-27,z));
assert(blockedFolly(-27,257.67));
const {data}=localMesh(grotto),foot=terrain(-27,258);
let lights=0,stars=0,prayer=0;
for(let i=0;i<data.count;i++){
  const [x,y,z]=data.xyz.subarray(5*i,5*i+3),tag=data.bytes[i*20+19];
  assert(Number.isFinite(x+y+z));
  if(tag===43 && z>256.6) lights++;
  if(tag===18 && Math.abs(x+27)<.5 && y>foot+3.2) stars++;
  if(tag===18 && Math.abs(z-256.87)<.001 && y>foot+1.29 && y<foot+1.5) prayer++;
}
assert(lights && stars && prayer);

import {kneeler,datum,rock,flame,votives} from '../src/grottoCraft.js';
assert(Math.abs(foot-datum)<.001,'The five flames must follow the spring level');
assert.equal(canStand(kneeler.x,kneeler.z),false);
assert.equal(canStand(kneeler.x,kneeler.z,true),false);
assert(canStand(kneeler.x,kneeler.z+.81));
const finds=votives.map(()=>false);
let ivy=0, limestone=0;
for(let i=0;i<data.count;i++){
  const [x,y,z]=data.xyz.subarray(5*i,5*i+3),tag=data.bytes[i*20+19];
  if(tag===rock) limestone++;
  if(tag===69 && y>foot+2 && z>257.5) ivy++;
  if(tag===flame){
    const k=votives.findIndex(([u,h,v])=>Math.hypot(x+27-u,y-foot-h-.154,z-255-v)<.032);
    assert(k>=0,'Flame separated from light source');
    finds[k]=true;
  }
}
assert(finds.length===5 && finds.every(Boolean));
assert(ivy>0 && limestone>0);
