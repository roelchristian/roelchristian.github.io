// Plate XV, 1:100, seen from the village. Local heights are above the sill.
import {box,quad,ring,tri,TAU,surface,tint} from './mesh.js';
import {escutcheon} from './sarnRelief.js';

export const gateX=-467, gateZ=-35.5, halfSpan=6.7/2, pierWidth=2.25;
export const pierOffset=halfSpan+pierWidth/2, hinge=halfSpan-.19;
const iron=0x26312e, edge=0x445049, bronze=0x98713d, brass=0xd0a35c;
const stone=0xe3d3b6, light=0xf4e5c7, shade=0xb8a98e;

// At walking distance the leaves are fully back, even at the fastest pace.
// The whole sweep is inside this radius, so the walker can only touch
// a stationary leaf. The gate remains open for reduced-motion visitors.
export function gateAngle(x,z,still) {
  if(still) return Math.PI/2;
  const t=Math.max(0,Math.min(1,(13-Math.hypot(x-gateX,z-gateZ))/7));
  return Math.PI/2*t*t*(3-2*t);
}
export function gateBlocked(x,z) {
  const u=x-gateX,v=Math.abs(z-gateZ);
  if(Math.abs(u+3)<1.24 && v>5.4 && v<=6.5) return true;
  if(v>6.5 || u< -1.9 || u>3.65) return false;
  if(Math.abs(u)<1.52 && v>halfSpan-.07-.34 && v<5.95) return true;
  if(Math.abs(u)<.35 && v>=5.6) return true;
  return u>0 && u<hinge+.33 && Math.abs(v-hinge)<.36;
}

function pier(y,z) {
  const course=(base,h,w,col)=>box(gateX,y+base,z,w,h,w,col);
  course(-.4,.96,2.39,shade);
  course(.56,.105,2.36,light);
  course(.665,.112,2.29,stone);
  // Shadow in the narrow, recessed beds between the rusticated blocks.
  course(.77,3.33,2.18,0x978975);
  for(let i=0;i<9;i++)
    course(.78+i*.368,.352,pierWidth,tint(stone,[.985,.95,1,.975][i%4]));
  for(const [h,d,w,col] of [[4.09,.06,2.29,shade],[4.15,.29,2.25,stone],
    [4.44,.12,2.35,shade],[4.56,.11,2.48,stone],[4.67,.105,2.57,light],
    [4.775,.105,2.17,stone],[4.88,.1,1.61,shade],[4.98,.18,1.22,light]])
    course(h,d,w,col);
  // Covered limestone vases, with a shadow line beneath the lid.
  const profile=[[.31,0],[.31,.066],[.20,.105],[.155,.195],[.255,.23],
    [.37,.36],[.395,.485],[.307,.63],[.29,.68],[.353,.701],
    [.353,.744],[.205,.82],[.071,.84],[.093,.906],[0,1.005]];
  for(let i=1;i<profile.length;i++) {
    const [r,h]=profile[i-1],[next,k]=profile[i];
    ring(gateX,y+5.16+h,z,r,k-h,next,[2,4,9].includes(i)?shade:i%2?light:stone,16);
  }
  for(const face of [-1,1]) {
    const x=gateX+face*pierWidth/2;
    box(x+face*.024,y+1.89,z,.09,2.11,1.61,shade);
    box(x+face*.062,y+1.914,z,.04,2.062,1.56,light);
    box(x+face*.086,y+1.958,z,.018,1.974,1.47,0x97846a);
    box(x+face*.097,y+1.98,z,.021,1.93,1.425,stone);
    escutcheon(x+face*.107,y+2.975,z,face);
  }
}

// A strip of rectangular bar, with mitred joints at the bends.
function strap(points,width,depth,col) {
  let prev;
  for(let i=0;i<points.length;i++) {
    const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
    const du=b[1]-a[1],dv=a[2]-b[2], k=width*.5/Math.hypot(du,dv);
    const [x,y,z]=points[i];
    const next=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>
      [x+depth*.5*s,y+dv*k*t,z+du*k*t]);
    if(prev) for(let j=0;j<4;j++) {
      const n=(j+1)%4;
      quad(prev[j],prev[n],next[n],next[j],col);
    }
    prev=next;
  }
}
function spear(x,y,z,r,h,col) {
  const pts=[[r*.55,0],[0,r],[-r*.55,0],[0,-r]].map(([a,b])=>[x+a,y+h*.3,z+b]);
  for(let j=0;j<4;j++) {
    const a=pts[j],b=pts[(j+1)%4];
    tri(a,b,[x,y+h,z],col);
    tri(a,b,[x,y,z],tint(col,.72));
  }
}
function leaf(y,side) {
  const x=gateX, pivot=gateZ+side*hinge, span=hinge-.053;
  const p=(u,v,d=0)=>[x+d,y+v,pivot-side*u];
  const bar=(u,v,w,h,d,col=iron)=>box(...p(u,v),d,h,w,col);
  const top=t=>2.91+.96*t*t*(3-2*t);
  const path=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n));
  // The vertex shader rotates each complete leaf about its pintles.
  surface(side<0 ? 8 : 9);
  for(const h of [.25,.40,1.84,2.24]) bar(span/2,h,span,.045,.054);
  for(const h of [0,-.16])
    strap(path(24,t=>p(span*t,top(t)+h)),.055,.072,iron);
  strap(path(24,t=>p(span*t,2.65+.49*t*t*(3-2*t))),.037,.054,edge);
  for(let i=0;i<=12;i++) {
    const t=i/12,u=t*span,h=top(t),end=i===0||i===12;
    const w=end ? .072 : .028;
    bar(u,.19,w,h-.14,w);
    bar(u,h-.025,w+.014,.053,w+.014,edge);
    if(end) {
      ring(...p(u,h+.04),.043,.078,.042,bronze,8);
      ring(...p(u,h+.118),.042,.083,.008,brass,8);
    } else spear(...p(u,h+.025),.055,.188,edge);
    if(i%2) {
      // Six elongated ovals under the lock rail, with little gilt florets.
      strap(path(20,t=>p(u+.236*Math.cos(TAU*t),1.145+.676*Math.sin(TAU*t),.027)),.023,.032,edge);
      for(const dir of [-1,1]) {
        for(const [du,dv] of [[.1,0],[-.1,0],[0,.14],[0,-.14]]) {
          const a=p(u,1.145,.067*dir),b=p(u+du,1.145+dv,.036*dir);
          const c=p(u-dv*.24+du*.41,1.145+du*.24+dv*.41,.031*dir);
          const d=p(u+dv*.24+du*.41,1.145-du*.24+dv*.41,.031*dir);
          tri(a,b,c,brass);tri(a,b,d,bronze);
        }
      }
      // Opposed C-scrolls spring from the rail and touch the picket.
      for(const hand of [-1,1]) strap(path(15,t=>{
        const a=TAU*1.22*t-Math.PI*.5,r=.115-.095*t;
        return p(u+hand*(.095+r*Math.cos(a)),2.46+1.47*r*Math.sin(a),-.018);
      }),.023,.035,edge);
    }
    for(const h of [.39,1.84,2.24,top(t)-.16])
      bar(u,h-.009,.063,.067,.092,h===1.84?bronze:edge);
  }
  bar(span-.076,1.42,.201,.39,.123,iron);
  for(const sign of [-1,1]) {
    box(...p(span-.076,1.45,sign*.068),.021,.32,.113,bronze);
    box(...p(span-.113,1.615,sign*.103),.058,.043,.185,brass);
  }
  surface(0);
  for(const h of [.35,1.96,2.88]) {
    box(x-.072,y+h-.07,pivot+side*.16,.144,.145,.32,iron);
    ring(x,y+h-.103,pivot,.078,.206,.078,edge,10);
    ring(x,y+h+.103,pivot,.061,.039,.05,bronze,10);
  }
}

export function buildGate(terrain) {
  const y=terrain(gateX,gateZ);
  for(const side of [-1,1]) {
    pier(y,gateZ+side*pierOffset);
    // Short fixed grilles meet the blank returns of the two gate lodges.
    box(gateX,y-.24,gateZ+side*6.05,.37,.51,.94,shade);
    box(gateX,y+.27,gateZ+side*6.05,.43,.095,.94,light);
    for(const h of [.39,1.84,2.24])
      box(gateX,y+h,gateZ+side*6,.061,.06,1.04,iron);
    for(let i=0;i<5;i++) {
      const z=gateZ+side*(5.77+.145*i);
      box(gateX,y+.36,z,.028,1.96,.028,iron);
      box(gateX,y+2.27,z,.055,.055,.055,bronze);
      spear(gateX,y+2.32,z,.051,.17,edge);
    }
    leaf(y,side);
  }
}
