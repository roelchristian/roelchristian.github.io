import assert from 'node:assert/strict';
import {driveSheet,markDrive} from '../src/avenue.js';
import {buildPark} from '../src/park.js';
import {travel,eyeHeight} from '../src/travel.js';
import {canStand,trees,ground} from '../src/estate.js';
import {roads} from '../src/grounds.js';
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

// Allow for the spread of the crowns on the open lawn. The smaller
// trees inside the iron railings belong to the court itself.
for(const [metres,tx,tz] of [[95,35,-46],[75,0,-24.5],[50,-35,-46],[35,-42,-46],[35,42,-46]]) {
  const [x,z]=approach(metres);
  for(const [u,v] of trees) {
    if(v<=z || v>=-65) continue;
    const sight=x+(tx-x)*(v-z)/(tz-z);
    assert.ok(Math.abs(u-sight)>5,'Tree intrudes on the view at '+metres+' m');
  }
}
assert.ok(trees.filter(([x,z])=>x>10 && x<27 && z< -84 && z> -145).length>=7,
  'Keep the stable side screened');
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
