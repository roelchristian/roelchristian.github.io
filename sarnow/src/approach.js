import {millRoad} from './parkroads.js';
import {bridgePoint,parkBridge,ramp} from './parkBridge.js';
import {highRoad} from './villagePlan.js';
import {porters} from './lodgePlan.js';
import {buildGate,gateX,gateZ,wicketCentre} from './parkGate.js';
// Plate IV, from the turn below the inn, then XI and XXVII to the lodges.
// Keep the bridge straight and meet the existing XVI drive at its north end.
import {ring,randomStream,box,quad,tri,surface,tint} from './mesh.js';

function sweep(points) {
  for(let i=0;i<3;i++) {
    const line=[points[0]];
    for(let j=1;j<points.length;j++) {
      const [x,z]=points[j-1],[a,b]=points[j];
      line.push([.75*x+.25*a,.75*z+.25*b],[.25*x+.75*a,.25*z+.75*b]);
    }
    line.push(points.at(-1));
    points=line;
  }
  return points;
}

// A circular turn from the high road, tangent to the foot of the ramp.
// In bridge coordinates the circle centre lies directly beside that foot.
function villageTurn([x,z]) {
  const [a,b]=bridgePoint(-ramp), [,,u,v]=parkBridge;
  const run=(a-x)*u+(b-z)*v, offset=(z-b)*u-(x-a)*v;
  const radius=(run*run+offset*offset)/(2*offset);
  const turn=2*Math.atan2(offset,run);
  return Array.from({length:17},(_,i)=>{
    const angle=turn*(1-i/16);
    return bridgePoint(-ramp-radius*Math.sin(angle),radius*(1-Math.cos(angle)));
  });
}

// Opposite branch of the same fork. The team leaves the bridge on
// its axis and joins the high road tangentially, clear of the well.
function easternTurn() {
  const [x,z]=bridgePoint(-ramp),[,,u,v]=parkBridge;
  const [a,b]=highRoad[9],[c,d]=highRoad[10],dx=c-a,dz=d-b;
  const run=((x-a)*dz-(z-b)*dx)/(u*dz-v*dx);
  const turn=Math.atan2(v*dx-u*dz,-u*dx-v*dz);
  const radius=run/Math.tan(turn/2);
  return Array.from({length:17},(_,i)=>{
    const angle=turn*i/16;
    return bridgePoint(-ramp-radius*Math.sin(angle),-radius*(1-Math.cos(angle)));
  });
}
export const coachTurn=easternTurn();

// Hold the mill fork on the surveyed point. Rounding through it left a
// small break in the carriage graph where the cottage lane branches off.
const millFork=millRoad.at(-1);
const road=[
  ...villageTurn(highRoad[9]),bridgePoint(0),
  ...sweep([bridgePoint(ramp),bridgePoint(22),[-607,-148],[-596,-135],[-577,-104],[-550,-72],
    [-539,-59],millFork]),
  ...sweep([millFork,[-502,-39.7],[-543/1.1,-42/1.1]]).slice(1)
];
// Retain every yard entrance as an exact station on the by-pass.
// The coach, the riding guide and the farm gates use this same line.
export const outerCart=[highRoad.at(-2),[-461,-343],[-403,-376],[-355,-420],
  [-256,-476],[-190,-486],[-150,-492],[0,-502],[120,-479],[184,-465],
  [227,-453.32],[256,-445.44444444444446],[265,-443],[344,-386],[378,-305],[431,-330]];
export const approachRoads=[
  [road,6],
  // Keep the cart road at index 4. Paths to the porters come last.
  // Three crofts on the far bank and the lane behind the eastern lodge.
  [[[-606,-146],[-616,-126]],2.1],
  [[bridgePoint(16),[-611,-179]],2.35],
  [sweep([[-478,-36.14],[-482,-78],[-502,-121],[-535,-162],[-555,-180]]),2.6],
  // The farm carts keep clear of the carriage drive (III and XXVIII).
  [outerCart,4.8],
  // Stop the spurs at the edge of the lodge steps, clear of the risers.
  ...porters.flatMap(({x,z,sign,D})=>{
    const fork=[x-3,gateZ+sign*10],wicket=gateZ+sign*wicketCentre;
    return [
      [[[x-3,z-sign*(D+.95)],fork,[x-3,gateZ+sign*2.42]],1.85],
      [[[gateX-4,wicket],[gateX+3,wicket],fork],1.54]
    ];
  })
];

// Chainage starts at the bridge crown. Follow the surveyed carriage
// polyline, including the exact junction with the mill road.
const axis=road.slice(road.findIndex(p=>p[0]===parkBridge[0] && p[1]===parkBridge[1]));
const spans=[];
let run=0;
for(let i=1;i<axis.length;i++){
  const [x,z]=axis[i-1],[a,b]=axis[i],length=Math.hypot(a-x,b-z);
  if(length<.001)continue;
  spans.push({x,z,s:run,u:(a-x)/length,v:(b-z)/length,length});
  run+=length;
}
function station(s,d=0){
  const p=spans.find(p=>s<=p.s+p.length)??spans.at(-1);
  return [p.x+p.u*(s-p.s)-p.v*d,p.z+p.v*(s-p.s)+p.u*d];
}
export function driveSection(x,z,r=10){
  if(x< -624-r||x> -492+r||z< -156-r||z> -36+r)return null;
  let best=r*r,along=0;
  for(const p of spans){
    const a=x-p.x,b=z-p.z;
    if(a< -r)break;
    if(a>p.length+r||Math.abs(b)>p.length+r)continue;
    const t=Math.max(0,Math.min(p.length,a*p.u+b*p.v));
    const q=(a-p.u*t)**2+(b-p.v*t)**2;
    if(q<best){best=q;along=p.s+t}
  }
  return best<r*r?{s:along,d:Math.sqrt(best)}:null;
}
const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
const culverts=[63,119];
export function driveGrade(x,z,y,ground){
  const section=driveSection(x,z);
  if(!section)return y;
  const {s,d}=section;
  const weight=ease((s-14)/12)*ease((169-s)/17)*ease((10-d)/5.8);
  if(!weight)return y;
  // Crossfall of 1 in 46. Shoulders drain to grass swales beyond the
  // cut verge. Carry the turf down to both ends of each stone drain.
  const centre=ground(...station(s));
  const swale=ease(1-Math.abs(d-5.55)/1.24);
  const mouth=ease(1-Math.min(Math.abs(s-culverts[0]),Math.abs(s-culverts[1]))/2.8);
  // Do not carry the swale through the entrance to the crofts.
  const ditch=swale*ease((s-39)/8);
  const drop=.022*Math.min(4,d)+ditch*(.16+.21*mouth);
  return y+weight*(centre+.066-drop-y);
}
export function approachTint(x,z,base){
  const section=driveSection(x,z,7);
  if(!section||section.s<20||section.s>161)return base;
  const {s,d}=section;
  if(d<3.43+.07*Math.sin(s*3))return tint(0xaa9572,.95+.05*Math.cos(s*4));
  return tint(d>4.8?0x62733a:0x88994b,.97+.06*Math.sin(s*.72+d));
}

function avenue(tree,under){
  const seed=randomStream(1851);
  for(const side of [-1,1]){
    for(let j=0;j<=14;j++){
      const s=j===1&&side>0?38.4:24+10.3*j;
      if((j===6&&side===1)||(j===14&&side===1))continue;
      const d=side*(7.25+.92*ease((s-117)/36)+.26*seed());
      const h=j===0?24:j===4||j===10?27+seed()*2:
        (j===7&&side<0)||(j===12&&side>0)?13:19+seed()*5;
      tree(...station(s,d),h,j%3===0,0x536c39,'lime');
    }
    tree(-494,-38.5+side*15.4,17,false,0x526737,'lime');
    tree(-502,-39.7+side*12,19,true,0x536c39,'lime');
    tree(-485,-37.4+side*18.5,21,true,0x455e32,'lime');
    tree(-457,gateZ+side*43,26,true,0x485e31,'oak');
    // Banks are looser on the village side. Keep the parapets exposed.
    for(const end of [-1,1]){
      tree(...bridgePoint(13*end,side*13),end<0?16:19,false,undefined,end<0?'willow':'alder');
      tree(...bridgePoint(16*end,side*23),21,false,undefined,'alder');
      for(let i=0;i<7;i++)under(...bridgePoint(end*(9+seed()*7),side*(7+i*2.6)),1+seed()*2.1,i%2?'dogwood':'elder');
    }
    for(let j=0;j<15;j++){
      if(side>0 && (j===1 || j%5>1))continue;
      const s=32+j*8.1+seed()*2;
      const kind=['hornbeam','beech','maple','spruce','oak'][j%5];
      tree(...station(s,side*(15+seed()*7)),12+seed()*9,false,undefined,kind);
      for(let i=0;i<4;i++){
        const q=s-4+i*2.4;
        under(...station(q,side*(9.2+seed()*5)),1.6+seed()*2.8,
          ['hazel','spindle','hawthorn','dogwood'][i]);
      }
    }
    // The dark background stands behind the ironwork, clear of the
    // two diagonal paths from the wickets and of the lodge steps.
    for(let i=0;i<4;i++){
      under(-451+i*.35,gateZ+side*(14+i*2.6),1.65+i*.18,'hazel');
      if(i%2)tree(-449,gateZ+side*(13+i*2.6),10+i,false,undefined,'spruce');
    }
    for(let i=0;i<6;i++)under(-488+i*3,gateZ+side*(15+i*.91),.85+seed()*.48,'spindle');
  }
  for(const [x,z] of [[-523,-35],[-522,-28],[-507,-26],[-504,-19]]){
    tree(x,z,13,false,undefined,'hornbeam');
    for(let j=0;j<4;j++)under(x+seed()*4-2,z+seed()*5-2,2+seed()*2,'hazel');
  }
}
// Two runs of clipped yew on either side. The gap between them
// leaves the park side accessible from the porter's walk.
export const yewRuns=[-1,1].flatMap(side=>[15,21].map(d=>[-453,gateZ+side*d]));
export function approachBlocked(x,z,mounted){
  const margin=mounted?.58:.24;
  if(Math.hypot(x+510,z+33)<.1+margin)return true;
  if(Math.abs(x+453)<.78+margin)
    for(const [,c] of yewRuns)if(Math.abs(z-c)<2.15+margin)return true;
  if(x< -522 && x> -622 && z< -50 && z> -153){
    const q=driveSection(x,z,7);
    if(q && Math.abs(q.d-5.48)<.26+margin &&
       culverts.some(s=>Math.abs(s-q.s)<.88+margin))return true;
  }
  return false;
}
function roadside(terrain,herb){
  surface(34);
  for(const [x,z] of yewRuns){
    const y=terrain(x,z);
    box(x,y-.21,z,1.56,1.81,4.3,0x283d25);
    box(x,y+1.6,z,1.45,.14,4.19,0x354c2b);
    box(x,y+1.74,z,1.28,.065,4.03,0x456034);
  }
  surface(0);
  const seed=randomStream(185107);
  for(const side of [-1,1]){
    for(const s of culverts){
      const [x,z]=station(s,side*5.48),[a,b]=station(s+1);
      const [u,v]=station(s);
      const y=terrain(x,z),angle=Math.atan2(b-v,a-u);
      const stone=(offset,h,w,t,d,col)=>{
        box(x+offset*Math.cos(angle),y+h,z+offset*Math.sin(angle),w,t,d,col,angle);
      };
      stone(0,-.06,1.58,.52,.29,0x58513e);
      for(const k of [-1,1])stone(k*.554,-.14,.52,.6,.42,0x998e77);
      stone(0,.46,1.76,.135,.53,0xbeb099);
      stone(0,.015,.59,.445,.317,0x38352b);
    }
    for(let j=0;j<110;j++){
      const s=22+seed()*136;
      const [x,z]=station(s,side*(3.02+seed()*.51));
      const r=.014+seed()*.041;
      ring(x,terrain(x,z)-r*.54,z,r,r,.4*r,j%4?0xaa987c:0xd4c7aa,4);
      const [a,b]=station(s,side*(5.3+seed()*2));
      if(s>36)herb(a,terrain(a,b),b,seed());
    }
  }
  // Small timber finger at the end of the mill lane, clear of its mouth.
  const x=-510,z=-33,y=terrain(x,z);
  box(x,y-.24,z,.135,2.32,.135,0x5b4836);
  box(x,y+1.68,z+.31,.16,.22,.91,0x896d4a);
  for(const side of [-1,1]){
    const p=(h,t)=>[x+side*.082,y+h,z+t];
    tri(p(1.68,.76),p(1.90,.76),p(1.79,1.01),0x896d4a);
    // White mill wheel and spokes.
    for(let i=0;i<8;i++){
      const point=(j,r)=>p(1.79+r*Math.sin(j*Math.PI/4),.32+r*Math.cos(j*Math.PI/4));
      quad(point(i,.099),point(i+1,.099),point(i+1,.076),point(i,.076),0xe6daba);
      tri(p(1.79,.32),point(i-.14,.08),point(i+.14,.08),0xe6daba);
    }
  }
  surface(0);
}

export function buildApproach(tree,terrain,under=()=>{},herb=()=>{}){
  buildGate(terrain);
  const rng=randomStream(1874);
  avenue(tree,under);
  roadside(terrain,herb);
  for(const side of [-1,1]){
    // Low wheel guards marking the approaches to the stone bridge.
    for(const end of [-1,1]) {
      const [x,z]=bridgePoint(end*11,side*3.9);
      const y=terrain(x,z);
      ring(x,y-.5,z,.29,1.09,.21,0xafa187,7);
      ring(x,y+.59,z,.21,.11,.105,0xd8c5a4,7);
    }
  }
  // Field boundary along the outer cart road. Interrupted at both ends
  // for the cottages and farm buildings, with uneven groups of pollards.
  const lane=approachRoads[4][0];
  for(let i=2;i<lane.length-2;i++) {
    const [x,z]=lane[i];
    if(x> -400 || rng()<.3) continue;
    const u=x+2*rng(),v=z-8-rng()*6;
    tree(u,v,6+rng()*7,false,0x66753f);
    if(rng()<.6) tree(u-4,v-3,4+rng()*4,false,0x53683c);
  }
}
