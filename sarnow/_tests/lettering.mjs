import assert from 'node:assert/strict';
import {localMesh} from '../src/mesh.js';
import {inscription} from '../src/lettering.js';
import {buildBelweder} from '../src/belweder.js';
import {BELWEDER} from '../src/hillPlan.js';

function face(word) {
  const {xyz,count}=localMesh(()=>inscription(word,(x,y)=>[x,y,0],0)).data;
  const xs=[],ys=[];
  for(let i=0;i<count;i++) {
    xs.push(xyz[i*5]); ys.push(xyz[i*5+1]);
  }
  assert(xs.every(Number.isFinite) && ys.every(Number.isFinite));
  return {count,width:Math.max(...xs)-Math.min(...xs),top:Math.max(...ys),foot:Math.min(...ys)};
}
assert(face('IIII').width<face('MMMM').width*.5);
assert(face('Q').foot<-.5 && face('Ę').foot<-.5 && face('Ś').top>10);
assert(face('Ł').count>face('L').count);
assert(face('O').count>=16*6);

// Recover the stone's front plane in its own frame. Keep the wording
// within the taper and verify the Q's tail starts the first line, on
// the reader's left. Check the brass and memorial together for cost.
const {x,z,y,yaw}=BELWEDER,c=Math.cos(yaw),s=Math.sin(yaw);
const {xyz,bytes,count}=localMesh(buildBelweder).data;
assert(count/3<13000);
let tails=0,letters=0;
for(let i=0;i<count;i++) {
  const p=20*i+16,col=bytes[p]*65536+bytes[p+1]*256+bytes[p+2];
  if(col!==0x433d30 && col!==0x695535) continue;
  const dx=xyz[5*i]-x,dz=xyz[5*i+2]-z,h=xyz[5*i+1]-y-.04;
  const u=dx*c+dz*s+3.06,v=dz*c-dx*s-1.6;
  const right=u*Math.cos(-1.26)+v*Math.sin(-1.26);
  const front=v*Math.cos(-1.26)-u*Math.sin(-1.26);
  const half=.324-(h-.377)*.09/1.078;
  assert(Math.abs(half+.0017-front)<.0001 && Math.abs(right)<half-.01);
  if(h>.975 && h<.984) {assert(right<-.12);tails++;}
  letters++;
}
assert(letters>1000 && tails>0);
console.log('Roman capitals, Polish diacritics, obelisk orientation, margins and geometry budget passed.');
