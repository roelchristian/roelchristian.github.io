// Metres in the estate survey. Each run ends at a pier, gate or natural
// break. Keep this sheet independent of the scene for the map and workers.
import {bridgeFrame} from './hillPlan.js';
export const demesne=[];
function run(kind,...points) {
  for(let i=1;i<points.length;i++)
    demesne.push({kind,a:points[i-1],b:points[i],start:i===1,end:i===points.length-1});
}
// The outer returns of the lodges. Leave the lane behind the porter free.
run('iron',[-467,-54],[-467,-92]);
run('iron',[-467,-17],[-467,18]);
run('stone',[-467,-92],[-461,-132],[-437,-172],[-405,-212],[-362,-251],[-312,-278],[-257,-297],[-206,-303]);
run('stone',[-450,49],[-442,69],[-444,94],[-455,115]);
// Follow the margin of the home farm, inside the cart roads.
run('farm',[-206,-303],[-148,-297],[-94,-281],[-41,-260],[-3,-243],[33,-241],[39,-240]);
run('farm',[53,-238],[82,-238]);
run('farm',[94,-238],[166,-238],[181,-227],[178,-203]);
run('farm',[207,-150],[213,-144],[217,-95],[226,-69]);
// From south to north the pasture is to the east (-z); the return
// down the meadow has pasture on the south (+x).
run('haha',[358,214],[347,162],[342,111],[337,64],[328,13],[314,-21],[288,-46],[257,-61],[226,-69]);
// Interrupted split oak at the wood and the mill. The water closes the park.
run('wood',[358,214],[365,259],[362,298],[348,341],[325,382],[306,414]);
run('wood',[286,450],[274,464]);
run('wood',[-406,148],[-396,173],[-386,193]);
run('wood',[-335,249],[-304,266],[-261,275],[-236,290]);
run('wood',[-197,318],[-183,333]);

// Index once. Test only nearby runs, including the ends of folded gates.
const grid=new Map();
for(const {a:[x,z],b:[X,Z],kind} of demesne) {
  const dx=X-x,dz=Z-z,inv=1/(dx*dx+dz*dz);
  const s={kind,x,z,dx,dz,inv,r:kind==='wood'?.11:kind==='farm'?.46:kind==='haha'?.44:.34};
  for(let i=Math.floor((Math.min(x,X)-2)/32);i<=Math.floor((Math.max(x,X)+2)/32);i++)
    for(let j=Math.floor((Math.min(z,Z)-2)/32);j<=Math.floor((Math.max(z,Z)+2)/32);j++) {
      const k=i*65536+j;
      if(!grid.has(k)) grid.set(k,[]);
      grid.get(k).push(s);
    }
}
export function boundaryBlocked(x,z,mounted=false,skip) {
  if(x< -470||x>368||z< -306||z>461) return false;
  // Keep the wall and trench continuous under the span. The parapet
  // defines the usable width and the crossing is for pedestrians only.
  if(x>330 && x<340 && z>35 && z<42) {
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
    if(s===skip)continue;
    const a=x-s.x,b=z-s.z,t=Math.max(0,Math.min(1,(a*s.dx+b*s.dz)*s.inv));
    if((a-t*s.dx)**2+(b-t*s.dz)**2<(s.r+(mounted?.68:.23))**2) return true;
  }
  return false;
}

// Only the low farm coping. Leave end piers, gates and returns solid.
export function lowWall(x,z,u,v) {
  const list=grid.get(Math.floor(x/32)*65536+Math.floor(z/32));
  if(list)for(const s of list) {
    if(s.kind!=='farm')continue;
    const len=1/Math.sqrt(s.inv),a=x-s.x,b=z-s.z;
    const t=(a*s.dx+b*s.dz)/len;
    if(t>3 && t<len-3 && Math.abs(a*s.dz-b*s.dx)<.69*len &&
       Math.abs(u*s.dz-v*s.dx)>.89*len)return s;
  }
}
