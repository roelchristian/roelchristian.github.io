// The 1880 returns give inhabitants, not a cadastral house count.
// These dispersed plots supplement the old 21-house centre, keeping
// the four street axes, river terraces and the existing church fixed.
import {medRoads} from './medPlan.js';
import {districtClearance} from './districtLand.js';
import {villages} from './districtVillages.js';
import {districtYards,kitchenBed} from './districtYards.js';
import {outLots,outRoads,outCentres} from './outfarmPlan.js';
import {landLots,landRoads} from './landPlan.js';
import {valleyRoads} from './valleyPlan.js';
import {watercourse} from './valleyWater.js';
import {pondMargin} from './ponds.js';
import {box,quad,hip,randomStream,tint,surface} from './mesh.js';
import {register} from './exteriorDetail.js';

export const medBeds=[],medLots=[],medViews=[],medRails=[];
const index=new Map(),empty=[];
const key=(x,z)=>Math.floor(x/48)*512+Math.floor(z/48);
function obstacle([x,z,w,d]){
  const rect=[x,z,w/2,d/2];
  for(let i=Math.floor((x-w/2-12)/48);i<=Math.floor((x+w/2+12)/48);i++)
    for(let j=Math.floor((z-d/2-12)/48);j<=Math.floor((z+d/2+12)/48);j++){
      const k=i*512+j;
      if(!index.has(k))index.set(k,[]);
      index.get(k).push(rect);
    }
}
export function medClearing(x,z,pad=0){
  if(x> -1240||x< -1980||z> -55||z< -2230)return false;
  for(const [a,b,w,d] of index.get(key(x,z))||empty)
    if(Math.abs(a-x)<w+pad&&Math.abs(b-z)<d+pad)return true;
  return false;
}
export const medBlocked=(x,z)=>medClearing(x,z,.38);
const [cx,cz]=villages[0].lots[0];
// A broad open gateway to the west and a smaller north entrance.
for(const [a,b,u,v] of [[-18,-14,30,0],[12,-14,0,28],[12,14,-10,0],[-2,14,-16,0],
  [-18,-14,0,5],[-18,-6,0,20]]){
  medRails.push([cx+a,cz+b,u,v]);
  obstacle([cx+a+u/2,cz+b+v/2,Math.abs(u)+.21,Math.abs(v)+.21]);
}
function layout(){
  const v=villages[0],yard=districtYards[0],rand=randomStream(18850726);
  const reserved=[...v.lots,...v.trees.map(([x,z])=>[x,z,4,4]),...yard.beds,...yard.objects,
    ...v.stooks.map(([x,z])=>[x,z,6,3]),...yard.rails.map(([x,z,u,b])=>[x+u/2,z+b/2,Math.abs(u)+1,Math.abs(b)+1]),
    [cx-3,cz,31,29],...landLots,...outLots,...outCentres.map(([x,z])=>[x,z,136,176]),[-2178,-1590,110,110]];
  const lines=[];
  for(const [path,w] of [...medRoads,...valleyRoads,...outRoads,...landRoads]){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[a,b]=path[i];
      if(Math.min(a,x)>-1240||Math.max(a,x)<-1960||Math.min(z,b)>-55||Math.max(z,b)<-2220)continue;
      const u=a-x,t=b-z;
      lines.push([x,z,u,t,u*u+t*t||1,w/2]);
    }
  }
  function clear(x,z,w,d){
    const r=Math.hypot(w,d)/2;
    if(districtClearance(x,z,r+3)||pondMargin(x,z)<r+10||(watercourse(x,z)?.edge??Infinity)<r+13)return false;
    for(const [p,q,u,b,l,h] of lines){
      const a=x-p,c=z-q,k=Math.min(1,Math.max(0,(a*u+c*b)/l));
      if((a-k*u)**2+(c-k*b)**2<(r+h+3)**2)return false;
    }
    return !reserved.some(([a,b,W,D])=>Math.abs(a-x)<(w+W)/2+4.6&&Math.abs(b-z)<(d+D)/2+4.6);
  }
  // Sample by distance, with independent intervals on the two sides.
  const sites=[];
  for(const [id,[path]] of medRoads.entries())for(const side of [-1,1]){
    let next=6+rand()*14;
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[a,b]=path[i],l=Math.hypot(a-x,b-z);
      for(;next<l;next+=14+rand()*9){
        const u=(a-x)/l,t=(b-z)/l;
        sites.push([x+next*u,z+next*t,-side*t,side*u,id,rand()]);
      }
      next-=l;
    }
  }
  function place([a,b,u,t,id],kind,L,D,offset,f){
    const x=a+u*offset,z=b+t*offset,across=Math.abs(u)>Math.abs(t);
    const w=across?D:L,d=across?L:D;
    if(!clear(x,z,w,d))return false;
    const lot=[x,z,w,d,kind,Math.sign(across?-u:-t),f];
    medLots.push(lot);reserved.push(lot);obstacle(lot);
    return true;
  }
  const institutions=[
    ['presbytery','presbytery',16,8,-1615,-1258],
    ['school','school',18,8.4,-1615,-1370],
    ['inn','inn',19,8,-1740,-757],
    ['smithy','smithy',9.4,5.6,-1764,-494],
    ['headman','headman’s house',14,7.2,-1540,-550]
  ];
  for(const [kind,name,L,D,A,B] of institutions){
    const distance=([x,z])=>Math.hypot(x-A,z-B);
    for(const site of sites.slice().sort((a,b)=>distance(a)-distance(b))){
      if(!place(site,kind,L,D,19,rand()))continue;
      const [x,z]=site,[u,t]=medLots.at(-1);
      medViews.push({label:'Niedźwiedza '+name,x,z,slug:'niedzwiedza-'+kind,yaw:Math.atan2(u-x,z-t),pitch:.03});
      break;
    }
  }
  const backs=[];
  let houses=0;
  for(const site of sites.sort((a,b)=>a[5]-b[5])){
    const f=rand(),L=9+f*4.3+rand()*1.5,D=5.3+f*1.27+rand()*.78;
    const offset=13+rand()*12;
    if(!place(site,'house',L,D,offset,f)&&!place(site,'house',L,D,offset+11,f))continue;
    const [x,z]=medLots.at(-1);
    backs.push([site,Math.hypot(x-site[0],z-site[1])]);
    if(++houses===122)break;
  }
  for(const [site,offset] of backs){
    const f=rand(),kind=f<.28?'byre':f<.45?'granary':'barn';
    if(rand()<.19)continue;
    const length=kind==='barn'?10.9:kind==='byre'?7.1:5.2;
    place(site,kind,length,length*.56,offset+15+rand()*6,f);
  }
  // Kitchen plots in the backs of the strips. Keep an open cart court
  // between doors, with only a low planted ridge beside the poorer yards.
  for(const [x,z,w,d,kind,side,f] of medLots){
    if(kind!=='presbytery'&&kind!=='school'&&(kind!=='house'||f<.36))continue;
    const W=3.2+rand(),D=4.6+1.4*rand();
    for(const sign of [f>.5?1:-1,f>.5?-1:1]){
      const a=x+(w<d?-side:sign)*((w+W)/2+5.1);
      const b=z+(w<d?sign:-side)*((d+D)/2+5.1);
      if(!clear(a,b,W,D))continue;
      const bed=[a,b,W,D,'bed',rand()];
      medBeds.push(bed);
      reserved.push(bed);
      break;
    }
  }
}
layout();

const oak=0x59402c,ash=0x8d6d49,stone=0x897c67,paint=0xd2c3a2;
function yardFence(terrain){
  surface(25);
  for(const [x,z,u,v] of medRails){
    const n=Math.ceil(Math.hypot(u,v)/2.7);
    let last;
    for(let j=0;j<=n;j++){
      const a=x+j*u/n,b=z+j*v/n,h=terrain(a,b);
      box(a,h-.42,b,.16,1.74,.16,oak);
      if(j){
        const [p,y,q]=last;
        quad([p,y+.16,q],[a,h+.16,b],[a,h+1.1,b],[p,y+1.1,q],tint(ash,.92+.06*(j%3)));
        register([a,h,b],4,()=>{
          surface(25);
          for(let k=0;k<14;k++){
            const t=k/14,A=p+t*(a-p),B=q+t*(b-q),H=y+t*(h-y);
            box(A,H+.13,B,u?.16:.084,1.07+.065*Math.sin(k),v?.16:.084,tint(ash,.79+.09*(k%4)));
          }
        });
      }
      last=[a,h,b];
    }
  }
  const z=cz+14,y=terrain(cx,z);
  for(const s of [-1,1])box(cx+s*2,y-.6,z,.27,3.3,.27,oak);
  box(cx,y+2.49,z,4.58,.28,.37,ash);
  hip(cx,y+2.77,z,5.26,1.73,.87,4.1,.08,0x554433);
  box(cx,y+3.58,z,.074,.88,.08,oak);
  box(cx,y+4.15,z,.55,.074,.08,oak);
}

function buildLot([x,z,w,d,kind,side,f],terrain){
  const across=d>w,B=Math.min(w,d),L=Math.max(w,d);
  const barn=kind==='barn'||kind==='byre'||kind==='granary',house=kind==='house',civic=!house&&!barn;
  const school=kind==='school',forge=kind==='smithy',inn=kind==='inn',rectory=kind==='presbytery';
  const h=school?3.99:forge?3.48:civic?3.68:barn?2.74+.89*f:2.59+.61*f;
  const lime=!barn&&!forge&&(civic||f>.39);
  const wall=lime?tint(0xe0d0af,.83+.17*f):tint(0x79573b,.82+.28*f);
  const straw=(barn||house)&&f<.86;
  const cap=tint(straw?0x9b804e:0x61503e,.79+.26*f);
  const rise=B*(straw?.54:.43),ridge=Math.max(.4,L-B*(straw?.81:.49));
  let y=terrain(x,z),foot=y-.85;
  for(const i of [-1,1])for(const j of [-1,1]){
    const a=terrain(x+i*w/2,z+j*d/2);
    y=Math.max(y,a-.29);foot=Math.min(foot,a-.41);
  }
  // A local frame for the road elevation. Rear walls keep a small
  // service window, while the school groups its lights in the classroom.
  const P=(u,k,r)=>across?[x+side*r,y+k,z+u]:[x+u,y+k,z+side*r];
  const block=(u,k,r,l,H,b,c)=>box(...P(u,k,r),across?b:l,H,across?l:b,c);
  const panel=(u,k,l,H,r,c)=>{
    const a=u-l/2,b=u+l/2;
    quad(P(a,k,r),P(b,k,r),P(b,k+H,r),P(a,k+H,r),c);
  };
  const R=B/2;
  surface(16);
  box(x,foot,z,w+.07,y+.28-foot,d+.07,stone);
  surface(lime?30:25);
  box(x,y+.27,z,w,h-.27,d,wall);
  surface(25);
  hip(x,y+h,z,w+1.43,d+1.43,rise,across?.22:ridge,across?ridge:.22,cap);
  const door=school?3.2:forge?-.93:house?L*(f-.5)*.31:0;
  const W=forge?3.6:kind==='barn'?3.1:inn?1.9:civic?1.47:1.12;
  const H=forge||kind==='barn'?2.49:civic?2.33:1.98;
  panel(door,.24,W,H,R+.035,forge?0x302821:oak);
  const lights=school?[-7.3,-5.1,-2.9,-.7,6.2]:forge?[2.67]:barn?[]:
    civic?[-.39*L,-.218*L,.218*L,.39*L]:[-.32*L,.32*L];
  const wh=school?1.88:civic?1.49:.84,ww=school?1.41:civic?1.09:.78;
  for(const u of lights)panel(u,1.16,ww,wh,R+.04,0x35403e);
  if(!barn){
    panel(-L*.27,1.27,.82,.72,-R-.03,0x46433a);
    if(civic||f>.48){
      surface(16);
      block(forge?2.39:-L*.18,h+.16,0,forge?1.25:.58,rise+.63,forge?1.15:.58,forge?0x6a5847:0xaa9478);
      surface(25);
    }
  }
  if(civic){
    // The inn has a full-length shaded gallery. Recessed piers on
    // the school distinguish its entrance from the bank of windows.
    const span=inn?L-.7:forge?6.3:3.9;
    const depth=inn||forge?1.58:1.17;
    const posts=inn?[-.5,-.3,-.1,.1,.3,.5]:[-.5,.5];
    for(const j of posts)block(door+j*span,-.35,R+depth,.17,H+1.05,.17,oak);
    block(door,H+.58,R+depth,span+.41,.19,.23,ash);
    quad(P(door-span/2-.34,H+.67,R+depth+.29),P(door+span/2+.34,H+.67,R+depth+.29),
      P(door+span/2+.34,h-.04,R),P(door-span/2-.34,h-.04,R),cap);
    if(rectory){
      block(0,H+.82,R+.06,.091,.82,.13,oak);
      block(0,H+1.36,R+.06,.55,.087,.13,oak);
    }
    if(forge){
      surface(16);
      block(0,.13,R+.6,.63,.56,.56,stone);
      surface(18);
      block(0,.69,R+.6,.42,.32,.29,0x4c4438);
      block(0,1,R+.6,.91,.11,.37,0x433c30);
    }
  }
  register([x,y+2,z],L*.68+3,()=>{
    surface(25);
    for(const s of [-1,1]){
      block(s*(L/2-.18),.29,R,.19,h-.29,.17,lime?paint:oak);
      block(door+s*(W/2+.06),.23,R+.07,.13,H+.12,.15,ash);
      if(!forge)for(const k of [.59,H-.07])panel(door+s*W*.34,k,W*.24,.064,R+.074,0x37332a);
    }
    block(door,H+.26,R+.09,W+.49,.15,.26,ash);
    block(door,.08,R+.27,W+.32,.18,.49,stone);
    for(const u of lights){
      block(u,1.1,R+.085,ww+.32,.096,.29,oak);
      for(const s of [-1,1])panel(u+s*(ww/2+.04),1.13,.1,wh+.1,R+.078,ash);
      panel(u,1.16,.042,wh,R+.057,paint);
      panel(u,1.16+wh*.58,ww,.05,R+.064,paint);
    }
    if(!lime)for(let k=.46;k<h;k+=.23)panel(0,k,L,.024,R+.012,oak);
    block(0,h-.13,R,L+.42,.16,.32,oak);
  },forge?null:()=>{
    surface(25);
    for(let j=1;j<9;j++)panel(door+W*(j/9-.5),.26,.021,H-.04,R+.052,0x463222);
    if(straw)for(const s of [-1,1]){
      panel(0,h-.11,L+1.43,.12,s*(R+.71),tint(cap,.73));
      for(const t of [.18,.37,.56,.75])
        panel(0,h+t*rise,L+1.43+t*(ridge-L-1.43),.031,s*((R+.715)*(1-t)+.11*t),tint(cap,.84));
    }
  });
}
export function buildMedHoldings(terrain){
  yardFence(terrain);
  for(const bed of medBeds)kitchenBed(terrain,...bed);
  for(const lot of medLots)buildLot(lot,terrain);
  surface(0);
}
