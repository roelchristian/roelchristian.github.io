import {gardenSurface} from './gardenYear.js';
import {votives,rock,flame,kneeler,atKneeler} from './grottoCraft.js';
import {fern,flower} from './parkFlora.js';
import {immaculata} from './statuary.js';
import {inscription} from './lettering.js';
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
  if(atKneeler(x,z)) return true;
  if(dist(x+27,z-255)<5.5 && !(Math.abs(x+27)<1.56 && z>257.91)) return true;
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
  const grain=randomStream(1893);
  // Exposed tread, slightly projecting bullnose and shaded riser.
  surface(16);
  for(let i=0;i<4;i++) {
    const r=5.36-i*.28,h=y-(3-i)*.134;
    ring(x,i? h-.134:y-.78,z,r-.034,i?.094:.338,r-.034,0xab9c83,48);
    ring(x,h-.04,z,r,.04,r-.009,stone,48);
    for(let j=0;j<28;j++) {
      const a=(j+.5*(i%2))*TAU/28;
      const p=(b,d)=>[x+d*Math.cos(b),h+.002,z+d*Math.sin(b)];
      quad(p(a,r-.04),p(a+.002,r-.04),p(a+.002,r-.28),p(a,r-.28),0x948572);
    }
  }
  ring(x,y,z,4.18,.021,4.18,dark,48);
  surface(23);
  for(let j=-23;j<23;j++) {
    const a=j*.18+.003,b=a+.174;
    const end=(v,s)=>[x+s*Math.sqrt(4.14**2-v*v),y+.028,z+v];
    quad(end(a,-1),end(a,1),end(b,1),end(b,-1),tint(0xad815b,.90+.17*grain()));
  }
  const corners=(i,r,h)=>{
    const [a,b]=radial(x,z,r,TAU*(i+.5)/8);
    return [a,y+h,b];
  };
  for(let i=0;i<8;i++) {
    const pt=(t,r=4)=>corners(i,r,t), next=(t,r=4)=>corners(i+1,r,t);
    const [u,,v]=pt(0);
    surface(25);
    ring(u,y,v,.23,.59,.21,paint,8);
    ring(u,y+.59,v,.123,3.25,.11,lime,8);
    for(const h of [.55,.69,3.33,3.55,3.72]) ring(u,y+h,v,.19,.095,.22,paint,8);
    ring(u,y+.04,v,.262,.095,.239,0x263e37,8);
    ring(u,y+3.42,v,.15,.13,.21,lime,8);
    surface(0);
    spar(pt(3.73),next(3.73),.22,paint);
    spar(pt(3.98,4.85),next(3.98,4.85),.21,lime);
    spar(pt(3.87,4.92),next(3.87,4.92),.059,paint);
    const lerp=(f,h,r=4)=>pt(h,r).map((a,j)=>a*(1-f)+next(h,r)[j]*f);
    // Pierced fan brackets below the tie beams.
    for(const f of [0,1]) {
      spar(lerp(f,2.8),lerp(f?.71:.29,3.7),.13,paint);
      for(const t of [.27,.5,.73])
        spar(lerp(f,3.68),lerp(f+(1-2*f)*.29*t,2.8+.9*t),.043,lime);
    }
    if(i%2===0) {
      spar(pt(1.05),next(1.05),.13,paint);
      spar(pt(.24),next(.24),.13,paint);
      for(let j=1;j<10;j++) ring(...lerp(j/10,.23),.043,.79,.043,lime,6);
      // Slatted oak seats carried by two trestles, backs raked against the rail.
      const angle=(i+1)*TAU/8+Math.PI/2;
      for(const f of [.19,.81]) {
        for(const r of [3.39,3.77]) box(...lerp(f,.024,r),.078,.372,.079,paint,angle);
        spar(lerp(f,.39,3.31),lerp(f,.39,3.86),.08,paint);
        spar(lerp(f,.38,3.76),lerp(f,1.05,3.93),.06,paint);
      }
      surface(23);
      for(let k=0;k<5;k++) box(...lerp(.5,.43,3.35+k*.106),2.42,.043,.087,tint(wood,1.12+.16*grain()),angle);
      for(let k=0;k<3;k++) box(...lerp(.5,.63+.128*k,3.765+.033*k),2.42,.103,.04,wood,angle);
      surface(0);
    }
    // Folded copper over a boarded soffit. Continue each hip into the lantern.
    for(const [h,r,H,R] of [[4,5,4.48,3.73],[4.48,3.73,6.19,1.05],[6.89,1.34,7.68,.13]]) {
      const tone=tint(bronze,.94+.11*rnd()),n=r>2?6:3;
      for(let k=0;k<n;k++) {
        const a=lerp(k/n,h,r),b=lerp(k/n,H,R);
        quad(a,lerp((k+1)/n,h,r),lerp((k+1)/n,H,R),b,tint(tone,.94+.1*grain()));
        spar(a,b,k?.029:.068,0x294f4c);
      }
      quad(pt(h-.079,r),next(h-.079,r),next(H-.079,R),pt(H-.079,R),0x927052);
      spar(pt(h-.12,r),pt(H-.12,R),.099,dark);
      spar(pt(h-.036,r),next(h-.036,r),.084,paint);
    }
    quad(pt(6.19,.97),next(6.19,.97),next(6.91,.97),pt(6.91,.97),dark);
    for(let k=0;k<5;k++) spar(pt(6.28+k*.124,1.01),next(6.28+k*.124,1.01),.062,paint);
    ring(...pt(6.12,1),.063,.77,.063,lime,6);
    tri(pt(6.1,1.06),next(6.1,1.06),[x,y+6.1,z],0x735037);
  }
  surface(18);
  ring(x,y+7.51,z,.16,.84,.024,brass,10);
  ring(x,y+7.77,z,.075,.108,.165,brass,10);
  ring(x,y+7.878,z,.165,.127,.049,brass,10);
  surface(0);
}

// Irregular limestone boulders with lichen on their upward faces.
function crag(faces,x,y,z,w,h,d) {
  const n=7,col=tint(0x928676,.74+.31*rnd());
  const tier=(height,r)=>Array.from({length:n},(_,i)=>{
    const a=(i+height*.32)*TAU/n,k=r*(.77+.32*rnd());
    return [x+Math.cos(a)*w*k,y+h*(height+rnd()*.2),z+Math.sin(a)*d*k];
  });
  const low=tier(-.82,.93),mid=tier(-.13,1.13),cap=tier(.57,.79);
  // Split the exposed planes around an off-centre protrusion. Edges
  // stay shared, and the ivy can be rooted on the final triangles.
  function face(a,b,c,col){
    tri(a,b,c,col);
    if(Math.max(a[2],b[2],c[2])>257.45) faces.push([a,b,c]);
  }
  function plane(a,b,c,d,col){
    const centre=a.map((v,i)=>.29*v+.22*b[i]+.21*c[i]+.28*d[i]);
    centre[0]+=.082*(centre[0]-x);
    centre[2]+=.082*(centre[2]-z);
    face(a,b,centre,col);face(b,c,centre,tint(col,.97));
    face(c,d,centre,tint(col,1.08));face(d,a,centre,col);
  }
  for(let i=0;i<n;i++) {
    const j=(i+1)%n;
    plane(low[i],low[j],mid[j],mid[i],tint(col,.83));
    plane(mid[i],mid[j],cap[j],cap[i],tint(col,.9+rnd()*.24));
    face(cap[i],cap[j],[x,y+h*.96,z],rnd()>.47?col:0x6b7447);
    face(low[i],low[j],[x,y-h,z],tint(col,.64));
  }
}

function kneelingDesk(){
  const {x,z,w,d}=kneeler,top=terrain(x,z)+.13;
  const plank=(u,h,v,a,b,c,colour)=>box(x+u,top+h,z+v,a,b,c,colour);
  surface(17);
  for(const sign of [-1,1]){
    const u=sign*.316;
    for(const v of [-.313,.302]){
      const base=terrain(x+u,z+v);
      box(x+u,base-.065,z+v,.096,top-base+.076,.099,dark);
    }
    plank(u,0,0,.088,.075,d,wood);
    plank(u,.062,-.255,.081,.732,.104,wood);
    plank(u,.074,-.255,.11,.079,.13,dark);
    plank(u,.716,-.255,.109,.05,.132,dark);
    spar([x+u,top+.09,z+.117],[x+u,top+.45,z-.245],.051,wood);
  }
  plank(0,.132,-.256,.63,.068,.056,dark);
  plank(0,.472,-.258,.589,.233,.039,wood);
  plank(0,.499,-.233,.521,.178,.012,0x533627);
  plank(0,.781,-.259,w,.052,.227,wood);
  plank(0,.833,-.259,w-.024,.012,.212,0x966c47);
  plank(0,.073,.193,w,.042,.34,wood);
  for(const k of [-1,1]){
    const centre=[x+.197*k,top+.846,z-.222];
    const lip=t=>[centre[0]+.134*Math.cos(t),centre[1],centre[2]+.042*Math.sin(t)];
    for(let j=0;j<11;j++)tri(centre,lip(j*TAU/11),lip((j+1)*TAU/11),0xc69762,0x9a7047,0x9a7047);
  }
  // A worn leather pad edged in brass tacks.
  surface(0);
  plank(0,.115,.193,w-.045,.041,.318,0x593429);
  plank(0,.156,.193,w-.076,.014,.29,0x744434);
  surface(18);
  for(let j=-5;j<=5;j++) plank(j*.073,.129,.353,.009,.009,.006,brass);
  plank(0,.514,-.222,.019,.149,.008,brass);
  plank(0,.607,-.222,.096,.018,.008,brass);
  surface(0);
}

// Project the trailing stems onto the outermost rock face. A strand
// breaks at a large discontinuity instead of bridging the mouth.
function banks(faces,x,y,z){
  const rand=randomStream(1858);
  const front=(u,v)=>{
    let depth=257.45;
    for(const [a,b,c] of faces){
      const bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1];
      const det=bx*cy-by*cx;
      if(Math.abs(det)<1e-7)continue;
      const i=((u-a[0])*cy-(v-a[1])*cx)/det,j=(bx*(v-a[1])-by*(u-a[0]))/det;
      if(i>=0 && j>=0 && i+j<=1) depth=Math.max(depth,a[2]+i*(b[2]-a[2])+j*(c[2]-a[2]));
    }
    return depth>257.45?depth+.023:0;
  };
  for(const side of [-1,1]){
    for(let k=0;k<22;k++){
      const start=x+side*(.54+rand()*3.43),h=y+5.32-.104*(start-x)**2+rand()*.33;
      const length=Math.round(6+rand()*14+Math.abs(start-x)*1.86);
      let last;
      for(let i=0;i<length;i++){
        const u=start+.11*Math.sin(i*.39+k)+.005*i*side,v=h-i*.091;
        const depth=front(u,v);
        if(!depth){ last=null; continue; }
        const a=[u,v,depth];
        if(last && Math.abs(last[2]-depth)<.27){
          surface(0);spar(last,a,.009,0x544835);
        }
        last=a;
        const sign=i%2?1:-1,r=.058+rand()*.073;
        const leaf=(t,b,o=0)=>[u+sign*r*(t+.34*b),v+r*(b-.39*t),depth+r*(.19*t+o)];
        surface(69);
        const col=tint(i%4?0x365537:0x566e35,.81+rand()*.43);
        const edge=[[0,0],[.19,.51],[.48,.32],[.98,.42],[.86,.09],[1.35,-.21],[.62,-.29],[.37,-.65],[.19,-.27],[0,0]];
        for(let j=1;j<edge.length;j++) tri(leaf(.48,0,.19),leaf(...edge[j-1]),leaf(...edge[j]),tint(col,j<5?1.12:.91));
      }
    }
    for(let i=0;i<24;i++){
      const a=rand()*1.23,r=4.48+rand()*1.15;
      const u=x+side*r*Math.cos(a),v=z+r*Math.sin(a);
      fern(u,terrain(u,v),v,rand);
    }
    for(let i=0;i<30;i++){
      const u=x+side*(1.59+rand()*2.65),v=z+4.13+rand()*1.72;
      if(i%4===0) fern(u,terrain(u,v),v,rand);
      else flower(u,terrain(u,v),v,rand,i%3!==1);
    }
    // Flakes of limestone in the transition from the path to the bank.
    surface(rock);
    for(let i=0;i<47;i++){
      const u=x+side*(1.48+rand()*3.84),v=z+3.58+rand()*2.37,r=.037+.2*rand()**2;
      ring(u,terrain(u,v)-r*.29,v,r,.67*r,.63*r,0x968975,5,.52+rand()*.46);
    }
  }
  surface(0);
}

// The family shrine repeats the Immaculata above the parish portal.
// Scale down the church carving to fit the rock vault above the spring.
function shrine(x,y,z) {
  const p=(u,h,v)=>[x+u,y+h,z+v], gilt=0xdabc78;
  const slab=(h,w,t,v,d,c)=>box(...p(0,h,v),w,t,d,c);
  surface(16);
  slab(.84,1.24,.44,1.51,.47,0x8d826e);
  slab(1.265,1.51,.245,1.58,.57,0x535858);
  slab(1.51,1.64,.06,1.595,.645,stone);
  slab(1.57,1.53,.035,1.59,.607,lime);
  surface(18);
  inscription('AVE MARIA',(u,h)=>p(.018*u,1.304+.018*h,1.87),gilt,72);
  const scale=.645;
  immaculata({p:(u,h,v)=>p(u*scale,1.605+(h-6.02)*scale,1.62+(v-18.024)*scale)},scale,0x7895ad);

  // Five decades hang from the folded hands. The five beads and cross
  // below the medal are separate from the loop.
  surface(18);
  const bead=(a,r,c)=>{
    const [u,h,v]=a;
    ring(u,h-r,v,r*.34,r,r,c,5);
    ring(u,h,v,r,r,r*.34,c,5);
  };
  const thread=(a,b)=>{
    const edge=([u,h,v],k)=>[u+k*.0025,h,v];
    quad(edge(a,1),edge(b,1),edge(b,-1),edge(a,-1),gilt);
  };
  const loop=i=>{
    const a=TAU*i/55;
    return p(.073+.081*Math.sin(a)+.046*Math.cos(a),2.537-.313*Math.cos(a),1.858+.008*Math.sin(a));
  };
  for(let i=0;i<55;i++){
    thread(loop(i),loop(i+1));
    bead(loop(i),i===0?.02:i%11?.009:.013,i%11?0x543c2c:gilt);
  }
  const tail=h=>p(.119,h,1.858);
  thread(loop(0),tail(1.991));
  for(let j=0;j<5;j++) bead(tail(2.181-j*.038),j===0||j===4?.013:.009,j===0||j===4?gilt:dark);
  box(...tail(1.866),.019,.138,.011,gilt);
  box(...tail(1.949),.085,.017,.011,gilt);
  // Side shelves stand clear of the water and its outlet.
  for(const sign of [-1,1]){
    surface(16);
    box(...p(sign*1.115,1.205,1.531),.73,.123,.585,stone);
    box(...p(sign*1.115,.93,1.42),.44,.275,.354,0x887c64);
    // A plain jug for May devotions and a second bunch at the Assumption.
    gardenSurface(16,'votive');
    const u0=sign*1.236;
    ring(...p(u0,1.328,1.483),.058,.145,.076,0xe1d6b9,10);
    ring(...p(u0,1.473,1.483),.076,.041,.051,0xb5a685,10);
    ring(...p(u0,1.514,1.483),.051,.024,.057,0xe9dcbc,10);
    for(let j=0;j<(sign>0?8:5);j++){
      const a=j*2.4,r=.11*Math.sqrt(j/8);
      const u=u0+r*Math.cos(a),v=1.483+r*Math.sin(a),h=1.782-r*.85+.03*Math.sin(a*3);
      const head=p(u,h,v),root=p(u0,1.528,1.483);
      tri(root,head,p(u0+.009,1.528,1.483),0x496437);
      tri(root,p(u,h-.088,v),p(u+.075*Math.cos(a),h-.065,v+.083*Math.sin(a)),0x6e7f37);
      const rim=t=>p(u+.041*Math.cos(t),h+.031+.015*Math.sin(t),v+.035*Math.sin(t));
      for(let i=0;i<7;i++){
        const t=i*TAU/7;
        tri(head,rim(t),rim(t+.79),0xc2a257,j%3?0xfffdf2:0xe7a8a1,0xefe1cc);
      }
    }
    for(const [u,base,v] of votives){
      if(Math.sign(u)!==sign) continue;
      const turn=(h,r,t,b,c)=>ring(...p(u,base+h,v),r,t,b,c,10);
      surface(0);
      ring(...p(u+.028,base+.001,v+.035),.036,.004,.028,0xf2dfaf,7,.61);
      ring(...p(u-.039,base+.001,v+.047),.012,.004,.008,0xc6ab79,6);
      surface(18);
      turn(0,.054,.017,.051,brass);
      surface(43);
      turn(.017,.044,.098,.049,0x9f2422);
      surface(18);
      turn(.115,.051,.009,.051,brass);
      surface(43);
      turn(.124,.039,.005,.038,0xffcb73);
      surface(flame);
      turn(.129,.011,.038,.001,0xffdf9f);
    }
  }
  surface(0);
}

export function grotto() {
  const x=-27,z=255,y=terrain(x,z+3);
  const faces=[];
  surface(rock);
  // A rock-lined recess above the path from the landing. The natural
  // slope rises towards its back, beneath the vaulted niche.
  for(let i=0;i<25;i++) {
    const [u,v]=radial(x,z,3.42,2.42+i*(TAU-1.72)/24);
    const h=1.43+.45*rnd();
    crag(faces,u,y+.6,v,1.53,h+1,1.57);
    crag(faces,u,y+2.6,v,1.53,h,1.6);
  }
  for(let i=0;i<15;i++) {
    const a=i*Math.PI/14;
    crag(faces,x+2.99*Math.cos(a),y+1.82+2.7*Math.sin(a),z+3.15,1.1,.98,1.12);
  }
  for(let i=0;i<12;i++) {
    const [u,v]=radial(x,z+.4,2.04,i*TAU/12);
    crag(faces,u,y+4.24+(v>z+1?.62:0),v,1.83,1.41,1.7);
  }
  crag(faces,x,y+4.84,z,2.42,1.31,2.62);
  banks(faces,x,y,z);
  kneelingDesk();
  surface(rock);
  // Deep inner wall, spring and stone basin.
  box(x,y-.5,z+.92,5.66,4.72,.38,0x3f3c33);
  for(let j=0;j<5;j++) for(let i=0;i<8;i++)
    box(x+(i-3.5)*.67,y+.17+j*.75,z+1.18,.63,.72,.23,tint(0x756854,.6+.23*rnd()));
  // A projecting lip above the waterline, with a dark, damp foot.
  surface(16);
  ring(x,y-.16,z+1.48,1.68,.55,1.49,0x6c6851,28,.65);
  ring(x,y+.39,z+1.48,1.49,.48,1.7,0x9b9077,28,.65);
  ring(x,y+.87,z+1.48,1.7,.06,1.81,stone,28,.65);
  for(let i=0;i<28;i++) {
    const p=(j,r,h)=>[x+r*Math.cos(j*TAU/28),y+h,z+1.48+.65*r*Math.sin(j*TAU/28)];
    quad(p(i,1.81,.93),p(i+1,1.81,.93),p(i+1,1.78,1.04),p(i,1.78,1.04),0xb3a384);
    quad(p(i,1.78,1.04),p(i+1,1.78,1.04),p(i+1,1.55,1.04),p(i,1.55,1.04),tint(stone,.88+.04*(i%4)));
    quad(p(i,1.55,1.04),p(i+1,1.55,1.04),p(i+1,1.55,.94),p(i,1.55,.94),0x615e46);
  }
  surface(0);
  ring(x,y+.934,z+1.48,1.57,.026,1.57,0x426961,28,.65);
  shrine(x,y,z);
  // Water comes from the bronze pipe below the inscription.
  surface(18);
  const nozzle=(r,a,d)=>[x+r*Math.cos(a),y+1.153+r*Math.sin(a),z+d];
  for(let i=0;i<16;i++){
    const a=i*TAU/16,b=(i+1)*TAU/16;
    for(const [r,t,d,e] of [[.102,.065,1.746,1.81],[.065,.048,1.81,2.01]])
      quad(nozzle(r,a,d),nozzle(r,b,d),nozzle(t,b,e),nozzle(t,a,e),bronze);
  }
  ring(x,y+1.077,z+2.01,.055,.119,.05,bronze,10);
  surface(0);
  ring(x,y+.96,z+2.01,.014,.119,.023,0xaecdc4,7);
  for(const r of [.072,.16,.29,.43]) for(let i=0;i<18;i++) {
    const p=(j,d)=>[x+d*Math.cos(j*TAU/18),y+.965,z+2.01+d*Math.sin(j*TAU/18)];
    quad(p(i,r),p(i+1,r),p(i+1,r+.012),p(i,r+.012),i%5?0x689087:0x9cbab0);
  }
  for(let i=0;i<55;i++) {
    const a=rnd()*TAU,r=1.1+rnd()*2.7;
    const [u,v]=radial(x,z,r,a);
    const rise=.9*rnd()+.26;
    surface(69);
    ring(u,y+4.56,v,.31,rise,.03,0x536331,5);
  }
  surface(0);
}

function iceHouse() {
  const x=172,z=111,y=terrain(x-9,z);
  // A turf mound with a cut on the north for the brick entrance.
  const n=48;
  const edge=(i,r,h)=>{
    // Let the turf settle unevenly round the flanks, keeping the brick
    // cheek walls and the cut into the north side on their old survey.
    const t=i*TAU/n,weight=Math.min(1,Math.abs(i-n/2)/7)*Math.min(1,r/4);
    const drift=.29*Math.sin(3*t)+.23*Math.cos(5*t)+.09*Math.sin(9*t);
    const [u,v]=radial(x,z,r+drift*weight,t);
    return [u,y+h+.27*weight*Math.cos(4*t+.6),v];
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
  const brick=0x965740;
  surface(37);
  const front=x-8.35;
  for(const sign of [-1,1]) {
    box(front+1.11,y-.54,z+sign*1.64,3.66,3.11,.61,brick);
    box(front+1.11,y+2.57,z+sign*1.64,3.81,.19,.72,stone);
    for(let i=0;i<10;i++)
      box(front-.74,y+i*.253,z+sign*1.64,.11,.222,.63,tint(brick,.81+rnd()*.33));
  }
  surface(0);
  box(front+.91,y-.37,z,1.71,3.52,2.83,dark);
  surface(25);
  for(let i=0;i<13;i++) box(front+.016,y-.24,z+(i-6)*.193,.13,2.77,.174,tint(wood,.7+.24*rnd()));
  surface(16);
  box(front-.3,y-.24,z,.83,.295,2.67,0xa79a82);
  box(front-.08,y+2.36,z,.34,.22,2.88,stone);
  surface(0);
  const iron=0x302e28;
  for(const sign of [-1,1]) {
    box(front-.036,y,z+sign*1.255,.22,2.39,.15,0x513827);
    for(const h of [.41,1.84]) {
      box(front-.091,y+h,z+sign*.665,.067,.113,1.16,iron);
      ring(front-.15,y+h-.042,z+sign*1.235,.048,.20,.048,iron,8);
      for(const t of [.21,.62,1.08]) box(front-.134,y+h+.034,z+sign*t,.034,.047,.047,0x72695a);
    }
  }
  box(front-.071,y+.05,z,.078,2.31,.093,0x63452f);
  box(front-.125,y+1.03,z,.066,.087,.58,iron);
  box(front-.16,y+.96,z+.16,.075,.225,.105,0x75664b);
  for(let i=0;i<10;i++) {
    const p=j=>[front-.216,y+1.022+.09*Math.cos(j*TAU/10),z+.16+.09*Math.sin(j*TAU/10)];
    spar(p(i),p(i+1),.023,iron);
  }
  hip(front+1.31,y+2.69,z,4.56,4.53,.95,3.61,.06,slate);
  box(front+1.25,y+2.53,z,4.36,.17,4.43,stone);
  // Iron ice tongs hung from the return, well outside the passage.
  gardenSurface(0,'iceWork');
  const X=front-.858,Z=z+1.625;
  box(X+.025,y+1.28,Z,.126,.029,.028,iron);
  for(const k of [-1,1]){
    const p=(u,h)=>[X+.017*k,y+h,Z+u*k];
    const jaw=[p(0,1.304),p(.095,1.19),p(.059,1.01),p(-.14,.73),p(-.106,.645),p(-.054,.669)];
    for(let j=1;j<jaw.length;j++)spar(jaw[j-1],jaw[j],.022,0x3c3b36);
  }
  const grain=randomStream(183622);
  gardenSurface(36,'iceWork');
  for(let i=0;i<84;i++){
    const u=front-.9-grain()*2.6,v=z+(i%2?1:-1)*(.73+.75*grain()),t=grain()*3;
    const h=terrain(u,v);
    tri([u,h+.005,v],[u+.016*Math.sin(t),h+.015,v-.016*Math.cos(t)],
      [u+.31*Math.cos(t),h+.022,v+.31*Math.sin(t)],tint(0xb49864,.74+.5*grain()));
  }
  surface(0);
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
