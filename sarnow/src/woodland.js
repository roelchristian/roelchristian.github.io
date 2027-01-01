import {worksRoads} from './economyWorksPlan.js';
import {workerRoads} from './villageWorkersPlan.js';
import {westClear as westTrack} from './westRoutes.js';
import {westLandClear} from './westLandPlan.js';
import {westClear as westYard} from './westHousePlan.js';
import {inLozy,bankDistance} from './lozy.js';
import {inCzertyz} from './czertyz.js';
import {medRoads} from './medPlan.js';
import {medClearing} from './medHoldings.js';
import {forestOpening,coppice} from './medForest.js';
import {pondMargin} from './ponds.js';
import {districtClearance,villageNear} from './districtLand.js';
import {roadX,riverX,halfChannel} from './regionPlan.js';
import {habitat} from './landUse.js';
// One stand per jittered grid cell. The walk and the renderer ask for
// the same tree independently, even before its patch is in sight.
import {nearby} from './forestFinds.js';
import {pondLink,valleyRoads} from './valleyPlan.js';
import {landRoads} from './landPlan.js';
import {countryLots,outRoads} from './outfarmPlan.js';
import {valleyLimit,eastLimit,northLimit,clearCentre,fringeCover} from './forestPlan.js';
import {burnAt} from './foothillWater.js';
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
for(const [line,width] of [...valleyRoads,...medRoads,...outRoads,...landRoads,...worksRoads,...workerRoads,
  ...countryLots.map(([x,z,w,d])=>[[[x-w/2,z],[x+w/2,z]],d])]) for(let i=1;i<line.length;i++) {
  const [x,z]=line[i-1],[a,b]=line[i],r=line===pondLink?9.5:width/2+2.3;
  const s={x,z,dx:a-x,dz:b-z,len:(a-x)**2+(b-z)**2,r,
    l:Math.min(x,a)-r,h:Math.max(x,a)+r,m:Math.min(z,b)-r,n:Math.max(z,b)+r};
  for(let row=Math.floor(s.m/112);row<=Math.floor(s.n/112);row++) {
    if(!rides.has(row)) rides.set(row,[]);
    rides.get(row).push(s);
  }
}
function clearing(x,z) {
  if(z>630 && z<2010 && x> -515 && x<555 &&
     (westTrack(x,z,2.4)||westLandClear(x,z,2.4)||westYard(x,z,3)))return true;
  if(z<-3400) return false; // regionalCover already reserves the route, railway and river.
  if(z<-2280) {
    const bank=Math.abs(x-riverX(z));
    if(bank<12 || bank<36 && bank<halfChannel(z)+4) return true;
    // Keep the widening prospect at the end of the old ride, then let
    // woods approach independently from the two shoulders of the valley.
    if(z<-3090 && Math.abs(x-roadX(z))<16+(-3090-z)*.44) return true;
  }
  if(forestOpening(x,z)||medClearing(x,z,5)||pondMargin(x,z)<2 || nearby(x,z,6)) return true;
  for(const s of rides.get(Math.floor(z/112))||empty) {
    if(x<s.l || x>s.h || z<s.m || z>s.n) continue;
    const u=x-s.x,v=z-s.z,t=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)/s.len));
    if((u-t*s.dx)**2+(v-t*s.dz)**2<s.r*s.r) return true;
  }
  return (watercourse(x,z)?.edge??Infinity)<3 || burnAt(x,z)?.edge<3;
}
export function sapling(i,j) {
  let seed=Math.imul(i,15823)^Math.imul(j,332873)^1895;
  seed=Math.imul(seed^(seed>>>16),0x7feb352d);
  seed=Math.imul(seed^(seed>>>15),0x846ca68b);
  const bits=(seed^(seed>>>16))>>>0;
  const x=(i+.11+.78*(bits&1023)/1024)*spacing,z=(j+.11+.78*((bits>>>10)&1023)/1024)*spacing;
  // The skyline beyond the modelled soil is supplied by the terrain mesh.
  if(z>valleyLimit || z< -eastLimit || x< -northLimit ||
     x>6880 || Math.max(Math.abs(x),Math.abs(z))<clearCentre) return;
  let scale=.7+.59*((bits>>>20)&255)/255;
  const cover=fringeCover(x,z);
  if(cover<255) {
    // A separate draw keeps the gaps independent of height and species.
    if(!cover || (Math.imul(bits,0x9e3779b1)>>>24)>=cover) return;
    scale*=.64+.36*cover/255;
  }
  if(clearing(x,z)||districtClearance(x,z,4)||villageNear(x,z,205)) return;
  let site=burnAt(x,z)?.edge<14?'wet':habitat(x,z);
  const mix=Math.imul(bits,0x85ebca6b)>>>24;
  const cohort=.5+.3*Math.sin(x/119+z/76)+.2*Math.cos(x/48-z/91);
  if(x< -1700&&z<950&&x> -6700&&z> -6020){
    if(bankDistance(x,z)<23)site='wet';
    else if(inCzertyz(x,z))site=cohort<.16?'young':'upland';
    else if(inLozy(x,z))site=cohort<.44?'young':'lower';
  }
  // The crown of an old seed tree occasionally rises above the stools.
  // Merchantable trunks are gone from the cut, leaving scattered stools,
  // birch regeneration and open ground between extraction tracks.
  if(site==='cut'||coppice(x,z)) {
    if(mix<120) return;
    if(mix<209) return {x,z,scale,fir:false,species:'stump'};
    if(mix<244) return {x,z,scale:scale*.32,fir:false,species:'birch'};
    return {x,z,scale,fir:false,species:'oak'};
  }
  if(site==='young') {
    scale=(.36+.22*cohort)*(.81+.19*scale);
    return {x,z,scale,fir:false,species:mix<124?'birch':mix<200?'hornbeam':'beech'};
  }
  if(site==='wet')
    return {x,z,scale:scale*(.81+.14*cohort),fir:false,species:mix<184?'alder':'oak'};
  // In sheltered upland compartments older beeches and silver firs tower
  // over the hornbeam. Across the low terraces conifers occur in pockets.
  const high=site==='upland';
  const fir=(bits>>>28)<(high?2+6*cohort:Math.max(0,4*cohort-1.5));
  const spruce=fir && z< -5300 && z> -8000 && x>2900 && mix<90;
  const species=fir?(spruce?'spruce':'fir'):mix<(high?35:74)?'hornbeam':
    mix<(high?65:173)+32*Math.cos(.024*x-.015*z)?'oak':'beech';
  scale*=high?1+.025*cohort:.96+.06*cohort;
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
  // Jitter never approaches a cell boundary closer than .11*spacing.
  // Probe adjacent cells only when their closest trunk could overlap.
  const pad=(mounted?1.29:1)-.11*spacing;
  for(let i=Math.floor((x-pad)/spacing);i<=Math.floor((x+pad)/spacing);i++)
  for(let j=Math.floor((z-pad)/spacing);j<=Math.floor((z+pad)/spacing);j++) {
    const tree=sapling(i,j);
    if(!tree) continue;
    const radius=tree.species==='oak'?.43:tree.fir?.35:tree.species==='birch'?.21:.36;
    if((tree.x-x)**2+(tree.z-z)**2<(radius*tree.scale+(mounted?.61:.31))**2) return true;
  }
  return false;
}
