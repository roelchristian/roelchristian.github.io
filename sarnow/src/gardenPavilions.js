import {houses,tennis} from './gardenRounds.js';
import {box,ring,hip,quad,surface,randomStream} from './mesh.js';
import {lift} from './gradeField.js';
import {register} from './exteriorDetail.js';
import {gardenSurface} from './gardenYear.js';
import {bush,flowers} from './botany.js';
const oak=0x77543a,ivory=0xeee1bf,green=0x35574c,ash=0xb28e62,stone=0xc6b99e;
const sides=[-1,1];
function pavilion({x,z,w,d,kind},land){
  const dairy=kind==='dairy',games=kind==='games',classic=kind==='loggia';
  const enclosed=dairy||games,paint=classic?ivory:games?green:oak;
  const roof=dairy?0x904834:classic?0x506d66:games?0x4e5d63:0x5c5045;
  const a=w/2,b=d/2,h=classic?3.65:enclosed?3.3:2.7;
  const H=land(x,z)+lift(x,z)+.065;
  const y=(u,v)=>H-lift(x+u,z+v);
  const block=(u,t,v,W,T,D,c)=>box(x+u,y(u,v)+t,z+v,W,T,D,c);
  surface(16);
  for(let i=0;i<w;i++)for(let j=0;j<d;j++)
    block(i+.5-a,-.39,j+.5-b,1,.39,1,classic?stone:ash);
  surface(24);
  for(const s of sides){
    for(const u of [-a,-a/3,a/3,a]){
      if(enclosed&&s<0)continue;
      if(classic)ring(x+u,y(u,s*b),z+s*b,.21,h,.16,ivory,10);
      else block(u,0,s*b,.19,h,.19,paint);
      block(u,0,s*b,.41,.32,.41,stone);
      block(u,h-.27,s*b,.38,.27,.38,paint);
    }
    block(0,h-.18,s*b,w+.5,.21,.29,paint);
    block(s*a,h-.19,0,.26,.22,d+.4,paint);
    const u=s*a*.68;
    block(u,.43,-1,2,.095,.53,oak);
    for(const l of sides)block(u+l*.76,0,-1,.12,.44,.44,paint);
    if(enclosed){
      block(s*a,0,(-b+.48)/2,.24,h,b+.48,ivory);
      block(s*a*.52,0,(-b-1)/2,.14,h,b-1,ivory);
      block(s*(a+1)/2,0,.48,a-1,.91,.23,ivory);
      block(s*(a+1)/2,2.49,.48,a-1,h-2.49,.23,ivory);
      for(const m of [1.13,a*.52,a-.16])block(s*m,.9,.48,.27,1.61,.26,paint);
      block(s*1.01,0,.48,.16,2.49,.27,paint);
      block(s*1.45,0,.63,.82,2.37,.1,green);
    }
  }
  if(enclosed){
    block(0,0,-b,w,h,.25,ivory);
    block(0,2.46,.48,2.12,h-2.46,.27,ivory);
    block(0,0,.48,2,.035,.4,stone);
    block(0,0,-b+.53,w-.58,.84,.78,green);
    block(0,.84,-b+.53,w-.43,.08,.87,dairy?stone:ash);
    for(let i=-2;i<=2;i++){
      const u=i*.52;
      if(dairy){
        ring(x+u,y(u,-b+.55)+.92,z-b+.55,.15,.32,.19,0x9cabad,10);
        ring(x+u,y(u,-b+.55)+1.24,z-b+.55,.2,.04,.22,ivory,10);
      }else{
        block(u,.92,-b+.51,.042,.87,.042,ash);
        block(u,1.79,-b+.51,.32,.09,.09,oak);
      }
    }
    if(dairy){
      block(-a*.6,h-.15,-1,.79,2.9,.7,ivory);
      block(-a*.6,h+2.68,-1,.98,.17,.9,oak);
    }
  }
  if(kind==='picnic'){
    block(0,.77,0,3.8,.1,1.14,ash);
    for(const s of sides)block(s*1.36,0,0,.16,.78,1,oak);
  }
  const Y=y(0,0)+h;
  surface(16);
  box(x,Y,z,w+1.16,.19,d+1.16,classic?ivory:paint);
  hip(x,Y+.19,z,w+1.2,d+1.2,classic?1.24:enclosed?2.14:1.68,w-d,.12,roof);
  register([x,Y-1,z],w*.65+2,()=>{
    surface(24);
    for(const s of sides){
      for(let i=1;i<2*w;i++)block(i*.5-a,h-.28,s*(b+.19),.09,.14,.37,classic?stone:ash);
      for(const u of [-a,-a/3,a/3,a]){
        block(u,.3,s*b,.29,.08,.29,ivory);
        block(u,h-.34,s*b,.31,.09,.31,ivory);
      }
      if(enclosed){
        for(const u of [a*.33,a*.74])block(s*u,.9,.48,.05,1.6,.09,paint);
        block(s*(a+1)/2,1.86,.48,a-1,.05,.07,paint);
        block(s*(a+1)/2,.88,.48,a-.84,.07,.39,stone);
        for(let i=0;i<3;i++)block(s*1.47,.29+i*.66,.7,.58,.48,.04,0x476c59);
      }
    }
    surface(0);
  });
}
function court(g){
  const [x,z,,d]=tennis;
  const p=(u,v,t=.055)=>[x+u,g(x+u,z+v)+t,z+v];
  surface(3);
  for(let i=-17;i<17;i++)for(let j=-2;j<2;j++)
    quad(p(i,j*d/4),p(i,(j+1)*d/4),p(i+1,(j+1)*d/4),p(i+1,j*d/4),i%2?0x879957:0x829453);
  gardenSurface(24,'reading');
  const stripe=(u,v,a,b)=>quad(p(u,v,.073),p(u,b,.073),p(a,b,.073),p(a,v,.073),ivory);
  for(const s of sides){
    for(const v of [4.11,5.48])stripe(-11.89,s*v,11.89,s*v+.055);
    for(const u of [6.4,11.89])stripe(s*u,-(u<7?4.11:5.48),s*u+.055,u<7?4.11:5.48);
    box(x,g(x,z+s*6.4),z+s*6.4,.1,1.18,.1,green);
  }
  stripe(-6.4,0,6.4,.05);
  for(let j=-16;j<16;j++){
    const head=k=>.98+.16*(k/16)**2;
    for(let i=0;i<=5;i++){
      const h=k=>i*head(k)/5+.06;
      quad(p(0,j*.4,h(j)),p(0,j*.4,h(j)+.022),p(0,(j+1)*.4,h(j+1)+.022),p(0,(j+1)*.4,h(j+1)),i===5?ivory:green);
    }
    box(x,g(x,z+j*.4)+.06,z+j*.4,.015,head(j),.015,green);
  }
}
export function buildGardenRounds(land,g){
  for(const p of houses)pavilion(p,land);
  court(g);
  const rng=randomStream(188506);
  // Open the rosary into the old level green. Interrupt the shrubs at the
  // gates and leave both palace prospects clear through the western grove.
  for(const [x,z,u,v,n] of [[211,112,231,112,16],[211,122,231,122,17],[212,137,225,139,11],
    [159,110,165,116,9],[144,-18,162,-18,15],[148,-11,145,-6,6],
    [215,210,215,231,18],[268,212,268,237,17],[279,260,279,274,11],
    [412,130,414,147,14],[196,655,199,664,8],[-27,691,-17,699,11],[-21,713,-14,711,8],
    [-62,738,-41,741,18],[27,752,48,747,17],[146,814,164,808,14],[216,813,232,825,12]]){
    for(let i=0;i<n;i++){
      const a=x+(u-x)*i/n+rng()*.62,b=z+(v-z)*i/n+rng()*.62,Y=g(a,b);
      bush(a,Y,b,.62+rng()*.85);
      flowers(a+.62,g(a+.62,b),b,.36+rng()*.36,i%3);
    }
  }
  surface(0);
}
