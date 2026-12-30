// Private fittings at Sarnów. Measurements in the local frame of each piece.
// The small objects are reconstructed at their working height, not enlarged
// for the visitor. Each room is batched with the rest of the north wing.
import {quad,tri,TAU,randomStream,tint} from './mesh.js';

const pair=[-1,1], oak=0x704029, dark=0x41271d, edge=0x996343, gold=0xc89c52;
const ink=0x373034, linen=0xfff3da, paper=0xeadab9, wine=0x702f31, pine=0x254e49;
const porcelain=0xfcf3de, blue=0x355371, silver=0xaea99c;
const {sin,cos,PI}=Math;

// Sweep a turned profile, including concave returns such as the inside of
// a basin. Closing every ring with a disc would fill the bowl.
function turn({p},x,z,y,profile,n=12) {
  let prev;
  for(const [h,r,col] of profile) {
    const row=Array.from({length:n},(_,j)=>p(x+r*cos(TAU*j/n),z+r*sin(TAU*j/n),y+h));
    if(prev) for(let j=0;j<n;j++) {
      const i=(j+1)%n;
      if(!r) tri(prev[j],prev[i],row[i],col);
      else quad(prev[j],prev[i],row[i],row[j],col);
    }
    prev=row;
  }
}
// Bent strip in a vertical plane, for a handle or bail.
function loop({p},x,z,y,w,h,t,c,a=-PI/2,b=PI/2) {
  const v=(i,k,m)=>p(x+(w+k*t)*cos(i),z+m*t,y+(h+k*t)*sin(i));
  for(let i=0;i<12;i++) {
    const l=a+(b-a)*i/12,r=a+(b-a)*(i+1)/12;
    for(const k of pair) {
      quad(v(l,k,-1),v(l,k,1),v(r,k,1),v(r,k,-1),c);
      quad(v(l,-1,k),v(l,1,k),v(r,1,k),v(r,-1,k),c);
    }
  }
}
function bound({B,use},x,z,y,w,d,t,c) {
  use(107);
  for(const h of [y,y+t-.005]) B(x,z,h,w,d,.005,c);
  use(0);
  B(x,z,y+.005,w-.012,d-.009,t-.01,paper);
  B(x,z+d*.5-.004,y,.009+w,.011,t,c);
  for(const i of pair) B(x+w*.4*i,z+d*.5+.002,y+.002,.005,.002,t-.004,gold);
  B(x,z,y+t,w*.42,d*.29,.001,gold);
  B(x,z,y+t+.001,w*.39,d*.265,.001,c);
}
function penwork(f,x,z,h,w,d,n) {
  const {p}=f, rand=randomStream(1885+n);
  for(let j=0;j<n;j++) {
    const v=z+j*d/n;
    for(let i=0;i<5;i++) {
      if(j===n-1 && i>2) break;
      const a=x+i*w/5,b=a+w*(.11+.067*rand()),k=.0017*rand();
      quad(p(a,v,h),p(b,v-k,h),p(b,v-k+.0015,h),p(a,v+.0012,h),0x655340);
    }
  }
}

// XXV. Letters from the Theresianum reappear in a small cupboard.
// Władysław's little drawing is at the foot of the sheet.
export function letterPress(f,w,d) {
  const {B,R,use}=f;
  for(const i of pair) for(const j of pair) R(i*.443,j*.154,0,.035,.06,.047,dark,8);
  B(0,0,.06,w,d,.091,dark);
  B(0,-d/2+.022,.15,w,.044,1.17,dark);
  for(const i of pair) {
    B(i*(w/2-.029),0,.15,.058,d,1.17,oak);
    B(i*(w/2-.025),d/2,.2,.05,.025,1.06,edge);
  }
  for(const h of [.19,.83,1.065,1.3]) B(0,0,h,w-.06,d,.035,oak);
  for(const i of pair) {
    B(i*.227,.006,.223,.446,d,.592,oak);
    B(i*.227,d/2+.015,.285,.364,.029,.469,dark);
    B(i*.227,d/2+.031,.312,.319,.021,.408,edge);
    B(i*.059,d/2+.042,.572,.028,.044,.046,gold);
  }
  B(0,0,1.335,w+.07,d+.048,.043,dark);
  B(0,0,1.378,w+.09,d+.063,.032,edge);
  for(const x of [-.15,.15]) B(x,0,.865,.018,d,.434,oak);
  use(0);
  const rand=randomStream(1878);
  for(const x of [-.3,0,.3]) for(const y of [.866,1.101]) {
    const n=2+Math.floor(rand()*4);
    for(let j=0;j<n;j++) {
      const u=x+rand()*.022, z=.058+rand()*.039;
      B(u,z,y+j*.032,.217,.245,.031,tint(paper,.84+.19*rand()));
      B(u,z,y+j*.032,.035,.249,.032,x===0?pine:wine);
    }
  }
  bound(f,-.269,0,1.41,.305,.354,.066,pine);
  bound(f,-.245,.018,1.478,.255,.346,.039,wine);
  use(0);
  B(.134,.018,1.41,.229,.33,.007,linen);
  penwork(f,.04,-.116,1.418,.195,.139,9);
  for(let j=0;j<7;j++) B(.08+j*.013,.117,1.418,.013,.005+.019*sin(j*.51),.001,0x826d59);
  B(.123,.139,1.418,.152,.002,.001,ink);
  R(.379,.081,1.41,.035,.013,.031,0x8a3426);
  R(.379,.081,1.423,.015,.02,.011,gold);
  R(.379,.081,1.443,.012,.061,.024,dark);
}

// XXXIX. The mounted study and the working tracing have different uses.
// Here the kitchen door opens inwards. The second light is by the stove.
function kitchen(at,tracing) {
  function stroke(x,z,u,v,w=.008,c=ink) {
    const a=Math.atan2(v-z,u-x),dx=-sin(a)*w/2,dz=cos(a)*w/2;
    quad(at(x+dx,z+dz),at(x-dx,z-dz),at(u-dx,v-dz),at(u+dx,v+dz),c);
  }
  const line=(...points)=>points.slice(1).forEach((b,j)=>stroke(...points[j],...b));
  for(const [a,b] of [[.04,.96],[.052,.948]]) line([a,a],[b,a],[b,b],[a,b],[a,a]);
  for(const [a,b,c,d] of [[.18,.22,.18,.8],[.18,.8,.39,.8],[.56,.8,.81,.8],
    [.81,.8,.81,.6],[.81,.44,.81,.22],[.81,.22,.46,.22],[.33,.22,.18,.22]])
    stroke(a,b,c,d,.024,0x594231);
  line([.39,.8],[.56,.8]);line([.81,.44],[.81,.6]);
  line([.33,.22],[.33,.39]);
  for(let j=0;j<10;j++) {
    const point=t=>[.33+.13*cos(t*1.57),.22+.17*sin(t*1.57)];
    stroke(...point(j/10),...point((j+1)/10),.004);
  }
  for(const [a,b,w,d] of [[.63,.64,.154,.13],[.23,.41,.083,.31],[.432,.441,.188,.139]]) {
    line([a,b],[a+w,b],[a+w,b+d],[a,b+d],[a,b]);
    stroke(a,b,a+w,b+d,.003);
  }
  if(tracing) {
    // The poppy-seed line breaks off at the cart gate.
    for(let i=0;i<26;i++) for(const j of pair) {
      const u=.118+i*.0298,v=.134+i*.029;
      if(j>0 || u<.315 || u>.461) stroke(u,.5+j*.37,u+.012,.5+j*.37,.008,wine);
      stroke(.5+j*.393,v,.5+j*.393,v+.011,.008,wine);
    }
  } else {
    for(let i=0;i<12;i++) stroke(.252+.03*i,.11,.252+.03*i,.142,.007);
    stroke(.25,.114,.6,.114);
    for(let i=0;i<11;i++) stroke(.843+i*.009,.4,.843+i*.009,.64,.004,0x93836e);
    stroke(.843,.46,.942,.46);
    for(let i=0;i<3;i++) stroke(.858+i*.032,.47,.858+i*.032,.54,.02,0xada589);
  }
}
export function mountedPlan(f) {
  const {p,B,use}=f;
  B(0,0,1.54,1.33,.061,1.044,dark);
  use(69);
  B(0,.034,1.565,1.28,.015,.994,gold);
  use(0);
  B(0,.046,1.579,1.25,.013,.966,linen);
  B(0,.055,1.663,1.08,.008,.798,paper);
  kitchen((u,v)=>p((u-.5)*1.08,.061,1.663+(1-v)*.798),false);
}
export function fieldDesk(f) {
  const {B,p,R,use}=f;
  use(0);
  B(-.08,.08,.801,.682,.51,.011,0x482223);
  B(-.08,.08,.812,.665,.495,.003,0x824032);
  B(-.071,.06,.815,.451,.326,.004,0xe6d8b6);
  kitchen((u,v)=>p(-.296+.451*u,-.103+.326*v,.820),true);
  // Two fine rules and an ebony dip pen. A shut brass inkwell sits
  // beside the open one, on a single dark stand with a nib rest.
  B(-.062,.287,.815,.625,.038,.013,edge);
  for(let j=0;j<31;j++) B(-.361+j*.02,.277,.829,.0014,j%5?.009:.021,.001,ink);
  B(.199,.075,.815,.009,.202,.009,ink);
  tri(p(.195,.176,.819),p(.203,.176,.819),p(.199,.201,.815),gold);
  B(.03,-.262,.8,.358,.148,.026,dark);
  for(const x of [-.066,.11]) {
    use(69);
    R(x,-.263,.826,.061,.011,.06,gold,8);
    R(x,-.263,.837,.051,.058,.043,0x384644,8);
    R(x,-.263,.895,.032,.02,.029,gold);
    R(x,-.263,.915,.027,.008,.027,x<0?ink:gold);
  }
  bound(f,-.654,.089,.8,.312,.393,.045,0x4f3027);
  bound(f,-.625,.073,.847,.257,.361,.038,pine);
  use(0);
  B(-.64,.264,.86,.022,.082,.002,wine);
  B(-.638,.307,.813,.021,.003,.049,wine);
  B(-.584,-.238,.8,.361,.136,.078,paper);
  B(-.584,-.238,.8,.045,.139,.081,blue);
  // Open notebook to the right of the tracing.
  B(.588,.152,.8,.422,.302,.017,dark);
  for(const i of pair) {
    B(.589+i*.099,.15,.817,.191,.279,.012,linen);
    penwork(f,.589+i*.099-.081,.041,.83,.17,.201,12);
  }
}

function cup(f,x,z,y) {
  turn(f,x,z,y,[[0,.049],[.006,.083,porcelain],[.012,.094,blue],[.015,.091,gold],
    [.01,.052,porcelain],[.01,0,linen]]);
  turn(f,x,z,y+.01,[[0,.032],[.007,.034,blue],[.042,.052,porcelain],[.074,.057,linen],
    [.077,.057,gold],[.077,.054,linen],[.065,.052,porcelain],[.065,0,0x60331e]]);
  loop(f,x+.052,z,y+.053,.026,.021,.004,porcelain);
}
export function coffee(f) {
  const {B,use,p}=f;
  use(69);
  B(-.116,0,.8,.563,.422,.016,silver);
  for(const sign of pair) {
    B(-.116,sign*.209,.816,.557,.008,.015,0x928777);
    B(-.116+sign*.277,0,.816,.009,.415,.016,0x918474);
    const x=-.116+sign*.277;
    for(const j of pair) B(x,j*.055,.829,.011,.012,.029,gold);
    B(x,0,.855,.011,.122,.011,gold);
  }
  use(0);
  cup(f,-.018,.094,.816);
  cup(f,-.29,.061,.816);
  turn(f,-.174,-.101,.816,[[0,.058],[.017,.063,blue],[.052,.079,porcelain],
    [.124,.073,porcelain],[.206,.043,porcelain],[.216,.05,blue],[.22,.052,gold],
    [.242,.025,linen],[.242,0,linen],[.259,.013,gold],[.265,0,gold]],16);
  loop(f,-.23,-.101,.95,.062,.074,.008,porcelain,PI/2,1.5*PI);
  fabric(p,10,9,(u,v)=>{
    const r=.028-.017*v, a=u*TAU;
    return [-.123+.095*v+.008*sin(TAU*v)+r*cos(a),-.101+r*sin(a),.897+.118*v-.029*cos(a)*(1-v)];
  },(_,j)=>j===9?gold:porcelain);
  bound(f,.302,.031,.8,.212,.285,.037,wine);
  B(.31,.171,.828,.119,.084,.002,paper);
}

// A curved French bed end made from matching leaves of walnut veneer.
function bedEnd(f,z,foot) {
  const {B,p,use}=f, sign=foot?-1:1;
  const arch=x=>(foot?.755:1.415)+(foot?.079:.241)*(.5+.5*cos(x*5));
  const at=(x,h,k)=>p(x,z+k*sign,h);
  for(let j=0;j<22;j++) {
    const a=(j-11)*.057,b=a+.057;
    const y=arch(a),v=arch(b);
    for(const i of pair) {
      const panel=(l,r,u,t,k,c)=>quad(at(a,l,k*i),at(b,r,k*i),at(b,t,k*i),at(a,u,k*i),c);
      panel(.23,.23,y,v,.035,oak);
      panel(y-.065,v-.065,y,v,.044,dark);
      panel(y-.078,v-.078,y-.066,v-.066,.046,gold);
      if(j>1 && j<20) {
        panel(.382,.382,y-.107,v-.107,.04,edge);
        panel(.402,.402,y-.129,v-.129,.042,tint(oak,1.09+.04*cos(j*3)));
      }
    }
    quad(at(a,y,-.044),at(b,v,-.044),at(b,v,.044),at(a,y,.044),edge);
  }
  for(const i of pair) {
    const x=.638*i;
    use(61);
    B(x,z,.216,.089,.088,arch(.62)-.17,dark);
    B(x,z+.046,.31,.045,.01,arch(.62)-.33,edge);
    turn(f,x,z,0,[[0,.041],[.04,.049,dark],[.151,.025,oak],[.193,.046,edge],[.23,.052,dark]]);
    turn(f,x,z,arch(.62)+.039,[[0,.061],[.03,.061,edge],[.052,.033,dark],[.074,.029,gold],
      [.12,.054,oak],[.158,.038,edge],[.182,0,gold]]);
  }
}
// Cloth patches carry the folds over the edge of the mattress. A fine
// cord follows the scalloped edge of the quilt and the rolled pillow.
function fabric(p,m,n,point,colour) {
  let last;
  for(let j=0;j<=n;j++) {
    const row=Array.from({length:m+1},(_,i)=>p(...point(i/m,j/n)));
    if(last) for(let i=0;i<m;i++) quad(last[i],last[i+1],row[i+1],row[i],colour(i,j));
    last=row;
  }
}
export function bed(f) {
  const {B,p,use}=f;
  bedEnd(f,-1.038,false);
  bedEnd(f,1.038,true);
  for(const i of pair) {
    B(.631*i,0,.233,.058,2.02,.155,oak);
    B(.657*i,0,.26,.016,2.03,.015,edge);
  }
  B(0,0,.329,1.279,2.01,.078,dark);
  use(0);
  B(0,0,.407,1.284,1.97,.18,linen);
  B(0,0,.541,1.29,1.974,.013,paper);
  B(0,-.705,.585,1.29,.59,.054,linen);
  // Bolster, pillow and pillowcase hems.
  for(const [z,y,w,b,h] of [[-.844,.741,1.19,.16,.13],[-.642,.717,1.08,.254,.126]]) {
    fabric(p,18,16,(u,v)=>{
      const a=TAU*v, taper=Math.pow(sin(PI*u),.27);
      return [(u-.5)*w,z+cos(a)*b*taper,y+sin(a)*h*taper+taper*(.006*sin(29*u+a)-.035*cos(a))];
    },i=>i===1||i===16?0xe5d6b9:linen);
  }
  use(107);
  const quilt=(u,v)=>{
    const x=u*2-1, k=Math.max(0,Math.abs(x)*1.42-1);
    const z=-.425+v*1.409;
    const fold=.023*sin(z*25+2*x)+.011*cos(z*39+x*4);
    return [x*.92-Math.sign(x)*k*(.56-fold*2.2),z,
      .712-.07*x*x-.334*k/.42+.018*cos(z*17+x)+.007*sin(31*x+z*8)];
  };
  fabric(p,36,26,quilt,(i,j)=>{
    if(i===1||i===34||j===24||j===4) return 0xc0a06a;
    if(i<3||i>32||j>22||j<5) return 0x2d504b;
    return tint(0x456d62,(i+j)%2?.96:1.04);
  });
  // Turned-back sheet, slight crease along the fold.
  use(0);
  fabric(p,36,6,(u,v)=>{
    const [x,z,h]=quilt(u,v*.183);
    return [x*1.013,z+.016*sin(10*u),h+.045+.019*cos(v*TAU)];
  },(_,j)=>j===5?paper:linen);
  // A folded striped rug at the foot.
  fabric(p,36,12,(u,v)=>{
    const [x,z,h]=quilt(u,.78+v*.192);
    return [x*1.015,z,h+.031+.008*cos(v*8)];
  },(_,j)=>[1,10].includes(j)?0xc59963:j%3?0x813f37:0x5d2b2b);
  // A small hanging crucifix fixed to the crest of the headboard.
  use(61);
  B(0,-.988,1.113,.046,.03,.456,dark);
  B(0,-.988,1.423,.288,.034,.043,dark);
  use(69);
  B(0,-.965,1.19,.014,.018,.266,gold);
  B(0,-.965,1.435,.26,.016,.017,gold);
  B(0,-.965,1.478,.067,.013,.032,gold);
}
export function bedside(f) {
  const {B,R,use}=f;
  bound(f,.163,.069,.8,.156,.228,.042,0x362522);
  use(69);
  B(.163,.069,.845,.007,.089,.003,gold);
  B(.163,.05,.846,.049,.007,.003,gold);
  B(.143,.203,.821,.016,.063,.003,wine);
  // A little chain lying in unequal loops beside the watch.
  R(.203,-.139,.8,.032,.012,.032,gold,18);
  R(.203,-.139,.812,.028,.003,.028,porcelain,18);
  B(.203,-.145,.816,.002,.017,.001,dark);
  B(.21,-.139,.816,.017,.002,.001,dark);
  for(let j=0;j<24;j++) R(.235+j*.004,-.139+.054*sin(j*.31),.8,.003,.003,.003,gold,5);
}
export function brushes(f) {
  lookingGlass(f);
  const {B,p,use,R}=f;
  for(let j=0;j<3;j++) {
    const y=.8+j*.072;
    use(0);
    B(-.365,-.019,y,.454,.377,.068,j===1?0xe4d9be:linen);
    B(-.365,.17,y+.043,.446,.005,.007,0xa0a2a0);
    B(-.365,.005,y+.068,.119,.326,.004,paper);
  }
  // A detachable collar standing open on the top shirt.
  for(let i=0;i<18;i++) {
    const v=(j,y)=>p(-.365+.094*cos(j*.302-1.14),.101*sin(j*.302-1.14),1.016+y);
    quad(v(i,0),v(i+1,0),v(i+1,.047),v(i,.047),porcelain);
  }
  // Two matching ivory-backed brushes. The tufts follow an oval setting.
  for(const x of [.012,.159]) {
    use(0);
    for(let i=-3;i<=3;i++) for(let j=-5;j<=5;j++) if(i*i/12+j*j/30<1)
      B(x+i*.011,.091+.013*j,.8,.009,.011,.029,0x503d31);
    for(let j=0;j<18;j++) {
      const v=(k,y,r)=>p(x+.047*r*cos(k*TAU/18),.091+.083*r*sin(k*TAU/18),y);
      quad(v(j,.828,1),v(j+1,.828,1),v(j+1,.845,.91),v(j,.845,.91),0xe7d8b6);
      tri(v(j,.845,.91),v(j+1,.845,.91),p(x,.091,.851),porcelain);
    }
    B(x,-.061,.831,.026,.174,.014,porcelain);
    R(x,-.146,.831,.017,.015,.017,porcelain);
  }
  for(const [x,z,h,r,c] of [[.394,-.121,.151,.044,pine],[.527,-.097,.103,.034,blue],[.446,.122,.04,.062,linen]]) {
    turn(f,x,z,.80,[[0,r],[.76*h,r,c],[h,.55*r,c],[h+.014,.55*r,gold],[h+.029,.39*r,c],[h+.03,0,gold]]);
  }
  B(.18,.226,.801,.212,.027,.014,0x39271f);
  for(let i=0;i<26;i++) B(.083+i*.0077,.25,.801,.003,.034,.01,dark);
}
export function washstand(f,w,d) {
  const {B,R,use}=f;
  for(const i of pair) for(const j of pair) {
    const x=i*(w/2-.062),z=j*(d/2-.062);
    turn(f,x,z,0,[[0,.032],[.041,.046,dark],[.102,.029,oak],[.46,.022,edge],
      [.528,.041,oak],[.58,.027,dark],[.621,.039,edge],[.735,.036,oak]]);
  }
  B(0,0,.103,w-.09,d-.081,.025,oak);
  B(0,0,.652,w-.083,d-.085,.109,oak);
  use(0);
  B(0,0,.761,w,d,.039,linen);
  B(0,-d/2+.017,.8,w,.034,.162,paper);
  B(0,-d/2+.017,.962,w,.036,.015,blue);
  turn(f,-.116,.028,.8,[[0,.113],[.035,.128,blue],[.134,.214,porcelain],[.146,.227,blue],
    [.155,.228,gold],[.156,.205,porcelain],[.082,.154,0xd9d5be],[.08,0,0xa0b8b9]],20);
  turn(f,.321,-.042,.8,[[0,.081],[.016,.088,blue],[.111,.117,porcelain],[.157,.109,porcelain],
    [.193,.092,blue],[.243,.061,porcelain],[.32,.067,porcelain],[.338,.08,blue],[.338,.071,gold],[.284,.057,0x686357]],16);
  loop(f,.411,-.042,1.013,.072,.091,.012,porcelain);
  R(-.506,-.093,.8,.052,.014,.051,blue);
  R(-.506,-.093,.814,.045,.053,.053,porcelain);
  R(-.506,-.093,.867,.052,.009,.049,blue);
  R(-.506,-.093,.876,.014,.023,.012,gold);
  // A towel drapes over the front rail. The stripes continue over the fold.
  B(0,d/2+.025,.611,1.08,.026,.023,oak);
  for(const i of pair) B(i*.52,d/2-.015,.607,.033,.154,.034,oak);
  for(const i of pair) fabric(f.p,10,13,(u,v)=>[-.441+.323*u,d/2+.025+i*(.018+.011*sin(18*u)),.638-(i<0?.36:.443)*v+.008*sin(u*10)*v],
    (_,j)=>j===10||j===12?blue:linen);
  B(-.28,d/2+.025,.637,.327,.055,.01,linen);
}

// The childhood gun is put away in its case on top of the clothes press.
export function travellingCase(f) {
  const {B,use}=f;
  use(107);
  B(0,0,2.24,1.247,.36,.148,0x673d29);
  B(0,0,2.388,1.255,.367,.017,dark);
  B(0,0,2.405,1.249,.362,.048,0x744531);
  for(const i of pair) {
    B(i*.403,0,2.24,.054,.375,.22,dark);
    B(i*.403,.191,2.347,.058,.012,.066,gold);
    B(i*.403,.198,2.359,.035,.006,.04,dark);
    B(i*.601,.17,2.24,.053,.038,.054,gold);
    B(i*.112,.201,2.339,.022,.047,.034,gold);
  }
  B(0,.22,2.34,.226,.031,.031,dark);
}

// A loose cushion and a checked wool rug over the nearer arm of the settee.
export function settee({p,use}) {
  use(107);
  fabric(p,18,14,(u,v)=>{
    const a=v*TAU, r=Math.pow(Math.max(0,sin(u*PI)),.36);
    return [-.562+.469*u-.047*r*cos(a),-.064+.113*r*sin(a)-.09*r*cos(a),
      .751+.226*r*cos(a)+.045*u+.014*sin(27*u)*r];
  },(i,j)=>i===1||i===16||j===7||j===14?0x9d886a:0x714642);
  const path=[[.388,.548],[.429,.56],[.62,.576],[.732,.613],[.834,.729],[.9,.748],[.969,.733],
    [.994,.691],[1,.621],[1,.555],[1,.48],[1,.397],[1,.345],[1,.319],[1,.287],[1,.241]];
  fabric(p,22,path.length-1,(u,v)=>{
    const [x,y]=path[Math.round(v*(path.length-1))],k=.012*sin(26*u+v*2)+.006*cos(43*u);
    return [x+k*v,-.181+.52*u+.021*sin(v*6),y+.011+k*(1-v)-.019*u*v];
  },(i,j)=>[2,4,17,19].includes(i)||[2,11,13].includes(j)?0xb19b74:
    tint(0x5e6f75,(i%5===1?.77:1)*(j%5===0?.76:1)));
  for(let j=0;j<23;j++) {
    const z=-.185+.023*j,y=.255-.019*j/22;
    quad(p(1,z,y),p(1,z+.012,y),p(1.006,z+.014,y-.059),p(1.006,z+.005,y-.059),paper);
  }
}

// A low-contrast repeating field, with a double guard stripe and fringe.
// Use flat faces throughout so these small patterns cost no extra textures.
export function carpet({p,use},w,d,c) {
  use(122);
  const a=w/2,b=d/2,k=Math.min(a,b)*.23;
  const weft=c===0x3e5263?0x775646:0x644342;
  for(const [i,col] of [dark,0xb79c6f,weft,0xc59b6a,0x233841,0xc59b6a,weft,0xb79c6f,c].entries()) {
    const t=[0,.06,.12,.20,.24,.75,.79,.89,1][i]*k;
    const x=a-t,z=b-t,h=.004+i*.0014;
    quad(p(-x,-z,h),p(x,-z,h),p(x,z,h),p(-x,z,h),col);
  }
  function diamond(x,z,r,t,h,col) {
    quad(p(x-r,z,h),p(x,z-t,h),p(x+r,z,h),p(x,z+t,h),col);
  }
  for(const sign of pair) {
    for(const [x,z] of [[a,0],[0,b]]) {
      const n=Math.round((x+z-.5*k)/(.37*k));
      for(let j=0;j<n;j++) {
        const t=(x+z-.5*k)*(2*j/n-1);
        const u=x?t:sign*(a-k*.5),v=z?t:sign*(b-k*.5);
        diamond(u,v,.177*k,.177*k,.012,j%2?0xb48159:0xd5bb89);
        diamond(u,v,.097*k,.097*k,.013,j%2?c:weft);
      }
    }
    for(let j=0;j<65;j++) {
      const x=(j-32)*w/66,z=b*sign,t=z+sign*(.042+.012*sin(13*j));
      quad(p(x,z,.004),p(x+.022,z,.004),p(x+.027,t,.003),p(x+.006,t,.003),0xb8a57f);
    }
  }
  const nx=Math.round((a-k)/.30),nz=Math.round((b-k)/.30);
  for(let i=-nx;i<=nx;i++) for(let j=-nz;j<=nz;j++) {
    const x=i*(a-k)/(nx+.65),z=j*(b-k)/(nz+.65);
    if((i+j)%2) {
      diamond(x,z,.034,.052,.017,0x958469);
      continue;
    }
    diamond(x,z,.12,.129,.017,0x987f62);
    diamond(x,z,.095,.105,.018,weft);
    for(const sign of pair) {
      diamond(x+.062*sign,z,.046,.03,.019,0x967559);
      diamond(x,z+.062*sign,.03,.046,.019,0x9b8564);
    }
    diamond(x,z,.049,.056,.02,0x213e40);
  }
}

// An octavo lies open by the stove. Gather the leaves towards the gutter.
export function reading(f) {
  const {p,B,use}=f;
  use(107);
  B(-.128,.075,.8,.456,.308,.013,wine);
  use(0);
  for(const i of pair) {
    const page=(u,v,h)=>p(-.128+i*(.004+u*.213),v*.292-.071,.826+.037*sin(u*PI*.72)+h);
    for(let j=0;j<12;j++) {
      const a=j/12,b=(j+1)/12;
      quad(page(a,0,0),page(a,1,0),page(b,1,0),page(b,0,0),linen);
      for(const v of [0,1]) quad(page(a,v,0),page(b,v,0),page(b,v,-.012),page(a,v,-.012),paper);
      if(j>0 && j<11) for(let line=0;line<21;line++) {
        if(line===20 && j>6) break;
        const y=.127+line*.035;
        quad(page(a,y,.001),page(b-.004,y,.001),page(b-.004,y+.006,.001),page(a,y+.006,.001),0x756459);
      }
    }
    quad(page(1,0,0),page(1,1,0),page(1,1,-.012),page(1,0,-.012),paper);
    // Two leaves caught together under his thumb (XXV).
    if(i===1) for(const h of [.002,.004])
      tri(page(.99,.17,h),page(.77,.01,h),page(.775,.172,h+.012),h===.002?0xb9a789:paper);
  }
  B(-.127,.204,.827,.016,.219,.003,wine);
  B(-.127,.313,.737,.016,.005,.092,wine);
}

// Braided bell-pull on the wall beside the reading chair.
export function pull(f) {
  const {use,B}=f;
  use(69);
  B(.645,.032,2.33,.105,.066,.114,gold);
  B(.645,.063,1.12,.024,.022,1.248,wine);
  B(.645,.075,1.12,.005,.004,1.248,gold);
  turn(f,.645,.065,.89,[[0,.054],[.13,.026,wine],[.144,.04,gold],[.172,.026,gold],[.2,.035,wine],[.24,.019,gold]]);
}

// A small pivoted dressing glass on turned uprights. The silvering is
// represented by cool bands of light, as on the other palace mirrors.
function lookingGlass(f) {
  const {p,B,use}=f;
  use(61);
  B(.059,-.258,.8,.786,.098,.033,dark);
  for(const i of pair) {
    const x=.059+i*.355;
    turn(f,x,-.255,.833,[[0,.024],[.047,.032,edge],[.112,.016,oak],[.473,.021,oak],
      [.49,.028,edge],[.563,.022,dark],[.58,.028,gold],[.592,.015,dark],[.632,.028,oak],[.654,0,gold]]);
    B(x-.024*i,-.255,1.34,.102,.02,.023,gold);
  }
  use(0);
  const rim=(j,r,h)=>{
    const a=j*TAU/32,y=.458*r*sin(a);
    return p(.059+.317*r*cos(a),-.255-.067*y+h,1.353+y);
  };
  for(let i=0;i<32;i++) {
    for(const [a,b,z,t,c] of [[1,1,-.025,.012,dark],[1,.965,.012,.029,edge],
        [.965,.931,.029,.03,oak],[.931,.903,.03,.024,gold],[.903,.877,.024,.018,dark]]) {
      quad(rim(i,a,z),rim(i+1,a,z),rim(i+1,b,t),rim(i,b,t),c);
    }
    const gleam=j=>tint(0x93a8a8,1+.11*sin(j*TAU/32)+.04*cos(j*TAU/16));
    tri(rim(i,.877,.018),rim(i+1,.877,.018),rim(0,0,.018),gleam(i),gleam(i+1),0xa7b7b5);
  }
}

// The soft leather slippers rest on the edge of the carpet.
export function slippers({p,use}) {
  use(107);
  for(const i of pair) {
    const v=(j,h,r)=>{
      const a=TAU*j/20,x=.143*cos(a),z=.053*sin(a)*(1+.21*cos(a));
      return p(.861-x*r,.127+.075*i+z*r+i*x*.15,h+.016);
    };
    for(let j=0;j<20;j++) {
      quad(v(j,0,1),v(j+1,0,1),v(j+1,.019,1),v(j,.019,1),dark);
      tri(v(j,.019,1),v(j+1,.019,1),v(0,.022,0),0xaf7851);
    }
    for(let j=-5;j<5;j++) {
      const toe=(k,h)=>p(.859,.127+.075*i+.052*sin(k*PI/10),.037+h*cos(k*PI/10));
      quad(v(j,.019,1),v(j+1,.019,1),toe(j+1,.07),toe(j,.07),0x5b3323);
      quad(toe(j,.07),toe(j+1,.07),toe(j+1,.061),toe(j,.061),0x986e43);
    }
  }
}
