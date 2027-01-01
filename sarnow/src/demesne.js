// Metres in the estate survey. Each run ends at a pier, gate or natural
// break. Keep this sheet independent of the scene for the map and workers.
import {eastBoundary as east,northernLimit} from './eastPark.js';
import {bridgeFrame} from './hillPlan.js';
export const demesne=[];
function run(kind,...points) {
  for(let i=1;i<points.length;i++)
    demesne.push({kind,a:points[i-1],b:points[i],start:i===1,end:i===points.length-1});
}
// The outer returns of the lodges. Leave the lane behind the porter free.
run('iron',[-452.5,-74.5],[-452.5,-82],[-467,-92]);
run('iron',[-452.5,3.5],[-452.5,11],[-467,18]);
// The two old wall lengths at the bend are now one outer return.
run('stone',[-467,-92],[-476,-126],[-499,-176],[-516,-231],
  ...northernLimit.slice(16,20),east[4],east[5]);
run('stone',[-472,39],[-447,44],[-440,68],[-441,98]);
// The ditch beyond the meadow faces outwards, towards the cart road.
// Its western lip is flush with the grass as on the southern pasture.
run('haha',east[6],east[5]);
// Leave a clear opening at both the hay gate and the Belweder turn.
// The near returns carry the folded timber leaves and masonry piers.
function jamb(i,side) {
  const [x,z]=east[i],[u,v]=east[i+side];
  const t=5/Math.hypot(u-x,v-z);
  return [x+t*(u-x),z+t*(v-z)];
}
// Cut a wicket and a separate cart gate on the surveyed boundary.
const edgeAt=x=>[x,-437+(x-160)*25/92];
run('farm',...east.slice(6,10),edgeAt(225));
run('farm',edgeAt(229),edgeAt(248));
run('farm',[257,-412+5*47/61],jamb(11,-1));
run('farm',jamb(11,1),east[12],east[13],jamb(14,-1));
run('farm',jamb(14,1),east[15],[275,-89],[280,-63]);
// From south to north the pasture is to the east (-z); the return
// down the meadow has pasture on the south (+x).
run('haha',[358,214],[353,162],[358,111],[360,64],[351,13],[333,-24],[307,-53],[280,-63]);
// Interrupted split oak at the wood and the mill. The water closes the park.
// A 6.4 m opening through the old pasture fence. Leave room for the
// folded split-oak wicket on the uphill side.
run('wood',[358,214],[365,259],[363.630769231,276.8]);
run('wood',[363.138461538,283.2],[362,298],[348,341],[325,382],[306,414]);
run('wood',[286,450],[274,464]);
run('wood',[-406,148],[-396,173],[-386,193]);
run('wood',[-335,249],[-304,266],[-261,275],[-236,290]);
run('wood',[-197,318],[-183,333]);

// Split-oak pales follow the dry ridge, broken at the timber lane.
// Leave the older mill fence in place as an internal stock boundary.
run('wood',[-377,1164],...northernLimit.slice(1,7),[-663,453]);
run('wood',[-641,417],northernLimit[7],[-609,353]);

// Index once. Test only nearby runs, including the ends of folded gates.
const grid=new Map();
for(const {a:[x,z],b:[X,Z],kind} of demesne) {
  const dx=X-x,dz=Z-z,inv=1/(dx*dx+dz*dz);
  const s={x,z,dx,dz,inv,r:kind==='wood'?.11:kind==='farm'?.46:kind==='haha'?.44:.34};
  for(let i=Math.floor((Math.min(x,X)-2)/32);i<=Math.floor((Math.max(x,X)+2)/32);i++)
    for(let j=Math.floor((Math.min(z,Z)-2)/32);j<=Math.floor((Math.max(z,Z)+2)/32);j++) {
      const k=i*65536+j;
      if(!grid.has(k)) grid.set(k,[]);
      grid.get(k).push(s);
    }
}
export function boundaryBlocked(x,z,mounted=false) {
  if(x< -777||x>368||z< -474||z>1251) return false;
  // Keep the wall and trench continuous under the span. The parapet
  // defines the usable width and the crossing is for pedestrians only.
  if(x>353 && x<363 && z>35 && z<42) {
    const [t,w]=bridgeFrame(x,z);
    const margin=mounted?.74:.29;
    if(t>=-1-margin && t<=5.5+margin) {
      if(Math.abs(Math.abs(w)-1.28)<margin) return true;
      if(Math.abs(w)<1.28) return mounted;
    }
  }
  const list=grid.get(Math.floor(x/32)*65536+Math.floor(z/32));
  if(!list) return false;
  for(const s of list) {
    const a=x-s.x,b=z-s.z,t=Math.max(0,Math.min(1,(a*s.dx+b*s.dz)*s.inv));
    if((a-t*s.dx)**2+(b-t*s.dz)**2<(s.r+(mounted?.68:.23))**2) return true;
  }
  return false;
}
