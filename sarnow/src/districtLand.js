import {medRoads} from './medPlan.js';
// Plate I. The outer sheet runs across the watersheds, independently of
// the roads. Preserve a margin beyond every road and both railway ends.
import {nahujApproach,districtRoutes,nahujSites,nahujRoadStart,luzekRoadStart,districtRail,districtSites,northSites,luzekSites,districtRivers,districtBridges} from './districtPlan.js';
import {riverLevel,railLevel,riverX,halfChannel,riverDepth,riverOffset} from './regionPlan.js';
export const districtBoundary=[[-12280,2970],[-12420,540],[-12340,-3640],[-12450,-7950],
  [-12320,-11600],[-12300,-14210],[-12040,-17190],[-8180,-17320],[-4230,-17200],
  [-630,-17340],[2130,-17300],[2800,-15700],[3400,-13600],[5400,-13580],
  [6650,-13500],[6800,-10600],[6610,-7600],[6790,-4700],[6630,-1600],[6770,2400],
  [6090,3110],[5520,4320],[4920,4850],[4220,4830],[3380,4590],[2880,3980],[2460,3180],[620,3240],[-1490,3180],[-4020,3250],
  [-6890,3120],[-9750,3220],[-12280,2970]];
export function districtEdge(x,z){
  let inside=false,d=Infinity;
  for(let i=1;i<districtBoundary.length;i++){
    const [a,b]=districtBoundary[i-1],[c,e]=districtBoundary[i],u=c-a,v=e-b;
    if((b>z)!==(e>z)&&x<a+(z-b)*u/v)inside=!inside;
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
    d=Math.min(d,(x-a-u*t)**2+(z-b-v*t)**2);
  }
  return (inside?1:-1)*Math.sqrt(d);
}
export const districtInside=(x,z)=>Math.abs(x)<5600&&z<3000&&z> -13250||districtEdge(x,z)>0;
const sites=[...Object.values(districtSites),...Object.values(northSites),...Object.values(nahujSites),...Object.values(luzekSites),[-5100,-15100],[-10500,-2750]],cells=new Map(),empty=[];
const key=(x,z)=>Math.floor(x/96)*512+Math.floor(z/96);
// Terrain and forest sampling visit millions of points. Only inspect the
// villages and bridge decks that can reach the current survey square.
// Preserve registry order where the grades of two approaches overlap.
function neighbourhood(items,reach,centre){
  const grid=new Map();
  for(const item of items){
    const [x,z]=centre(item);
    for(let i=Math.floor((x-reach)/96);i<=Math.floor((x+reach)/96);i++)
      for(let j=Math.floor((z-reach)/96);j<=Math.floor((z+reach)/96);j++){
        const id=i*512+j;
        if(!grid.has(id))grid.set(id,[]);
        grid.get(id).push(item);
      }
  }
  return grid;
}
const nearbySites=neighbourhood(sites,490,p=>p);
const nearbyBridges=neighbourhood(districtBridges,200,b=>[b.x,b.z]);
// Near-bank tests run once per ground chord. Keep distant terrace
// segments out of this inner loop and reuse the same station objects.
const nearCells=new Map(),waterCells=new Map();
const fade=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
function register(path,width,kind){
  const localLane=medRoads.some(route=>route[0]===path)||
    districtRoutes.slice(nahujRoadStart+2).some(route=>route[0]===path);
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,b]=path[i],u=a-x,v=b-z,len=u*u+v*v;
    if(!len)continue;
    const reach=kind===2?districtRivers.findIndex(([p])=>p===path):-1;
    const pondBank=path===districtRoutes[2][0] && Math.abs(z+560)<285;
    const r=kind===2?(reach===3?84:reach===7?280:reach===6?204:reach===4?195:385):kind===1?55:pondBank?176:76;
    const s={x,z,u,v,len,width,kind,path,i,reach,localLane};
    for(let j=Math.floor((Math.min(x,a)-r)/96);j<=Math.floor((Math.max(x,a)+r)/96);j++)
      for(let k=Math.floor((Math.min(z,b)-r)/96);k<=Math.floor((Math.max(z,b)+r)/96);k++){
        const id=j*512+k;
        if(!cells.has(id))cells.set(id,[]);
        cells.get(id).push(s);
        if(kind===2){
          if(Math.max(j*96-Math.max(x,a),Math.min(x,a)-(j+1)*96,
             k*96-Math.max(z,b),Math.min(z,b)-(k+1)*96)>74)continue;
          if(!waterCells.has(id))waterCells.set(id,[]);
          waterCells.get(id).push(s);
        }
        if(!nearCells.has(id))nearCells.set(id,[]);
        nearCells.get(id).push(s);
      }
  }
}
const ruralRoads=[...districtRoutes,...medRoads];
for(const [p,w] of ruralRoads)register(p,w,0);
for(const p of districtRail)register(p,5,1);
for(const [p,w] of districtRivers)register(p,w,2);
function distance(x,z,s){
  const u=x-s.x,v=z-s.z,t=Math.max(0,Math.min(1,(u*s.u+v*s.v)/s.len));
  return (u-s.u*t)**2+(v-s.v*t)**2;
}
// This road is drawn and graded on the valley sheet. Reserve its
// right of way here without registering a second terrain surface.
const [[[ax,az],[bx,bz]],approachWidth]=nahujApproach;
const approach={x:ax,z:az,u:bx-ax,v:bz-az,len:(bx-ax)**2+(bz-az)**2};
export function districtClearance(x,z,pad){
  if(x>ax-pad-approachWidth && x<bx+pad+approachWidth &&
     distance(x,z,approach)<(approachWidth*.5+pad)**2)return true;
  for(const s of (pad<=65?nearCells:cells).get(key(x,z))??empty)if(distance(x,z,s)<(s.width*.5+pad)**2)return true;
  return false;
}
// The coach keeps a collected trot along the inhabited frontages,
// even at a distance from either of the two church stops.
export function nahujStreet(x,z){
  if(x<2550||x>4700||z<40||z>4580)return false;
  for(const s of cells.get(key(x,z))??empty){
    if(s.kind!==0)continue;
    if((s.path===districtRoutes[nahujRoadStart][0]||
      s.path===districtRoutes[nahujRoadStart+2][0]&&(z>670||z<445)||
      s.path===districtRoutes[2][0]&&z>=2180)&&distance(x,z,s)<24**2)return true;
  }
  return false;
}
export function villageNear(x,z,r){
  if(r>=145 && stationPad(x,z)>0)return true;
  const candidates=r>490?sites:nearbySites.get(key(x,z))??empty;
  for(const [a,b] of candidates)if(Math.abs(x-a)<r&&Math.abs(z-b)<r)return true;
  return false;
}
export function districtWet(x,z,pad=.35){
  for(const s of waterCells.get(key(x,z))??empty)if(distance(x,z,s)<(.5*s.width+pad)**2)return true;
  return false;
}
export function crossingAt(x,z){
  for(const b of districtBridges){
    const u=x-b.x,v=z-b.z;
    if(Math.abs(u*b.dx+v*b.dz)<=b.length*.5 && Math.abs(u*b.dz-v*b.dx)<=b.width*.5)return b;
  }
}
export const barLevel=z=>z< -6320?riverLevel(-z):-45+(z+6320)*.0048;
// Level station yards, with long vertical transitions between the two valleys.
export function districtRailHeight(x,z){
  if(x>=2620)return x>5260?railLevel(5260)-.002*(x-5260):railLevel(x);
  return railLevel(2620)-10*fade((2620-x)/6300)+38*fade((z+14900)/11500)*fade(-x/2000);
}
function stationPad(x,z){
  if(x> -4700)return 0;
  const along=x< -9000?z+2750:x+5100,across=x< -9000?x+10500:z+15100;
  return fade((370-Math.abs(along))/125)*fade((224-Math.abs(across-22))/164);
}
// Local datums in metres. The tributary descends quickly over the
// southern lip, then joins the Bar at its exact water level.
export function streamLevel(reach,x,z){
  // Rise from the Bar at Uniatycze to the two Nahujowice terraces.
  // Keep the level at both existing confluences. The second source
  // brook (reach 1) has its own profile beyond the common mouth.
  if(reach===0)return barLevel(z)+20*fade((z+2290)/3520)+.00075*Math.max(0,z-2400);
  if(reach===3)return barLevel(-2700)+.067*(3270-x)+22*fade((3220-x)/290);
  if(reach===4)return -30+.00485*(z+5740)+.00195*Math.max(0,-z-10700);
  if(reach===6)return streamLevel(4,x,-4410)+.008*(z+4410)+9*fade((z+3940)/1880);
  // A westward meander of the Bystrzyca still falls northwards.
  // Keep the end datums and spread that fall across the entire bend.
  if(reach===5)return -15.55+(z-3230+.4*(x+6810))*43.375/19574;
  if(reach===2)return -64+.004*(z+10600);
  if(reach===7) {
    const t=Math.min(1,Math.max(0,(-z-2217)/6063));
    return 13.87+(streamLevel(4,0,-8280)-13.87)*t*(.36+.64*t);
  }
  return barLevel(z);
}
export function bridgeLevel(b){
  if(b.rail)return districtRailHeight(b.x,b.z);
  return (b.regional?riverLevel(-b.z):streamLevel(b.streamIndex,b.x,b.z))+(b.streamIndex===3?1.2:2.4);
}
// Keep a short earthen bench under each rural sill. Feather it into
// the surrounding slope before the ditch, the road or the next plot.
const benches=new Map();
export function districtHeight(x,z,h){
  if(Math.abs(x)<1120&&Math.abs(z)<1320)return h;
  let y=contourHeight(x,z,h);
  // Restore the Bar after all district surfaces, including the toe of the
  // Zbór terraces. Blend the final banks without raising either tributary.
  if(z<=-5700&&x> -1320&&x<2600) {
    const u=x-riverX(z),half=halfChannel(z),bank=Math.abs(u)-half;
    if(bank<6) {
      const k=riverOffset(z),t=u/half-k,f=t/(1-Math.sign(t)*k);
      const floor=riverLevel(-z)+(bank<0?-riverDepth(z)*(1-f*f):
        Math.min(.76,bank*(.32+.33*Math.sign(u)*k)));
      const edge=fade((6-bank)/5);
      y+=(Math.min(floor,y)-y)*edge;
    }
  }
  const lots=benches.get(key(x,z));
  if(!lots)return y;
  let rise=0,weight=0;
  for(const [a,b,w,d,level] of lots){
    const edge=Math.max(Math.abs(x-a)-w,Math.abs(z-b)-d);
    if(edge>6)continue;
    if(edge<=0)return level+(y-level)*.13;
    const f=fade((6-edge)/6);
    rise+=(level-y)*f;weight+=f;
  }
  return weight && !districtClearance(x,z,1)?y+.87*rise/Math.max(weight,1):y;
}
function contourHeight(x,z,h){
  if(Math.abs(x)<1120&&Math.abs(z)<1320)return h;
  // Folded southern spurs above the Bar, a flatter northern drainage
  // basin, and a shallow saddle joining the two surveys.
  const ripple=6*Math.sin(x/267+z/469)+3*Math.sin(z/182-x/361);
  const south=fade((x-2210)/1360)*fade((z+6200)/2450);
  const ridge=fade((x-3920)/2060);
  const basin=-11+.005*z+ripple+ridge*(71+16*Math.sin(z/535+x/314));
  h+=(basin-h)*south;
  // The village occupies streamside benches between 364 and 376 m.
  // Above the western bend the valley climbs towards Kruhelnica.
  // Retain the original water divide at the southern woodland ride.
  if(x>2155&&z> -455&&x<5750){
    const lip=3120+Math.max(0,z-2510)*.78;
    const rise=Math.abs(x-lip);
    const fold=.037*rise+Math.min(1,rise/520)*ripple;
    // Above the cart road, begin the descent earlier on the wooded
    // shoulder. Retain the same river bench and the heights at the fork.
    const shoulder=155*fade((z-950)/500)*fade((2400-z)/500);
    const blend=fade((x-2310+shoulder)/(510+shoulder))*fade((z+1160)/1580)*
      fade((z+455)/285)*fade((4290-x+1410*fade((z-2000)/1200))/1000);
    h+=(streamLevel(0,x,z)+2+fold-h)*blend;
  }
  const north=fade((-x-1700)/1780)*Math.max(fade((-z-850)/2250),fade((-x-4700)/1650));
  h+=(-9+z*.004+ripple-h)*north;
  // 1880 spot heights relative to Bronica (292 m, local y ≈ -25).
  // Interpolate the watershed, leaving the inhabited valley floors alone.
  if(x< -1720&&x> -4630&&z< -320&&z> -7130){
    const weight=fade((-x-1720)/900)*fade((4630+x)/800)
      *fade((-z-320)/760)*fade((7130+z)/1350);
    const crest=-2720-1030*fade((-z-1120)/2790)+87*Math.sin((z+1120)/220);
    const shoulder=(x-crest)/730;
    const top=45-7*fade((-z-1120)/2790)-33*fade((-z-3950)/2420);
    const folds=fade((-z-1160)/440)*fade((z+3810)/560);
    const gullies=folds*(9+6*Math.cos((z-.36*x)/147)+3*Math.sin(z/71+x/142));
    h+=weight*(top-24*shoulder*shoulder/(1+shoulder*shoulder)-gullies-h);
  }
  // Ease the descent over the north bank, starting 12 m farther back
  // to meet the raised Zbór terrace without steepening the pond lane.
  const approach=x>2460 && x<2670 && Math.abs(z+560)<90 ? fade((90-Math.abs(z+560))/65) : 0;
  let radius=76+100*approach,nearest=radius**2,best;
  // The cell already contains the road, rail and water segments in
  // survey order. Find the nearest of each in the same traversal.
  const id=key(x,z);
  let d=Infinity,w=0,rail=Infinity,reach=-1,creek=Infinity;
  for(const s of cells.get(id)??empty){
    const q=distance(x,z,s);
    if(s.kind===0){
      if(q<nearest){nearest=q;best=s;}
      continue;
    }
    if(s.kind===2){
      if(s.reach===3){creek=Math.min(q,creek);continue;}
      if(q<d){d=q;w=s.width;reach=s.reach;}
    }
    if(s.kind===1)rail=Math.min(rail,q);
  }
  if(rail<55**2)h+=(districtRailHeight(x,z)-h)*fade((55-Math.sqrt(rail))/49)*fade((Math.abs(x-riverX(z))-halfChannel(z))/4);
  if(d<385**2){
    const bank=Math.sqrt(d)-w/2;
    const level=streamLevel(reach,x,z);
    // At the Medweżanka seam fade the new flood meadow in downstream
    // of the last woodland section. Preserve its original bed above it.
    const merge=reach===7?fade((-z-2217)/73):1;
    const spread=reach===7?fade((273-bank)/241):reach===6?fade((198-bank)/155):
      reach===4?fade((190-bank)/160):fade((380-bank)/330);
    const grass=.38+Math.min(4,Math.max(0,bank)*.058);
    const bed=level+grass-1.16*fade((3-bank)/4);
    const channel=reach===7&&z<=-2217?fade((5-bank)/4):0;
    h+=(bed-h)*spread*Math.max(merge,channel);
  }
  if(creek<84**2){
    const bank=Math.sqrt(creek)-1.7,level=streamLevel(3,x,z);
    const y=level+.58+.067*Math.max(0,bank)-1.49*fade((3-bank)/3.5);
    const weight=fade((81-bank)/66)*fade((Math.sqrt(d)-w/2+3)/20);
    h+=(y-h)*weight;
    if(bank<2)h=Math.min(h,level-.52+.42*(bank+1.7));
    if(creek<d){d=creek;w=3.4;}
  }
  // Maintain a continuous track bed up to the bridge abutment.
  if((reach>=4 || reach===2) && rail<55**2){
    const ballast=fade((55-Math.sqrt(rail))/49)*fade((Math.sqrt(d)-w/2)/9);
    h+=(districtRailHeight(x,z)-h)*ballast;
  }
  // Restore the wet thread under the rails. The regional and district
  // grades were fitted independently and meet above water on the deck.
  if(z< -6300&&rail<55**2){
    const bank=Math.abs(x-riverX(z))-halfChannel(z);
    if(bank<55)h+=(districtRailHeight(x,z)-h)*fade((55-Math.sqrt(rail))/49)*fade(bank/9);
  }
  let gradeBlend=1;
  for(const b of nearbyBridges.get(id)??empty){
    const u=x-b.x,v=z-b.z;
    if(Math.abs(u)>200||Math.abs(v)>200)continue;
    const along=Math.abs(u*b.dx+v*b.dz)-b.length/2,across=Math.abs(u*b.dz-v*b.dx);
    if(along>100||across>40)continue;
    gradeBlend=Math.min(gradeBlend,fade((along-7)/27));
    // The post-road grade continues straight through the floodplain.
    // Cut it away under the timbers, then meet each sleeper at the sill.
    if(b.regional&&!b.rail&&along<0){
      const cap=bridgeLevel(b)-1.8*fade(-along/3);
      h+=(Math.min(h,cap)-h)*fade((b.width+7-across)/7);
    }
    if(along< -3||b.rail)continue;
    const bank=b.regional?Math.abs(x-riverX(z))-halfChannel(z):Math.sqrt(d)-w/2;
    h+=(bridgeLevel(b)-h)*fade((along+3)/3)*fade((100-along)/92)*fade((26-across)/20)*fade(bank/2);
  }
  // The Sambor road and the railway share a level crossing west of
  // Kranzberg. Carry the embankment under both approach ramps.
  const crossing=x< -10150 && Math.abs(z+1970)<450?
    fade((335-Math.abs(x+10500))/300)*fade((450-Math.abs(z+1970))/200):0;
  const pad=Math.max(crossing,stationPad(x,z));
  if(pad)h+=(districtRailHeight(x,z)-h)*pad;
  if(!grading||pad===1)return h;
  if(!best)return h;

  const {path,i,u,v,len}=best,profile=grades.get(path);
  const t=Math.max(0,Math.min(1,((x-best.x)*u+(z-best.z)*v)/len));
  const road=profile[i-1]*(1-t)+profile[i]*t;
  // Ease out of the steeper verges as the road enters a farmyard.
  if(best.localLane)radius=19;
  for(const [a,b] of nearbySites.get(id)??empty)if(Math.abs(a-x)<330&&Math.abs(b-z)<330)
    radius=Math.min(radius,20+56*fade((Math.hypot(a-x,b-z)-185)/125));
  const weight=fade((Math.sqrt(rail)-3)/20)*fade((radius-Math.sqrt(nearest))/(radius-8))*fade((Math.sqrt(d)-w/2-4)/30);
  return h+(road-h)*weight*gradeBlend;
}

// Ease the cuttings on the new roads, pinning both ends and every shared
// junction. Work from the raw contours once, independently of draw order.
let grading=false;
const grades=new Map();
export function surveyDistrict(terrain,buildings){
  const uses=new Map();
  for(const [line] of ruralRoads)for(const p of line)uses.set(String(p),(uses.get(String(p))||0)+1);
  // Grade the existing forest lane first. Fit the spur to the finished
  // crown so the new junction cannot introduce a hump in the through road.
  const ridge=districtRoutes[7][0],spur=districtRoutes[luzekRoadStart][0];
  const fork=ridge.findIndex(([x,z])=>x===spur[0][0]&&z===spur[0][1]);
  for(const [line] of ruralRoads){
    const profile=line.map(([x,z])=>terrain(x,z)),pinned=line.map(([x,z],i)=>
      uses.get(String(line[i]))>1 || districtBridges.some(b=>Math.hypot(x-b.x,z-b.z)<b.length/2+16));
    if(line===ridge)pinned[fork]=false;
    if(line===spur)profile[0]=grades.get(ridge)[fork];
    const passes=line===districtRoutes[nahujRoadStart+2][0]?150:84;
    // The road is fixed while the vertical profile is smoothed.
    const lengths=line.map(([x,z],i)=>i?Math.hypot(x-line[i-1][0],z-line[i-1][1]):0);
    const a=new Float64Array(line.length);
    for(let pass=0;pass<passes;pass++){
      a.set(profile);
      for(let i=1;i<a.length-1;i++){
        if(pinned[i])continue;
        const l=lengths[i],r=lengths[i+1];
        profile[i]=(a[i]+(r*a[i-1]+l*a[i+1])/(l+r))*.5;
      }
    }
    grades.set(line,profile);
  }
  grading=true;
  const pads=buildings.map(([x,z,w,d])=>[x,z,w/2+.5,d/2+.5,terrain(x,z)]);
  for(const pad of pads){
    const [x,z,w,d]=pad;
    for(let i=Math.floor((x-w-6)/96);i<=Math.floor((x+w+6)/96);i++)
      for(let j=Math.floor((z-d-6)/96);j<=Math.floor((z+d+6)/96);j++){
        const id=i*512+j;
        if(!benches.has(id))benches.set(id,[]);
        benches.get(id).push(pad);
      }
  }
}
