import assert from 'node:assert/strict';
import {paintBird} from '../src/birdModels.js';

function mesh(b,lod=0) {
  const points=[],colours=new Set();
  let low=Infinity,high=-Infinity,left=Infinity,right=-Infinity;
  paintBird({x:0,y:0,z:0,...b},lod,(x,y,z,u,v,w,a,t,c,colour)=>{
    // A zero-area triangle would give a non-finite lighting normal.
    const area=Math.hypot((v-y)*(c-z)-(w-z)*(t-y),(w-z)*(a-x)-(u-x)*(c-z),(u-x)*(t-y)-(v-y)*(a-x));
    assert(area>1e-12 && Number.isFinite(area),b.kind+' invalid face at LOD '+lod);
    assert(Number.isInteger(colour) && colour>=0 && colour<=0xffffff);
    points.push(x,y,z,u,v,w,a,t,c);
    low=Math.min(low,y,v,t);high=Math.max(high,y,v,t);
    left=Math.min(left,x,u,a);right=Math.max(right,x,u,a);
    colours.add(colour);
  });
  const triangles=points.length/9;
  assert(triangles>0 && triangles<=[600,120,28][lod]);
  return {points,low,high,span:right-left,colours,triangles};
}

const spans={drake:.93,hen:.93,duckling:.23,swan:2.34,goose:1.68,grey:1.68,wild:1.68,
  rook:.965,jackdaw:.706,buzzard:1.32,stork:2.12,crow:.94,blackbird:.37,swallow:.34};
const peak=[0,0,0];
for(const [kind,width] of Object.entries(spans)) {
  const perched=mesh({kind,stand:1});
  assert(Math.abs(perched.low)<1e-6);
  for(const lod of [0,1,2]) {
    const folded=mesh({kind},lod);
    const glide=mesh({kind,flight:1},lod);
    assert(glide.span>width*.94 && glide.span<width*1.02);
    assert(folded.span<glide.span*.42);
    const up=mesh({kind,flight:1,flap:Math.PI/2},lod);
    const down=mesh({kind,flight:1,flap:-Math.PI/2},lod);
    assert(up.high>down.high && down.low<up.low);
    for(const pose of [{dip:1},{stand:1,step:2},{flight:.48,flap:.3,bank:.24,pitch:.38},
      {preen:1,turn:-.19,side:-1},{turn:.24,stand:1}]) {
      const n=mesh({kind,...pose},lod).triangles;
      peak[lod]=Math.max(peak[lod],n);
    }
    // Calling the renderer for a second bird must not disturb the first.
    assert.deepEqual(mesh({kind},lod),folded);
  }
}
for(const kind of ['swan','drake','hen','grey']) {
  const swimming=mesh({kind});
  assert(swimming.low<0 && swimming.high>0);
  assert(mesh({kind,dip:1}).low<swimming.low);
}
// Rotate the bird clockwise by a quarter-turn, then move the origin.
// A turned head must remain attached while the body banks in the air.
const pose={kind:'swan',turn:.25,flight:.63,flap:.35,bank:.195,pitch:-.12};
const original=mesh(pose).points;
const turned=mesh({...pose,yaw:Math.PI/2,x:14,y:1,z:316,scale:.85}).points;
for(let i=0;i<original.length;i+=3) {
  assert(Math.abs(turned[i]-(14-.85*original[i+2]))<1e-10);
  assert(Math.abs(turned[i+1]-(1+.85*original[i+1]))<1e-10);
  assert(Math.abs(turned[i+2]-(316+.85*original[i]))<1e-10);
}
const groom=turn=>mesh({kind:'drake',preen:.79,turn,side:-1}).points;
const a=groom(-1e-6),b=groom(1e-6);
assert(a.every((value,i)=>Math.abs(value-b[i])<1e-6));
assert(mesh({kind:'swan'}).colours.has(0xed742f));
assert(mesh({kind:'drake'}).colours.has(0x135744));
console.log('Articulated waterfowl and garden birds, peak triangles by detail level',peak);
