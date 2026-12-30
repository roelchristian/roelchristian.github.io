import assert from 'node:assert/strict';
import {driveSheet,markDrive} from '../src/avenue.js';
import {buildPark} from '../src/park.js';
import {canStand} from '../src/estate.js';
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
console.log('Avenue planting, carriage clearance and continuous wheel marks passed.');
