import {courtOval,courtLimes,courtScreenBlocked} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {driveSheet,markDrive} from '../src/avenue.js';
import {batches} from '../src/mesh.js';
import {buildPark} from '../src/park.js';
import {travel,eyeHeight} from '../src/travel.js';
import {canStand,trees,ground} from '../src/estate.js';
import {eastDrive,arrivalBend} from '../src/eastPark.js';
import {returnSweep} from '../src/parkWalks.js';
import {lift} from '../src/gradeField.js';
import {courtPromenades,courtFootways,roads,buildings,walls,stableApproach,cartRoad} from '../src/grounds.js';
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
// The stable bypass must remain clear of the two turnouts and counting room.
assert(roads[0][0].includes(eastDrive.at(-1)));
assert(stableApproach.includes(returnSweep[0]));
assert(cartRoad.includes(arrivalBend.at(-1)));
for(const path of [stableApproach,returnSweep,eastDrive]){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z;
    const h=Math.hypot(dx,dz);
    for(let d=0;d<h;d+=.5)for(const w of [-2,0,2]){
      const u=x+(d*dx-w*dz)/h,v=z+(d*dz+w*dx)/h;
      assert(canStand(u,v,true),'Blocked park return at '+[u,v]);
    }
  }
}
const level=z=>ground(0,z)+lift(0,z);
assert(Math.abs(level(-118.5)-level(-299.5)-4.5)<.05);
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

// The inner files end 45 m and the outer pair 37 m before the grille. No extra trunk or
// off-axis planting should cut into the drive or its two sheltered walks.
const formal=trees.filter(([x,z])=>Math.abs(x)<24 && z>=-299.5 && z< -118.5);
assert.equal(formal.length,74,'Unexpected planting in the lime walks');
assert.equal(new Set(courtLimes.map(t=>[t.x,t.z].join())).size,74);
assert.equal(courtFootways.length,6);
for(const path of courtPromenades)assert(roads.some(([line,w])=>line===path && w===2.6));
for(const side of [-1,1]) {
  for(const d of [73,145])assert(courtScreenBlocked(side*24.5,-118.5-d));
  for(const offset of [14,23]) for(let i=offset===23?5:6;i<24;i++) {
    const z=-115.5-i*8,x=side*offset;
    assert(formal.some(([u,v])=>x===u && z===v),'Missing avenue lime at '+[x,z]);
    assert(!canStand(x,z),'Walking through a lime');
  }
  for(let z=-299.5;z< -119;z+=.5) {
    const t=Math.min(1,(-118.5-z)/45);
    assert.ok(canStand(side*(16+2.5*t*t*(3-2*t)),z),'Blocked promenade at '+[side*16,z]);
  }
}
for(const metres of [299.5+courtOval.z-courtOval.rz,104,76,40,26.5]) {
  const [x,z]=approach(metres);
  assert(Math.abs(x)<.001 && Math.abs(z-courtOval.z+courtOval.rz+metres)<.001,'Entrance axis lost');
  for(const [u,v] of trees) {
    if(v<=z || v>=-118.5) continue;
    assert.ok(Math.abs(u)>5,'Tree intrudes on the portico view at '+metres+' m');
  }
}
// Once clear of the last lime the two wing ends are simultaneously
// visible. Leave at least five metres about both oblique sightlines.
for(const side of [-1,1])for(const [x,z] of trees) {
  if(z<=-163.5 || z>=-118.5) continue;
  const sight=62*side*(z+163.5)/102.5;
  assert(Math.abs(x-sight)>5,'Tree obscures a wing as the court opens');
}
// Check planted trunks against the as-built plan, including the
// provision store, its wall line and both returns of the stable wall.
const lots=[...ranges,...buildings.map(([,x,z,w,d])=>[x,z,w,d])];
for(const [x,z,radius] of trees) {
  if(x< -68 || x>32 || z< -193 || z> -81) continue;
  // The two stone piers use the trunk index for collision as well.
  if(z===-118.5 && Math.abs(x)===5.15 && radius===1.24) continue;
  for(const [a,b,w,d] of lots) {
    assert(Math.abs(x-a)>=w/2+radius || Math.abs(z-b)>=d/2+radius,
      'Tree within a service building at '+[x,z]);
  }
  for(const [a,b,c,d] of walls) {
    const u=c-a,v=d-b,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
    assert(Math.hypot(x-a-t*u,z-b-t*v)>=radius,'Tree crosses masonry at '+[x,z]);
  }
}
// The stable screen has moved south of the paddock. Check evergreen
// crowns and lower winter cover without masking the avenue or the court.
let high=0,low=0;
for(const {data,x,z} of batches.values()) {
  if(x<0 || x>128 || z< -224 || z> -96)continue;
  const {bytes,xyz,count}=data;
  for(let i=0;i<count;i+=3) {
    if(bytes[i*20+19]!==69) continue;
    const a=xyz[i*5],b=xyz[i*5+2];
    if(a<32 || a>70 || b< -180 || b> -150) continue;
    const h=xyz[i*5+1]-ground(a,b);
    if(h>8)high++;
    if(h>1 && h<3)low++;
  }
}
assert(high>50 && low>50,'Restore the layered winter screen behind the paddock');
for(const speed of [5.5,11,16]) {
  const [x,z,yaw]=approach(225),motion={speed};
  const camera={x,z,yaw,mounted:true,y:ground(x,z)+eyeHeight(true)};
  const input={mounted:true,f:1,followRoads:true,quick:speed===11,galloping:speed===16};
  for(let d=225;d>4;d-=speed/10) {
    travel(camera,.1,input,motion);
    const [a,b]=approach(d-speed/10);
    assert.ok(motion.road && Math.hypot(camera.x-a,camera.z-b)<2,'Lost the last bend at '+speed+' m/s');
  }
}
console.log('Avenue planting, carriage clearance and continuous wheel marks passed.');
