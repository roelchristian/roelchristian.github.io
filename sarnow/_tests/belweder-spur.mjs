import assert from 'node:assert/strict';
import {terrain,canStand} from '../src/estate.js';
import {watercourse,valleyChannels} from '../src/valleyWater.js';
import {hillStops} from '../src/hillWalk.js';

const height=(x,z)=>348+terrain(x,z);
const crest=[[770,-287],[1156,-108],[1426,236]];
const levels=crest.map(p=>height(...p));
assert.equal(levels[0],480);
assert.ok(Math.abs(levels[1]-445)<2 && Math.abs(levels[2]-413)<2);
for(let i=1;i<3;i++){
  const [x,z]=crest[i-1],[a,b]=crest[i];
  let low=Infinity;
  for(let j=0;j<=400;j++) low=Math.min(low,height(x+(a-x)*j/400,z+(b-z)*j/400));
  assert.ok(Math.abs(low-(i===1?422:398))<4, 'Saddle '+low);
}
const ease=v=>v<0?0:v>1?1:v*v*(3-2*v);
let last=Infinity;
for(let t=0;t<=900;t++){
  const z=220+142*ease(t/257)-42*ease((t-350)/410)-50*ease((t-725)/200);
  const y=height(1400-t,z);
  assert.ok(y<=last && (t===0 || last-y<.12),'Reversal or step at '+t);
  last=y;
}
assert.ok(last>365 && last<375);
const brook=valleyChannels[2][0];
for(let i=2;i<brook.length;i++){
  const [a,b]=brook[i-1],[c,d]=brook[i];
  for(let j=0;j<100;j++){
    const x=a+(c-a)*j/100,z=b+(d-b)*j/100;
    assert.ok(terrain(x,z)<watercourse(x,z).level,'Brook at '+[x,z]);
  }
}
const {x,z}=hillStops['south-west-spur'];
assert.ok(canStand(x,z));
