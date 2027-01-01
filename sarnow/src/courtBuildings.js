import {frame} from './buildings.js';
import {terrain} from './estate.js';
import {quad,tri,ring,surface,tint,TAU} from './mesh.js';
import {register} from './exteriorDetail.js';
import {courtRows} from './courtFixtures.js';
export {courtBlocked} from './courtFixtures.js';

const signs=[-1,1],oak=0x60442f,deal=0x9e7650,iron=0x434441,brick=0xa66046,stone=0xa8977d;
const mow=['barn','oldbarn','straw','hay'];
const livestock=['stable','ox','byre','pigs','sheep','calves'];

export function drawCourtBuilding(b){
  const {x,z,w,d,a,kind:k,farm}=b,W=w/2,D=d/2;
  const frameKit=frame(x,terrain(x,z)+.085,z,a);
  const {block,p,roof}=frameKit;
  const old=k==='oldbarn',loft=k==='grain',shed=k==='hay'||k==='straw'||k==='cart';
  const boarded=old||shed||k==='tools'||k==='barn';
  const h=loft?6.9:mow.includes(k)?5.35:shed?4.55:4.03;
  const head=Math.min(4.24,h-.54),rise=d*(old?.43:.355);
  const wall=boarded?(old?0x785b44:0x98704c):loft?brick:0xd8c297;
  const tile=old?0x74614a:boarded?0x715548:farm%2?0x905346:0x894e3e;
  const mat=boarded?52:loft?55:50;
  surface(13);
  block(0,-1.15,0,w+.09,1.15,d+.09,k==='dairy'?stone:0x89745b);
  for(const side of signs)block(side*(W-.14),0,0,.32,.43,d,stone);
  surface(mat);
  for(const side of signs)block(side*(W-.14),.43,0,.28,h-.43,d,wall);
  // Long ventilating lights below the eaves, interrupted by load-bearing
  // piers. One central doorway leaves the alley clear for a loaded wagon.
  const n=Math.max(1,Math.round((W-2)/5.6)),pitch=(W-2)/n;
  const sill=shed?1.15:loft?4.85:2.27,cap=shed?h-.31:sill+(boarded?.47:.76);
  for(const face of signs){
    const v=face*(D-.14);
    surface(mat);
    block(0,face>0?head:0,v,4,h-(face>0?head:0),.28,wall);
    for(const side of signs){
      const u=side*(W+2)/2;
      surface(13);
      block(u,0,v,W-2,.43,.31,stone);
      surface(mat);
      block(u,.43,v,W-2,sill-.43,.28,wall);
      block(u,cap,v,W-2,h-cap,.28,wall);
      surface(mat);
      const light=shed?pitch-.26:boarded?1.26:1.78;
      const pier=shed?oak:old?0x76563c:brick;
      for(let i=0;i<=n;i++){
        const u=side*(2+i*pitch),half=(pitch-light)/2;
        const left=i?u-side*half:u,right=i<n?u+side*half:u;
        surface(mat);
        block((left+right)/2,sill,v,Math.abs(right-left),cap-sill,.28,wall);
        surface(boarded?25:55);
        const x=u+side*pitch/2;
        // Pilaster faces in the base mesh. Close work adds the reveals.
        const post=i===n?u-side*.1:i?u:u+side*.1;
        for(const q of signs){
          const at=(offset,y)=>p(post+offset,y,v+q*.17);
          quad(at(-.11,0),at(.11,0),at(.11,h),at(-.11,h),pier);
        }
        if(!shed&&i<n){
          quad(p(x-.036,sill,v),p(x+.036,sill,v),p(x+.036,cap,v),p(x-.036,cap,v),oak);
          register(p(x,sill,v),2,()=>{
            block(x,sill-.095,v,light+.28,.095,.44,stone);
            block(x,(cap+sill)/2,v,light,.047,.08,oak);
            for(const t of signs)block(x+t*light*.31,sill,v,.044,cap-sill,.08,oak);
          });
        }
      }
    }
  }
  surface(25);
  block(0,head,D-.14,4.5,.22,.46,oak);
  for(const s of signs){
    block(2.1*s,0,D-.14,.2,head,.47,oak);
    block(3.11*s,.06,D+.097,1.97,head-.09,.11,old?oak:0x6c5339);
    for(const y of [.27,head-.35])block(3.11*s,y,D+.17,1.95,.105,.038,iron);
    const at=(x,y)=>p(s*x,y,D+.158);
    quad(at(2.15,.39),at(2.3,.39),at(4.07,head-.38),at(3.92,head-.38),deal);
  }
  for(let j=0;j<=2*n;j++){
    const u=(W-.38)*(j/n-1);
    block(u,h-.3,0,.21,.27,d-.53,oak);
    register(p(u,h,0),D+1,()=>{
      for(const t of signs){
        const at=(v,y)=>p(u,h+y,t*(D-v));
        quad(at(.27,-1.46),at(.27,-1.2),at(1.43,-.24),at(1.68,-.24),deal);
      }
    });
  }
  surface(0);
  roof(0,h,0,w+1.22,d+1.36,rise,w-d*(old?.24:.57),.13,tile,false,old?52:4);
  block(0,h+rise-.045,0,w-d*(old?.24:.57)+.14,.135,.24,tint(tile,1.18));
  if(livestock.includes(k))stalls(frameKit,b);
  else if(mow.includes(k)||loft)stores(frameKit,b,h);
  else workshop(frameKit,b);
  surface(0);
}

function stalls({block,p},b){
  const k=b.kind,pen=k==='calves'||k==='pigs'||k==='sheep';
  const top=k==='stable'?1.81:pen?1.03:1.53;
  courtRows(b,(u,v,side,face,count,pitch,depth)=>{
    const width=count*pitch,x=u+side*width/2;
    const front=v+face*depth/2,back=v-face*depth/2;
    surface(117);
    block(x,0,v,width,.04,depth,0xb8a165);
    surface(25);
    block(x,0,front+face*.245,width,top*.39,.48,oak);
    const feed=(s,r)=>p(x+s*width/2,top*.39+.009,front+face*r);
    quad(feed(-1,.06),feed(1,.06),feed(1,.44),feed(-1,.44),0xc6ae74);
    block(x,top-.1,front,width,.12,.11,deal);
    // Harness and folded horse cloths occupy the end panel, clear of
    // the mucking-out aisle. Shorter pens have a hinged feeding gate.
    const end=u-side*.073;
    register(p(end,1,v),depth/2+1.35,()=>{
      surface(25);
      if(pen){
        for(const y of [.21,.66]){
          block(end,y,v,.086,.075,depth,deal);
          block(end-side*.04,y,back+face*.19,.063,.072,.36,iron);
        }
        const hook=back+face*.23;
        block(end,.74,hook,.1,.15,.085,iron);
        return;
      }
      if(k==='byre'){
        // A milking stool on the straw, at the rear corner of the first stall.
        const a=u+side*.24,b=back+face*.42;
        for(let j=0;j<3;j++)block(a+.132*Math.sin(j*TAU/3),.04,b+.132*Math.cos(j*TAU/3),.06,.36,.06,oak);
        ring(...p(a,.4,b),.217,.065,.217,deal,9);
        return;
      }
      const leather=k==='ox'?0x85532e:0x4c3427;
      block(end,1.01,v,.1,.14,depth,oak);
      const hook=v+face*.48;
      block(end-side*.115,1.065,hook,.26,.052,.053,iron);
      for(let j=0;j<12;j++){
        const at=(i,r)=>p(end-side*.18,.7+r*.39*Math.cos(i*TAU/12),hook+r*.25*Math.sin(i*TAU/12));
        quad(at(j,1),at(j+1,1),at(j+1,.77),at(j,.77),leather);
      }
      block(end-side*.18,.33,hook,.055,.08,.145,iron);
      block(end-side*.048,.59,v-face*.43,.145,.57,.63,b.farm%2?0x645040:0x566168);
      block(end-side*.125,.66,v-face*.43,.012,.058,.63,0xd4c097);
    });
    if(pen)for(const y of [.23,top-.19])block(x,y,back,width,.14,.09,deal);
    // Shallow stone gutter along the bedding at the mucking-out aisle.
    surface(13);
    const drain=(s,r)=>p(x+s*width/2,.012,back-face*r);
    quad(drain(-1,.02),drain(1,.02),drain(1,.26),drain(-1,.26),0x55483b);
    surface(25);
    for(let i=0;i<=count;i++){
      const t=u+side*i*pitch;
      // Crossed uprights retain their profile from the cross passage and
      // from the mucking-out aisle without four extra box faces per rail.
      for(const z of [front,back]){
        const y=z===front?top:top*.7+.04;
        quad(p(t-.055,.04,z),p(t+.055,.04,z),p(t+.055,y,z),p(t-.055,y,z),oak);
        quad(p(t,.04,z-.055),p(t,.04,z+.055),p(t,y,z+.055),p(t,y,z-.055),oak);
      }
      const at=(y,z)=>p(t,y,z);
      quad(at(.67*top,back),at(.67*top-.14,back),at(top-.28,front),at(top-.14,front),deal);
      if(pen||k==='stable'){
        const y=pen?.53:.83;
        quad(at(.34,front),at(.34,back),at(y,back),at(y,front),oak);
      }
      register(p(t,1,front),1.1,()=>{
        block(t,top*.39-.03,front,.21,.05,.12,iron);
        for(const s of signs)block(t+s*.12,top*.39-.17,front,.028,.16,.05,iron);
      });
    }
  });
}

// Unthreshed sheaves fill deep bays. The raised brick store has shallower
// boarded grain bins and a sack trap above the entrance instead.
function stores({block,p},b,h){
  const loft=b.kind==='grain',W=b.w/2,D=b.d/2,L=W-3;
  const n=Math.ceil(L/5),pitch=L/n,depth=D-1.83;
  const crop=b.kind==='hay'?0xa79e60:b.kind==='straw'?0xdac187:0xc29a57;
  if(loft){
    surface(25);
    block(0,3.84,0,b.w-.56,.2,b.d-.56,deal);
    block(0,3.8,D-2,2.3,.04,2.15,oak);
    for(const s of signs)block(s*.86,3.76,D-2,.11,.04,2.12,iron);
    block(0,4.04,D+.05,2.28,2.18,.13,oak);
    block(0,6.34,D+.77,.23,.24,2.18,deal);
    block(0,4.16,D+1.73,.031,2.2,.031,iron);
  }
  for(const s of signs)for(const t of signs){
    const v=t*(1.4+depth/2),u=s*(2.55+L/2);
    if(loft){
      register(p(s*2.55,1,v),1.4,()=>{
        // Chalk tally on the first upright, facing the cross passage.
        block(s*2.47,.82,v,.069,.46,.68,oak);
        block(s*2.43,.87,v,.018,.36,.58,0x41443c);
        for(let j=0;j<3+b.farm%3;j++)block(s*2.416,.94,v-.2+j*.076,.014,.18,.013,0xeee5cf);
      });
      surface(25);
      for(const q of signs)block(u,0,v+q*depth/2,L,1.21,.12,deal);
      for(let i=0;i<=n;i++)block(s*(2.55+i*pitch),0,v,.11,1.42,depth,oak);
    }
    for(let i=0;i<n;i++){
      const x=s*(2.55+(i+.5)*pitch);
      const load=.53+.47*Math.abs(Math.sin(3*b.farm+1.7*i+s+t*.5));
      const height=(loft?1.15:h-.53)*load;
      const c=tint(crop,.72+.35*load);
      surface(117);
      const at=(a,b,f)=>p(x+a*(pitch/2-.065-f*.48),f*height,v+b*(depth/2-.06-f*.41));
      for(const q of signs){
        quad(at(q,-1,0),at(q,1,0),at(q,1,1),at(q,-1,1),tint(c,.88));
        quad(at(-1,q,0),at(1,q,0),at(1,q,1),at(-1,q,1),c);
      }
      quad(at(-1,-1,1),at(1,-1,1),at(1,1,1),at(-1,1,1),tint(c,1.09));
      register(p(x,height/2,v),pitch,()=>{
        if(loft){
          for(let j=-1;j<=1;j++){
            const point=p(x+j*.74,height,v);
            ring(...point,.31,.6,.35,0xb59d74,7);
            ring(point[0],point[1]+.6,point[2],.35,.22,.063,0xb59d74,7);
          }
        }else{
          for(let j=0;j<15;j++){
            const f=.28+.35*Math.abs(Math.sin(j*5)),a=j/8-.92;
            tri(at(a,-t,f),at(a+.05,-t,f),at(a+.14,-t*1.14,f+.14),tint(c,1.19));
          }
        }
      });
    }
  }
}

function workshop({block,p},b){
  const D=b.d/2,W=b.w/2,k=b.kind;
  for(const s of signs)for(const t of signs){
    const v=t*(D-1.62),L=W-3,u=s*(2.55+L/2);
    surface(25);
    if(k==='cart'){
      const n=Math.floor(L/5.1);
      for(let j=0;j<n;j++){
        const x=s*(2.55+2.7+j*(L/n));
        block(x,.64,v,3.32,.14,1.56,oak);
        for(const q of signs){
          block(x,.78,v+q*.75,3.32,.43,.09,deal);
          block(x-s*1.96,.67,v+q*.53,1.42,.08,.11,oak);
          // Seat the bed on both axles, with their centres at hub height.
          block(x+q*1.14,.49,v,.12,.15,2,iron);
          for(const r of signs){
            const at=(j,radius)=>p(x+q*1.14+radius*Math.sin(j*TAU/8),.56+radius*Math.cos(j*TAU/8),v+r*.97);
            for(let i=0;i<8;i++){
              quad(at(i,.56),at(i+1,.56),at(i+1,.46),at(i,.46),iron);
              tri(at(i,.47),at(i+.19,.47),at(i,0),oak);
            }
          }
        }
      }
      continue;
    }
    // Stout trestles carry sorting tables, churns or the implement bench.
    // Span the long worktops with intermediate trestles and a lower rail.
    const spans=Math.ceil((L-.78)/2.4);
    for(let j=0;j<=spans;j++){
      const a=u+(L-.78)*(j/spans-.5);
      for(const r of signs)block(a,0,v+r*.66,.16,.86,.18,oak);
      register(p(a,.45,v),1.12,()=>block(a,.32,v,.146,.12,1.32,deal));
    }
    block(u,.86,v,L,.14,1.68,deal);
    for(let i=0;i<Math.floor(L/1.5);i++){
      const x=s*(3.31+i*1.5);
      if(i===0){
        register(p(x,1,v),1.4,()=>{
          if(k==='dairy'){
            const bowl=0x946145;
            ring(...p(x,1,v),.25,.22,.39,bowl,10);
            ring(...p(x,1.22,v),.35,.01,.35,0xeac880,10);
            block(x+.42,1.23,v,.74,.04,.105,deal);
          }else if(k==='wool'){
            for(const q of signs){
              block(x+.22*q,1,v,.34,.06,.58,oak);
              block(x+.22*q,1,v+.41,.1,.06,.28,deal);
              for(let j=-2;j<=2;j++)block(x+.22*q+j*.059,1.06,v,.012,.052,.51,iron);
            }
          }else{
            block(x,1,v,.81,.18,.58,oak);
            for(const q of signs)block(x+.26*q,1.18,v,.14,.2,.48,iron);
            block(x,1.27,v,.72,.04,.05,iron);
          }
        });
        continue;
      }
      if(k==='wool'){
        block(x,1,v,1.29,.62,1.15,tint(0xe2d6be,.9+.09*Math.sin(i)));
        for(const q of signs)block(x+q*.4,1,v,.065,.64,1.18,oak);
      }else if(k==='dairy'){
        if(t>0){
          ring(...p(x,1,v),.33,.86,.27,deal,7);
          ring(...p(x,1.68,v),.3,.05,.3,iron,7);
          ring(...p(x,1.86,v),.035,.53,.035,oak,5);
        }else{
          ring(...p(x,1,v),.43,.14,.51,0xa37351,7);
          ring(...p(x,1.138,v),.46,.01,.46,0xffefd2,7);
        }
      }else{
        block(x,1,v,1.14,.09,.09,oak);
        block(x+.46,1,v,.12,.21,.47,iron);
        block(x,0,v,.93,.68,1.27,deal);
      }
    }
  }
}
