import assert from 'node:assert/strict';
import {ground,canStand,views,trees} from '../src/estate.js';
import {matches,visibleViews} from '../src/map.js';
import {gardenWalks,crossingGardens} from '../src/crossingGardens.js';
import {bridges,deck} from '../src/waterways.js';
import {lakeSpan,carriagePoint,roadLoad,roadSpeed} from '../src/carriage.js';

// Include garden collisions in the route survey. Keep the woodland
// bridge visible from its seat between the two terminal posts.
crossingGardens();
const [cx,cz,u,v]=bridges[2],[sx,sz]=gardenWalks[1].at(-1);
for(let k=-7.5;k<=7.5;k+=.25) {
  const dx=cx+k*u-sx,dz=cz+k*v-sz;
  for(const [x,z,r] of trees) {
    const t=((x-sx)*dx+(z-sz)*dz)/(dx*dx+dz*dz);
    if(t>0 && t<1)assert(Math.hypot(x-sx-t*dx,z-sz-t*dz)>r,'obstructed woodland seat');
  }
}
for(const walk of gardenWalks) {
  const [x,z]=walk.at(-1);
  const id=views.findIndex(v=>v.x===x && v.z===z);
  assert(id>=0 && visibleViews({x,z},390,220).includes(id));
  assert(matches(views[id].label).includes(id));
  for(let i=1;i<walk.length;i++) {
    const [a,b]=walk[i-1],[c,d]=walk[i];
    for(let k=0;k<=20;k++) assert(canStand(a+(c-a)*k/20,b+(d-b)*k/20));
  }
}
const [start,end]=lakeSpan();
// The return follows the same alignment. Check both tangents, including
// both palace approaches, and both wheel tracks throughout the drive.
const reached=new Set();
let previous;
for(let s=start;s<end;s+=.5) {
  const {x,z,heading}=carriagePoint(s,1),back=carriagePoint(s,-1);
  assert.equal(x,back.x);
  assert.equal(z,back.z);
  assert(Math.cos(heading-back.heading)<-.99999);
  const level=ground(x,z);
  if(previous!==undefined) assert(Math.abs(level-previous)<.21,'step at '+[x,z]);
  previous=level;
  assert(canStand(x,z,true),'coach centre '+[x,z]);
  for(const side of [-1,1]){
    const X=x+side*1.08*Math.cos(heading),Z=z+side*1.08*Math.sin(heading);
    assert(canStand(X,Z,true),'wheel clearance '+[X,Z]);
  }
  for(let i=0;i<3;i++){
    const [a,b]=bridges[i],r=Math.hypot(x-a,z-b);
    if(r>18) continue;
    if(r<.5)reached.add(i);
    for(const dir of [-1,1])assert(roadSpeed(roadLoad(s,dir,ground),2)<=1.62);
    if(r<9)for(const side of [-1,1])
      assert.equal(typeof deck(x+side*1.08*Math.cos(heading),z+side*1.08*Math.sin(heading)),'number');
  }
}
assert.equal(reached.size,3);
console.log('Three garden walks, map arrivals, full lake excursion and both carriage wheel tracks passed.');
