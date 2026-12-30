import assert from 'node:assert/strict';
import {groups,centre,inSeason} from '../src/airGroups.js';
import {mount,lensAngle} from '../src/telescope.js';
import {createFlights} from '../src/birdFlight.js';
import {createBirds} from '../src/birds.js';
import {terrain} from '../src/estate.js';
import {viewTest} from '../src/visibility.js';
import {cross} from '../src/mesh.js';

const seed=381,fly=createFlights(seed),batch=createBirds(seed);
const camera={...mount,scope:true,fov:lensAngle(57,20)};
const weather={day:150,sky:[.35,.06,0,0]};
for(const group of groups) {
  let high=-Infinity,low=Infinity;
  camera.followBirds=group.kind;
  for(let i=0;i<320;i++) {
    const t=i*.5,p=centre(group,t,seed,weather,{});
    const x=p.x-camera.x,y=p.y-camera.y,z=p.z-camera.z,d=Math.hypot(x,y,z);
    const yaw=Math.atan2(x,-z),pitch=Math.atan2(y,Math.hypot(x,z));
    Object.assign(camera,{yaw,pitch,birdTime:t});
    const f=[x/d,y/d,z/d],r=[Math.cos(yaw),0,Math.sin(yaw)];
    const lens=1/Math.tan(camera.fov*Math.PI/360);
    const visible=viewTest([camera.x,camera.y,camera.z],f,r,cross(r,f),lens,lens);
    let n=0;
    fly(t,camera,720,weather,false,b=>{
      if(b.kind!==group.kind) return;
      n++;
      const {x,y,z}=b;
      assert.ok(y>terrain(x,z)+6);
      high=Math.max(high,y);low=Math.min(low,y);
      // The circular mask is narrower than the rectangular culling volume.
      const dx=x-camera.x,dy=y-camera.y,dz=z-camera.z;
      const depth=dx*f[0]+dy*f[1]+dz*f[2];
      const radial=Math.sqrt(Math.max(0,dx*dx+dy*dy+dz*dz-depth*depth));
      assert.ok(radial*lens<.88*depth,b.kind+' outside 20× eyepiece');
      assert.ok(visible({l:x,r:x,n:z,f:z,b:y,t:y}),b.kind+' outside frame');
    });
    assert.equal(n,group.count);
    batch.update(camera,t,720,weather,false,visible,1000*t);
    assert.ok(batch.count>=group.count);
  }
  if(group.kind==='buzzard') assert.ok(low>mount.y && high>220);
}
const winter=[];
fly(12,camera,720,{day:25},false,b=>winter.push(b.kind));
assert.ok(!winter.includes('stork') && winter.includes('buzzard'));
assert.ok(groups.filter(g=>inSeason(g,25)).length===3);
const night=[];
fly(12,camera,0,weather,false,b=>night.push(b));
assert.equal(night.length,0);
console.log('Four flocks in the 20× eyepiece, thermal height, winter and darkness passed.');
