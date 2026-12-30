// Plate XLVI. Survey coordinates [south, west], height from the west sill.
// The nave, sacristy and porch share one floor plan and two outside doors.
import {box,ring,tri,quad,surface,tint,TAU} from './mesh.js';
import {gold,bronze,green,ivory,ebony,walnut,candle,panel,rosette,cross,shaft,chandelier} from './fittings.js';
import {buildChapelMemorials} from './gardenCrypt.js';
import {sideShrine} from './statuary.js';

const signs=[-1,1], lime=0xf3e6c9, ash=0xc0ad91, slate=0x374145, wine=0x792e30;
const p=(x,y,z)=>[x,22+y,z];
const b=(x,y,z,w,h,d,c,a=0)=>box(...p(x,y,z),w,h,d,c,a);
const turn=(x,y,z,r,h,s,c,n=12)=>ring(...p(x,y,z),r,h,s,c,n);
const rows=Array.from({length:6},(_,i)=>35.15-i*.94);
export const chapelWalls=[
  [77,27,77.55,27.64],[77,28.74,77.55,38],[84.45,27,85,38],
  [79,24,83,24.55],[77.55,37.45,80.13,38],[81.87,37.45,84.45,38],
  [79.3,38,79.83,40],[82.17,38,82.7,40],[79.83,39.45,82.17,40],
  [73.5,27,74.72,27.55],[75.78,27,77,27.55],[73.5,27.55,74.05,32],[74.05,31.45,77,32]
];
export const chapelCants=signs.map(k=>[[81+k*4,27],[81+k*2,24],[81+k*1.70,24.55],[81+k*3.45,27.175]]);
const pews=signs.flatMap(k=>rows.map(z=>[81+1.85*k,z]));
const rail=signs.map(k=>81+2.02*k);
export const chapelFurniture=[
  ...pews.map(([x,z])=>[x-1.09,z-.53,x+1.09,z+.25]),
  ...rail.map(x=>[x-1.39,28.88,x+1.39,29.08]),
  [79.62,25.03,82.38,26.10],[77.68,35.64,79.37,37.37],[83.27,36.5,83.98,37.21],
  [74.24,30.77,76.78,31.35],[74.1,28.26,74.79,30.35],[74.08,27.61,74.58,28.11],
  [77.72,25.6,79.43,27.08],[82.57,25.6,84.28,27.08]
];

export function canWalkChapel(x,z) {
  const d=Math.abs(x-81), r=.19;
  if(!((d<=3.45-r && z<=37.45 && z>=24.55+r && d*1.5+24.55-1.7*1.5+r*1.81<=z) ||
    (d<=1.17-r && z>=37.45 && z<=39.45-r) ||
    (x>=74.05+r && x<77.55 && z>=27.55+r && z<=31.45-r) ||
    (x>=77.35 && z>=27.64+r && z<=28.74-r && x<78))) return false;
  for(const set of [chapelWalls,chapelFurniture]) for(const [a,b,c,d] of set) {
    if(x>a-r && x<c+r && z>b-r && z<d+r &&
      Math.hypot(Math.max(a-x,0,x-c),Math.max(b-z,0,z-d))<r) return false;
  }
  return true;
}

// Rise over the low sanctuary threshold and onto the two altar steps.
const ramp=t=>Math.max(0,Math.min(1,t));
export function chapelRise(x,z) {
  const edge=Math.abs(x-81);
  return .14*ramp((29.39-z)/.46)*ramp((x-77.2)/.48)+
    .14*ramp(Math.min(26.99-z,1.91-edge)/.19)+.14*ramp(Math.min(26.69-z,1.76-edge)/.19);
}

// Local u is depth into the wall, v is across the front.
function frame(x,z,a=0) {
  const s=Math.sin(a),c=Math.cos(a);
  return {
    p:(u,y,v)=>p(x+u*s+v*c,y,z-u*c+v*s),
    block:(u,y,v,d,h,w,col)=>b(x+u*s+v*c,y,z-u*c+v*s,w,h,d,col,a)
  };
}
function windowBay({p,block},r,y,spring) {
  const point=(i,r,d)=>p(-d,spring+r*Math.sin(i*Math.PI/20),r*Math.cos(i*Math.PI/20));
  const strip=(a,t,A,T,d,w,c)=>{
    const f=w/(2*Math.hypot(A-a,T-t)),q=(T-t)*f,l=(a-A)*f;
    quad(p(-d,t-l,a-q),p(-d,t+l,a+q),p(-d,T+l,A+q),p(-d,T-l,A-q),c);
  };
  surface(41);
  quad(p(-.012,y,-r),p(-.012,y,r),p(-.012,spring,r),p(-.012,spring,-r),ivory);
  for(let i=0;i<20;i++) tri(p(-.012,spring,0),point(i,r,.012),point(i+1,r,.012),ivory);
  surface(0);
  for(const [a,A,d,D,col] of [
    [-.1,-.075,.02,.02,gold],[-.075,-.02,.02,.02,wine],[-.02,.01,.02,.02,slate],
    [.01,.048,.02,.129,ash],[.048,.102,.129,.126,ivory],[.102,.133,.126,.012,ash]]) {
    for(let i=0;i<20;i++) quad(point(i,r+a,d),point(i,r+A,D),point(i+1,r+A,D),point(i+1,r+a,d),col);
    for(const k of signs) {
      const side=h=>[p(-d,h,k*(r+a)),p(-D,h,k*(r+A))];
      quad(...side(y),...side(spring).reverse(),col);
    }
  }
  for(let i=0;i<=6;i++) {
    const a=i*Math.PI/6;
    strip(0,spring,r*Math.cos(a),spring+r*Math.sin(a),.038,.025,slate);
  }
  for(let i=0;i<=5;i++) block(-.033,y+i*(spring-y)/5,0,.028,.026,r*2,slate);
  block(-.035,y,0,.036,spring-y,.034,slate);
  block(-.08,y-.1,0,.22,.1,r*2+.43,ivory);
  block(-.08,y-.15,0,.2,.05,r*2+.32,ash);
  for(let j=1;j<=4;j++) {
    const h=y+j*(spring-y)/5;
    for(const [R,d,c] of [[.105,.054,gold],[.073,.057,j%2?wine:green]])
      quad(p(-d,h-R,0),p(-d,h,R),p(-d,h+R,0),p(-d,h,-R),c);
  }
}

function doorway({block},w,open=false) {
  surface(61);
  for(const k of signs) {
    block(-.026,0,k*(w/2+.045),.12,2.22,.105,walnut);
    block(-.07,0,k*(w/2+.092),.06,2.22,.03,ebony);
    if(!open && w>1.1) {
      const c=k*w*.25;
      block(-.025,0,c,.065,2.11,w*.496,ebony);
      for(const [y,h] of [[.12,.6],[.81,1.19]]) {
        block(-.065,y,c,.053,h,w*.5-.11,walnut);
        block(-.096,y+.056,c,.022,h-.112,w*.5-.2,0x653c25);
      }
      block(-.121,.89,k*.092,.056,.21,.061,bronze);
      block(-.161,1.02,k*.112,.092,.043,.092,gold);
    }
  }
  if(!open && w<=1.1) {
    block(-.025,0,0,.065,2.11,w,walnut);
    for(const [y,h] of [[.12,.6],[.81,1.19]]) {
      block(-.065,y,0,.053,h,w-.18,ebony);
      block(-.096,y+.052,0,.022,h-.104,w-.286,walnut);
    }
    block(-.115,.888,-.434,.053,.211,.079,bronze);
    block(-.162,1.01,-.399,.085,.041,.106,gold);
  }
  block(-.021,2.11,0,.127,.156,w+.31,walnut);
  block(-.06,2.24,0,.205,.046,w+.4,ebony);
  surface(0);
}

function shell() {
  surface(67);
  b(81,-.12,32,7.46,.12,11.6,0xe8dabe);
  b(81,-.12,38.55,2.74,.119,2.18,0xc3b79e);
  b(75.65,-.12,29.5,3.98,.12,4.62,0xe1ccac);
  // Fill the three-sided apse to the spring of the barrel.
  for(const [a,c,d,e] of chapelCants) {
    for(const h of [.14,5.45]) quad(p(81,h,24.55),p(d[0],h,d[1]),p(e[0],h,e[1]),p(81,h,27.175),h>.2?lime:ivory);
    surface(0);
    for(const [u,v] of [[a,c],[d,e],[a,e],[c,d]]) quad(p(u[0],0,u[1]),p(v[0],0,v[1]),p(v[0],5.47,v[1]),p(u[0],5.47,u[1]),lime);
    surface(67);
  }
  b(81,.013,28.18,7,.127,2.013,ivory);
  b(81,0,29.18,7,.14,.091,ash);
  b(77.275,0,28.19,.55,.061,1.1,ash);
  // Narrow slate joints and dark cabochons in the marble paving.
  for(let j=-7;j<=7;j++) {
    const x=81+.446*j;
    b(x,.0002,33.323,.007,.001,8.25,ash);
    for(let i=0;i<=17;i++) {
      const z=29.31+i*.47;
      if(!j) b(81,.0005,z,6.9,.001,.008,ash);
      if((i+j)%2===0) b(x,.0016,z,.06,.002,.06,slate,Math.PI/4);
    }
  }
  for(const k of signs) for(const [u,w,c] of [[.674,.076,bronze],[.75,.09,green],[.823,.027,bronze]]) b(81+k*u,.002,33.31,w,.006,8.04,c);
  for(let i=0;i<20;i++) {
    const z=29.5+i*.4;
    for(const k of signs) {
      const x=81+k*.449;
      quad(p(x-.12,.009,z),p(x,.009,z+.12),p(x+.12,.009,z),p(x,.009,z-.12),slate);
    }
  }
  surface(0);
  for(const [i,[x,z,X,Z]] of chapelWalls.entries()) {
    const h=i<6?5.45:3;
    b((x+X)/2,0,(z+Z)/2,X-x,h,Z-z,lime);
    for(const [y,H,d,c] of [[0,.24,.04,ash],[.24,.035,.06,ivory],[h-.25,.085,.1,ash],[h-.165,.165,.16,ivory]])
      b((x+X)/2,y,(z+Z)/2,X-x+d,H,Z-z+d,c);
  }
  b(81,2.13,37.725,1.75,3.32,.55,lime);
  b(81,2.96,38.75,3.4,.17,2.07,lime);
  b(75.25,2.96,29.5,3.5,.17,5,lime);
  b(77.275,2.13,28.19,.55,3.32,1.11,lime);
  b(75.25,0,27.27,1.07,3,.55,lime);
  doorway(frame(81,39.45,Math.PI),1.68);
  doorway(frame(75.25,27.55),1.06);
  for(const k of signs) {
    // The two inner leaves fold back against the west wall.
    surface(61);
    b(81+k*1.31,.016,37.347,.839,2.083,.068,walnut);
    for(const [h,H] of [[.109,.543],[.762,1.235]]) {
      b(81+k*1.31,h,37.299,.687,H,.037,ebony);
      b(81+k*1.31,h+.036,37.268,.623,H-.072,.036,walnut);
    }
    b(81+k*1.62,.976,37.224,.068,.163,.078,gold);
    doorway(frame(81,37.725+k*.275,k<0?Math.PI:0),1.74,true);
    doorway(frame(77.275+k*.275,28.19,k*Math.PI/-2),1.1,true);
    for(const z of (k<0?[35.7,33]:[35.7,33,30.35])) windowBay(frame(81+3.45*k,z,k*Math.PI/2),.66,1.27,4.3);
    windowBay(frame(81+k*1.22,24.55),.405,1.56,4.33);
  }
  windowBay(frame(74.05,29.5,-Math.PI/2),.673,.88,1.96);
}

function vault() {
  function curve(i,z,r=0) {
    const a=i*Math.PI/32;
    return p(81+(3.46-r)*Math.cos(a),5.44+(1.25-r)*Math.sin(a),z);
  }
  for(let i=0;i<32;i++) {
    const at=(z,Z,r,col)=>quad(curve(i,z,r),curve(i,Z,r),curve(i+1,Z,r),curve(i+1,z,r),col);
    at(27.165,37.48,0,tint(0xd8ddcf,.85+.15*Math.sin(i*Math.PI/32)));
    for(const z of [27.17,37.47]) tri(curve(i,z),curve(i+1,z),p(81,5.44,z),lime);
    for(const z of [27.32,29.05,31.67,34.36,37.31]) {
      at(z-.126,z+.126,.075,ivory);
      for(const k of signs) {
        const a=z+k*.126;
        at(a,a+k*.03,.095,bronze);
        quad(curve(i,a,0),curve(i,a,.095),curve(i+1,a,.095),curve(i+1,a,0),ash);
      }
    }
  }
  for(const k of signs) for(const z of [27.32,29.05,31.67,34.36,37.31]) {
    const x=81+k*3.393;
    b(x,0,z,.15,5.18,.25,ivory);
    b(x,4.94,z,.23,.17,.32,ash);
    b(x,5.11,z,.29,.1,.41,ivory);
    b(x,.16,z,.236,.28,.36,ash);
  }
  chandelier(frame(81,32.65),0,6.7,3.21,.68,8);
}

function seating() {
  surface(61);
  for(const [x,z] of pews) {
    b(x,.42,z,2.16,.061,.401,walnut);
    b(x,.41,z+.2,2.16,.52,.072,ebony);
    b(x,.91,z+.2,2.18,.066,.13,walnut);
    b(x,.123,z-.449,2.12,.048,.157,wine);
    b(x,.083,z-.449,2.12,.04,.16,walnut);
    for(const k of signs) {
      b(x+k*1.042,0,z-.134,.089,.116,.799,ebony);
      b(x+k*1.042,.116,z,.089,.538,.41,walnut);
      b(x+k*1.042,.637,z,.113,.068,.47,ebony);
      b(x+k*1.042,.689,z+.178,.095,.262,.119,walnut);
      b(x+k*.51,.49,z+.155,.964,.359,.031,walnut);
      b(x+k*.51,.534,z+.132,.853,.271,.026,0x693b29);
      b(x+k*.51,.49,z+.236,.964,.359,.031,walnut);
    }
    for(let j=-1;j<=1;j++) b(x+j*.67,.981,z+.191,.14,.033,.091,j?green:wine);
  }
  for(const x of rail) {
    b(x,.14,28.98,2.78,.094,.139,walnut);
    b(x,.797,28.98,2.78,.09,.19,walnut);
    b(x,.884,28.98,2.78,.02,.176,ivory);
    for(let j=-8;j<=8;j++) {
      const u=x+j*.164,r=j%4?.033:.063;
      turn(u,.225,28.98,r,.16,r*.49,walnut,8);
      turn(u,.385,28.98,r*.49,.184,r,walnut,8);
      turn(u,.569,28.98,r,.043,r,bronze,8);
      turn(u,.612,28.98,r*.71,.19,r,walnut,8);
    }
  }
  surface(67);
  for(const [h,r,H,R] of [[0,.31,.1,.31],[.1,.27,.13,.107],[.23,.107,.45,.15],[.68,.15,.16,.36],[.84,.36,.066,.36]])
    turn(83.62,h,36.85,r,H,R,ivory,24);
  turn(83.62,.906,36.85,.306,.007,.306,0x8ca5a3,24);
  surface(0);
}

function altar() {
  const f=frame(81,25);
  surface(67);
  b(81,.14,25.78,3.64,.14,2.21,ash);
  b(81,.28,25.71,3.34,.14,1.763,ivory);
  b(81,.42,25.56,2.61,.93,1,green);
  b(81,.486,26.073,2.48,.793,.068,gold);
  b(81,.534,26.121,2.38,.696,.038,wine);
  b(81,1.35,25.56,2.81,.11,1.17,0xfffaea);
  b(81,1.46,25.21,2.57,.19,.397,green);
  rosette(f,-1.145,.89,0,.316,30);
  for(const k of signs) {
    for(const v of [.536,.959]) rosette(f,-1.145,.89,k*v,.119,10);
    shaft(f,-1.102,.44,k*1.275,.058,.91,ivory);
    shaft(f,.126,1.55,k*.787,.092,2.972,green);
    for(const h of [1.464,4.49]) b(81+k*.787,h,24.853,.315,.16,.37,bronze);
    for(let j=0;j<3;j++) candle(f,-.247,1.65,k*(.47+j*.335),.87-.065*j,true);
    // The same polychrome carvings as in the parish church, set on
    // separate marble corbels against the two oblique sanctuary walls.
    const a=k*Math.atan(1.5),base=frame(81+k*2.593,25.945,a);
    base.block(-.188,.14,0,.4,.777,1.37,green);
    base.block(-.335,.917,0,.75,.108,1.82,ivory);
    const shrine={
      p:(u,y,v)=>base.p(u-12.773,y-.927,v-k),
      block:(u,y,v,...args)=>base.block(u-12.773,y-.927,v-k,...args)
    };
    sideShrine(shrine,k);
  }
  surface(18);
  b(81,1.46,25.354,.588,.61,.59,gold);
  b(81,1.516,25.667,.475,.488,.061,bronze);
  cross(f,-.722,1.585,0,.355);
  turn(81,2.07,25.35,.346,.146,.146,gold,20);
  cross(f,-.35,2.215,0,.539);
  b(81,4.621,24.85,2.033,.107,.377,green);
  b(81,4.728,24.85,2.167,.057,.419,gold);
  tri(p(79.966,4.785,24.89),p(82.034,4.785,24.89),p(81,5.36,24.89),green);
  rosette(f,.08,4.972,0,.174,14);
  panel(f,.176,2.421,0,1.179,1.937,9);
  surface(43);
  turn(82.6,2.39,27.4,.076,.19,.134,0xc51d2b);
  surface(18);
  turn(82.6,2.29,27.4,.021,.104,.089,gold);
  turn(82.6,2.58,27.4,.145,.031,.145,bronze);
  turn(82.6,2.611,27.4,.009,3.97,.009,bronze,6);
  surface(0);
}

function loft() {
  surface(61);
  b(81.9,2.735,36.49,5.1,.225,1.92,walnut);
  b(78.451,2.735,35.592,1.8,.225,.124,walnut);
  b(81,2.85,35.54,6.9,1.016,.128,green);
  b(81,3.868,35.54,6.91,.082,.23,walnut);
  b(81,2.82,35.54,6.91,.056,.226,gold);
  const f=frame(81,35.54,Math.PI);
  for(let j=-4;j<=4;j++) {
    const u=j*.738;
    b(81-u,3.027,35.45,.657,.698,.07,gold);
    b(81-u,3.06,35.41,.586,.632,.038,green);
    rosette(f,-.159,3.38,u,.237);
  }
  // West gallery, three towers of pipes and the spiral newel stair.
  b(81,2.96,37,2.93,1.06,.79,ebony);
  for(let j=-1;j<=1;j++) {
    const x=81+j*.904,h=j?1.054:1.73;
    b(x,4.02,37,.897,h,.654,green);
    b(x,4.02+h,37,.991,.093,.976,bronze);
    for(let i=-3;i<=3;i++) {
      const u=x+i*.107,t=.16+Math.abs(i)*.094;
      turn(u,4.02,36.59,.012,t,.049,0x8d938a);
      turn(u,4.02+t,36.59,.049,h-t,.049,0xced0c5);
      b(u,4.08+t,36.54,.052,.032,.016,ebony);
    }
  }
  turn(78.52,0,36.51,.08,3.87,.08,walnut);
  const at=(i,r,y)=>p(78.52+r*Math.cos(i*TAU/16),y,36.51+r*Math.sin(i*TAU/16));
  for(let i=0;i<16;i++) {
    const y=(i+1)*.185;
    const step=h=>[at(i,.074,h),at(i,.839,h),at(i+1,.839,h),at(i+1,.074,h)];
    const a=step(y),c=step(y-.066);
    quad(...a,walnut); quad(...c,ebony);
    for(let j=0;j<4;j++) quad(a[j],a[(j+1)%4],c[(j+1)%4],c[j],walnut);
    if(i===0 || i===15) continue;
    ring(...at(i,.803,y),.018,.907,.018,slate,6);
    quad(at(i,.803,y+.9),at(i+1,.803,y+1.085),at(i+1,.803,y+1.15),at(i,.803,y+.965),walnut);
  }
}

// The narrow stair makes one turn from the west end of the nave to
// the organ. Leave a radial opening in the handrail on both landings.
export const loftHeight=2.96;
export function onLoft(x,z) {
  return x>=79.54 && x<=84.19 && z>=35.81 && z<=37.21 &&
    (x>82.69 || z<36.32);
}
export function enterLoftStair(camera,dx,dz) {
  if(camera.x<79.53 || dx>=-.55*Math.hypot(dx,dz) || camera.x+dx>79.64 || Math.abs(camera.z+dz-36.51)>.36) return false;
  const {x,y,z,yaw,pitch}=camera;
  camera.stair={chapel:true,down:!!camera.loft,from:{x,y,z,yaw,pitch},time:0};
  return true;
}
export function walkLoftStair(camera,dt,eye,skip=false) {
  const trip=camera.stair;
  trip.time+=dt;
  const t=skip?1:Math.min(1,trip.time/4.8);
  const u=Math.max(0,Math.min(1,(t-.126)/.748));
  const a=TAU*(trip.down?1-u:u);
  const target={x:78.52+.527*Math.cos(a),z:36.51+.527*Math.sin(a),
    y:22+eye+loftHeight*(trip.down?1-u:u),yaw:a+(trip.down?0:Math.PI),pitch:trip.down?-.49:.12};
  const end={x:trip.down?79.98:79.95,z:trip.down?36.51:36.27,y:target.y,
    yaw:trip.down?Math.PI/2:.13,pitch:trip.down?-.04:-.29};
  const blend=(from,to,k)=>{
    const f=k*k*(3-2*k);
    for(const key of ['x','y','z','pitch']) camera[key]=from[key]+(to[key]-from[key])*f;
    const delta=to.yaw-from.yaw;
    camera.yaw=from.yaw+Math.atan2(Math.sin(delta),Math.cos(delta))*f;
  };
  if(t<.126) blend(trip.from,target,t/.126);
  else if(t>.874) blend(target,end,(t-.874)/.126);
  else Object.assign(camera,target);
  if(t===1) {
    camera.loft=!trip.down;
    camera.stair=null;
  }
}

function sacristy() {
  surface(61);
  b(75.51,0,31.078,2.54,2.36,.576,ebony);
  b(75.51,2.36,31.078,2.657,.1,.646,walnut);
  b(74.423,0,29.305,.646,.823,2.15,walnut);
  b(74.423,.823,29.305,.679,.064,2.198,ivory);
  for(let i=0;i<4;i++) {
    const x=74.586+i*.617;
    b(x,.105,30.776,.578,2.107,.067,walnut);
    for(const [h,H] of [[.208,.665],[.976,1.121]]) b(x,h,30.727,.481,H,.042,0x663e2a);
    b(x+(i%2?-.237:.237),1.037,30.69,.051,.106,.044,gold);
    b(74.762,.067+i*.186,29.305,.074,.165,2.036,ebony);
    for(const k of signs) b(74.813,.14+i*.186,29.305+k*.558,.057,.04,.161,bronze);
    b(74.519,.889+i*.038,29.696,.374,.037,.631,i===3?wine:ivory);
  }
  b(74.503,.895,28.774,.302,.097,.439,wine);
  b(74.518,.992,28.774,.283,.009,.437,0x9a3a2f);
  surface(67);
  turn(74.34,.033,27.878,.141,.686,.113,ash);
  turn(74.34,.719,27.878,.113,.15,.251,ivory);
  turn(74.34,.869,27.878,.192,.008,.192,0x859ea1);
  surface(18);
  turn(74.34,1.116,27.726,.134,.467,.101,bronze);
  b(74.34,1.131,27.834,.055,.047,.155,gold);
  surface(0);
}

export function buildFamilyChapel() {
  shell();
  vault();
  seating();
  altar();
  loft();
  sacristy();
  buildChapelMemorials();
  surface(0);
}
