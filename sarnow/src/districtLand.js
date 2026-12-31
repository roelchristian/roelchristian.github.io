// Plate I. The outer sheet runs across the watersheds, independently of
// the roads. Preserve a margin beyond every road and both railway ends.
import {districtRoutes,districtRail,districtSites,districtRivers,districtBridges} from './districtPlan.js';
import {riverLevel,railLevel,riverX,halfChannel} from './regionPlan.js';
export const districtBoundary=[[-5930,2800],[-6000,1000],[-5830,-1600],[-5990,-4220],[-5900,-6600],[-6000,-8350],[-5850,-11400],[-5920,-13260],[-3400,-13500],[410,-13420],[3120,-13600],[3400,-13600],[5400,-13580],[6650,-13500],[6800,-10600],[6610,-7600],[6790,-4700],[6630,-1600],[6770,2400],[6090,3110],[4150,3210],[2710,3130],[620,3240],[-1490,3180],[-4020,3250],[-5930,2800]];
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
const sites=Object.values(districtSites),cells=new Map(),empty=[];
const key=(x,z)=>Math.floor(x/96)*512+Math.floor(z/96);
const fade=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
function register(path,width,kind){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,b]=path[i],u=a-x,v=b-z,len=u*u+v*v;
    if(!len)continue;
    const r=kind===2?385:kind===1?55:76;
    const s={x,z,u,v,len,width,kind,path,i};
    for(let j=Math.floor((Math.min(x,a)-r)/96);j<=Math.floor((Math.max(x,a)+r)/96);j++)
      for(let k=Math.floor((Math.min(z,b)-r)/96);k<=Math.floor((Math.max(z,b)+r)/96);k++){
        const id=j*512+k;
        if(!cells.has(id))cells.set(id,[]);
        cells.get(id).push(s);
      }
  }
}
for(const [p,w] of districtRoutes)register(p,w,0);
for(const p of districtRail)register(p,5,1);
for(const [p,w] of districtRivers)register(p,w,2);
function distance(x,z,s){
  const u=x-s.x,v=z-s.z,t=Math.max(0,Math.min(1,(u*s.u+v*s.v)/s.len));
  return (u-s.u*t)**2+(v-s.v*t)**2;
}
export function districtClearance(x,z,pad){
  for(const s of cells.get(key(x,z))??empty)if(distance(x,z,s)<(s.width*.5+pad)**2)return true;
  return false;
}
export function villageNear(x,z,r){
  for(const [a,b] of sites)if(Math.abs(x-a)<r&&Math.abs(z-b)<r)return true;
  return false;
}
export function districtWet(x,z){
  for(const s of cells.get(key(x,z))??empty)if(s.kind===2&&distance(x,z,s)<(.5*s.width+.35)**2)return true;
  return false;
}
export function crossingAt(x,z){
  for(const b of districtBridges){
    const u=x-b.x,v=z-b.z;
    if(Math.abs(u*b.dx+v*b.dz)<=b.length*.5 && Math.abs(u*b.dz-v*b.dx)<=b.width*.5)return b;
  }
}
export const barLevel=z=>z< -7000?riverLevel(10600)+.004*(z+10600):-45+(z+6320)*.0048;
export const districtRailHeight=(x,z)=>x<2620?railLevel(2620)+Math.max(0,z+13117)*.003:x>5260?railLevel(5260)-.002*(x-5260):railLevel(x);
export function bridgeLevel(b){
  if(b.rail)return districtRailHeight(b.x,b.z);
  return (b.regional?riverLevel(-b.z):barLevel(b.z))+2.4;
}
export function districtHeight(x,z,h){
  if(Math.abs(x)<1120&&Math.abs(z)<1320)return h;
  // Folded southern spurs above the Bar, a flatter northern drainage
  // basin, and a shallow saddle joining the two surveys.
  const ripple=6*Math.sin(x/267+z/469)+3*Math.sin(z/182-x/361);
  const south=fade((x-2210)/1360)*fade((z+6200)/2450);
  const ridge=fade((x-3920)/2060);
  const basin=-11+.005*z+ripple+ridge*(71+16*Math.sin(z/535+x/314));
  h+=(basin-h)*south;
  const north=fade((-x-1700)/1780)*fade((-z-850)/2250);
  h+=(-9+z*.004+ripple-h)*north;
  let d=Infinity,w=0,rail=Infinity;
  for(const s of cells.get(key(x,z))??empty){
    if(!s.kind)continue;
    const q=distance(x,z,s);
    if(s.kind===2&&q<d){d=q;w=s.width;}
    if(s.kind===1)rail=Math.min(rail,q);
  }
  if(rail<55**2)h+=(districtRailHeight(x,z)-h)*fade((55-Math.sqrt(rail))/49)*fade((Math.abs(x-riverX(z))-halfChannel(z))/4);
  if(d<385**2){
    const bank=Math.sqrt(d)-w/2;
    const level=barLevel(z);
    h+=(level+.38+Math.min(4,Math.max(0,bank)*.058)-h)*fade((380-bank)/330);
    h-=1.16*fade((3-bank)/4);
  }
  let gradeBlend=1;
  for(const b of districtBridges){
    const u=x-b.x,v=z-b.z,along=Math.abs(u*b.dx+v*b.dz)-b.length/2;
    if(along>100||Math.abs(u*b.dz-v*b.dx)>40)continue;
    gradeBlend=Math.min(gradeBlend,fade((along-7)/27));
    if(along< -3||b.rail)continue;
    h+=(bridgeLevel(b)-h)*fade((along+3)/3)*fade((100-along)/92)*fade((26-Math.abs(u*b.dz-v*b.dx))/20)*fade((Math.sqrt(d)-w/2)/2);
  }
  if(!grading)return h;
  let nearest=76**2,best;
  for(const s of cells.get(key(x,z))??empty){
    if(s.kind!==0)continue;
    const q=distance(x,z,s);
    if(q<nearest){nearest=q;best=s;}
  }
  if(!best)return h;

  const {path,i,u,v,len}=best,profile=grades.get(path);
  const t=Math.max(0,Math.min(1,((x-best.x)*u+(z-best.z)*v)/len));
  const road=profile[i-1]*(1-t)+profile[i]*t;
  const radius=villageNear(x,z,210)?20:76;
  const weight=fade((Math.sqrt(rail)-3)/20)*fade((radius-Math.sqrt(nearest))/(radius-8))*fade((Math.sqrt(d)-w/2-4)/30);
  return h+(road-h)*weight*gradeBlend;
}

// Ease the cuttings on the new roads, pinning both ends and every shared
// junction. Work from the raw contours once, independently of draw order.
let grading=false;
const grades=new Map();
export function surveyDistrict(terrain){
  const uses=new Map();
  for(const [line] of districtRoutes)for(const p of line)uses.set(String(p),(uses.get(String(p))||0)+1);
  for(const [line] of districtRoutes){
    const profile=line.map(([x,z])=>terrain(x,z)),pinned=line.map(([x,z],i)=>
      uses.get(String(line[i]))>1 || districtBridges.some(b=>Math.hypot(x-b.x,z-b.z)<b.length/2+16));
    for(let pass=0;pass<84;pass++){
      const a=profile.slice();
      for(let i=1;i<a.length-1;i++){
        if(pinned[i])continue;
        const [x,z]=line[i],[u,v]=line[i-1],[p,q]=line[i+1];
        const l=Math.hypot(x-u,z-v),r=Math.hypot(x-p,z-q);
        profile[i]=(a[i]+(r*a[i-1]+l*a[i+1])/(l+r))*.5;
      }
    }
    grades.set(line,profile);
  }
  grading=true;
}
