import assert from 'node:assert/strict';
import {BELWEDER,bridleway,hillFootpath,hillDistance} from '../src/hillPlan.js';
import {summitWalks,CASTLE,castlePath} from "../src/castlePlan.js";
import {hillViews,flights,railLines,hillStops,ledges,blockedByRock} from '../src/hillWalk.js';
import {registerPark} from './park-register.js';
import {terrain,ground,canStand,views} from '../src/estate.js';
import {latin,greek} from '../src/churchPlan.js';
import {travel,eyeHeight} from '../src/travel.js';
import {matches} from '../src/map.js';

registerPark();
const {x:X,z:Z,yaw}=BELWEDER,[summit,start]=hillViews;
const s=Math.sin(yaw),c=Math.cos(yaw);
const local=(u,v)=>[X+c*u-s*v,Z+s*u+c*v];
assert.equal(terrain(X,Z)+348,534);
assert.equal(terrain(0,0)+348,370.96);
assert.equal(matches('Belweder')[0],views.indexOf(summit));
assert.deepEqual(matches('observatory'),[views.indexOf(summit)]);
assert.deepEqual(matches('Bridleway'),[views.indexOf(start)]);
assert.equal(views[matches('belvedere')[0]].label,'Island Belvedere');
for(const v of hillViews) assert.ok(canStand(v.x,v.z) && canStand(v.x,v.z,true));

// Exercise the full length after all woodland and rail collisions are live.
for(const line of [bridleway,hillFootpath]) {
  const riding=line===bridleway;
  let d=0,y=ground(...line[0]);
  for(let i=1;i<line.length;i++) {
    const [x,z]=line[i-1],[a,b]=line[i],span=Math.hypot(a-x,b-z),n=Math.ceil(span/.2);
    d+=span;
    for(let j=1;j<=n;j++) {
      const u=x+(a-x)*j/n,v=z+(b-z)*j/n,h=ground(u,v);
      assert.ok(canStand(u,v,riding),'Blocked ascent at '+u+', '+v);
      assert.ok(hillDistance(u,v)<1e-6);
      if(riding) assert.ok(Math.abs(h-y)<=.16*span/n);
      else assert.ok(Math.abs(h-y)<.25);
      y=h;
    }
  }
  assert.ok(riding ? d>2550 && d<2650 : d>995 && d<1015);
  assert.equal(y,BELWEDER.y);
}
assert.ok(flights.length && railLines.length);
for(const [x,z] of railLines) assert.ok(!canStand(x,z));
for(const {treads} of flights) for(const [x,z,dx,dz] of treads)
  assert.equal(ground(x,z),terrain(x+.245*dx,z+.245*dz)+.017);

// Enter the ride from the map. The guide should reach both ends of the
// ride, even at a gallop with a slow frame rate.
const end=bridleway.at(-1);
const [u,v]=bridleway.at(-2),downhill={x:end[0],z:end[1],yaw:Math.atan2(u-end[0],end[1]-v)};
for(const fps of [10,30]) for(const [origin,target] of [[start,end],[downhill,bridleway[0]]]) {
  const camera={...origin,y:ground(origin.x,origin.z)+eyeHeight(true)},motion={};
  let arrived=false;
  for(let i=0;i<205*fps;i++) {
    travel(camera,1/fps,{f:1,mounted:true,galloping:true,followRoads:true},motion);
    if(Math.hypot(camera.x-target[0],camera.z-target[1])<1.6) { arrived=true; break; }
    assert.ok(motion.road && !motion.wading && hillDistance(camera.x,camera.z)<1.7);
  }
  assert.ok(arrived);
  if(target===end) assert.ok(camera.y>BELWEDER.y+2);
}

// Walk straight between the seats to the parapet, then back out.
const camera={x:end[0],z:end[1],y:ground(...end)+eyeHeight(false),yaw},motion={};
for(let i=0;i<50;i++) travel(camera,.1,{f:1},motion);
const distance=Math.hypot(camera.x-X,camera.z-Z);
assert.ok(distance>3 && distance<4 && canStand(camera.x,camera.z));
// Stop on reaching the new turning place. A fixed time would carry
// the walker beyond it on the shorter alignment.
const remaining=()=>Math.hypot(camera.x-end[0],camera.z-end[1]);
for(let i=0;i<45 && remaining()>.35;i++) travel(camera,.1,{f:-1},motion);
assert.ok(remaining()<=.35,'Terrace return '+[camera.x,camera.z,...end]);
for(const [u,v] of [[-2.27,-.23],[2.26,.32],[-3.06,1.6],[0,-4.2]])
  assert.ok(!canStand(...local(u,v)));
assert.ok(terrain(...local(0,-4.6))<BELWEDER.y-1);

// The brow must not hide the palace, water or either church when the
// viewer takes three steps back from the centre of the terrace.
for(const back of [0,3]) {
  const [a,b]=local(0,back),eye=ground(a,b)+eyeHeight(false);
  for(const [x,z,height] of [[0,0,terrain(0,0)],[-50,330,0],
    ...[latin,greek].map(v=>[v.x,v.z,terrain(v.x,v.z)+12])]) {
    const d=Math.hypot(x-a,z-b);
    for(let i=1;i<d;i++) {
      const t=i/d;
      assert.ok(eye+t*(height-eye)>terrain(a+t*(x-a),b+t*(z-b)),'Obscured view at '+i);
    }
  }
}
console.log('Belweder approaches, riding guide, stair treads, terrace and terrain sightlines passed.');

for(const [name,p] of Object.entries(hillStops)) {
  assert(canStand(p.x,p.z),name);
  assert(Number.isFinite(p.pitch+p.yaw));
}
assert.equal(ledges.length,19); // Only the two lower cuttings retain exposed beds.
for(const {x,z,w} of ledges) {
  assert(hillDistance(x,z)>=w+2.45);
  assert(Math.hypot(x-X,z-Z)>30+w);
  assert(blockedByRock(x,z,false) && !canStand(x,z,true));
}
for(const line of [bridleway,hillFootpath]) {
  const ride=line===bridleway;
  for(let i=line.length-1;i>0;i--){
    const [x,z]=line[i],[a,b]=line[i-1],d=Math.hypot(a-x,b-z);
    for(let j=0;j<d;j+=.4)
      assert(!blockedByRock(x+(a-x)*j/d,z+(b-z)*j/d,ride));
  }
}

// Test the main walk and every branch after the tree register is live.
for(const [line,width] of summitWalks) {
  for(let i=1;i<line.length;i++) {
    const [x,z]=line[i-1],[a,b]=line[i],d=Math.hypot(a-x,b-z);
    assert(d>0);
    const dx=(a-x)/d,dz=(b-z)/d;
    for(let t=0;t<=d;t+=.12) {
      const u=x+dx*t,v=z+dz*t;
      const jambs=line===castlePath && Math.hypot(u-CASTLE.x,v-CASTLE.z)<5.6;
      for(const s of jambs?[0]:[-.48,0,.48])
        assert(canStand(u+s*width*dz,v-s*width*dx),[u,v,s].join());
    }
  }
}
