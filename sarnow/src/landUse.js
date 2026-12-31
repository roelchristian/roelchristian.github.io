// Interpretive 1895 wood lots. Each row describes the centre, cross-valley
// radius, length and drift south per metre east along a spur. The footprints
// cross the survey limits. The road only reserves settled and cultivated land.
import {roadX,riverX,throughRail} from './regionPlan.js';
const spurs=[
  [-930,3620,575,820,.36],[1180,3520,430,640,-.2],
  [-710,4600,430,1030,.37],[997,4650,422,610,.4],
  // Hryniowiec, the Dubiena shoulder and the neck above Kopania
  [590,6300,670,1110,.7],[-172,5910,482,970,.13],
  [1290,6960,395,655,.15],[1020,5950,312,470,.55],
  // Tersewiszcze and its eastern, partly worked, promontories
  [3310,6300,680,1160,.33],[2540,5610,477,855,.97],
  [3610,7290,400,625,-.14],[4190,7560,280,600,.67],
  // Detached copses beyond the village, broken by the timber road
  [1960,7840,362,485,.49],[2570,8450,235,405,.13],
  [3950,8320,271,435,.49],[3990,8910,185,310,.73],
  [2860,9030,290,515,.47],[4730,9490,363,442,.61],
  [3490,9810,153,230,-.23],[3380,10420,208,340,.23],
  [5000,11270,154,262,.49],[3315,11770,153,294,-.35],
  [3010,12960,176,246,.37],[4940,13480,175,365,-.33]
];
const rows=new Map();
for(const lot of spurs) {
  // Keep open grazing between the named woods and the small detached lots.
  if(lot[1]>=5200&&lot[1]<9900) {
    lot[2]*=lot[1]<7400?.49:.68;
    lot[3]*=lot[1]<7400?.60:.78;
  }
  const [,e,,h]=lot;
  for(let i=(e-h-160)>>8;i<=((e+h+160)>>8);i++){
    if(!rows.has(i))rows.set(i,[]);
    rows.get(i).push(lot);
  }
}
const none=[];
function breakEdge(x,e) {
  return 56*Math.sin(x/107+e/154)+30*Math.sin(e/64-x/43)+14*Math.cos(e/19+x/31)+6*Math.sin(x/9-e/11);
}
export function regionalCover(x,z) {
  const e=-z;
  if(e<2990 || e>12500&&x>2550&&x<5360&&Math.abs(z-throughRail(x))<42)return 0;
  const road=roadX(z),d=Math.abs(x-road);
  // Leave the tenancies and the monastery intact on the lower terraces.
  if(e<5150) {
    if(e<3400 && d<16+Math.max(0,e-3090)*.44)return 0;
    if(e>=3400 && (d<180 || x>=-460&&x<=800&&e<4750))return 0;
  } else if(d<(e<9900?200:377)||e>12300&&x>3490&&x<4570)return 0;
  if(Math.abs(x-680)<105&&Math.abs(e-5500)<116)return 0;
  if(Math.abs(x-riverX(z))<26)return 0;
  const edge=breakEdge(x,e);
  let best=-Infinity;
  for(const [u,v,r,h,b] of rows.get(e>>8)||none) {
    const y=e-v,dx=x-u-b*y;
    if(Math.abs(dx)>r+160||Math.abs(y)>h+160)continue;
    best=Math.max(best,(1-(dx/r)**2-(y/h)**2)*Math.min(r,h)*.5+edge);
  }
  // Wooded divides continue in the panorama, beyond the named districts.
  const rise=Math.abs(x-(e<5200?0:e<10550?(e-5200)*.763:4080));
  if(rise>1290)best=Math.max(best,rise-2210+340*Math.sin(e/470+x/260)+edge);
  return best>=0?255:best<=-64?0:Math.floor(160*(1+best/64)**2);
}
export const regionalWood=(x,z)=>regionalCover(x,z)===255;
// Open bays and outlying pastures in the estate's original woodland.
// Preserve the wooded saddles used by the rides and the wayside objects.
export function estateMargin(x,z) {
  const e=-z,edge=breakEdge(x,e);
  if(e>2970 && x>-1550 && x<1650)
    return Math.min(3110-e+edge,Math.abs(x-230)-.68*(e-2930)+55+edge*.5);
  if(x< -1530) {
    const bay=Math.min(1380-Math.abs(z-40+Math.sin(x/270)*165),-x-2010-240*Math.sin(z/382));
    const copse=1-((x+2500)/275)**2-((z-640)/405)**2;
    return Math.max(-bay+edge,255*copse+edge,-x-2990+edge);
  }
  return Math.min(
    Math.hypot((x-820)*.76,(z+2490)*1.11)-438,
    Math.hypot((x-1840)*.83,z+2310)-356,
    Math.hypot(x-2570,(z+770)*.88)-303,
    Math.hypot((x-2360)*.82,z-740)-327,
    Math.hypot((x-1130)*.8,z-2610)-363,
    Math.hypot(x+75,z-2310)-316,
    Math.hypot(x+1220,z-2540)-318
  )+edge*.72;
}
export function habitat(x,z) {
  if(z< -2300&&Math.abs(x-riverX(z))<112)return 'wet';
  if((z>2360&&z<2560&&x>480&&x<790)||
    (z< -8750&&z> -8970&&Math.abs(x-3980+.63*(z+8910))<85))return 'cut';
  if((z>2240&&z<2730&&x>400&&x<920)||
    (z< -8360&&z> -9030&&x>3710&&x<4230)||
    (x< -2210&&z>1600&&z<2040))return 'young';
  return x>(z< -3400?roadX(z)+650:1410)||z>2460?'upland':'lower';
}

// Northern tenancies follow two long shallow folds. Keep a wet swale
// between the strips and a broad headland below the freestanding copse.
const corn=[0xab9e57,0x999952,0xb1a259,0x948f56,0xa79c63];
export function northernField(x,z) {
  if(x> -2220 || x< -3190 || Math.abs(z)>1330)return 0;
  const a=z+.19*(x+2500),b=x-.22*z;
  if(estateMargin(x,z)>-40 || Math.abs(a-65)<79 ||
     Math.abs(b+2550)>374+38*Math.sin(z/150))return 0;
  const strip=Math.floor((a+(a>0?.23:-.08)*(x+2520))/84);
  if(strip%6===0)return 0;
  return corn[Math.abs(strip+(b< -2590?1:4))%corn.length];
}

// Reject empty streaming cells before touching their 256 tree candidates.
// 160 m includes contour distortion and fringe regeneration. The distant
// divide can reach 2210 - 340 - 106 - 64 = 1700 m from its reference axis.
export function regionalPatch(x,z,radius) {
  const e=-z;
  const axis=e<5200?0:e<10550?(e-5200)*.763:4080;
  if(Math.abs(x-axis)+2*radius+52>=1700)return true;
  for(let k=(e-radius)>>8;k<=((e+radius)>>8);k++) {
    for(const [u,v,r,h,b] of rows.get(k)||none)
      if(Math.abs(e-v)<=radius+h+160 &&
         Math.abs(x-u-b*(e-v))<=r+160+radius*(1+Math.abs(b)))return true;
  }
  return false;
}
