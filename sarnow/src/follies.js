import {reedWind} from './herbs.js';
import {buildGallery,clearFloor,centre,lower,upper} from './belvedere.js';
// Pleasure-ground buildings. Locations follow XVI and XXV, elevations
// and joinery are conjectural. Datum is the surface of the Great Lake.
import {box,ring,hip,quad,tri,tint,TAU,randomStream,surface} from './mesh.js';
import {buildBoathouse} from './boathouse.js';
import {buildLanding,landingHeight} from './landing.js';
import {buildSeehalle} from './seehalle.js';
import {terrain,shore} from './estate.js';

const stone=0xdccdb1, lime=0xf6e8c7, slate=0x435055, bronze=0x48726a;
const wood=0x785039, dark=0x40342b, paint=0x35564e, brass=0xb6995b;
const rnd=randomStream(1889);
const radial=(x,z,r,a)=>[x+r*Math.cos(a),z+r*Math.sin(a)];
const dist=(x,z)=>Math.hypot(x,z);

export function onLanding(x,z) {
  const u=Math.abs(x+9);
  if(z<312 || z>=343.76) return false;
  if(z<340.1) return u<1.35;
  if(z>=343.1) return u<.85;
  if(u>6.22 || (x> -4 && z>342.68)) return false;
  return Math.hypot(u-3.68,Math.abs(z-341.55)-1.29)>.36;
}
export function blockedFolly(x,z) {
  // canStand accepts deck positions first. Neither a walker nor a horse
  // can pass through the edge ropes where the bank is still shallow.
  if(z>=312 && z<340.1 && Math.abs(x+9)<1.89) return true;
  const r=dist(x+98,z-450);
  if(r<7.42) {
    // The podium stands well above the falling ground on the far side.
    // Only the opening between the two approach columns gives access.
    if(r<=4.23) return !clearFloor(x,z);
    if(z>=450 || Math.abs(x+98)>.92) return true;
  }
  if(dist(x-172,z-111)<9.6 && !(x<163.55 && Math.abs(z-111)<1.31)) return true;
  if(dist(x+27,z-255)<5.5 && !(Math.abs(x+27)<1.56 && z>257)) return true;
  const u=Math.abs(x-111),v=Math.abs(z-189);
  if(u<.95 || v<.95) return false;
  // Timber side benches are set into the four diagonal bays.
  return Math.max(u,v,(u+v)*Math.SQRT1_2)>3 &&
         Math.max(u,v,(u+v)*Math.SQRT1_2)<4.43;
}
export function follyHeight(x,z) {
  if(onLanding(x,z)) return landingHeight(z);
  const radius=dist(x+98,z-450);
  if(radius<=6.45) return 5.43;
  if(radius<=7.14) return 4.81+.2*Math.floor((7.14-radius)/.23);
  if(Math.abs(x+98)<1 && z>=441.92 && z<443) return z<442.4?4.44:4.61;
  const u=Math.abs(x-111),v=Math.abs(z-189);
  const d=dist(u,v);
  if(d<5.36) {
    const rise=terrain(111,189)+.56;
    return d<4.54?rise:Math.max(terrain(x,z),rise-Math.floor((d-4.54)/.28+1)*.134);
  }
  return null;
}

// Roof ribs, handrails, braces and spars between two points.
function spar(a,b,w,col) {
  const [u,v]=[b[0]-a[0],b[2]-a[2]];
  const k=w/(Math.hypot(u,v)||1)/2;
  const pts=([x,y,z])=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([s,t])=>[x+s*v*k,y+t*w/2,z-s*u*k]);
  const A=pts(a),B=pts(b);
  for(let i=0;i<4;i++) quad(A[i],A[(i+1)%4],B[(i+1)%4],B[i],col);
}

function summerHouse() {
  const x=111,z=189,y=terrain(x,z)+.56;
  // Stone podium and inlaid timber floor.
  for(let i=0;i<4;i++) ring(x,y-1.7,z,5.36-i*.28,1.30+.133*i,5.36-i*.28,i%2?stone:lime,32);
  ring(x,y,z,4.18,.024,4.18,wood,32);
  for(let i=0;i<16;i++) {
    const a=i*TAU/16;
    const at=b=>[x+4.12*Math.cos(b),y+.029,z+4.12*Math.sin(b)];
    tri(at(a),at(a+TAU/16),[x,y+.029,z],i%2?0xa3744f:0xb48760);
  }
  const corners=(i,r,h)=>{
    const [a,b]=radial(x,z,r,TAU*(i+.5)/8);
    return [a,y+h,b];
  };
  for(let i=0;i<8;i++) {
    const pt=(t,r=4)=>corners(i,r,t), next=(t,r=4)=>corners(i+1,r,t);
    const [u,,v]=pt(0);
    ring(u,y,v,.23,.59,.21,paint,8);
    ring(u,y+.59,v,.123,3.25,.11,lime,8);
    for(const h of [.55,.69,3.33,3.55,3.72]) ring(u,y+h,v,.19,.095,.22,brass,8);
    spar(pt(3.73),next(3.73),.22,paint);
    spar(pt(3.98,4.85),next(3.98,4.85),.21,lime);
    const lerp=(f,h)=>pt(h).map((a,j)=>a*(1-f)+next(h)[j]*f);
    for(const f of [0,1]) spar(lerp(f,2.8),lerp(f?.71:.29,3.7),.15,paint);
    if(i%2===0) {
      spar(pt(1.05),next(1.05),.13,paint);
      spar(pt(.24),next(.24),.13,paint);
      spar(pt(.53,3.43),next(.53,3.43),.43,wood);
      for(let j=1;j<10;j++) ring(...lerp(j/10,.23),.043,.79,.043,lime,6);
    }
    // Steep eight-sided roof with a small ventilated lantern.
    for(const [h,r,H,R] of [[4,5,4.48,3.73],[4.48,3.73,6.19,1.05],[6.89,1.34,7.68,.13]]) {
      quad(pt(h,r),next(h,r),next(H,R),pt(H,R),tint(bronze,.94+.11*rnd()));
      spar(pt(h,r),pt(H,R),.068,0x294f4c);
    }
    quad(pt(6.19,.97),next(6.19,.97),next(6.91,.97),pt(6.91,.97),dark);
    ring(...pt(6.17,1),.063,.77,.063,lime,6);
  }
  ring(x,y+7.51,z,.16,.73,.03,brass,10);
  ring(x,y+7.86,z,.17,.17,.03,brass,10);
}

// Irregular limestone boulders with lichen on their upward faces.
function crag(x,y,z,w,h,d) {
  const n=7,col=tint(0x928676,.74+.31*rnd());
  const tier=(height,r)=>Array.from({length:n},(_,i)=>{
    const a=(i+height*.32)*TAU/n,k=r*(.77+.32*rnd());
    return [x+Math.cos(a)*w*k,y+h*(height+rnd()*.2),z+Math.sin(a)*d*k];
  });
  const low=tier(-.82,.93),mid=tier(-.13,1.13),cap=tier(.57,.79);
  for(let i=0;i<n;i++) {
    const j=(i+1)%n;
    quad(low[i],low[j],mid[j],mid[i],tint(col,.76));
    quad(mid[i],mid[j],cap[j],cap[i],tint(col,.9+rnd()*.24));
    tri(cap[i],cap[j],[x,y+h*.96,z],rnd()>.47?col:0x6b7447);
    tri(low[i],low[j],[x,y-h,z],tint(col,.55));
  }
}

function grotto() {
  const x=-27,z=255,y=terrain(x,z+3);
  // A rock-lined recess above the path from the landing. The natural
  // slope rises towards its back, beneath the vaulted niche.
  for(let i=0;i<25;i++) {
    const [u,v]=radial(x,z,3.42,2.42+i*(TAU-1.72)/24);
    const h=1.43+.45*rnd();
    crag(u,y+.6,v,1.53,h+1,1.57);
    crag(u,y+2.6,v,1.53,h,1.6);
  }
  for(let i=0;i<15;i++) {
    const a=i*Math.PI/14;
    crag(x+2.99*Math.cos(a),y+1.82+2.7*Math.sin(a),z+3.15,1.1,.98,1.12);
  }
  for(let i=0;i<12;i++) {
    const [u,v]=radial(x,z+.4,2.04,i*TAU/12);
    crag(u,y+4.24,v,1.83,1.41,1.7);
  }
  crag(x,y+4.84,z,2.42,1.31,2.62);
  // Deep inner wall, spring and stone basin.
  box(x,y-.5,z+.92,5.66,4.72,.38,0x3f3c33);
  for(let j=0;j<5;j++) for(let i=0;i<8;i++)
    box(x+(i-3.5)*.67,y+.17+j*.75,z+1.18,.63,.72,.23,tint(0x756854,.6+.23*rnd()));
  ring(x,y+.01,z+1.48,1.58,.91,1.72,0x97866b,20,.65);
  ring(x,y+.93,z+1.48,1.56,.035,1.56,0x477c79,20,.65);
  box(x,y+2.2,z+1.6,.18,.14,.85,bronze);
  box(x,y+.94,z+2.01,.052,1.29,.052,0xb3d0c3);
  for(let i=0;i<55;i++) {
    const a=rnd()*TAU,r=1.1+rnd()*2.7;
    const [u,v]=radial(x,z,r,a);
    ring(u,y+4.56,v,.31,.9*rnd()+.26,.03,0x536331,5);
  }
}

function iceHouse() {
  const x=172,z=111,y=terrain(x-9,z);
  // A turf mound with a cut on the north for the brick entrance.
  const n=48;
  const edge=(i,r,h)=>{
    const [u,v]=radial(x,z,r,i*TAU/n);
    return [u,y+h,v];
  };
  for(let i=0;i<n;i++) {
    for(const [r,h,R,H] of [[9.6,-.49,8.64,.91],[8.64,.91,6.72,2.81],[6.72,2.81,3.55,4.26],[3.55,4.26,0,4.7]]) {
      if(r>=8.6 && i>=22 && i<26) continue;
      quad(edge(i,r,h),edge(i+1,r,h),edge(i+1,R,H),edge(i,R,H),tint(0x7e904b,.89+.2*rnd()));
    }
  }
  ring(x,y+4.36,z,.53,1.23,.51,0x97593f,10);
  ring(x,y+5.56,z,.71,.16,.71,stone);
  ring(x,y+5.71,z,.79,.58,.02,slate);
  const brick=0xa3593d;
  const front=x-8.35;
  for(const sign of [-1,1]) {
    box(front+1.11,y-.54,z+sign*1.64,3.66,3.11,.61,brick);
    box(front+1.11,y+2.57,z+sign*1.64,3.81,.19,.72,stone);
    for(let i=0;i<10;i++)
      box(front-.74,y+i*.253,z+sign*1.64,.11,.222,.63,tint(brick,.81+rnd()*.33));
  }
  box(front+.91,y-.37,z,1.71,3.52,2.83,dark);
  for(let i=0;i<13;i++) box(front+.016,y-.24,z+(i-6)*.193,.13,2.77,.174,tint(wood,.7+.24*rnd()));
  for(const h of [.41,1.84]) box(front-.064,y+h,z,.067,.113,2.44,0x252220);
  box(front-.12,y+1.19,z+.93,.12,.24,.13,brass);
  hip(front+1.31,y+2.69,z,4.56,4.53,.95,3.61,.06,slate);
  box(front+1.25,y+2.53,z,4.36,.17,4.43,stone);
}

function islandBelvedere() {
  const {x,z}=centre;
  ring(x,-3,z,7.38,7.61,7.16,stone,32);
  box(x,3.8,442.18,2.56,.64,.52,stone);
  box(x,3.8,442.72,2.56,.81,.6,lime);
  for(let i=0;i<4;i++) ring(x,4.61+i*.2,z,7.14-i*.23,.201,7.14-i*.23,i%2?stone:lime,32);
  buildGallery(spar);
  // Superimposed orders. Each lower capital carries the gallery's edge
  // beam, with a lighter shaft above and uninterrupted views between bays.
  const spring=upper+4.52;
  for(let i=0;i<10;i++) {
    const [a,b]=radial(x,z,5.26,i*TAU/10);
    const [u,v]=radial(x,z,5.26,(i+1)*TAU/10);
    for(const floor of [lower,upper]) {
      const up=floor===upper, height=(up?spring:upper-.44)-floor, r=up?.305:.397;
      surface(16);
      ring(a,floor,b,r,height,r*.82,lime,16);
      for(const [h,w,t,top] of [[0,1.57,.135,1.57],[.135,1.35,.11,1.35],[.245,1.23,.117,1],
        [height-.44,.95,.088,.95],[height-.352,.93,.19,1.31],[height-.162,1.48,.165,1.48]])
        ring(a,floor+h,b,r*w,t,r*top,stone,16);
      surface(0);
      if(!up && i===7) continue;
      const post=(f,h)=>[a+(u-a)*f,floor+h,b+(v-b)*f];
      for(const h of [.16,.86,1.01]) spar(post(0,h),post(1,h),h>1?.068:.04,paint);
      spar(post(0,1.057),post(1,1.057),.03,brass);
      for(let j=2;j<=14;j++) {
        const [p,,q]=post(j/16,0);
        ring(p,floor,q,.022,1,.022,paint,6);
        ring(p,floor+.79,q,.043,.062,.043,brass,6);
      }
    }
  }
  for(const [h,r,t,col] of [[0,6.27,.37,lime],[.37,6.18,.48,stone],[.85,6.64,.27,lime],[1.12,6.81,.13,bronze]])
    ring(x,spring+h,z,r,t,r,col,40);
  // The soffit is visible from the upper walk.
  for(let i=0;i<40;i++) {
    const end=j=>[x+6.27*Math.cos(j*TAU/40),spring,z+6.27*Math.sin(j*TAU/40)];
    tri(end(i),end(i+1),[x,spring,z],lime);
    if(i%4===0) spar(end(i),[x,spring-.025,z],.108,stone);
  }
  ring(x,spring-.13,z,.62,.13,.62,stone,24);
  // Buff and dark stone in a star, centred under the cupola.
  ring(x,5.411,z,4.48,.009,4.48,slate,64);
  ring(x,5.42,z,4.31,.008,4.31,stone,64);
  for(let i=0;i<16;i++) {
    const pt=(angle,r)=>{
      const [a,b]=radial(x,z,r,angle*TAU/16);
      return [a,5.432,b];
    };
    const tip=pt(i,i%2?2.83:3.87),centre=pt(i,0);
    tri(centre,pt(i-.5,1.31),tip,slate);
    tri(centre,tip,pt(i+.5,1.31),bronze);
  }
  ring(x,5.432,z,.36,.006,.36,brass,24);
  const dome=(i,j)=>[x+6.58*Math.cos(i*TAU/24)*Math.cos(j*Math.PI/16),
    spring+1.22+4.61*Math.sin(j*Math.PI/16),z+6.58*Math.sin(i*TAU/24)*Math.cos(j*Math.PI/16)];
  for(let i=0;i<24;i++) for(let j=0;j<8;j++) {
    quad(dome(i,j),dome(i+1,j),dome(i+1,j+1),dome(i,j+1),tint(bronze,.96+rnd()*.08));
    spar(dome(i,j),dome(i,j+1),.073,0x30554e);
  }
  ring(x,spring+5.74,z,.51,.52,.32,brass,12);
  ring(x,spring+6.26,z,.32,1.29,.015,brass,12);
}

// Leave the berths and the boarding area clear. These small stands of
// rushes grow at the actual waterline, in the lee of the timber structures.
function rushes() {
  const seed=randomStream(1890);
  reedWind(3,0);
  for(const centre of [-42,-40,-38,-24,-22,-19,-15,-13,-6,-5,-1,11,13,16]) {
    for(let i=0;i<16;i++) {
      const x=centre+2.35*(seed()-.5);
      let z=296;
      while(z<343 && shore(x,z)>0) z+=.31;
      z+=seed()*1.47-.45;
      const h=.18+.66*seed(),leaf=tint(0x838239,.72+.44*seed());
      for(let j=0;j<7;j++) {
        const a=j*2.4+i,dx=Math.sin(a),dz=Math.cos(a),r=.13+seed()*.25;
        tri([x-.026*dz,-.34,z+.026*dx],[x+.026*dz,-.34,z-.026*dx],
          [x+r*dx,h*(.48+seed()*.53),z+r*dz],leaf);
      }
      if(i%4===0) {
        ring(x,-.31,z,.012,h+.38,.009,0x827445,4);
        ring(x,h+.07,z,.023,.157,.017,0x68492e,5);
      }
    }
  }
  surface(0);
}

export function buildFollies() {
  summerHouse();
  grotto();
  iceHouse();
  rushes();
  buildLanding();
  buildBoathouse();
  buildSeehalle(spar);
  islandBelvedere();
}
