import {roadX,riverX} from './regionPlan.js';
// One stand per jittered grid cell. The walk and the renderer ask for
// the same tree independently, even before its patch is in sight.
import {nearby} from './forestFinds.js';
import {valleyRoads} from './valleyPlan.js';
import {landRoads} from './landPlan.js';
import {outRoads} from './outfarmPlan.js';
import {inWoods,clearCentre,fringeCover} from './forestPlan.js';
import {watercourse} from './valleyWater.js';
import {heights} from './valleyGrid.js';
export const spacing=7;

const unit=t=>Math.max(0,Math.min(1,t));
// The valley survey is in decimetres. Read the local aspect and convexity
// once per grid node. Fade the influence of the last contour into the
// unsurveyed forest rather than projecting long stripes out to the edge.
const shelter=heights.map((row,i)=>row.map((h,j)=>{
  if(!i || !j || i===64 || j===64) return 0;
  const north=heights[i-1][j],south=heights[i+1][j];
  const east=row[j-1],west=row[j+1];
  return Math.max(-1,Math.min(1,(south-north+.5*(west-east))/240+
    (north+south+east+west-4*h)/130));
}));
function aspect(x,z) {
  const u=x/70+32,v=z/70+32;
  if(u<=0 || u>=64 || v<=0 || v>=64) return 0;
  const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
  return (1-a)*((1-b)*shelter[i][j]+b*shelter[i][j+1])+
    a*((1-b)*shelter[i+1][j]+b*shelter[i+1][j+1]);
}

// Stand age varies over several tree lengths. The outer timber and
// sheltered Beskid foothills carry the taller storey, with shorter
// regeneration in the same stands. Coordinates run south and west.
export function standGrowth(x,z) {
  const fold=Math.sin(x*.012+z*.009)+.55*Math.cos(z*.022-x*.017);
  const cohort=Math.cos(.033*x+.024*z+fold)+.56*Math.sin(.043*z-.018*x);
  const mature=unit((Math.hypot(x,z)+155*fold-1550)/1180);
  const foothill=unit((x+.28*z-700)/1650);
  return .96+.16*mature+.09*foothill+.075*fold+.084*cohort+.12*aspect(x,z);
}

// Each streamed stand only needs the road segments in its own strip.
const rides=new Map(),empty=[];
for(const [line,width] of [...valleyRoads,...outRoads,...landRoads]) for(let i=1;i<line.length;i++) {
  const [x,z]=line[i-1],[a,b]=line[i],r=width/2+2.3;
  const s={x,z,dx:a-x,dz:b-z,len:(a-x)**2+(b-z)**2,r,
    l:Math.min(x,a)-r,h:Math.max(x,a)+r,m:Math.min(z,b)-r,n:Math.max(z,b)+r};
  for(let row=Math.floor(s.m/112);row<=Math.floor(s.n/112);row++) {
    if(!rides.has(row)) rides.set(row,[]);
    rides.get(row).push(s);
  }
}
function clearing(x,z) {
  if(z<-2280 && (Math.abs(x-riverX(z))<12 || (z<-3090 && Math.abs(x-roadX(z))<16+( -3090-z)*.44))) return true;
  if(nearby(x,z,6)) return true;
  for(const s of rides.get(Math.floor(z/112))||empty) {
    if(x<s.l || x>s.h || z<s.m || z>s.n) continue;
    const u=x-s.x,v=z-s.z,t=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)/s.len));
    if((u-t*s.dx)**2+(v-t*s.dz)**2<s.r*s.r) return true;
  }
  return (watercourse(x,z)?.edge??Infinity)<3;
}
export function sapling(i,j) {
  let seed=Math.imul(i,15823)^Math.imul(j,332873)^1895;
  seed=Math.imul(seed^(seed>>>16),0x7feb352d);
  seed=Math.imul(seed^(seed>>>15),0x846ca68b);
  const bits=(seed^(seed>>>16))>>>0;
  const x=(i+.11+.78*(bits&1023)/1024)*spacing,z=(j+.11+.78*((bits>>>10)&1023)/1024)*spacing;
  if(Math.max(Math.abs(x),Math.abs(z))<clearCentre) return;
  let scale=.7+.59*((bits>>>20)&255)/255;
  if(!inWoods(x,z)) {
    const cover=fringeCover(x,z);
    // A separate draw keeps the gaps independent of height and species.
    if(!cover || (Math.imul(bits,0x9e3779b1)>>>24)>=cover) return;
    scale*=.64+.36*cover/255;
  }
  if(clearing(x,z)) return;
  const fir=(bits>>>28)<6+3*Math.sin(.012*x+.018*z);
  // The old fir stands keep their outlines. Let beech and oak dominate
  // in separate drifts, with a shorter second storey of hornbeam.
  const mix=Math.imul(bits,0x85ebca6b)>>>24;
  const species=fir?'fir':mix<52?'hornbeam':
    mix<134+46*Math.cos(.024*x-.015*z)?'oak':'beech';
  const growth=standGrowth(x,z);
  const young=(Math.imul(bits,0x27d4eb2d)>>>24)/256;
  const leader=fir || species==='beech';
  const vigour=leader?growth:1+(growth-1)*(species==='oak'?.56:.24);
  // Preserve a broken lower canopy and a few old emergent stems.
  const age=young<.17?.57+2.53*young:1;
  const limit=fir?1.68:species==='beech'?1.81:species==='oak'?1.52:1.35;
  const size=scale*vigour*age;
  // Ease towards the upper envelope without a flat cut across crowns.
  const taper=leader?.19:.28;
  const knee=limit-taper;
  scale=size<=knee?size:knee+taper*(size-knee)/(taper+size-knee);
  return {x,z,scale,fir,species};
}
export function hitsTrunk(x,z,mounted) {
  if(Math.max(Math.abs(x),Math.abs(z))<clearCentre) return false;
  const a=Math.floor(x/spacing),b=Math.floor(z/spacing);
  for(let i=a-1;i<=a+1;i++) for(let j=b-1;j<=b+1;j++) {
    const tree=sapling(i,j);
    if(tree && (tree.x-x)**2+(tree.z-z)**2<(.36*tree.scale+(mounted?.61:.31))**2) return true;
  }
  return false;
}
