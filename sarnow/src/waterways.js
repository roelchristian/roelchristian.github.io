import {erlenBridge,erlenDeck} from './erlenBridge.js';
import {footBridge,footDeck,widenBrook} from './erlenBrookPlan.js';
import {westWeir,westGrade} from './westWeir.js';
import {woodCrossing,woodGrade} from './woodCrossings.js';
import {medBridges} from './medWater.js';
import {ribbon} from './current.js';
import {riverX,halfChannel,riverRadius} from './regionPlan.js';
import {parkBridge,buildParkBridge,parkDeck} from './parkBridge.js';
import {valleyChannels,watercourse,streamStrips,sections,channelIndex} from './valleyWater.js';
// Plate XVI. Each centreline runs from the lake to the edge of the sheet.
// Widths are in metres. The small races at the mill are in mill.js.
import {village,highBridge} from './villagePlan.js';
import {box,ring,quad,tint,randomStream,surface} from './mesh.js';
// The lower reach falls away from the lake. Its own water surface
// follows the bed down to the two crossings on the village sheet.
const reach=[[-493,223],[-508,199],[-517,159],[-526,119],[-541,57],
  ...[[178,765],[216,748],[296,730],[338,719],[380,689],[415,649],[449,623],
    [482,606],[510,599],[534,599],[557,601],[587,605],[616,614],[643,641],
    [654,655],[663,660],[671,661],[679,660.6],[694,654],[709,647.4],
    [717,647],[726,650],[740,661],[754,669],[790,672],[846,660],[887,650],
    [925,652],[968,663],[1040,679],[1210,656],[1420,613]].map(p=>village(...p))];
// The bypass drops at the stop logs. From its tail pool the brook
// gathers speed through the mill gardens, then opens gradually into
// the village meadows. Keep the fixed bridge and downstream datums.
function ramp(v){
  const t=Math.max(0,Math.min(1,v));
  return t*t*(3-2*t);
}
export function streamLevel(z,x=-493) {
  if(z>223) return -.48*ramp((-439.58-x)/3.1)-.33*ramp((-442-x)/51);
  return -.81-10.51*ramp((223-z)/290)-.33*ramp((30-z)/166);
}
const local=[
  // The mill draws from the side of the north arm. A gravel tongue
  // separates the backwater from the headrace above the masonry arch.
  [[[-308,366],[-317,362],[-324,358],[-331.81818,354.54545],[-339.15,351.34545],[-348,349],[-361,342],
    [-378.18182,326.36364],[-385,310],[-392,279],[-397,266],[-403.63636,258.18182],
    [-414,255],[-419,254.9],[-439.58,254.54545],[-440.35,254.54545],[-441.15,254.54545],
    [-441.90,254.54545],[-442.72727,254.54545],[-475,254.54545],[-484,247],...reach],7],
  [[[-95,638],[-100,672],[-108,704],[-112.72727,727.27273],[-123,756],[-131,786],[-137,845]],4],
  // The upper brooks enter the shoulder of the new arm. Keep the
  // diagonal under the bridge normal to the deck at the rock sill.
  [[[340,522],[350,527],[361,529],[376,524],[390,525],[400,530],
    [406.36364,535.45455],[410.82,538.13],
    [424,546],[455,547],[479,561],[520,585]],6]
].map(([line,w],i)=>sections(line,w,i));
for(const p of local[0][0])p[2]=streamLevel(p[1],p[0]);
// Fan out into the lake, pinching back to the working widths at the
// gates. These sections also drive terrain, wading, currents and the map.
for(const [id,span,flare] of [[0,19,5.8],[2,39,7.4]]) {
  const [line,,widths,depths,shifts]=local[id];
  for(let i=0;i<line.length;i++){
    const d=Math.abs(line[i][0]-line[0][0]);
    if(d>=span)break;
    const f=ramp(1-d/span);
    widths[i]+=flare*f;
    depths[i]+=.64*f;
    shifts[i]*=1-f;
  }
}
// Surveyed sections through the stop boards and the split rock sill.
// Pin the wetted edge to the cheeks rather than allowing a seeded bar
// to divert water round either end. Leave the shallows beyond them.
for(const [id,centre,throat,apron] of [[0,-331.81818,7,6.8],[2,406.36364,6,6.4]]){
  const [line,,widths,depths,shifts]=local[id];
  const j=line.findIndex(([x])=>x===centre);
  widths[j]=throat;
  widths[j+1]=apron;
  shifts[j]=shifts[j+1]=0;
  depths[j+1]=id===0?.79:.58;
}
widenBrook(local[1]);
export const channels=[...local,...valleyChannels];
const localCourse=channelIndex(local);
// Deck centre, direction and clear width. The wider cart bridge serves the mill.
export const bridges=[
  [-331.81818,354.54545,-.4,.9165,4.15],[-112.72727,727.27273,.998,.063,4.15],
  [406.36364,535.45455,.67,-.7424,4.15],[-442.72727,254.54545,0,-1,5.3],
  [-403.63636,258.18182,.54,-.84,3.1],[-378.18182,326.36364,.6,-.8,3.1],
  parkBridge,
  highBridge,
  [-601.129,-410,-1,0,5.1,-11.65],
  ...[[-981.025,-700.192,-6,-46],[1532.136,357.405,370,468],
      [691,552,0,1],[-1352,-885,0,1]].map(([x,z,u,v])=>{
    const length=Math.hypot(u,v);
    return [x,z,u/length,v/length,4.8,watercourse(x,z).level];
  }),...medBridges
];
// Hold the road level through the last railing post. Both the riding
// surface and the visible boards fall 23 cm to the stone abutment.
const rampedBridges=new Set(bridges.filter(([x,z],i)=>i<3 || medBridges.includes(bridges[i]) || x===1532.136 || x===691 && z===552 || x===-1352 && z===-885));
const apron=d=>.85-.23*Math.max(0,(d-7.8)/2.2);
export function channelAt(x,z,grade=false) {
  const a=localCourse(x,z),b=watercourse(x,z,grade);
  if(!a || b && b.edge<a.edge) return b;
  a.level=streamLevel(z,x);
  // Only the bed below the gates drops. The mill forecourt and bridge
  // seats still stand at their previous height above the upper pound.
  if(x< -411 && x> -566 && z>134 && a.edge>0){
    const yard=ramp((x+566)/36)*ramp((-411-x)/24)*ramp((z-134)/46);
    a.bed-=a.level*ramp(a.edge/4)*yard;
  }
  return a;
}
export function bank(x,z) {
  // The idle animation test also runs beside the road to Drohobycz.
  if(z<=-2340) {
    const half=halfChannel(z);
    return (Math.abs(x-riverX(z))-half)*riverRadius(z)/half;
  }
  return channelAt(x,z)?.edge??Infinity;
}

// null = on land, false = a railing, number = height of the deck.
// The splay straightens into a low kerb before disappearing into the shoulder.
const wingOffset=d=>.59*(1-Math.exp(-d/1.95));
export function deck(x,z) {
  if(Math.abs(x-footBridge[0])<=5 && Math.abs(z-footBridge[1])<1.2)
    return footDeck(Math.abs(x-footBridge[0]),Math.abs(z-footBridge[1]));
  for(const bridge of bridges) {
    const [a,b,u,v,w,level=0]=bridge;
    const reach=bridge===parkBridge?15:bridge===highBridge?13:11;
    if(Math.abs(x-a)>reach || Math.abs(z-b)>reach) continue;
    const along=Math.abs((x-a)*u+(z-b)*v),across=Math.abs((x-a)*v-(z-b)*u);
    if(bridge===bridges[1]) return erlenDeck(along,across);
    if(bridge===parkBridge) return parkDeck(along,across,w/2,level);
    if(bridge===highBridge) {
      const end=along-bridge[6];
      if(end<.32 && across>=w/2-.41 && across<w/2+.37) return false;
      if(end>=.32 && end<4.64 && Math.abs(across-w/2-wingOffset(end))<.39) return false;
      if(end<.6 && across<w/2) return level+(end<0?.73:.665);
      continue;
    }
    // Give the broad stone caps and splayed wing walls a physical edge.
    if(bridge===bridges[0] && along<7.76 && across>=1.60 && across<2.39 &&
       (Math.abs(along-3.75)<.38 || along>7.12)) return false;
    if(bridge===bridges[0] && along>=7.76 && along<10 && across>1.88 && across<2.66) return false;
    if(along<7.6 && across>=w/2-.3 && across<w/2+.27) return false;
    if(rampedBridges.has(bridge) && along<=10 && across<w/2) {
      if(bridge===bridges[0]) return westGrade(along);
      if(bridge===bridges[2]) return woodGrade(along,true);
      return level+apron(along);
    }
    if(along<9.45 && across<w/2) return level+(along<9?.85:.725);
  }
  return null;
}
// The two spill crests sit beside the decks, outside the bridge railings.
// Leave room for the stop logs and their spindles when approaching by water.
export function atSluice(x,z) {
  for(const i of [0,2,3]) {
    const [a,b,u,v]=bridges[i];
    const along=(x-a)*u+(z-b)*v, across=(z-b)*u-(x-a)*v;
    if(i===2) {
      if(Math.abs(along-1)<4 && across>2.3 && across<8) return true;
      continue;
    }
    if(i===0 && Math.abs(along)<4.35 && across>2.15 && across<7) return true;
    if(Math.abs(along)<5.85 && Math.abs(across-3.15)<1) return true;
  }
  return false;
}
// Through stringers bear on two timber trestles and coursed stone seats.
function buildHighBridge(beam,[x,z,u,v,w,level,half]) {
  const rng=randomStream(694654),angle=Math.atan2(v,u),stone=0x9a907d;
  for(let j=0;j<52;j++)
    beam(-half+.15+j*.3,0,.52,.294,w,.21,tint(0x826a51,.84+.29*rng()));
  for(let j=-3;j<=3;j++) beam(0,j*1.08,.16,half*2,.29,.36,0x554636);
  for(const end of [-1,1]) {
    for(let j=-2;j<=2;j++) beam(end*2.8,1.55*j,-2,.29,.29,1.93,0x514332);
    beam(end*2.8,0,-.07,.38,w,.23,0x61503b);
    beam(end*(half-.54),0,-1.2,1.3,w+.42,1.36,stone);
    beam(end*(half+.3),0,.08,.6,w,.585,0xb6aa92);
    const t=end*(w/2-.13);
    beam(0,t,.73,half*2,.24,.14,0x5a4938);
    for(let j=-3;j<=3;j++) {
      beam(j*2.15,t,.86,.18,.18,.98,tint(0x766047,.86+.22*rng()));
      beam(j*2.15,t,1.75,.2,.2,.06,0x403e37);
    }
    for(const h of [1.19,1.81]) beam(0,t,h,half*2-.52,.17,.12,0x806b52);
    beam(0,t,1.93,half*2-.52,.19,.034,0xa28b6d);
    for(const side of [-1,1]) {
      const post=end*(half-.04),edge=side*w/2;
      beam(post,edge,.12,.62,.62,1.7,stone);
      beam(post,edge,1.82,.71,.71,.15,0xc1b59e);
      beam(post,edge,1.97,.54,.54,.09,0xb2a68e);
      // Each wing splays out from its end post and steps down into the verge.
      for(let k=0;k<8;k++) {
        const d=.25+k*.73,left=wingOffset(d),right=wingOffset(d+.73);
        const s=end*(half+d+.365),q=edge+side*(left+right)/2;
        const top=.59+.76*(1-k/7)**1.6;
        const block=(y,h,width,col)=>box(x+s*u-q*v,level+y,z+s*v+q*u,
          Math.hypot(.73,right-left)+.012,h,width,col,angle+end*side*Math.atan2(right-left,.73));
        block(-.52,top+.40,.45,tint(stone,.91+.15*rng()));
        block(top-.12,.12,.53,0xb1a48c);
      }
    }
  }
}
export function buildBridges() {
  const roll=randomStream(1749);
  streamStrips(local);
  // Join short cross-sections, sampling the same level as the banks.
  const [line,width,widths,depths]=local[0];
  const flow=ribbon(false,width);
  const start=line.findIndex(([x])=>x===-419);
  for(let j=start+1;j<line.length;j++) {
    const [a,b]=line[j-1],[c,d]=line[j],n=Math.ceil(Math.hypot(c-a,d-b)/3);
    const normal=k=>{
      const p=line[k-1],q=line[k+1]||line[k],len=Math.hypot(q[0]-p[0],q[1]-p[1]);
      return [(p[1]-q[1])/len,(q[0]-p[0])/len];
    };
    const [u,v]=normal(j-1),[U,V]=normal(j);
    for(let i=j===start+1?0:1;i<=n;i++) {
      const t=i/n,x=a+(c-a)*t,z=b+(d-b)*t,r=1.1+(widths[j-1]*(1-t)+widths[j]*t)/2;
      const row=[-r,r].map(s=>{
        const Z=z+s*(v+(V-v)*t);
        const X=x+s*(u+(U-u)*t);
        return [X,streamLevel(Z,X)+.015,Z];
      });
      flow(...row,depths[j-1]*(1-t)+depths[j]*t,2*(r-1.1));
    }
  }
  surface(0);
  for(const [i,[a,b,u,v,w,level=0]] of bridges.entries()) {
    if(bridges[i]===parkBridge) {
      buildParkBridge(parkBridge);
      // Keep the timber colours of all later bridges stable.
      for(let j=0;j<60;j++) roll();
      continue;
    }
    const beam=(s,t,y,l,d,h,col)=>box(a+s*u-t*v,y+level,b+s*v+t*u,l,h,d,col,Math.atan2(v,u));
    if(bridges[i]===highBridge) {
      buildHighBridge(beam,highBridge);
      for(let j=0;j<60;j++) roll();
      continue;
    }
    if(i<3) {
      const point=(s,t,y)=>[a+s*u-t*v,y,b+s*v+t*u];
      if(i===0) westWeir(beam,point);
      else if(i===1) erlenBridge(beam,point);
      else woodCrossing(beam,point,true);
      // Preserve the sequence for unrelated bridges downstream.
      for(let j=0;j<(i===0?234:60);j++) roll();
      continue;
    }
    const ramped=rampedBridges.has(bridges[i]);
    for(let j=0;j<60;j++) {
      const col=tint(0x926d48,.84+.33*roll());
      if(!ramped || j>=4 && j<56) beam(-8.85+j*.3,0,.64,.292,w,.21,col);
    }
    for(const side of [-1,1]) {
      const t=side*(w/2-.11);
      beam(0,t,.29,17.8,.29,.37,0x584331);
      for(let j=-3;j<=3;j++) {
        beam(j*2.5,t,-1,.19,.19,2.91,0x574432);
        beam(j*2.5,t,1.91,.23,.23,.05,0xb99d74);
      }
      for(const h of [1.19,1.78]) beam(0,t,h,15.4,.14,.12,0x846342);
      if(ramped) {
        const edge=(d,t,h=0)=>[a+side*d*u-t*v,level+apron(d)+h,b+side*d*v+t*u];
        surface(52);
        for(let k=0;k<8;k++) {
          const l=7.8+k*.275,r=l+.275;
          quad(edge(l,-w/2),edge(l,w/2),edge(r,w/2),edge(r,-w/2),tint(0x89654a,.89+.056*(k%4)));
          for(const t of [-w/2,w/2]) quad(edge(l,t),edge(r,t),edge(r,t,-.19),edge(l,t,-.19),0x5a422d);
        }
        if(side===1) for(const t of [-1.56,0,1.56]) beam(0,t,.31,16.4,.28,.33,0x574230);
        surface(51);
        beam(side*9.3,0,-.59,1.34,w+.34,1.03,0xa6977e);
        for(const t of [-1,1]) for(let k=0;k<3;k++)
          beam(side*(8.24+.62*k),t*(w/2+.19+.14*k),-.73,.62,.45,1.37-.09*k,0x98866d);
        surface(0);
      } else beam(side*9.2,0,.49,.48,w,.235,0xb5a683);
      beam(side*7.86,0,-1,1.18,w+.48,1.59,0xb5a683);
    }
    if(i===3) {
      // Spill crest, stop logs and the two iron spindles of the sluice.
      beam(0,3.15,-1.4,11,1.3,1.36,0x94856c);
      for(const s of [-3.9,3.9]) {
        beam(s,3.15,-1,.63,.63,2.72,0x4f4131);
        ring(a+s*u-3.15*v,1.72,b+s*v+3.15*u,.09,.62,.09,0x343b39,6);
        beam(s,3.15,2.34,.77,.11,.11,0x41413c);
      }
      beam(0,3.15,1.42,8.84,.37,.23,0x715435);
      // The current strip carries water over the crest. Keep the seeded
      // sequence for the later bridge planks unchanged.
      for(let j=0;j<58*3;j++) roll();
    }
  }
}
