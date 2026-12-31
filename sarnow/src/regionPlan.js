// Plate I, using the walk's x south / z west axes. The monastery junction,
// Lisznia, Drohobycz and station are control points, not surveyed heights.
// Keep this independent of the renderer and of the forest worker's imports.
export const monasteryLevel=-19.5;
export const regionalSites={
  monastery:[25,-4500], lisznia:[1810,-6320],
  drohobycz:[4380,-10550], station:[4020,-12900]
};
const fade=t=>t<0?0:t>1?1:t*t*(3-2*t);
const blend=(a,b,t)=>a+(b-a)*fade(t);

// A monotone cubic keeps the river falling and avoids overshoot on the
// level bridge deck. Keys are eastings in metres from the house.
function curve(stations) {
  const rate=([x,a],[y,b])=>(b-a)/(y-x);
  const slopes=stations.map((p,i)=>{
    const u=rate(stations[i-1]??p,p),v=rate(p,stations[i+1]??p);
    return i===0?v:i===stations.length-1?u:u*v>0?2*u*v/(u+v):0;
  });
  return x=>{
    let i=0,j=stations.length-1;
    while(j>i+1) {
      const m=(i+j)>>1;
      if(stations[m][0]<=x) i=m; else j=m;
    }
    const [a,y]=stations[i],[b,h]=stations[j],w=b-a,t=Math.max(0,Math.min(1,(x-a)/w));
    return blend(y,h,t)+w*t*(1-t)*((1-t)*slopes[i]-t*slopes[j]);
  };
}
// Preserve the existing forest ride and the clearances on its five chords.
const forest=[[1740,88],[2250,145],[2400,175],[2590,206],[2780,182],[2930,197],[3314,294]];
const bends=[[3314,294],[3360,300],[3470,244],[3580,127],[3670,69],[3750,55],
  [3850,55],[3970,83],[4050,76],[4220,18],[4380,25],[4500,25],[4560,25],[4700,86],
  [4900,313],[5380,704],[5810,1288],[6320,1810],[6580,1922],[7220,2400],
  [7970,2670],[8680,3290],[9520,3860],[10100,4210],[10550,4380],[10920,4230],
  [11480,4270],[11830,4060],[12410,3980],[12900,4020]];
const axis=curve(bends);
export function roadX(z) {
  const e=-z;
  if(e>=3314) return axis(e);
  for(let i=1;i<forest.length;i++) {
    const [a,x]=forest[i-1],[b,y]=forest[i];
    if(e<=b) return x+(y-x)*(e-a)/(b-a);
  }
}
// Independent limits on the reverse slopes, along the lower water
// meadows and behind the developed town. Neither bank follows road bends.
// Hold the old throat until the walking areas overlap at the timber road.
const north=curve([[2190,-810],[3300,-810],[3690,-1190],[4070,-1030],
  [4600,-1530],[5020,-1360],[5620,-510],[6330,-90],[6830,610],
  [7370,1410],[7860,1260],[8430,2100],[9100,2230],[9700,3010],
  [10230,3130],[10650,3260],[11340,3070],[11800,3230],[12450,2910],
  [13020,3020],[13360,3270],[13600,3660]]);
const south=curve([[2190,990],[3300,990],[3560,1310],[4020,1180],
  [4480,1450],[4950,1410],[5330,2120],[5900,3100],[6310,3610],
  [6730,3520],[7130,3860],[7710,3590],[8190,3950],[8720,4240],
  [9280,4570],[9810,5100],[10440,5130],[10860,5190],[11460,4990],
  [12120,5300],[12590,5220],[13000,5100],[13350,5060],[13600,4690]]);
export function regionEdges(z){return [north(-z),south(-z)];}

// The through line bends beyond the points, with a shallow cutting
// on the north side and a low embankment beside the water meadows.
export function throughRail(x){
  const d=Math.max(0,Math.abs(x-4020)-398);
  return -12962.5-d*d*(x<4020?.000154:.000245);
}
export function railLevel(x){
  const d=Math.max(0,Math.abs(x-4020)-420);
  return -62+(x<4020?.009:-.0055)*d*d/(d+90);
}

function points(stations,fn,interval) {
  const line=[];
  for(let i=1;i<stations.length;i++) {
    const a=stations[i-1][0],b=stations[i][0],n=Math.ceil((b-a)/interval);
    for(let j=0;j<n;j++) {
      const z=-(a+(b-a)*j/n);
      line.push([fn(z),z]);
    }
  }
  const end=-stations.at(-1)[0];
  line.push([fn(end),end]);
  return line;
}
export const stationRoad=points(bends,roadX,12);
// Include the inn in the measured route without changing the survey spline.
stationRoad.splice(stationRoad.findIndex(([,z])=>z< -9600),0,[roadX(-9600),-9600]);
export const regionalRoad=stationRoad;
export const regionRoutes=[[regionalRoad,7.6],[[[0,-4500],[25,-4500]],5.2]];
const grade=curve([[2244,2.72],[2380,2.6],[2640,-3.6],[2810,-3.2],[3140,-12],
  [3280,-13],[3510,-20],[3600,-21.4],[3775,-28],[3825,-28],[4020,-23.5],
  [4200,-24.3],[4360,monasteryLevel],[4640,monasteryLevel],[4960,-23],[5380,-28],
  [5800,-33],[6320,-37],[6910,-41],[8250,-45],[9180,-50],[10550,-57],[12900,-62]]);
const waterLine=[[1960,-447],[2340,-350],[2490,-335],[2700,-242],[2870,-263],
  [3080,-156],[3270,-105],[3380,-123],[3520,-75],[3700,-69],[3760,-5],[3840,115],
  [3900,193],[4090,252],[4190,228],[4500,342],[4680,307],[5010,620],[5380,1050],
  [5720,1760],[6320,2450],[7120,2760],[8250,3600],[9130,3980],[10550,5150],[12900,5320]];
const river=curve(waterLine);
// Continue the last straight chord of the upper valley through the seam.
export const riverX=z=>z>-2340&&z<=-1960?-350-(z+2340)*97/380:river(-z);
export const regionStream=points(waterLine.slice(1),riverX,10);
export const riverLevel=curve([[2340,-23],[2930,-26],[3800,-30.4],[4450,-35],[5520,-40],
  [6320,-45],[8250,-53],[10550,-64],[12900,-70]]);
// Modelled ordinary flow. Sample the cross-sections once, so terrain,
// movement and the map can all interpolate the same pools and gravel bars.
// A positive turn puts the outside of the bend on the +x bank.
const radii=[],projected=[],depths=[],offsets=[];
for(let e=2340;e<=13604;e+=8){
  const x=river(e),slope=e===2340?97/380:(riverX(-e-2)-riverX(-e+2))*.25;
  const turn=Math.tanh((2*x-river(e-48)-river(e+48))/(9+8*slope*slope));
  const free=fade((e-2340)/60)*fade((Math.abs(e-3800)-22)/58);
  const down=fade((e-2340)/6900);
  const bar=Math.sin(e/17+1.7*Math.sin(e/88))*.62+.38*Math.cos(e/32);
  const pool=fade(.42+.58*bar+.52*Math.abs(turn));
  // Ordinary wetted width, using the Bystrytsia as a local analogue
  // (Bairak 2024, p. 115). Widen on open reaches and pinch at the
  // terraces. Neither the 1877 sheet nor this model gives gauge data.
  const open=fade((e-3860)/3480)*(1-.55*fade((e-10400)/2200));
  const floodplain=fade(.5+.39*Math.sin(e/384)+.22*Math.cos(e/181));
  const radius=3.5+.15*fade((e-2340)/60)+free*(.1+open*(1.35+1.86*floodplain)
    +.44*Math.sin(e/72)+.19*Math.sin(e/21)-.39*bar);
  radii.push(radius);
  projected.push(radius*Math.hypot(1,slope));
  depths.push(.85+free*(.31+.12*down+1.08*pool-.85));
  offsets.push(free*(.32*turn+.12*Math.sin(e/68)));
}
function sample(values,z){
  const t=Math.max(0,Math.min(values.length-1,(-z-2340)/8)),i=Math.floor(t);
  return values[i]+(t-i)*((values[i+1]??values[i])-values[i]);
}
export const riverRadius=z=>sample(radii,z);
export const riverDepth=z=>sample(depths,z);
export const halfChannel=z=>sample(projected,z);
export const riverOffset=z=>sample(offsets,z);

export function regionGround(x,z) {
  return Math.abs(x-55)<=4.08 && Math.abs(z+3800)<=13?-27.955:null;
}
export function regionClear(x,z) {
  if(z> -2340) return true;
  // Where the yard narrows to the fenced through line, retain the
  // same safety margin as at the ends of the existing station platform.
  if(z<-12900 && x>=2620&&x<=5260 && Math.abs(x-4020)>400 && Math.abs(z-throughRail(x))<3.6)return false;
  if(Math.abs(z+3800)<13.4 && Math.abs(Math.abs(x-55)-3.95)<.44) return false;
  return regionGround(x,z)!==null || Math.abs(x-riverX(z))>halfChannel(z)+.45;
}

// Seasonal crop colours use the same encoded palette as the lower
// holdings. Local strip directions turn with the shoulders of the valley.
const grain=[0xaaa2be,0x8498d3,0xb49ab1,0x9b90cd];
export function fieldTint(x,z,a=roadX(z),distance=Math.abs(x-riverX(z))){
  const e=-z,band=Math.abs(x-a);
  // Narrow fields run up behind the cottage plots on Stryjska.
  const setback=e>11190&&e<12260?92+17*Math.sin(e*.028)+12*Math.cos(x*.032):242;
  if(e>12270&&e<12590&&x>4090&&x<4440)return 0;
  if(e>9940&&e<11070&&x>4030&&x<4680)return 0;
  if(e<=5140 || e>15400 || distance<82 ||
    band<(e<5780?108:e<6830?225:e<8550?98:e<9940?192:setback) ||
    band>1020+152*Math.sin(e/422+x/620)) return 0;
  if(e<5600 && Math.abs(x-680)<95 && e>5390 ||
    e>12530 && (Math.abs(x-4020)<474 && e<13125 || Math.abs(z-throughRail(x))<54)) return 0;
  const district=Math.floor((e+.17*x)/521);
  const strip=Math.floor((e+x*(district%2?.19:-.11))/(38+district%5*6));
  const lot=Math.floor((x-.34*e)/257);
  const v=Math.abs(strip+3*lot+district);
  return v%7<2?0:grain[v%4];
}

// Two branching hollows on the shoulders of the Bar, cut into the
// pasture rather than the river bed. The central strip stays damp.
export function hollow(x,e){
  if(e<3360||e>9000)return 0;
  const delta=e<5710?e-4180+.65*x+44*Math.sin(x/134):
    e-7410+.46*(x-2800)-71*Math.sin(x/181);
  const width=e<5710?113:156;
  if(Math.abs(e-5710)<220)return 0;
  return fade(1-Math.abs(delta)/width)*fade((e-3360)/180)*fade((9000-e)/300)*fade((Math.abs(e-5710)-220)/360);
}

// The transverse section opens downstream. Low terraces carry the road,
// with damp meadows next to the river and long folds above the fields.
export function regionHeight(x,z,existingHeight) {
  if(z>=-2244) return existingHeight;
  const e=-z,a=roadX(z),r=riverX(z),d=Math.abs(x-r),y=e<2340?-23+(2340-e)/190:riverLevel(e);
  const far=fade((d-150)/1550);
  const relief=(11*Math.sin(x/317+e/483)+7*Math.sin(e/237-x/271)+
    5*Math.cos(x/100+e/357)+2*Math.sin(e/92+x/126));
  // The dissected uplands give way to lower terraces near Drohobycz.
  // Limit the rise at great distance. Without this, the former linear
  // cross-section turned the far lowlands into a high, continuous wall.
  const rise=Math.min(d,2450),apron=fade((e-8300)/2500);
  let meadow=y+2+.017*rise+far*(28+relief*1.18)+.23*relief;
  meadow=blend(meadow,y+2+.008*rise+far*(12+relief*.68)+.17*relief,apron);
  // Dubiena is 348 m above sea level, zero on the walk's local datum.
  if(e>5260 && e<7340 && x<1680){
    const radius=Math.hypot((x-590)/1030,(e-6300)/1040);
    if(radius<1) meadow=blend(meadow,-37*radius*radius,1-Math.max(0,(radius-.48)/.52));
  }
  if(e>5200&&e<7600&&x>2680)
    meadow+=18*fade(1-Math.hypot((x-3360)/660,(e-6270)/870))*fade((d-120)/450);
  meadow-=hollow(x,e)*fade((d-90)/490)*(4+8*far);
  let h=blend(meadow,grade(e),1-(Math.abs(x-a)-7)/225);
  h=blend(h,monasteryLevel,1-Math.max(Math.abs(x+52.5)-87.5,Math.abs(e-4500)-120)/110);
  // Transition to the channel bed before blending into the survey. The
  // first water surface meets the final ribbon on Plate II at -23 m.
  if(d<115) {
    const half=halfChannel(z),bank=d-half,offset=riverOffset(z);
    // Measure depth perpendicular to the current, even on oblique rows.
    // The low point migrates towards the cut bank opposite a long shoal.
    const u=(x-r)/half-offset;
    const t=Math.abs(u)/(1-Math.sign(u)*offset);
    const bed=y+(bank<0?-sample(depths,z)*(1-t*t):
      Math.min(.78,bank*riverRadius(z)/half*(.34+.49*Math.sign(x-r)*offset)));
    h=blend(h,bed,(1-fade((bank-4)/88)));
  }
  // Grade the embankments independently of the incision below the deck.
  if(d<115 && Math.abs(x-a)<28 && d>halfChannel(z))
    h=blend(h,grade(e),fade((Math.abs(e-3800)-8)/4)*(1-fade((Math.abs(x-a)-6)/22))*fade((d-halfChannel(z))/5));
  const margin=fade((e-2244)/415);
  const cut=Math.max(1-fade((Math.abs(x-a)-7)/195),1-fade((d-8)/99));
  const f=Math.max(margin,fade((e-2244)/96)*cut);
  // Level the village green and the posting yard, feathering each
  // platform into its own terrace and preserving the falling river.
  if(e>4800 && Math.abs(x-a)<18) h=blend(h,grade(e),(18-Math.abs(x-a))/7);
  // Kopania farm and the cart lane approach occupy a small shelf.
  if(e>5350 && e<5650 && x<850){
    const rim=Math.max(Math.abs(x-680)-46,Math.abs(e-5500)-42);
    h=blend(h,-26.8,Math.min(1-rim/102,(a-x-15)/70));
  }
  if(e>6000 && e<6550) {
    const edge=Math.max(Math.abs(x-1800)-108,Math.abs(e-6280)-95);
    h=blend(h,-37,1-edge/125);
  }
  // Cut the school platform into the rising ground above the village.
  if(e>6306 && e<6358 && x>1665 && x<1711){
    const edge=Math.max(Math.abs(x-1688)-8,Math.abs(e-6332)-13);
    h=blend(h,-36.8,1-edge/10);
  }
  // A tamped terrace beneath the timber skids and mill. Leave the post road alone.
  if(Math.abs(e-8970)<47){
    const u=x-roadX(-8970)-60;
    const rim=Math.max(-15-u,u-39,Math.abs(e-8970)-24);
    h=blend(h,-49.35,Math.min(1-rim/21,(x-a-12)/14));
  }
  if(e>9300 && e<9900){
    const edge=Math.max(Math.abs(x-3910)-86,Math.abs(e-9600)-60);
    h=blend(h,grade(9600),1-edge/105);
  }
  if(e>9870 && e<12770) {
    const terrace=fade((e-9870)/130)*fade((12770-e)/120)*fade((225-Math.abs(x-a))/105);
    h=blend(h,grade(e),terrace);
  }
  // A shared bench under the Rynek and another under the railway yard.
  // Fade into the river terraces well outside the building footprints.
  if(e>10180 && e<10920){
    const edge=Math.max(Math.abs(x-4380)-155,Math.abs(e-10550)-150);
    h=blend(h,-57,1-edge/200);
  }
  // Drohobycz side streets share a shallow terrace with the post
  // road. Keep the salt yard level and raise the church knoll gently.
  if(e>9800&&e<11270&&x>3830&&x<4850){
    const edge=Math.max(4030-x,x-4650,9980-e,e-11060);
    const bench=blend(grade(e),-57,1-(Math.abs(e-10550)-165)/240);
    const yard=blend(bench,-55,1-Math.max(Math.abs(x-4480)-64,Math.abs(e-10030)-56)/90);
    const knoll=blend(yard,-52.9,1-Math.max(Math.abs(x-4580)-32,Math.abs(e-10135)-30)/85);
    h=blend(h,knoll,Math.min(1-edge/170,(d-55)/80));
  }
  // The industrial yard has a nearly level working surface between
  // the two feeder roads. Blend before the station bench takes over.
  if(e>12140&&e<12690&&x>3990&&x<4570){
    const rim=Math.max(4092-x,x-4425,12291-e,e-12540);
    h=blend(h,-61,Math.min(1-rim/145,(x-a-35)/70));
  }
  if(e>12530){
    const edge=Math.max(Math.abs(x-4020)-420,Math.abs(e-12930)-160);
    h=blend(h,-62,1-edge/220);
  }
  if(e>12780 && e<13320 && x>2400 && x<5370){
    const cross=Math.abs(z-throughRail(x));
    const end=Math.min((x-2400)/220,(5370-x)/110,(d-18)/42);
    h=blend(h,railLevel(x),Math.min(end,1-(cross-6)/105));
  }
  // The last 96 metres of the upper stream already have a carved bed.
  // Retain it until the two surveys meet, otherwise the transverse
  // meadow blends through the water and leaves a spur across the channel.
  const weight=e<2340&&d<40?f*Math.max(fade((d-10)/30),fade((e-2328)/12)):f;
  return existingHeight+(h-existingHeight)*weight;
}
