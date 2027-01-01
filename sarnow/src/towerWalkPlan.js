// Survey in metres south and west. The terrace is a single outward sweep
// on each bank. Its centre, two copings and gravel use the same stations.
import {lift} from './gradeField.js';
import {palaceFloor} from './palaceThresholds.js';
const {abs,min,max}=Math;
const clip=t=>max(0,min(1,t));
const fade=d=>{const t=clip(d);return t*t*(3-2*t);};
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
  const line=[...[73.3,81.22,85.5,96.65,116,118,124.4,156,171,177.4,189,209,215.4]
     .map(z=>[140*s,z]),...bend.map(([[x,z],[a,b]])=>[(x+a)/2,(z+b)/2]),[156.5*s,257.4]];
  // A common landing at each head. Shorter flights follow the high southern
  // shoulder. Run the final eight risers down to the park path.
  const flight=(x,top,level,n,going=.4,w=5.5,rise=.15)=>({
    x:x*s,top,level,n,going,w,rise,foot:top+n*going,lower:level-rise*n
  });
  const stair=flight(140,73.3,palaceFloor+lift(140*s,72),north?22:14,north?.36:.4,5.5,.16);
  const flights=[stair,
    flight(140,118,north?20.6:25.58,north?16:6),
    flight(140,171,north?17.0:23.5,north?16:6),
    flight(140,209,north?11.65:21.65,north?16:6),
    flight(156.5,254,terrace,8,.425,7)];
  const profile=[[72,stair.level],[stair.top,stair.level],[stair.foot,stair.lower],
    [85.5,north?23.384:26.3],[96,north?23.384:26.3]];
  for(const f of flights.slice(1,4))profile.push([f.top,f.level],[f.foot,f.lower]);
  profile.push([232,terrace],[254,terrace],[257.4,terrace-1.2]);
  const outerTrees=[102,110,124,134,143,166,175,184,196,205,214,223].map(z=>[148*s,z]);
  return {s,bend,line,terrace,flights,profile,outerTrees};
});
export function towerStep(x,z){
  const a=abs(x);
  if(a<137||a>160||z<72||z>257.4)return;
  const {flights}=towerWalks[x<0?0:1];
  if(z<73.3&&abs(a-140)<2.75)return flights[0].level-lift(x,z);
  for(const f of flights)if(z>=f.top&&z<=f.foot&&abs(x-f.x)<f.w/2)
    return f.level-(z-f.top)*f.rise/f.going-lift(x,z);
}
// Place a narrow bank under the gravel. The approaches fall independently,
// leaving the chapel, the transverse lime walk and both drives undisturbed.
export function towerGrade(x,z,h){
  const a=abs(x);
  if(a<121||a>168||z<73.3||z>=266)return h;
  const {profile}=towerWalks[x<0?0:1];
  const k=fade((z-219)/20),left=136.4+15*fade((z-246)/8),right=143.6+17*k;
  const d=max(0,left-a,a-right);
  if(d>=10&&!(x>121&&x<161&&abs(z-156)<7))return h;
  const width=a>160?10-5.2*k:10;
  const weight=(1-fade(d/width))*fade((z-73.3)/5)*(1-fade((z-257.4)/8.6));
  let level=profile.at(-1)[1];
  for(let i=1;i<profile.length;i++){
    const [b,v]=profile[i];
    if(z>b)continue;
    const [a,u]=profile[i-1];
    level=u+(v-u)*(z-a)/(b-a);
    break;
  }
  const dy=lift(x,z);
  let bed=h+(level-dy-h)*weight;
  // The path to the chapel crosses level gravel before it descends
  // to the carriage halt. Keep the churchyard walls above the cut.
  if(x>121&&x<161&&abs(z-156)<7){
    const slope=x<137?(137-x)*.116:x>143?(143-x)*.116:0;
    const w=fade((x-121)/4)*fade((161-x)/4)*fade((7-abs(z-156))/5);
    bed+=(level+slope-dy-bed)*w;
  }
  return bed;
}
export function towerBlocked(x,z,mounted){
  if(z<72||z>258||abs(x)<136||abs(x)>161)return false;
  for(const f of towerWalks[x<0?0:1].flights){
    if(z<f.top-.26||z>f.foot+.26)continue;
    const d=abs(x-f.x)-f.w/2;
    if(d<.48&&(d>-.48||mounted))return true;
  }
  return z<73.4&&abs(abs(x)-140)<3.2&&(mounted||abs(abs(x)-140)>2.27);
}

// The existing summer-house already opens on both sides of the new
// crosswalk. Two short flights take up the bank above the chapel path.
export const arbourRuns=[95,100.6];
const riseAt=u=>min(4.8,max(0,u))*.5;
export function arbourLevel(x){
  return 17.08+riseAt(x-95)+riseAt(x-100.6);
}
export function arbourBank(x,z,h){
  const a=abs(x),v=abs(z-189);
  if(a<84||a>140||v>=7)return h;
  const w=fade((7-v)/5)*fade((a-84)/4)*fade((140-a)/4);
  let level;
  if(x<0){
    const end=14.6-(14.6-11.65)*(189-177.4)/(209-177.4);
    level=15.5+(end-15.5)*(a-84)/52;
  }else{
    if(a<95)level=15.5+(a-84)*1.58/11;
    else if(a<105.5)level=arbourLevel(a);
    else if(a<=116.5)level=21.88;
    else level=21.88+.018*(a-116.5);
  }
  return h+(level-lift(x,z)-h)*w;
}
