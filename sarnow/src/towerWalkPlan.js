// Survey in metres south and west. The terrace is a single outward sweep
// on each bank. Its centre, two copings and gravel use the same stations.
import {lift} from './gradeField.js';
import {palaceFloor} from './palaceThresholds.js';
const {abs,min,max}=Math;
const clip=t=>max(0,min(1,t));
const fade=d=>{const t=clip(d);return t*t*(3-2*t);};
// Keep a full crossing between the south tower sill steps and the first descent.
export const limeWalkZ=96.75, upperStairZ=100, flowerApronZ=118;
export const lowerStairZ=140,lowerEndZ=179,lowerZ=169.5;
export const towerFaceZ=86, entryZ=towerFaceZ+1.3;
const sweep=[];
for(let i=0;i<=18;i++){
  const t=i/18,r=1-t;
  const side=(a,b,u,v,w)=>[140+a+(b-a)*t*t*(3-2*t),232+3*t*r*(r*u+t*v)+w*t*t*t];
  const inner=side(-2.75,13,12,8,17),outer=side(2.75,20,5,2,16);
  sweep.push([inner,outer]);
}
sweep.push([[153,254],[160,254]]);
export const towerWalks=[-1,1].map(s=>{
  const north=s<0;
  const terrace=north?7.7:19.6;
  const row=([x,z])=>[x*s,z];
  const bend=sweep.map(pair=>pair.map(row));
  // The two inner flights belong to the full-width terrace survey.
  // Recover each existing park landing after the end of the lower lawn.
  const flight=(x,top,level,n,going=.4,w=5.5,rise=.15)=>({
    x:x*s,top,level,n,going,w,rise,foot:top+n*going,lower:level-rise*n
  });
  const entry=palaceFloor+lift(140*s,towerFaceZ);
  const stair=flight(140,entryZ,entry,north?8:16,.4,5.5,(entry-26.3)/(north?8:16));
  // Break the 48 northern steps into three flights. The level intervals
  // share their edges with the walking surface, map and parapets.
  const rise=(15.5-terrace)/(north?48:26);
  const links=north?[0,1,2].map(i=>flight(140,182+i*8.2,15.5-i*16*rise,16,.4,5.5,rise))
    :[flight(140,182,15.5,26,.4,5.5,rise)];
  const flights=[stair,...links,flight(156.5,254,terrace,8,.425,7)];
  const rests=links.slice(0,-1).map((f,i)=>flight(140,f.foot,f.lower,1,links[i+1].top-f.foot,f.w,0));
  const stone=[...flights,...rests];
  const line=[...[entryZ,stair.foot,limeWalkZ,upperStairZ,upperStairZ+16,flowerApronZ,
    lowerStairZ-2,lowerStairZ,lowerStairZ+20,lowerZ,lowerEndZ,...links.flatMap(f=>[f.top,f.foot])]
     .map(z=>[140*s,z]),...bend.map(([[x,z],[a,b]])=>[(x+a)/2,(z+b)/2]),[156.5*s,257.4]];
  const profile=[[towerFaceZ,entry],[entryZ,entry],[stair.foot,26.3],[limeWalkZ,26.3],[upperStairZ,26.3],
    [upperStairZ+16,21.5],[lowerStairZ,21.5],[lowerStairZ+20,15.5],
    ...links.flatMap(f=>[[f.top,f.level],[f.foot,f.lower]]),
    [232,terrace],[254,terrace],[257.4,terrace-1.2]];
  const outerTrees=[107,112,125,134,146,155,163,179,190,201,212,223].map(z=>[148*s,z]);
  return {s,bend,line,terrace,flights,profile,stone,outerTrees};
});
export function towerStep(x,z){
  const a=abs(x);
  if(a<137||a>160||z<towerFaceZ||z>257.4)return;
  const {stone}=towerWalks[x<0?0:1];
  if(z<entryZ&&abs(a-140)<2.75)return stone[0].level-lift(x,z);
  for(const f of stone)if(z>=f.top&&z<=f.foot&&abs(x-f.x)<f.w/2)
    return f.level-(z-f.top)*f.rise/f.going-lift(x,z);
}
// Place a narrow bank under the gravel. The approaches fall independently,
// leaving the chapel, the transverse lime walk and both drives undisturbed.
export function towerGrade(x,z,h){
  const a=abs(x);
  if(a<121||a>168||z<entryZ||z>=266)return h;
  const {profile}=towerWalks[x<0?0:1];
  const k=fade((z-219)/20),left=136.4+15*fade((z-246)/8),right=143.6+17*k;
  const d=max(0,left-a,a-right);
  if(d>=10||(z>=97&&z<=lowerEndZ))return h;
  const width=a>160?10-5.2*k:10;
  const weight=(1-fade(d/width))*fade((z-entryZ)/2.8)*(1-fade((z-257.4)/8.6));
  let level=profile.at(-1)[1];
  for(let i=1;i<profile.length;i++){
    const [b,v]=profile[i];
    if(z>b)continue;
    const [a,u]=profile[i-1];
    level=u+(v-u)*(z-a)/(b-a);
    break;
  }
  const dy=lift(x,z);
  return h+(level-dy-h)*weight;
}
export function towerBlocked(x,z,mounted){
  if(z<towerFaceZ||z>258||abs(x)<136||abs(x)>161)return false;
  for(const f of towerWalks[x<0?0:1].stone){
    if(z<f.top-.26||z>f.foot+.26)continue;
    const d=abs(x-f.x)-f.w/2;
    if(d<.48&&(d>-.48||mounted))return true;
  }
  return z<entryZ+.1&&abs(abs(x)-140)<3.2&&(mounted||abs(abs(x)-140)>2.27);
}
