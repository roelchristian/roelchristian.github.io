// Tributaries and temporary flows share their station coordinates with
// the plan, the collision surface and the two landscape renderers.
import {hillStreams,hillBridges,hillChannel,hillBed} from './belwederDrainage.js';
import {northOverflow,longIndex} from './longPond.js';
import {pondDrop} from './pondClimate.js';
import {valleyChannels} from './valleyWater.js';
import {pondPath} from './valleyPlan.js';

const wood=valleyChannels[2][0];
const mouth=wood.reduce((a,b)=>Math.abs(a[0]-1145)<Math.abs(b[0]-1145)?a:b);
const gully=[
  [1170,190,114.9],[1170,215,107.3],[1165,237,100.6],[1172,255,96.5],
  [1168,276,90.7],[1155,301,85.5],[1154,317,81.9],[1161,340,76.7],
  [1163,360,71.2],[1157,379,65.6],[1147,394,60.4],[1143,416,53.3],
  [1130,442,47.3],[1135,466,43.4],[1148,496,40.4],mouth
];
export const burns=[...hillStreams,[northOverflow,1.4],[gully,1.28]];
export function flowing(i){
  // Headwater rills run in the spring thaw and after sustained rain.
  // The sluice only spills at full pond. Levels are quantised to 2 cm.
  return i<3 || (i===4 ? pondDrop(longIndex)===0 : pondDrop(0)<=.12);
}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const runs=burns.slice(4).map(([line,w],k)=>line.slice(1).map(([a,b,h],j)=>{
  const [x,z,y]=line[j],dx=a-x,dz=b-z;
  return {x,z,y,dx,dz,dy:h-y,k:1/(dx*dx+dz*dz),r:w/2,index:k+4};
}));
function runnel(x,z){
  const ditch=x>=1310&&x<=1790&&z< -358&&z> -709;
  if(!ditch && (x<1090||x>1210||z<150||z>590))return null;
  let d=32*32,seg,t;
  for(const p of runs[ditch?0:1]){
    const u=x-p.x,v=z-p.z;
    const s=Math.max(0,Math.min(1,(u*p.dx+v*p.dz)*p.k));
    const dd=(u-s*p.dx)**2+(v-s*p.dz)**2;
    if(dd<d){seg=p;d=dd;t=s;}
  }
  if(!seg)return null;
  const edge=Math.sqrt(d)-seg.r,level=seg.y+t*seg.dy;
  return {index:seg.index,level,edge,bed:edge<0?.21*(d/(seg.r*seg.r)-1):.11*edge+.35*smooth(edge/2.3)};
}
export function burnAt(x,z){
  const a=hillChannel(x,z),b=runnel(x,z);
  return !a || b && b.edge<a.edge ? b:a;
}
export function foothillBed(x,z,h){
  h=hillBed(x,z,h);
  const q=runnel(x,z);
  if(!q)return h;
  const {edge,bed,level,index}=q;
  // Cut through the old shore only on the outer side of the stop boards.
  if(index===4&&x>1760)return h;
  const join=index===4?smooth((x-1344)/12):smooth((mouth[1]-z)/14);
  const delta=level+bed-h;
  return h+delta*(delta>0?join:1)*(1-smooth((edge-.35)/(index===4?6:23)));
}

// Intersect the bridle path through the reeds with the overflow, avoiding a step
// where the gravel turns away from the drive.
function reedDeck(){
  for(let j=1;j<pondPath.length;j++){
    const [x,z]=pondPath[j-1],dx=pondPath[j][0]-x,dz=pondPath[j][1]-z;
    for(const s of runs[0]){
      const det=dx*s.dz-dz*s.dx;
      if(!det)continue;
      const t=((s.x-x)*s.dz-(s.z-z)*s.dx)/det,u=((s.x-x)*dz-(s.z-z)*dx)/det;
      if(t<0||t>1||u<0||u>1)continue;
      const len=Math.hypot(dx,dz);
      return [x+t*dx,z+t*dz,dx/len,dz/len,2.5,s.y+s.dy*u,3.6];
    }
  }
}
export const reedBridge=reedDeck();
export const burnBridges=[...hillBridges,reedBridge];
export function deckLevel(b,s){
  return b[5]+(b===reedBridge?.69:.85-.23*Math.max(0,(Math.abs(s)-7.8)/2.2));
}
export function burnDeck(x,z,mounted=false) {
  if(x< -480||x>3250||z< -2350||z>1450)return null;
  for(const b of burnBridges){
    const [a,c,u,v,w,,half=10]=b,dx=x-a,dz=z-c;
    if(Math.abs(dx)>15||Math.abs(dz)>15)continue;
    const s=dx*u+dz*v,t=Math.abs(dx*v-dz*u);
    if(Math.abs(s)>half||t>w*.5+.12)continue;
    // Keep riders clear of the rails on the narrow bridle crossing.
    const inset=mounted && b===reedBridge?.46:.16;
    if(Math.abs(s)<half-.8 && t>w*.5-inset)return false;
    return deckLevel(b,s);
  }
  return null;
}
