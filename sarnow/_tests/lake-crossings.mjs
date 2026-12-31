import assert from 'node:assert/strict';
import {ground,canStand,views} from '../src/estate.js';
import {gardenWalks} from '../src/crossingGardens.js';
import {bridges,deck} from '../src/waterways.js';
import {lakeSpan,carriagePoint,roadLoad,roadSpeed} from '../src/carriage.js';

for(const walk of gardenWalks) {
  const [x,z]=walk.at(-1);
  assert(views.some(v=>v.x===x && v.z===z));
  for(let i=1;i<walk.length;i++) {
    const [a,b]=walk[i-1],[c,d]=walk[i];
    for(let k=0;k<=20;k++) assert(canStand(a+(c-a)*k/20,b+(d-b)*k/20));
  }
}
const [start,end]=lakeSpan();
for(const dir of [-1,1]){
  const reached=new Set();
  for(let s=start;s<end;s+=.5) {
    const {x,z,heading}=carriagePoint(s,dir);
    for(let i=0;i<3;i++){
      const [a,b]=bridges[i],r=Math.hypot(x-a,z-b);
      if(r>18) continue;
      if(r<.5)reached.add(i);
      assert(roadSpeed(roadLoad(s,dir,ground),2)<=1.62);
      for(const side of [-1,1]){
        const X=x+side*1.08*Math.cos(heading),Z=z+side*1.08*Math.sin(heading);
        assert(canStand(X,Z,true),'wheel clearance '+[i,X,Z]);
        if(r<9)assert.equal(typeof deck(X,Z),'number');
      }
    }
  }
  assert.equal(reached.size,3);
}
console.log('Three garden walks, carriage wheels and walking pace passed in both directions.');
