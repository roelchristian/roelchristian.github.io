// The 1880 returns give inhabitants, not a cadastral house count.
// These dispersed plots supplement the old 21-house centre, keeping
// the four street axes, river terraces and the existing church fixed.
import {inscription} from './lettering.js';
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
const fronts=new Map();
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
    if(offset<=26)fronts.set(lot,[a,b,medRoads[id][1]/2]);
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
// Keep fixtures in the same local frame as the frontage, including
// on the transverse holdings. No change to surveyed building pads.
function fittings(kind,L,f){
  if(kind==='inn')return [-5.53,5.53];
  if(kind==='school')return [-3.85];
  return kind==='house'&&f>.23?[(f>.62?1:-1)*L*.31]:[];
}
for(const [x,z,w,d,kind,side,f] of medLots){
  const wood=kind==='house',length=wood?1.68:3.21;
  for(const u of fittings(kind,Math.max(w,d),f)){
    const r=side*(Math.min(w,d)/2+(wood?.29:.38));
    obstacle(w<d?[x+r,z+u,.52,length]:[x+u,z+r,length,.52]);
  }
}

const oak=0x59402c,ash=0x8d6d49,stone=0x897c67,paint=0xd2c3a2;
// A later village account places a commemoration of emancipation at
// the entrance. 1848 dates the event. Form and installation are inferred.
const memorial=[cx+3.55,cz+12.8];
obstacle([...memorial,1.24,1.08]);
function precinct(terrain){
  const [x,z]=memorial,y=terrain(x,z);
  surface(16);
  for(const [base,w,h,c] of [[-.42,1.24,.61,stone],[.19,1,.16,0xb6a586],
    [.35,.72,.93,0xa49377],[1.28,.92,.13,0xc1b295],[1.41,.51,.17,stone]])
    box(x,y+base,z,w,h,w*.87,c);
  surface(18);
  box(x,y+1.58,z,.087,1.41,.086,0x38362c);
  box(x,y+2.51,z,.86,.085,.085,0x38362c);
  register([x,y+1.5,z],2,()=>{
    surface(16);
    box(x,y+.63,z+.32,.62,.36,.04,0xc6b699);
    inscription('1848',(a,b)=>[x+.018*a,y+.73+b*.018,z+.344],0x534738);
    surface(18);
    for(const [u,h] of [[0,2.97],[-.42,2.51],[.42,2.51]])
      box(x+u,y+h,z,.126,.129,.12,0x484639);
  });
  // Worn approach through the gate, narrowing at the threshold.
  surface(16);
  let last;
  for(let j=0;j<=9;j++){
    const w=1.07+.08*j+.08*Math.sin(j*2),b=cz+10.4+j*.86;
    const row=[-w,0,w].map(u=>[cx+u,terrain(cx+u,b)+.043,b]);
    if(last)for(let k=0;k<2;k++)quad(last[k],last[k+1],row[k+1],row[k],0xaa9271);
    last=row;
  }
}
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

function buildLot(lot,terrain){
  const [x,z,w,d,kind,side,f]=lot;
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
  // A trodden connection to the actual lane. Skip any frontage
  // where a second holding intervenes between door and carriageway.
  if(fronts.has(lot)){
    const [a,b,verge]=fronts.get(lot),[u,,v]=P(door,0,R+.32);
    const len=Math.hypot(a-u,b-v),n=Math.ceil((len-verge)/1.65);
    const dx=(a-u)/len,dz=(b-v)/len;
    const rows=[];
    for(let j=0;j<=n;j++){
      const t=j/n,l=(len-verge+.09)*t,r=(house?.46:inn||forge?1.62:.94)*(1+.36*t**5);
      const A=u+l*dx,B=v+l*dz;
      if(j>0&&medClearing(A,B,r)){rows.length=0;break}
      rows.push([-r,r].map(o=>{
        const X=A-dz*o,Z=B+dx*o;
        return [X,terrain(X,Z)+.048,Z];
      }));
    }
    surface(16);
    for(let j=1;j<rows.length;j++)quad(...rows[j-1],rows[j][1],rows[j][0],tint(0x99815d,.89+.14*f));
    surface(25);
  }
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
  if(house)for(const u of fittings(kind,L,f))
    block(u,.23,R+.28,1.65,.68,.49,oak);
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
    if(inn||school){
      // Benches under the inn gallery and against the classroom wall.
      for(const u of fittings(kind,L,f)){
        block(u,.61,R+.38,3.21,.11,.48,ash);
        for(const s of [-1,1])block(u+s*1.31,-.38,R+.38,.16,.99,.36,oak);
      }
    }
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
    if(house&&f>.23){
      const [u]=fittings(kind,L,f);
      // Split stove wood under the drip line, below the sill.
      for(let i=0;i<5;i++){
        const span=1.68-.095*i;
        block(u,.26+.138*i,R+.29,span,.134,.51,i%2?oak:ash);
        for(let j=0;j<9-i;j++)
          panel(u+span*((j+.5)/(9-i)-.5),.27+.138*i,span/(9-i)-.017,.11,R+.55,tint(0xb98a56,.79+.1*((j+i)%4)));
      }
    }
    if(kind==='granary'||kind==='byre')for(const s of [-1,1])
      for(const k of [0,.21])panel(s*L*.31,h-.68+k,.65,.105,R+.045,0x31291e);
    if(school||rectory||kind==='headman')for(const u of lights)
      for(const s of [-1,1]){
        const a=u+s*(ww*.71+.12);
        block(a,1.15,R+.09,ww*.34,wh,.07,0x4c5946);
        for(const k of [.16,wh-.22])panel(a,1.15+k,ww*.34,.07,R+.131,0x33372b);
      }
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
  precinct(terrain);
  yardFence(terrain);
  for(const bed of medBeds)kitchenBed(terrain,...bed);
  for(const lot of medLots)buildLot(lot,terrain);
  surface(0);
}
