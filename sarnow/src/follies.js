// Pleasure-ground buildings. Locations follow XVI and XXV, elevations
// and joinery are conjectural. Datum is the surface of the Great Lake.
import {box,ring,hip,quad,tri,tint,TAU,randomStream,surface} from './mesh.js';
import {buildSeehalle} from './seehalle.js';
import {terrain} from './estate.js';

const stone=0xdccdb1, lime=0xf6e8c7, slate=0x435055, bronze=0x48726a;
const wood=0x785039, dark=0x40342b, paint=0x35564e, brass=0xb6995b;
const rnd=randomStream(1889);
const radial=(x,z,r,a)=>[x+r*Math.cos(a),z+r*Math.sin(a)];
const dist=(x,z)=>Math.hypot(x,z);

export function onLanding(x,z) {
  return (Math.abs(x+9)<1.64 && z>=312 && z<343) ||
         (Math.abs(x+9)<6.82 && z>=340 && z<343);
}
export function blockedFolly(x,z) {
  if(dist(x-172,z-111)<9.6 && !(x<163.55 && Math.abs(z-111)<1.31)) return true;
  if(dist(x+27,z-255)<5.5 && !(Math.abs(x+27)<1.56 && z>257)) return true;
  const u=Math.abs(x-111),v=Math.abs(z-189);
  if(u<.95 || v<.95) return false;
  // Timber side benches are set into the four diagonal bays.
  return Math.max(u,v,(u+v)*Math.SQRT1_2)>3 &&
         Math.max(u,v,(u+v)*Math.SQRT1_2)<4.43;
}
export function follyHeight(x,z) {
  if(onLanding(x,z)) return .94;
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

function landing() {
  const plank=()=>tint(0x986f4d,.88+rnd()*.21);
  for(let i=0;i<94;i++) box(-9,.73,311.93+i*.30,3.46,.21,.287,plank());
  for(let i=0;i<46;i++) box(-15.75+i*.30,.73,341.55,.285,.21,3.10,plank());
  for(const side of [-1,1]) {
    box(-9+side*1.21,.51,326,.21,.24,28,wood);
    box(-9,.51,341.55+side*1.19,13.8,.24,.21,wood);
    for(let i=0;i<9;i++) {
      const x=-9+side*(i<6?1.54:6.72),z=i<6?313+i*4.86:340.32+(i-6)*1.22;
      ring(x,-3,z,.19,4.69,.17,dark,9);
      ring(x,1.69,z,.197,.07,.197,stone,9);
      for(let j=0;j<3;j++) ring(x,1.17+j*.08,z,.198,.061,.198,0xb59b74,9);
    }
  }
  // Clinker dinghy moored to the end of the T.
  const boat=(j,side,f)=>[-9+3.5*Math.cos(j*Math.PI/12),.059+.53*f+.22*Math.abs(Math.cos(j*Math.PI/12))**6,
    345.1+side*Math.sin(j*Math.PI/12)*(.62+f*.48)];
  for(const side of [-1,1]) for(let i=0;i<12;i++) {
    for(let k=0;k<4;k++) quad(boat(i,side,k/4),boat(i+1,side,k/4),boat(i+1,side,(k+1)/4),boat(i,side,(k+1)/4),tint(paint,.84+k*.07));
    spar(boat(i,side,1),boat(i+1,side,1),.097,wood);
    tri(boat(i,side,0),boat(i+1,side,0),[-9,.03,345.1],wood);
  }
  for(const offset of [-1.99,0,1.99]) box(-9+offset,.394,345.1,.41,.077,offset?1.53:1.93,0xad8455);
  spar([-5.55,.74,345.1],[-2.28,1.28,342.76],.048,0xb59b74);

  // Boat shed, open to the bay, with tarred weatherboards, high lights
  // and an exposed truss below the gable.
  for(const sign of [-1,1]) {
    const x=-31+5*sign;
    for(let i=0;i<6;i++) box(x,-2,299.6+i*3.75,.34,7.36,.37,dark);
    for(let i=0;i<14;i++) {
      if(i>=8&&i<=10) continue;
      box(x,.15+i*.35,309,.23,.348,19,tint(wood,.71+.19*rnd()));
    }
    for(let j=0;j<5;j++) {
      const z=301.47+j*3.75;
      box(x,2.89,z,.08,1.13,3.65,0x253837);
      for(let k=-2;k<=2;k++) box(x,2.91,z+k*.65,.28,1.12,.065,stone);
    }
    for(const h of [2.86,4.02,4.88]) box(x,h,309,.41,.15,19.35,stone);
    spar([x,2.36,318.35],[x-sign*2.82,4.79,318.35],.31,wood);
    box(x,-.52,309,1.39,.95,18.9,dark);
  }
  box(-31,-1,299.5,10,6.3,.45,wood);
  box(-31,4.79,318.41,10.57,.42,.4,wood);
  for(let i=-5;i<=5;i++) box(-31+i,.18,299.18,.124,5.07,.23,dark);
  box(-31,1,299,3.21,3.45,.2,stone);
  box(-31,1,298.86,2.94,3.24,.13,wood);
  box(-31,1,298.75,.08,3.24,.07,dark);
  surface(4);
  hip(-31,5.21,309,12.3,21,3.31,.2,16,slate);
  surface(0);
  box(-31,5.12,309,12.27,.17,21,wood);
  box(-31,8.46,309,.31,.19,16.36,dark);
}

function temple() {
  const x=-98,z=450;
  ring(x,-3,z,7.38,7.61,7.16,stone,32);
  for(let i=0;i<4;i++) ring(x,4.61+i*.2,z,7.14-i*.23,.201,7.14-i*.23,i%2?stone:lime,32);
  for(let i=0;i<10;i++) {
    const [a,b]=radial(x,z,5.26,i*TAU/10);
    ring(a,5.4,b,.46,7.6,.36,lime,12);
    for(const [h,r,t] of [[5.4,.73,.21],[5.62,.59,.23],[12.36,.43,.17],[12.53,.49,.3],[12.83,.69,.22]])
      ring(a,h,b,r,t,r,stone,12);
  }
  for(const [h,r,t,col] of [[13,6.27,.37,lime],[13.37,6.18,.48,stone],[13.85,6.64,.27,lime],[14.12,6.81,.13,bronze]])
    ring(x,h,z,r,t,r,col,40);
  const dome=(i,j)=>[x+6.58*Math.cos(i*TAU/24)*Math.cos(j*Math.PI/16),
    14.22+4.61*Math.sin(j*Math.PI/16),z+6.58*Math.sin(i*TAU/24)*Math.cos(j*Math.PI/16)];
  for(let i=0;i<24;i++) for(let j=0;j<8;j++) {
    quad(dome(i,j),dome(i+1,j),dome(i+1,j+1),dome(i,j+1),tint(bronze,.96+rnd()*.08));
    spar(dome(i,j),dome(i,j+1),.073,0x30554e);
  }
  ring(x,18.74,z,.51,.52,.32,brass,12);
  ring(x,19.26,z,.32,1.29,.015,brass,12);
}

export function buildFollies() {
  summerHouse();
  grotto();
  iceHouse();
  landing();
  buildSeehalle(spar);
  temple();
}
