// The white church on Plate V. All profiles are measured from the wall
// face, so the window dressings can turn the corner on the west tower.
import {quad,tri,ring,tint,surface,randomStream,TAU} from './mesh.js';
import {immaculata} from './statuary.js';

const chalk=0xfff3d5, sand=0xd7bf97, shadow=0x95816b, ashlar=0xb9a584;
const oak=0x794f34, dark=0x493329, iron=0x413e37, zinc=0x546263, gold=0xd2a455;
const sides=[-1,1];

// Flat strips for fine ironwork, joints and incised lines.
function stroke(p,x,y,a,b,z,width,c) {
  const k=width/(2*Math.hypot(a-x,b-y)),u=(y-b)*k,v=(a-x)*k;
  quad(p(x+u,y+v,z),p(a+u,b+v,z),p(a-u,b-v,z),p(x-u,y-v,z),c);
}
function band(p,x,y,z,r,w,c,n=20) {
  const at=(i,t)=>p(x+t*Math.cos(i*TAU/n),y+t*Math.sin(i*TAU/n),z);
  for(let i=0;i<n;i++) quad(at(i,r),at(i+1,r),at(i+1,r-w),at(i,r-w),c);
}

// Radial stones and a projecting drip mould. The nave glazing has a
// narrow amber margin and a small roundel where the fan springs.
export function hood({p,block},u,v,s,y,r,h) {
  const a=(i,k,d)=>p(u+k*Math.cos(i*Math.PI/16),h+k*Math.sin(i*Math.PI/16),v+s*d);
  surface(16);
  for(let i=0;i<16;i++) {
    const t=r+.25;
    quad(a(i,r+.076,.097),a(i+1,r+.076,.097),a(i+1,t,.097),a(i,t,.097),i%2?sand:0xe5d1ad);
    quad(a(i,t,.031),a(i+1,t,.031),a(i+1,t,.169),a(i,t,.169),shadow);
    quad(a(i,t,.169),a(i+1,t,.169),a(i+1,t+.061,.169),a(i,t+.061,.169),chalk);
    quad(a(i,t+.061,.169),a(i+1,t+.061,.169),a(i+1,t+.061,0),a(i,t+.061,0),ashlar);
  }
  block(u,y-.217,v+s*.12,r*2+.44,.06,.31,shadow);
  for(const k of sides) {
    block(u+k*(r+.12),y-.42,v+s*.142,.18,.21,.26,sand);
    const x=u+k*(r-.064);
    stroke(p,x,y,x,h,v+s*.131,.052,0xb59859);
  }
  if(r>.7) band(p,u,h,v+s*.206,.183,.047,0xb19352,12);
  surface(0);
}

export function portal({p,block}) {
  surface(16);
  // Five separate nosings, with the flags breaking joint on each tread.
  for(let i=0;i<5;i++) {
    const z=19.78-.36*i,y=.044+.174*i,w=5.18-.19*i;
    block(0,y-.06,z-.037,w+.045,.061,.142,0xd1bd9d);
    for(let j=-2;j<3;j++) {
      const x=j*.89+(i%2?.445:0);
      if(Math.abs(x)>w/2-.12) continue;
      const t=i===4?.82:.35;
      quad(p(x,y+.004,z),p(x+.012,y+.004,z),p(x+.012,y+.004,z-t),p(x,y+.004,z-t),shadow);
    }
  }
  for(const s of sides) {
    // Engaged pilasters and deep returns behind the lantern brackets.
    block(s*2.96,1.39,17.63,.72,8.21,.58,0xf4e3bd);
    block(s*2.96,9.31,17.78,.84,.26,.54,sand);
    for(const y of [1.43,9.23]) block(s*2.96,y,17.84,.93,.083,.55,chalk);
    for(const t of [-1,0,1]) block(s*1.68+.124*t,1.56,18.075,.046,2.14,.012,0xd6c499);
    for(const [y,w] of [[1.46,.55],[3.76,.54],[3.85,.6]])
      block(s*1.68,y,17.84,w,.052,.63,chalk);
    // Forged straps return over the stiles, clear of the recessed panels.
    surface(0);
    for(const y of [1.705,3.055]) {
      const z=17.748;
      block(s*.982,y,z,.598,.055,.033,iron);
      for(const t of sides) stroke(p,s*.815,y+.03,s*.675,y+.03+t*.072,z+.019,.032,iron);
      for(const x of [.88,1.12]) block(s*x,y+.009,z+.023,.035,.035,.018,gold);
    }
    block(s*.155,1.58,17.744,.028,.073,.026,iron);
    block(s*2.38,2.55,18.05,.087,.09,.087,iron);
    ring(...p(s*2.38,3.25,18.05),.232,.146,.055,iron,4);
    surface(16);
    stroke(p,0,5.728,s*2.314,4.576,18.215,.079,chalk);
    for(let i=0;i<6;i++) block(s*(.17+.32*i),4.054,18.16,.119,.1,.157,sand);
  }
  // The Holy Name, cut in the tympanum. The cross rises from the H.
  surface(0);
  const pen=(x,y,a,b,w=.044)=>stroke(p,x,4.868+y,a,4.868+b,18.235,w,0x735837);
  for(let i=0;i<32;i++) {
    const t=i*TAU/32, r=i%2?.37:.428;
    pen(.581*Math.cos(t),.282*Math.sin(t),2.26*r*Math.cos(t),r*Math.sin(t),.016);
  }
  for(const x of [-.324,-.101,.101]) {
    pen(x,-.162,x,.162);
    for(const y of [-.16,.16]) pen(x-.063,y,x+.063,y,.024);
  }
  pen(-.11,0,.11,0);pen(0,0,0,.397,.03);pen(-.084,.308,.084,.308,.03);
  const curve=[[.46,.127],[.392,.168],[.28,.147],[.244,.073],[.297,.018],[.403,-.019],[.449,-.083],[.404,-.16],[.293,-.167],[.227,-.121]];
  for(let j=1;j<curve.length;j++) pen(...curve[j-1],...curve[j]);
}

// Each upper course returns around the shaft, well outside the spiral
// stair. Standing seams follow the three changes of pitch in the cap.
export function tower(f,west,eaves) {
  const {block,p}=f, u=-14.2;
  surface(16);
  for(const [y,w,d,h,c] of [[10.69,7.16,8.03,.12,sand],[18.19,7,7.86,.13,chalk],
    [19.21,7.08,8,.16,sand],[26.52,7.05,7.98,.16,sand],[26.68,7.21,8.07,.11,chalk]]) {
    for(const s of sides) {
      block(u,y,s*(d/2-.09),w,h,.18,c);
      block(u+s*(w/2-.09),y,0,.18,h,d-.36,c);
    }
  }
  for(const s of sides) for(const t of sides) {
    for(const [y,h,r] of [[10.82,.33,.86],[11.15,.08,.94],[17.92,.27,.86],[19.39,.3,.85],[26.24,.27,.91]])
      block(u+s*3,y,t*3.52,r,h,r,ashlar);
  }
  // Carved rosettes in the blind panels beside the west stair light.
  for(const s of sides) {
    const x=s*1.89;
    west.block(x,11.72,17.545,1.01,5.55,.117,sand);
    west.block(x,11.84,17.61,.801,5.31,.026,0xf6e5c5);
    band(west.p,x,14.5,17.639,.341,.051,ashlar,16);
    for(let k=0;k<8;k++) {
      const pt=(r,a)=>west.p(x+r*Math.cos(a),14.5+r*Math.sin(a),17.654);
      const a=k*TAU/8;
      tri(pt(.27,a),pt(.067,a-.61),pt(.067,a+.61),shadow);
    }
  }
  surface(0);
  const levels=[[0,3.85,4.175],[1.29,2.295,2.5],[3.01,1.26,1.355],[7.5,.06,.06]];
  for(let i=0;i<3;i++) for(const s of sides) for(const edge of [true,false]) {
    const at=([h,w,d],k,t)=>edge?p(u+s*(w+.018),eaves+h,d*k+t):p(u+w*k+t,eaves+h,s*(d+.018));
    for(const k of [-.97,-.5,0,.5,.97]) {
      const A=levels[i],B=levels[i+1];
      quad(at(A,k,-.024),at(A,k,.024),at(B,k,.014),at(B,k,-.014),0x78807b);
    }
  }
  ring(...p(u,eaves+7.74,0),.145,.25,.24,gold,10);
  ring(...p(u,eaves+7.99,0),.24,.19,.092,gold,10);
  for(const s of sides) {
    block(u+.61*s,eaves+9.11,0,.09,.34,.091,iron);
    block(u+.66*s,eaves+9.155,0,.12,.196,.118,gold);
  }
  block(u,eaves+9.88,0,.29,.086,.093,iron);
  band(p,u,eaves+9.28,.089,.316,.044,gold);
}

// A continuous weathering follows the two canted walls of the apse.
function course(p,a,b,y,h,depth,c) {
  const dx=b[0]-a[0],dz=b[1]-a[1],k=depth/Math.hypot(dx,dz);
  const at=([x,z],r,t)=>p(x-k*dz*r,y+t,z+k*dx*r);
  quad(at(a,1,0),at(b,1,0),at(b,1,h),at(a,1,h),c);
  for(const t of [0,h]) quad(at(a,0,t),at(b,0,t),at(b,1,t),at(a,1,t),t?chalk:shadow);
}
// The eaves follow the cut corners instead of spanning the apse with
// a rectangular soffit. Each hip runs back to the same ridge end.
export function chancelRoof({p,block}) {
  const eaves=[[13.34,4.5],[18.89,4.5],[22.91,2.29],[22.91,-2.29],[18.89,-4.5],[13.34,-4.5]];
  const foot=([x,z],y)=>p(x,y,z),top=p(18.89,14.32,0),back=p(13.34,14.32,0);
  for(let i=0;i<5;i++) {
    const a=eaves[i],b=eaves[i+1];
    surface(42);
    if(i===0) quad(foot(a,8.61),foot(b,8.61),top,back,0x70574a);
    else if(i===4) quad(foot(a,8.61),foot(b,8.61),back,top,0x70574a);
    else tri(foot(a,8.61),foot(b,8.61),top,0x70574a);
    surface(17);
    quad(foot(a,8.43),foot(b,8.43),foot(b,8.61),foot(a,8.61),dark);
    tri(foot(a,8.43),foot(b,8.43),p(16.48,8.43,0),dark);
    surface(0);
    course(p,a,b,8.47,.102,.062,zinc);
    if(i>0) {
      const [x,z]=a, k=Math.sign(z);
      quad(p(x-.061,8.644,z),p(x+.061,8.644,z),p(18.95,14.36,k*.029),p(18.83,14.36,k*.029),zinc);
    }
  }
  block(16.115,14.24,0,5.62,.157,.22,zinc);
}

export function gateIron({p,block},s) {
  surface(16);
  for(const k of sides) {
    block(0,.647,k*.293,.411,.928,.036,sand);
    block(0,.706,k*.317,.322,.809,.022,chalk);
    block(0,.923,k*.336,.042,.419,.024,ashlar);
    block(0,1.168,k*.336,.217,.043,.024,ashlar);
  }
  surface(0);
  for(let j=0;j<8;j++) {
    const x=s*((2*j+1)*2.98/17-.30);
    band(p,x,1.237,-.438,.166,.023,iron,12);
    block(x,.516,-.40,.077,.081,.083,iron);
  }
  for(const h of [.457,1.051]) block(s*1.19,h,-.41,3,.036,.033,iron);
}

export function naveTrim({p,block},west) {
  surface(16);
  for(const s of sides) {
    block(0,8.69,s*6.066,27,.109,.16,sand);
    for(let i=0;i<=5;i++) {
      const u=-11.95+4.92*i;
      for(const [y,w,h,d,c] of [[.837,1.07,.58,.39,ashlar],[1.417,1.12,.101,.48,sand],
        [1.518,.96,.059,.4,chalk],[8.47,.94,.121,.36,sand],[8.78,1.05,.12,.44,chalk]])
        block(u,y,s*6.107,w,h,d,c);
    }
    // Return the bases and cornice across the narrow west shoulders.
    west.block(s*4.98,.72,13.6,2.1,.22,.23,ashlar);
    west.block(s*5.55,.94,13.56,.74,8.39,.25,chalk);
    west.block(s*5.55,8.79,13.62,.94,.29,.34,sand);
    for(const x of [-12,12.56]) {
      block(x,.33,s*6.34,.139,.66,.14,zinc);
      block(x,.25,s*6.391,.146,.113,.218,zinc);
      block(x,9.29,s*6.317,.275,.26,.25,zinc);
    }
    block(16.1,.7,s*4.074,5.34,.16,.23,sand);
    block(16.1,8.08,s*4.089,5.34,.16,.25,sand);
    block(16.1,8.24,s*4.118,5.34,.19,.31,chalk);
    for(const [x,z] of [[18.76,4],[22.4,2]]) {
      block(x,.73,s*z,.49,.51,.49,ashlar);
      block(x,1.24,s*z,.56,.11,.56,sand);
      block(x,8.06,s*z,.58,.39,.58,sand);
    }
  }
  const corners=[[18.76,4],[22.4,2],[22.4,-2],[18.76,-4]];
  for(let j=0;j<3;j++) for(const [y,h,d,c] of [[-.58,1.28,.107,ashlar],[.70,.16,.19,sand],
    [8.08,.16,.21,sand],[8.24,.19,.27,chalk]]) course(p,corners[j],corners[j+1],y,h,d,c);
  // A small hooded wooden cross on the blind east wall.
  surface(17);
  west.block(0,1.62,-22.51,.187,3.29,.155,dark);
  west.block(0,3.85,-22.519,2.02,.183,.161,dark);
  for(const s of sides) {
    const a=west.p(0,5.14,-22.39),b=west.p(s*1.31,4.3,-22.39);
    quad(a,b,west.p(s*1.31,4.3,-23.06),west.p(0,5.14,-23.06),zinc);
    stroke(west.p,0,5.105,s*1.31,4.265,-23.06,.096,oak);
  }
  band(west.p,0,3.94,-22.614,.42,.041,gold);
  west.block(0,4.56,-22.61,.454,.156,.042,0xe1d4b6);
  // Segmented ridge covering and the small louvres of the sanctus turret.
  surface(0);
  block(0,17.821,0,28.56,.13,.284,zinc);
  for(let i=-13;i<=13;i++) block(i,17.853,0,.046,.129,.32,0x737972);
  for(let i=0;i<8;i++) {
    const at=(a,h,r)=>p(6.5+Math.cos((i+a)*TAU/8)*r,h,Math.sin((i+a)*TAU/8)*r);
    quad(at(.1,18.03,.61),at(.9,18.03,.61),at(.9,18.97,.61),at(.1,18.97,.61),0x302d28);
    for(let j=0;j<5;j++) {
      const y=18.07+.171*j;
      quad(at(.1,y,.653),at(.9,y,.653),at(.9,y+.067,.612),at(.1,y+.067,.612),0x977c5e);
    }
  }
  ring(...p(6.5,18,0),.7,.09,.66,zinc,8);
  ring(...p(6.5,18.99,0),.64,.11,.71,zinc,8);
}

export function sacristy(f,west) {
  const {block,bay,roof}=f;
  surface(13);
  block(8.94,-.87,-8.39,7.12,1.51,5.15,ashlar);
  surface(30);
  block(8.94,.64,-8.39,7,3.88,5,0xfff6df);
  surface(16);
  block(8.94,4.13,-8.39,7.31,.23,5.31,chalk);
  block(8.94,4.36,-8.39,7.51,.08,5.49,sand);
  for(const x of [5.62,12.26]) block(x,.64,-10.76,.54,3.5,.51,chalk);
  roof(8.94,4.52,-8.54,7.64,5.62,2.96,.12,4.4,0x70574a,false,42);
  for(const x of [7.38,10.5]) {
    bay(x,1.47,-10.89,1.18,1.94,-1);
    for(const k of [-2,-1,0,1,2]) block(x+.235*k,1.395,-11.072,.031,2.105,.042,iron);
    for(const y of [1.74,3.12]) block(x,y,-11.09,1.38,.053,.041,iron);
  }
  block(5.53,.23,-11.102,.115,4.21,.115,zinc);
  west.bay(-8.91,.24,-12.58,1.22,2.29,-1,'door');
  west.block(-8.91,-.24,-12.65,1.63,.48,.48,ashlar);
  west.block(-8.91,2.72,-12.68,1.93,.098,.62,zinc);
  for(const s of sides) west.block(-8.91+.68*s,.23,-12.594,.116,2.41,.21,sand);
  west.block(-9.29,1.24,-12.72,.147,.053,.081,iron);
  west.bay(-8.62,1.47,5.44,1.18,1.94,1);
  surface(0);
}

// Timber bracketed gables leave the narrow walk clear at ground level.
function canopy({block,p},z,w,y,h,depth) {
  surface(17);
  const front=z+depth;
  for(const s of sides) {
    const x=s*w*.71;
    block(x,y-.69,z+.119,.119,.73,.17,oak);
    block(x,y-.058,z+depth*.5,.133,.122,depth,oak);
    for(const k of [-.054,.054]) {
      const a=(v,t)=>p(x+k,y+t,z+v);
      quad(a(.13,-.63),a(.13,-.48),a(depth-.23,-.036),a(depth-.09,-.036),oak);
    }
    const A=(t,r)=>p(s*w*t,y+h*(1-t),z+r);
    surface(42);
    quad(A(0,0),A(1,0),A(1,depth),A(0,depth),0x6c5140);
    surface(17);
    stroke(p,0,y+h,s*w,y,front,.114,dark);
    stroke(p,0,y+h,s*w,y,front+.009,.058,0xb78b59);
  }
  tri(p(-w,y,front-.08),p(w,y,front-.08),p(0,y+h,front-.08),oak);
  block(0,y-.064,front-.07,w*2,.116,.13,dark);
  block(0,y,front-.031,.075,h,.071,0xd6b67f);
  surface(0);
}

function gardenBoxes({block,p},x,z,rnd) {
  surface(17);
  block(x,.919,z,1.19,.187,.237,oak);
  block(x,1.081,z,1.218,.048,.251,dark);
  for(const k of sides) block(x+k*.4,.832,z,.048,.284,.261,iron);
  // The empty boxes and their iron straps remain in winter.
  surface(92);
  for(let j=0;j<8;j++) {
    const a=x-.486+.139*j,b=1.17+.106*rnd();
    for(const k of sides) {
      const end=a+k*(.105+.064*rnd());
      tri(p(a,1.11,z),p(end,b+.024,z+.061),p(a+.025*k,b+.09,z+.126),tint(0x4d6a38,.76+.53*rnd()));
      tri(p(a,1.117,z+.07),p(end,b-.182,z+.19),p(a,b+.011,z+.15),0x577342);
    }
    if(j%2) ring(...p(a,b+.023,z+.112),.078,.095,.046,j===3?0xd69180:0xb13e30,6);
  }
  surface(0);
}

function woodshed({p,block,bay},w,d) {
  const z=d/2, rnd=randomStream(592);
  bay(0,.12,z+.09,3.07,2.34,1,'barn');
  surface(17);
  for(const s of sides) {
    block(s*1.615,.11,z+.13,.17,2.54,.19,dark);
    for(const t of sides) block(s*(w/2-.083),.12,t*z,.196,2.82,.177,dark);
    for(let i=0;i<13;i++) {
      const x=s*(1.86+i*.28);
      const c=tint(0x885e3f,.79+.33*rnd());
      quad(p(x-.133,.47,z+.023),p(x+.133,.47,z+.023),p(x+.133,2.96,z+.023),p(x-.133,2.96,z+.023),c);
    }
    block(s*3.48,.45,z+.074,3.55,.132,.117,dark);
    block(s*3.48,2.54,z+.064,3.55,.14,.11,oak);
    for(const y of [.35,2.19]) block(s*1.22,y,z+.239,.738,.061,.022,iron);
    block(s*.117,1.19,z+.24,.067,.182,.039,iron);
  }
  canopy({p,block},z,1.93,2.681,.88,1.05);
  // Stacked ends of split billets, dark before the lighter end grain.
  surface(17);
  for(const x of [2.03,4.99]) block(x,-.28,z+.164,.103,1.93,.132,dark);
  block(3.51,.05,z+.124,2.92,1.21,.235,dark);
  for(let i=0;i<14;i++) for(let j=0;j<(i<9?7:6);j++) {
    const x=2.19+i*.202,y=.16+j*.196,r=.083+rnd()*.02,t=z+.263+rnd()*.046;
    const pt=(k,back)=>p(x+r*Math.cos(k*TAU/7),y+r*Math.sin(k*TAU/7),back?z+.209:t);
    const c=tint(0xc9965b,.73+.44*rnd());
    for(let k=0;k<7;k++) {
      tri(p(x,y,t),pt(k),pt(k+1),c);
      if(j>=5 || i===0 || i===13) quad(pt(k),pt(k+1),pt(k+1,true),pt(k,true),dark);
    }
  }
  // A slatted air vent on the other side of the doors.
  block(-3.47,1.47,z+.06,1.21,.71,.082,dark);
  for(let i=0;i<6;i++) block(-3.47,1.51+.111*i,z+.126,1.28,.049,.135,oak);
  surface(0);
}

export function parishHouse(f,flank,w,d,shed) {
  const {p,block,bay,roof}=f,z=d/2,h=shed?3:3.93;
  surface(13);
  block(0,-1,0,w+.2,1.46,d+.21,ashlar);
  surface(shed?25:30);
  block(0,.46,0,w,h-.46,d,shed?oak:0xffefd1);
  roof(0,h,0,w+1.02,d+1.02,2.85,w-d,.12,0x725849,false,42);
  block(0,h+2.806,0,w-d+.28,.124,.222,dark);
  for(const s of sides) {
    block(0,h-.226,s*(z+.486),w+1.1,.105,.114,zinc);
    for(let i=0;i<=w;i++) block(i-w/2,h-.332,s*(z+.21),.125,.158,.46,oak);
  }
  if(shed) return woodshed(f,w,d);
  const rnd=randomStream(458);
  for(const x of [-2.91,3.05]) {
    block(x,h,0,.671,3.841,.69,0xa86041);
    for(let j=0;j<6;j++) block(x,6.8+.147*j,0,.682,.018,.7,0xd3b699);
    block(x,7.63,0,.842,.107,.841,0xa35236);
    block(x,7.737,0,.904,.08,.896,ashlar);
    for(const t of sides) {
      ring(...p(x+t*.169,7.81,0),.145,.31,.132,0x8d5038,8);
      ring(...p(x+t*.169,8.12,0),.146,.066,.155,0xc1744b,8);
      ring(...p(x+t*.169,8.186,0),.108,.004,.108,iron,8);
    }
  }
  surface(16);
  block(0,h-.541,0,w+.249,.242,d+.251,chalk);
  block(0,h-.337,0,w+.411,.107,d+.409,sand);
  block(0,.46,0,w+.241,.099,d+.241,sand);
  for(const s of sides) {
    for(const t of sides) {
      block(t*(w/2-.132),.558,s*(z-.118),.43,2.85,.41,chalk);
      block(t*(w/2-.42),.12,s*(z+.238),.099,h-.31,.106,zinc);
      block(t*(w/2-.42),h-.368,s*(z+.337),.136,.151,.357,zinc);
    }
    for(let i=-2;i<=2;i++) {
      const x=i*w*.19;
      if(!i && s===1) continue;
      bay(x,1.05,s*z,1.25,1.61,s,'shutter');
      for(const t of sides) for(const y of [1.31,2.36])
        block(x+t*.817,y,s*(z+.147),.216,.034,.023,iron);
      if(s===1) gardenBoxes(f,x,z+.205,rnd);
    }
    for(const x of [-1.62,1.62]) flank.bay(x,1.05,s*w/2,1.22,1.61,s,'shutter');
  }
  bay(0,.342,z+.112,1.25,2.24,1,'door');
  for(const s of sides) block(s*.715,.34,z+.18,.127,2.37,.165,oak);
  block(0,-.246,z+.238,1.97,.405,.72,ashlar);
  block(0,.159,z+.164,1.76,.183,.42,sand);
  block(.392,1.267,z+.244,.147,.051,.09,gold);
  canopy(f,z,1.44,2.85,.824,1.185);
  block(0,3.02,z+1.217,.061,.38,.045,chalk);
  block(0,3.24,z+1.217,.246,.046,.043,chalk);
  surface(0);
}

// The lower blind light on the west tower becomes a shell-headed niche.
// Its bed stands just beyond the shaft at 17.50, clear of the stair.
export function marianNiche(f) {
  const {p,block}=f, foot=6.02,spring=8.23,r=.96;
  const back=17.515,lip=17.98,blue=0x465964;
  const arch=(i,radius,z)=>p(radius*Math.cos(i*Math.PI/24),spring+radius*Math.sin(i*Math.PI/24),z);
  surface(16);
  // A curved reveal and a fluted half dome, with a continuous roll moulding.
  for(let i=0;i<24;i++) {
    const side=(j,h)=>p(r*Math.cos(j*Math.PI/24),h,lip-(lip-back)*Math.sin(j*Math.PI/24));
    quad(side(i,foot),side(i+1,foot),side(i+1,spring),side(i,spring),blue);
    const shell=(j,t)=>arch(j,r*Math.cos(t),lip-(lip-back)*Math.sin(t));
    for(let k=0;k<6;k++) {
      const a=k*Math.PI/14,b=(k+1)*Math.PI/14;
      quad(shell(i,a),shell(i+1,a),shell(i+1,b),shell(i,b),tint(blue,(i%2?1.08:.96)-.036*k));
    }
    tri(shell(i,6*Math.PI/14),shell(i+1,6*Math.PI/14),p(0,spring,back),blue);
  }
  for(const [a,b,z,c] of [[r,1.03,18.035,chalk],[1.03,1.19,17.975,sand],
    [1.19,1.235,18.03,shadow],[1.235,1.31,18.095,chalk]]) {
    for(const s of sides) block(s*(a+b)/2,foot,(z+17.49)/2,b-a,spring-foot,z-17.49,c);
    for(let i=0;i<24;i++) {
      quad(arch(i,a,z),arch(i,b,z),arch(i+1,b,z),arch(i+1,a,z),c);
      for(const k of [a,b]) {
        const depth=k===r?lip:k===1.31?17.49:k===1.235?18.03:17.975;
        if(z>depth) quad(arch(i,k,depth),arch(i,k,z),arch(i+1,k,z),arch(i+1,k,depth),c);
      }
    }
  }
  for(const s of sides) {
    block(s*1.14,spring-.09,17.81,.46,.124,.65,ashlar);
    block(s*1.14,spring+.034,17.84,.49,.065,.67,chalk);
    block(s*1.12,foot,17.82,.408,.138,.66,ashlar);
  }
  block(0,9.18,17.88,.231,.42,.57,sand);
  block(0,9.56,17.9,.317,.091,.61,chalk);
  // The projecting sill leaves the peak of the IHS pediment exposed.
  for(const [y,w,h,z,d,c] of [[5.781,2.4,.082,17.84,.72,ashlar],
    [5.863,2.61,.096,17.9,.86,sand],[5.959,2.79,.061,17.935,.914,chalk]])
    block(0,y,z,w,h,d,c);
  immaculata(f);
  surface(0);
}
