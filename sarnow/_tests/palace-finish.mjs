import assert from 'node:assert/strict';
import {localMesh} from '../src/mesh.js';
import {buildPalace} from '../src/palace.js';
import {buildEsplanade} from '../src/esplanade.js';
import {collectExteriors,ornamentBudget} from '../src/exteriorDetail.js';
import {wallWeather,width,height,recordOpening,clearOpenings} from '../src/palaceWeather.js';
import {palaceFloor} from '../src/palaceThresholds.js';

// An upper window must shade its own jamb without spilling into a lower
// bay of the next elevation. Push one opening right up to the sheet edge.
clearOpenings();
recordOpening((u,v,t)=>[u,v,-24.5-t],63.7,12.44,.71,13.84,0);
const strip=wallWeather();
assert.equal(strip.length,1536*1344);
assert(strip.subarray(170*width,206*width).some(x=>x>60));
assert(!strip.subarray(224*width).some(Boolean));
for(let i=0;i<224;i++)assert(!strip.subarray(i*width,i*width+16).some(Boolean));

let base;
const cells=collectExteriors(()=>{base=localMesh(buildPalace).data});
const mask=wallWeather();
for(let i=0;i<6;i++){
  const offset=width*height*i/6;
  assert(mask.subarray(offset+171*width,offset+199*width).some(x=>x>45));
}
let lime=0,slates=0;
for(let i=0;i<base.count;i+=3) {
  const h=base.xyz[5*i+1]-palaceFloor;
  const k=base.bytes[20*i+19],ny=Math.abs(new Int8Array(base.bytes.buffer,20*i+13,1)[0])/127;
  if(k===12 && h>11.79) lime++;
  if(k===11 && h>11.79 && ny>.26 && ny<.49)slates++;
}
assert(lime>=20 && slates>=30);
// Apply the same two geometry budgets as the palace build test.
const terrace=localMesh(buildEsplanade).data.count/3;
assert(terrace<20000 && base.count/3-terrace<110000);
let close=0,finish=0;
for(const cell of cells){
  const parts=localMesh(()=>cell.parts.forEach(f=>f())).data;
  const extra=localMesh(()=>cell.finish.forEach(f=>f())).data;
  close+=parts.count/3;finish+=extra.count/3;
  for(const data of [parts,extra]) for(let i=0;i<data.count;i+=3){
    const k=20*i;
    assert(data.bytes[k+12]||data.bytes[k+13]||data.bytes[k+14]);
  }
}
assert((close+finish)*60<ornamentBudget(false).bytes/3);
console.log({basic:base.count/3,cells:cells.length,close,finish,lime,slates});
