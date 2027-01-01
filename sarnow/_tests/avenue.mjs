import assert from 'node:assert/strict';
import {driveSheet,markDrive} from '../src/avenue.js';
import {batches} from '../src/mesh.js';
import {buildPark} from '../src/park.js';
import {travel,eyeHeight} from '../src/travel.js';
import {canStand,trees,ground} from '../src/estate.js';
import {roads,buildings,walls} from '../src/grounds.js';
import {ranges} from '../src/farmPlan.js';
import {limeDrive} from '../src/parkroads.js';
import {gateX} from '../src/parkGate.js';

buildPark();
const size=1600,data=new Uint8Array(2*size*size);
markDrive(data,size);
const [left,top,width]=driveSheet;
function sample(x,z) {
  const i=Math.floor((x-left)*size/width),j=Math.floor((z-top)*size/width);
  const n=2*(i+j*size);
  assert.equal(data[n],0,'Drive must not overwrite canopy shadows');
  return data[n+1];
}
// The road-follow tests exercise turning and pace. Also check the planted
// park at half-metre intervals, including the lodges and the final bend.
const line=[...limeDrive,...roads[0][0].slice(1)];
for(let i=1;i<line.length;i++) {
  const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z;
  const len=Math.hypot(dx,dz),n=Math.ceil(len*2);
  for(let j=0;j<n;j++) {
    const a=x+dx*j/n,b=z+dz*j/n;
    if(a<gateX) continue;
    assert.ok(sample(a,b)>220,'Gap in the drive at '+[a,b]);
    for(const offset of [-2,0,2]) {
      const u=a-offset*dz/len,v=b+offset*dx/len;
      assert.ok(canStand(u,v,true),'Blocked carriage approach at '+[u,v]);
    }
  }
}
assert.equal(sample(-480,-36),0);
assert.equal(sample(0,-45),0);
// Measure back from the turning circle, not from the palace door.
function approach(metres) {
  for(let i=line.length-1;i>0;i--) {
    const [x,z]=line[i],[a,b]=line[i-1],length=Math.hypot(a-x,b-z);
    if(metres<=length && length>0)
      return [x+(a-x)*metres/length,z+(b-z)*metres/length,Math.atan2(x-a,b-z)];
    metres-=length;
  }
  assert.fail('Beyond the drive');
}

// Project the silhouette of the evergreens on the inner bend onto
// the end of the wing ridge. Keep a band of slate above the windows.
function skyline(metres) {
  const [x,z]=approach(metres),eye=ground(x,z)+eyeHeight(true);
  const slope=(55-x)/(-54-z);
  let high=-Infinity;
  for(const {x:u,z:v,data} of batches.values()) {
    if(u< -128 || u>32 || v< -224 || v> -32) continue;
    const {bytes,xyz,count}=data;
    for(let i=0;i<count;i+=3) {
      if(bytes[i*20+19]!==69) continue;
      for(let j=0;j<3;j++) {
        const a=(i+j)*5,b=(i+(j+1)%3)*5;
        if(xyz[a+2]< -148 || xyz[a+2]> -90) continue;
        const l=xyz[a]-x-(xyz[a+2]-z)*slope,r=xyz[b]-x-(xyz[b+2]-z)*slope;
        if((l<0)===(r<0)) continue;
        const t=l/(l-r);
        const y=xyz[a+1]+t*(xyz[b+1]-xyz[a+1]),d=xyz[a+2]+t*(xyz[b+2]-xyz[a+2]);
        high=Math.max(high,eye+(y-eye)*(-54-z)/(d-z));
      }
    }
  }
  return high-ground(55,-54);
}
// The wall ends at 11.8 m and the ridge is 18.32 m above the court.
for(const distance of [157,153,150,147]) {
  const h=skyline(distance);
  assert(h>11.8 && h<18.32,'Keep the ridge above the screen at '+distance+' m');
}

// Allow for the spread of the crowns on the open lawn. The smaller
// trees inside the iron railings belong to the court itself.
for(const [metres,tx,tz] of [[135,55,-61],[95,55,-61],[95,0,-24.5],[75,0,-24.5],
    [55,-55,-61],[45,-62,-61],[45,62,-61],[35,-62,-61],[35,62,-61]]) {
  const [x,z]=approach(metres);
  for(const [u,v] of trees) {
    if(v<=z || v>=-70.2) continue;
    const sight=x+(tx-x)*(v-z)/(tz-z);
    assert.ok(Math.abs(u-sight)>5,'Tree intrudes on the view at '+metres+' m');
  }
}
assert.ok(trees.filter(([x,z])=>x>10 && x<27 && z< -84 && z> -145).length>=7,
  'Keep the stable side screened');
// Check planted trunks against the as-built plan, including the
// provision store, its wall line and both returns of the stable wall.
const lots=[...ranges,...buildings.map(([,x,z,w,d])=>[x,z,w,d])];
for(const [x,z,radius] of trees) {
  if(x< -68 || x>32 || z< -193 || z> -81) continue;
  for(const [a,b,w,d] of lots) {
    assert(Math.abs(x-a)>=w/2+radius || Math.abs(z-b)>=d/2+radius,
      'Tree within a service building at '+[x,z]);
  }
  for(const [a,b,c,d] of walls) {
    const u=c-a,v=d-b,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
    assert(Math.hypot(x-a-t*u,z-b-t*v)>=radius,'Tree crosses masonry at '+[x,z]);
  }
}
// Foliage material 69 keeps its needles in January. Check the upper
// bend, the middle of the stable wall and its return by the court.
const evergreen=[0,0,0],levels=[new Set(),new Set(),new Set()];
for(const {x,z,data} of batches.values()) {
  if(x< -64 || x>64 || z< -224 || z> -32) continue;
  const {bytes,xyz,count}=data;
  for(let i=0;i<count;i+=3) {
    if(bytes[i*20+19]!==69) continue;
    const a=xyz[i*5],b=xyz[i*5+2];
    if(a< -42 || a>33 || b< -190 || b> -82) continue;
    const group=b< -150?0:b< -110?1:2;
    evergreen[group]++;
    const h=xyz[i*5+1]-ground(a,b);
    if(h>1 && h<3) levels[group].add('low');
    if(h>8) levels[group].add('high');
  }
}
assert(levels.every(s=>s.size===2),'Keep low and high winter cover in all three groups');
assert.ok(evergreen.every(n=>n>500),'Gaps in the winter screen');
// The door should enter the normal 16:9 picture early and approach
// the centre progressively as the rider follows the curve.
function bearing(m) {
  const [x,z]=approach(m),[a,b]=approach(m+1),[c,d]=approach(m-2);
  return Math.atan2(c-a,d-b)-Math.atan2(-x,-24.5-z);
}
assert.ok(bearing(95)<Math.atan(16/9*Math.tan(57*Math.PI/360)));
for(let m=95;m>=50;m-=5)
  assert.ok(bearing(m)>bearing(m-5),'Entrance slips back out of view at '+m+' m');
for(const speed of [5.5,11,16]) {
  const [x,z,yaw]=approach(150),motion={speed};
  const camera={x,z,yaw,mounted:true,y:ground(x,z)+eyeHeight(true)};
  const input={mounted:true,f:1,followRoads:true,quick:speed===11,galloping:speed===16};
  for(let d=150;d>4;d-=speed/10) {
    travel(camera,.1,input,motion);
    const [a,b]=approach(d-speed/10);
    assert.ok(motion.road && Math.hypot(camera.x-a,camera.z-b)<2,'Lost the last bend at '+speed+' m/s');
  }
}
console.log('Avenue planting, carriage clearance and continuous wheel marks passed.');
