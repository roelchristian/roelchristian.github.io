import assert from 'node:assert/strict';
import {face} from '../src/palace.js';
import {buildRoofs} from '../src/palaceRoofs.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import {localMesh} from '../src/mesh.js';

// Inspect the generated slate, not constants in the builder. Check the
// actual seam over the passage at both ends of each connecting range.
const {data}=localMesh(()=>buildRoofs(face));
const heights=new Float32Array(560*340);
const xAt=i=>(i-280)*.25+.125, zAt=j=>(j-325)*.25+.125;
for(let v=0;v<data.count;v+=3) {
  if(data.bytes[v*20+19]!==11) continue;
  const [x,y,z,,,a,b,c,,,d,e,f]=data.xyz.subarray(v*5,v*5+13);
  const det=(a-x)*(f-z)-(d-x)*(c-z);
  if(Math.abs(det)<1e-6) continue;
  const i0=Math.max(0,Math.floor(280+Math.min(x,a,d)*4));
  const j0=Math.max(0,Math.floor(325+Math.min(z,c,f)*4));
  for(let i=i0;i<560 && xAt(i)<=Math.max(x,a,d);i++) {
    for(let j=j0;j<340 && zAt(j)<=Math.max(z,c,f);j++) {
      const tx=xAt(i)-x,tz=zAt(j)-z;
      const u=(tx*(f-z)-tz*(d-x))/det, w=((a-x)*tz-(c-z)*tx)/det;
      if(u< -1e-6 || w< -1e-6 || u+w>1.000001) continue;
      heights[560*j+i]=Math.max(heights[560*j+i],y+u*(b-y)+w*(e-y)-palaceFloor);
    }
  }
}
const roof=(x,z)=>heights[560*(325+Math.floor(4*z))+280+Math.floor(4*x)];
for(const sign of [-1,1]) {
  const lake=roof(sign*59,-6.5), court=roof(sign*59,-70);
  // VI pairs the court and lake lanterns beneath a 25.60 m central ridge.
  assert.ok(Math.abs(roof(0,-21)-25.60)<.01);
  assert.ok(Math.abs(lake-court)<.01 && lake>24 && lake<24.6);
  for(const z of [-6.5,-70]){
    const h=offset=>roof(sign*(59+offset),z);
    assert.ok(h(2.5)>19.8 && h(2.5)<20.4,'copper shoulder below lantern');
    assert.ok(h(5)>17.4 && h(5)<19.2 && h(7)<15.5,'curved skirt and flared foot');
  }
  assert.ok(roof(sign*64,-6.5)<lake-4,'narrow lake crown');
  for(let s=0;s<65;s+=.25) for(let z=-42;z< -2;z+=.25) {
    const x=sign>0?s+.125:s-.125;
    // Keep the open wells, stair towers and roof promenade free of slate.
    if(x>=17.5 && x<51.5 && z> -30.75 && z< -15.25) {
      assert.equal(roof(sign*s,z),0,'slate obstructs a court at '+[sign*s,z]);
      continue;
    }
    if(x>=13 && x<52 && z>=-4.25) continue;
    if(x>=13 && x<52 && z>=-31.25 && (z< -15 || x>=46.75)) continue;
    assert.ok(roof(sign*s,z)>11.79,'slate over the main range at '+[sign*s,z]);
  }
  for(let z=-76;z< -6;z+=.25) for(let s=53;s<65;s+=.25)
    assert.ok(roof(sign*s,z)>12,'slate over the wing at '+[sign*s,z]);
}
assert.ok(data.count/3<8500,'bound the permanent roof mesh');
