import {drop,textile} from './looms.js';
import {cover} from './upholstery.js';
import {glaze,mirror,glass as cutGlass,linenWeave,quilted,carpetPile} from './jozefLight.js';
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
function turn({p},x,z,y,profile,n=10) {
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
export function bound({B,use},x,z,y,w,d,t,c) {
  use(107);
  for(const h of [y,y+t-.005]) B(x,z,h,w,d,.005,c);
  use(0);
  B(x,z,y+.005,w-.012,d-.009,t-.01,paper);
  B(x,z+d*.5-.004,y,.009+w,.011,t,c);
  for(const i of pair) B(x+w*.4*i,z+d*.5+.002,y+.002,.005,.002,t-.004,gold);
  B(x,z,y+t,w*.42,d*.29,.001,gold);
  B(x,z,y+t+.001,w*.39,d*.265,.001,c);
}
export function penwork(f,x,z,h,w,d,n) {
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
  // A pair of dividers, open to a short span beside the kitchen tracing.
  for(const side of pair) {
    const leg=(t,w,h)=>p(.321+side*.069*t+w,-.256+.199*t,h);
    quad(leg(0,-.009,.808),leg(0,.009,.808),leg(.72,.005,.806),leg(.72,-.005,.806),0xab803b);
    quad(leg(0,-.003,.809),leg(0,.002,.809),leg(.72,.001,.807),leg(.72,-.002,.807),gold);
    tri(leg(.72,-.005,.806),leg(.72,.005,.806),leg(1,0,.801),silver);
  }
  R(.321,-.256,.8,.017,.014,.017,gold,12);
  R(.321,-.256,.814,.007,.003,.007,ink,8);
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

export function cup(f,x,z,y) {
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
  use(glaze);
  cup(f,-.018,.094,.816);
  cup(f,-.29,.061,.816);
  turn(f,-.174,-.101,.816,[[0,.058],[.017,.063,blue],[.052,.079,porcelain],
    [.124,.073,porcelain],[.206,.043,porcelain],[.216,.05,blue],[.22,.052,gold],
    [.242,.025,linen],[.242,.008,linen],[.259,.013,gold],[.265,0,gold]],16);
  loop(f,-.23,-.101,.95,.062,.074,.008,porcelain,PI/2,1.5*PI);
  fabric(p,10,9,(u,v)=>{
    const r=.028-.017*v, a=u*TAU;
    return [-.123+.095*v+.008*sin(TAU*v)+r*cos(a),-.101+r*sin(a),.897+.118*v-.029*cos(a)*(1-v)];
  },(_,j)=>j===8?gold:porcelain);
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
  // Piped ticking bulges slightly between the lower and upper seams.
  use(linenWeave);
  B(0,0,.407,1.265,1.97,.18,linen);
  B(0,-.705,.585,1.26,.59,.036,linen);
  for(const s of pair) {
    const seam=[[.406,.624],[.428,.637],[.438,.643],[.445,.638],
      [.521,.644],[.556,.637],[.565,.644],[.573,.637],[.613,.632],[.621,.608]];
    fabric(p,14,seam.length-1,(u,v)=>{
      const [h,x]=seam[Math.round(v*(seam.length-1))];
      return [s*(x+.003*cos(37*u)),1.97*(u-.5),h+.002*sin(23*u)];
    },(_,j)=>j===2||j===6?0xb7ac94:tint(linen,j<3?.82:.95));
  }
  // The bolster supports a second, softer pillow. Its four corners
  // keep the outline of the case while the filling falls into the centre.
  for(const [z,y,w,b,h] of [[-.856,.713,1.165,.132,.146],[-.623,.726,1.13,.21,.152]]) {
    const casing=(u,v)=>{
      const a=TAU*v,k=2*u-1,t=.135+.865*Math.pow(Math.max(0,1-k*k),.39);
      const wrinkle=.013*cos(32*u+sin(a*3))+.006*sin(61*u+5*a);
      return [k*(w/2-.013*sin(a)),z+b*cos(a)*(.85+.15*t),
        y+h*sin(a)*t-.048*cos(a)+wrinkle*(.32+.68*k*k)-.022*t*t*sin(a)-.046*k*k];
    };
    fabric(p,20,16,casing,(i,j)=>i===1||i===18?0xd6ceb7:j===9||j===16?0xcdbca1:j<9?linen:0xc9baa1);
    for(const side of pair) for(let j=0;j<16;j++) {
      const rim=i=>p(...casing(side<0?0:1,i/16));
      tri(rim(j),rim(j+1),p(side*(w/2-.007),z,y-.046),0xded0b3);
    }
  }
  use(quilted);
  const quilt=(u,v)=>{
    const x=u*2-1, k=Math.max(0,Math.abs(x)*1.42-1);
    const z=-.425+v*1.409;
    const fold=.023*sin(z*25+2*x)+.011*cos(z*39+x*4);
    return [x*.92-Math.sign(x)*k*(.56-fold*2.2),z,
      .712-.07*x*x-.334*k/.42+.014*cos(z*17+x)+.007*sin(31*x+z*8)+.014*sin(17*x+5*z)*cos(9*z-2*x)];
  };
  fabric(p,36,26,quilt,(i,j)=>{
    if(i===1||i===34||j===24||j===4) return 0xc0a06a;
    if(i<3||i>32||j>22||j<5) return 0x2d504b;
    return tint(0x49685c,.99+.025*sin(.78*i+.28*j));
  });
  // Turned-back sheet, slight crease along the fold.
  use(linenWeave);
  fabric(p,36,6,(u,v)=>{
    const [x,z,h]=quilt(u,v*.183);
    return [x*1.013,z+.016*sin(10*u),h+.045+.019*cos(v*TAU)];
  },(_,j)=>j===5?paper:linen);
  // The upper fold returns to the quilt instead of ending in mid-air.
  fabric(p,36,3,(u,v)=>{
    const [x,z,h]=quilt(u,0);
    return [x*(1+.013*v),z+.016*v*sin(10*u)-.021*sin(v*PI),h+.064*v];
  },(_,j)=>j===1?paper:linen);
  // A folded striped rug at the foot.
  use(122);
  fabric(p,36,12,(u,v)=>{
    const [x,z,h]=quilt(u,.78+v*.192);
    return [x*1.015,z,h+.031+.008*cos(v*8)];
  },(_,j)=>[1,10].includes(j)?0x9e815f:j%3?0x663d38:0x523133);
  // Short tassels along the selvage hang clear of the lower hem.
  for(const side of pair) for(let j=0;j<17;j++) {
    const fringe=(u,t)=>{
      const [x,z,h]=quilt(side<0?0:1,.78+.0113*(u+j));
      return p(x*1.016+.006*t*side,z+.007*t*sin(j),h+.023-t*(.039+.011*cos(j*3)));
    };
    quad(fringe(0,0),fringe(.65,0),fringe(.58,1),fringe(.21,1),j%3?0x886456:0xb99769);
  }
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
  const {B,R,use,p}=f;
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
  for(let j=0;j<36;j++) {
    const link=(i,w)=>p(.235+i*.00275,-.139+.054*sin(i*.208)+w,.802);
    quad(link(j,-.002),link(j,.002),link(j+1,.002),link(j+1,-.002),j%2?gold:edge);
  }
}
// Graduated drawers, cross-banded fronts and hinged brass bails.
export function commode(f,w,d) {
  const {p,B,use}=f,front=d/2,brass=0xaa864e;
  use(61);
  for(const s of pair) for(const k of pair)
    turn(f,s*(w/2-.085),k*(front-.076),0,[[0,.04],[.021,.047,edge],[.054,.057,oak],[.086,.036,dark]],8);
  B(0,0,.078,w,d,.05,dark);
  B(0,0,.128,w-.022,d-.034,.589,oak);
  B(0,0,.716,w,d,.024,dark);
  B(0,0,.74,w+.022,d+.014,.017,edge);
  B(0,0,.757,w+.038,d+.024,.043,oak);
  for(const s of pair) {
    B(s*(w/2-.042),front-.009,.128,.053,.034,.586,dark);
    B(s*(w/2-.042),front+.01,.133,.032,.011,.575,edge);
  }
  const z=front+.018;
  for(const [y,h,n] of [[.132,.215,1],[.35,.196,1],[.549,.165,2]]) {
    const span=(w-.151)/n;
    for(let i=0;i<n;i++) {
      const x=(i+.5-n/2)*span;
      use(61);
      B(x,front-.007,y,span-.005,.035,h-.005,dark);
      B(x,front+.008,y+.009,span-.02,.018,h-.026,edge);
      B(x,z,y+.014,span-.032,.006,h-.036,oak);
      const pivot=y+h*.6;
      use(69);
      B(x,z+.007,pivot,.022,.006,.031,brass);
      B(x,z+.011,pivot+.004,.007,.004,.016,ink);
      for(const side of pair) {
        const u=x+side*span*.281;
        const bail=(a,r)=>p(u+.065*r*cos(a),z+.016+.024*sin(a),pivot-.052*r*sin(a));
        for(const sign of pair) B(u+sign*.065,z+.012,pivot-.012,.023,.017,.026,brass);
        for(let j=0;j<8;j++) {
          const a=j*PI/8,b=a+PI/8;
          quad(bail(a,.91),bail(a,1.09),bail(b,1.09),bail(b,.91),j>4?brass:gold);
        }
      }
    }
  }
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
      for(const side of pair) {
        const t=(a,h)=>p(x+.011*i+a,.091+.013*j+side*a,h);
        quad(t(-.005,.8),t(.005,.8),t(.004,.829),t(-.004,.829),side<0?0x503d31:0x352920);
      }
    for(let j=0;j<18;j++) {
      const v=(k,y,r)=>p(x+.047*r*cos(k*TAU/18),.091+.083*r*sin(k*TAU/18),y);
      quad(v(j,.828,1),v(j+1,.828,1),v(j+1,.845,.91),v(j,.845,.91),0xe7d8b6);
      tri(v(j,.845,.91),v(j+1,.845,.91),p(x,.091,.851),porcelain);
    }
    use(glaze);
    B(x,-.061,.831,.026,.174,.014,porcelain);
    R(x,-.146,.831,.017,.015,.017,porcelain);
  }
  use(cutGlass);
  for(const [x,z,h,r,c] of [[.394,-.121,.151,.044,pine],[.527,-.097,.103,.034,blue],[.446,.122,.04,.062,linen]]) {
    turn(f,x,z,.80,[[0,r],[.76*h,r,c],[h,.55*r,c],[h+.014,.55*r,gold],[h+.029,.39*r,c],[h+.03,0,gold]]);
  }
  use(61);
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
  use(glaze);
  turn(f,-.116,.028,.8,[[0,.113],[.035,.128,blue],[.134,.214,porcelain],[.146,.227,blue],
    [.155,.228,gold],[.156,.205,porcelain],[.082,.154,0xd9d5be],[.08,0,0xa0b8b9]],20);
  // Fluted ewer. Pull one side of the pouring lip out of the neck
  // and carry the narrow cobalt line back around the inner wall.
  const ewer=[[0,.08,blue],[.016,.088,blue],[.026,.078,porcelain],
    [.071,.108,porcelain],[.112,.119,porcelain],[.151,.115,linen],
    [.187,.10,porcelain],[.194,.097,blue],[.20,.091,porcelain],
    [.212,.079,porcelain],[.256,.056,porcelain],[.288,.058,linen],
    [.315,.065,porcelain],[.337,.081,blue],[.341,.082,gold],
    [.341,.074,linen],[.314,.059,porcelain],[.281,.049,0x756d5c],[.28,0,0x443b32]];
  const spout=(i,j)=>{
    const [h,r]=ewer[j],a=i*TAU/32;
    const lip=Math.pow(Math.max(0,-cos(a)),10)*Math.max(0,(h-.271)/.07);
    const rib=j>=3&&j<7?.003*cos(16*a):0;
    return [.321+(r+rib)*cos(a)-.039*lip,-.042+(r+rib)*sin(a),.8+h+.026*lip];
  };
  fabric(f.p,32,ewer.length-2,(u,v)=>spout(u*32,Math.round(v*(ewer.length-2))),(_,j)=>ewer[j][2]);
  for(let i=0;i<32;i++)
    tri(f.p(...spout(i,17)),f.p(...spout(i+1,17)),f.p(.321,-.042,1.08),0x443b32);
  loop(f,.397,-.042,1.013,.086,.091,.012,porcelain);
  // Small sprays of cornflowers, painted just below the neck.
  for(let i=0;i<8;i++) {
    const stem=(x,y)=>{
      const a=TAU*i/8+x;
      const r=.117-.38*(y-.151);
      return f.p(.321+r*cos(a),-.042+r*sin(a),.8+y);
    };
    for(let j=0;j<6;j++) {
      const petal=(a,r)=>stem(r*cos(a),.171+.115*r*sin(a));
      quad(stem(0,.171),petal(j*PI/3-.43,.062),petal(j*PI/3,.113),petal(j*PI/3+.43,.062),blue);
    }
  }
  R(-.506,-.093,.8,.052,.014,.051,blue);
  R(-.506,-.093,.814,.045,.053,.053,porcelain);
  R(-.506,-.093,.867,.052,.009,.049,blue);
  R(-.506,-.093,.876,.014,.023,.012,gold);
  // A towel drapes over the front rail. The stripes continue over the fold.
  use(61);
  B(0,d/2+.025,.611,1.08,.026,.023,oak);
  for(const i of pair) B(i*.52,d/2-.015,.607,.033,.154,.034,oak);
  use(linenWeave);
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

// The drawing-room suite shares one pattern. The fronts of the arms
// curl into scrolls. The upholstered back is pulled over staggered buttons.
export function fauteuil(f,w,d,c,covering=f.covering??'velvet') {
  const cloth=cover(f.covering??(typeof covering==='string'?covering:'velvet'),f.p);
  const {B,p,use}=f, a=w/2,b=d/2,wide=w>1;
  const dye=tint(c,1.13),welt=tint(dye,.63),cord=tint(dye,1.29);
  use(61);
  B(0,0,.327,w-.04,d-.05,.086,oak);
  B(0,b-.021,.348,w-.095,.014,.014,edge);
  for(const s of pair) {
    const x=s*(a-.058);
    for(const z of [b-.065,.066-b]) {
      use(69);
      turn(f,x,z,0,[[0,.021],[.035,.031,0x84603b],[.052,.025,gold]],7);
      use(61);
      turn(f,x,z,.052,[[0,.025],[.023,.032,dark],[.184,.022,oak],[.213,.041,edge],
        [.24,.033,dark],[.268,.046,oak],[.292,.043,edge]],6);
    }
    B(x,.064-b,.39,.066,.089,.494,oak);
    // A curved arm drawn through transverse sections. The end grain
    // follows the volute around its small turned boss.
    const sweep=[[.105-b,.653],[.226-b,.632],[.018,.624],[b-.18,.647],
      [b-.092,.681],[b-.052,.668],[b-.037,.633],[b-.048,.601],[b-.077,.584],
      [b-.114,.587],[b-.138,.612],[b-.123,.642],[b-.096,.632]];
    const profile=(j,side,k)=>{
      const [z,y]=sweep[j],prev=sweep[Math.max(0,j-1)],next=sweep[Math.min(j+1,sweep.length-1)];
      const dy=next[1]-prev[1],dz=next[0]-prev[0],r=(j<6?.026:.019)/Math.hypot(dy,dz);
      return p(x+side*.038,z-k*r*dy,y+k*r*dz);
    };
    for(let j=1;j<sweep.length;j++) {
      for(const q of pair) {
        quad(profile(j-1,q,-1),profile(j,q,-1),profile(j,q,1),profile(j-1,q,1),oak);
        quad(profile(j-1,-1,q),profile(j-1,1,q),profile(j,1,q),profile(j,-1,q),q>0?edge:dark);
      }
    }
    for(const s of pair) {
      const boss=(j,r)=>p(x+s*.04,b-.09+r*cos(j*PI/6),.634+r*sin(j*PI/6));
      for(let j=0;j<12;j++) tri(boss(j,.027),boss(j+1,.027),boss(j,0),edge);
    }
    turn(f,x,b-.098,.404,[[0,.039],[.025,.041,dark],[.062,.03,edge],[.135,.019,oak],
      [.164,.034,edge],[.184,.037,dark]],8);
    use(cloth);
    const armPad=(u,v)=>{
      const k=sin(v*PI),r=.041*(.77+.23*k);
      return [x+r*cos(u*PI),.142-b+v*(d-.311),.675-.024*k+r*sin(u*PI)+.024*v*v];
    };
    fabric(p,6,6,armPad,(i,j)=>j===1||j===6?welt:dye);
    for(const v of [0,1]) for(let i=0;i<6;i++) {
      const [,z,y]=armPad(0,v);
      tri(p(x,z,y),p(...armPad(i/6,v)),p(...armPad((i+1)/6,v)),welt);
    }
  }
  // A soft seat with a piped front edge. Its depression follows the
  // cushion and clears the folded wool throw over the settee arm.
  const n=wide?24:12;
  use(cloth);
  const contour=[[.127-b,.409],[b-.06,.411],[b-.022,.451],[b-.018,.477],[b-.022,.484],
    [b-.037,.507],[b-.077,.524],[.086,.534],[-.108,.531],[.13-b,.505]];
  fabric(p,n,contour.length-1,(u,v)=>{
    const k=u*2-1,j=Math.round(v*(contour.length-1)),[z,y]=contour[j];
    const seat=Math.pow(Math.max(0,1-k*k),.55);
    return [k*(a-.086),z-.016*k*k,y+(j>4?.023*seat-.014*cos(k*(wide?8:4))*(1-k*k):0)];
  },(i,j)=>j===4?welt:j===5?cord:j<4?tint(dye,.81):dye);
  for(const s of pair) for(let i=1;i<contour.length;i++) {
    const point=j=>p(s*(a-.086),contour[j][0]-.016,contour[j][1]);
    tri(point(i-1),point(i),p(s*(a-.086),0,.46),welt);
  }
  const crown=u=>.55-.124*u*u+.017*cos(u*4*PI);
  const back=(u,v,r)=>p(u*(a-.033),.022-b+.052*u*u+.054*(1-v)+r,.494+crown(u)*v);
  const cols=wide?7:3;
  const tuft=(i,j)=>j>0 && j<8 && j%2===0 && i>0 && i<cols*4 && (i+j)%4===0;
  const pad=(i,j)=>{
    const u=i/(cols*2)-1,v=j/8;
    const r=.139-.033*u*u+.041*sin(v*PI)-(tuft(i,j) ? .019 : .003*cos((i+j)*PI*.5));
    return back(u,v*.846,r);
  };
  for(let i=0;i<4*cols;i++) {
    const l=i/(cols*2)-1,r=l+.5/cols;
    use(61);
    const rail=(h,z,t,k,col)=>quad(back(l,h,z),back(r,h,z),back(r,t,k),back(l,t,k),col);
    rail(0,0,1,0,oak);
    rail(1,0,1,.087,edge);
    rail(1,.087,.956,.102,dark);
    rail(.956,.102,.937,.109,edge);
    rail(.937,.109,.88,.093,oak);
    rail(.88,.093,.854,.099,dark);
    use(cloth);
    quad(back(l,.854,.099),back(r,.854,.099),pad(i+1,8),pad(i,8),cord);
    for(let j=0;j<8;j++) {
      const shade=(x,y)=>tuft(x,y)?tint(dye,.81):tint(dye,1-.14*Math.abs(y-4)/4);
      quad(pad(i,j),pad(i+1,j),pad(i+1,j+1),pad(i,j+1),
           shade(i,j),shade(i+1,j),shade(i+1,j+1),shade(i,j+1));
      if(tuft(i,j)) {
        const button=a=>back(l+.012*cos(a)/(w/2-.033),j*.846/8+.025*sin(a),.131-.033*l*l+.041*sin(j*PI/8));
        for(let k=0;k<6;k++) tri(button(k*PI/3),button((k+1)*PI/3),pad(i,j),welt);
      }
    }
  }
  use(61);
  for(const s of pair) {
    const i=s<0?0:cols*4;
    for(let j=0;j<8;j++)
      quad(back(s,j/8,0),back(s,(j+1)/8,0),pad(i,j+1),pad(i,j),oak);
    tri(back(s,1,0),back(s,1,.087),pad(i,8),edge);
  }
}

// A loose cushion and a checked wool rug over the nearer arm of the settee.
export function settee({p,use},w=1.93) {
  const point=p; p=(x,z,y)=>point(x*w/1.93,z,y);
  use(cover('damask',p));
  fabric(p,18,14,(u,v)=>{
    const a=v*TAU, r=Math.pow(Math.max(.00002,sin(u*PI)),.36);
    return [-.562+.469*u-.047*r*cos(a),-.064+.113*r*sin(a)-.09*r*cos(a),
      .751+.226*r*cos(a)+.045*u+.014*sin(27*u)*r];
  },(i,j)=>i===1||i===16||j===7||j===14?0x9d886a:0x714642);
  use(122);
  const path=[[.388,.562],[.429,.57],[.62,.578],[.732,.614],[.834,.744],[.9,.764],[.969,.75],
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
  use(carpetPile);
  const a=w/2,b=d/2,k=Math.min(a,b)*.23;
  const weft=c===0x485f6a?0x644e49:0x534341;
  for(const [i,col] of [dark,0x988665,weft,0x998569,0x344749,0x998569,weft,0x988665,c].entries()) {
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
        diamond(u,v,.177*k,.177*k,.012,j%2?0x926f53:0xafa081);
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
      diamond(x,z,.034,.052,.017,0x726f59);
      continue;
    }
    diamond(x,z,.12,.129,.017,0x746c59);
    diamond(x,z,.095,.105,.018,weft);
    for(const sign of pair) {
      diamond(x+.062*sign,z,.046,.03,.019,0x806e58);
      diamond(x,z+.062*sign,.03,.046,.019,0x827961);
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
// shaded from the opposing wall and cases in the palace lighting pass.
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
  const rim=(j,r,h)=>{
    const a=j*TAU/32,y=.458*r*sin(a);
    return p(.059+.317*r*cos(a),-.255-.067*y+h,1.353+y);
  };
  for(let i=0;i<32;i++) {
    use(61);
    for(const [a,b,z,t,c] of [[1,1,-.025,.012,dark],[1,.965,.012,.029,edge],
        [.965,.931,.029,.03,oak],[.931,.903,.03,.024,gold],[.903,.877,.024,.018,dark]]) {
      quad(rim(i,a,z),rim(i+1,a,z),rim(i+1,b,t),rim(i,b,t),c);
    }
    use(mirror);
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
      if(j===-5) tri(toe(j,.07),toe(j+1,.07),toe(j+1,.061),0x986e43);
      else if(j===4) tri(toe(j,.07),toe(j+1,.07),toe(j,.061),0x986e43);
      else quad(toe(j,.07),toe(j+1,.07),toe(j+1,.061),toe(j,.061),0x986e43);
    }
  }
}

// Match the scale of the turned work to the existing table tops. The wide
// writing table keeps a clear knee recess between the two drawer banks.
export function table(f,w,d,desk=false) {
  const {B,R,use}=f;
  const a=w/2-.078,b=d/2-.078;
  use(61);
  for(const i of pair) for(const j of pair) {
    const x=a*i,z=b*j;
    turn(f,x,z,0,[[0,.023],[.026,.026,dark],[.037,.028,edge],[.066,.024,oak],
      [.342,.035,oak],[.385,.044,edge],[.399,.045,dark],[.423,.032,oak],
      [.483,.032,oak],[.531,.048,edge],[.587,.036,oak],[.619,.041,dark]],6);
    B(x,z,.619,.083,.083,.11,oak);
  }
  for(const side of pair) {
    B(a*side,0,.623,.049,d-.152,.107,oak);
    B(a*side,0,.625,.057,d-.152,.013,edge);
  }
  B(0,0,.645,w-.15,d-.144,.086,dark);
  B(0,0,.728,w-.036,d-.034,.026,edge);
  B(0,0,.754,w,d,.036,oak);
  B(0,0,.79,w-.012,d-.012,desk ? .006 : .01,desk?dark:oak);
  const drawer=(x,y,span,h)=>{
    use(61);
    B(x,b+.019,y,span,.037,h,dark);
    B(x,b+.04,y+.009,span-.027,.015,h-.018,0x815239);
    B(x,b+.048,y+.018,span-.05,.011,h-.036,0x71472f);
    use(69);
    B(x,b+.068,y+h/2,.021,.035,.022,0x735936);
    R(x,b+.086,y+h/2-.013,.016,.027,.014,0xb19054,8);
  };
  if(desk) {
    for(const i of pair) {
      use(61);
      B(.632*i,0,.441,.486,d-.143,.221,oak);
      B(.632*i,0,.43,.51,d-.121,.027,dark);
      for(let j=0;j<3;j++) drawer(i*.632,.458+.089*j,.454,.088);
    }
    drawer(0,.628,.736,.095);
    use(69);
    B(0,0,.798,w-.121,d-.112,.001,0x94774a);
    use(107);
    B(0,0,.799,w-.136,d-.127,.001,0x314f41);
  } else {
    drawer(0,.618,w-.255,.108);
  }
}

// Brass reservoir, wick wheel and frosted opaline globe. Only the shade
// uses the luminous glass finish. The chimney projects above its gallery.
export function oilLamp(f,w,d,colour=pine) {
  const {B,use}=f, brass=0x99733f;
  use(69);
  turn(f,0,0,.8,[[0,.092],[.012,.113,dark],[.026,.112,brass],[.037,.087,edge],
    [.049,.082,brass],[.09,.038,brass],[.107,.044,brass],[.121,.033,dark],[.175,.022,brass],
    [.192,.061,brass],[.197,.062,gold]],10);
  use(cutGlass);
  turn(f,0,0,.997,[[0,.062],[.019,.089,colour],[.058,.1,colour],[.098,.086,colour],
    [.114,.062,colour],[.124,.042,colour]],14);
  use(69);
  turn(f,0,0,1.12,[[0,.043],[.012,.049,brass],[.02,.041,dark],[.047,.045,brass],
    [.063,.062,brass],[.068,.067,edge]],10);
  B(.061,0,1.144,.042,.008,.008,brass);
  B(.081,0,1.135,.006,.026,.026,brass);
  use(100);
  turn(f,0,0,1.187,[[0,.065],[.019,.099,porcelain],[.051,.133,0xf3e6ce],
    [.094,.146,porcelain],[.134,.14,porcelain],[.174,.112,porcelain],
    [.205,.073,0xf4e5cb],[.221,.07,porcelain],[.221,.035,0xe8d6b8]],14);
  use(cutGlass);
  turn(f,0,0,1.408,[[0,.034],[.086,.03,0xb9b9aa],[.095,.032,0xdbd6c3],
    [.098,.028,0xded8bc],[.078,.026,0x746953]],10);
}

// A cotton lining, deeper wool folds drawn into a cord, and a narrow
// braid on the leading edge. Keep the full width of the glazing clear.
export function curtains(f,w,d,c) {
  const {B,p,use}=f;
  const cloth=tint(c,1.09),trim=0xa09272;
  use(61);
  B(0,.235,4.97,w+.988,.067,.065,dark);
  for(const s of pair) {
    use(61);
    B(s*(w/2+.406),.133,4.918,.061,.265,.078,oak);
    drop(p,use,s,.295,[[.115,w/2+.233,.438,.069],[.35,w/2+.256,.37,.055],
      [1.66,w/2+.296,.211,.024],[3.41,w/2+.25,.36,.053],[4.978,w/2+.233,.438,.064]],
      cloth,c===0x485f6a?'damask':'rep',trim,12);
    textile(use,p,'holland');
    for(let j=0;j<8;j++) {
      const at=(k,v)=>p(s*(w/2-.006+.022*k+v*.133),.195+.023*cos(k*PI),4.93-3.79*v);
      quad(at(j,0),at(j+1,0),at(j+1,1),at(j,1),j%2?0xece2ca:0xd6cbb3);
    }
    use(122);
    for(const h of [1.64,1.669]) B(s*(w/2+.29),.349,h,.252,.023,.024,trim);
    const x=s*(w/2+.187);
    B(x,.367,1.432,.013,.012,.23,trim);
    turn(f,x,.367,1.301,[[0,.034],[.078,.016,trim],[.09,.025,dark],[.116,.023,trim],[.132,0,trim]],9);
  }
}

export function stove(f,w,d,c) {
  const {B,p,use}=f;
  const iron=0x353532;
  use(glaze);
  B(0,0,0,w,d,.079,0x867667);
  B(0,0,.079,w-.044,d-.044,.102,tint(c,.76));
  B(0,0,.181,w,d,.065,c);
  // Offset the recessed centres from the raised, bevelled glaze.
  for(let i=0;i<9;i++) {
    const k=i<4?.942:.804, base=.246+i*.276;
    B(0,0,base,w*k,d*k,.276,tint(c,.74));
    for(const side of [0,1,-1]) for(let j=-1;j<=1;j++) {
      const u=side?d*k:w*k;
      const pt=(x,y,v)=>side?p(side*(w*k/2+v),u*j/3+x,base+y):p(u*j/3+x,d*k/2+v,base+y);
      const face=(a,v)=>{
        const h=.138+a-u/6;
        return [pt(-a,.138-h,v),pt(a,.138-h,v),pt(a,.138+h,v),pt(-a,.138+h,v)];
      };
      const a=u/6-.003, outer=face(a,.004), lip=face(a-.017,.02),tile=face(a-.035,.01);
      for(let n=0;n<4;n++) {
        const l=(n+1)%4;
        quad(outer[n],outer[l],lip[l],lip[n],tint(c,n===2?1.08:.93));
        quad(lip[n],lip[l],tile[l],tile[n],tint(c,n===2?.86:1.02));
      }
      quad(...tile,tint(c,.956+.027*cos(18*i+j)));
    }
  }
  for(const [h,k] of [[.23,1],[1.311,1],[2.681,.92]]) {
    B(0,0,h,w*k,d*k,.049,tint(c,.87));
    B(0,0,h+.049,w*k+.013,d*k+.013,.051,tint(c,1.06));
  }
  B(0,0,2.78,w-.026,d-.023,.066,c);
  B(0,0,2.846,w-.083,d-.079,.023,tint(c,.79));
  use(69);
  // The surveyed saloon backs directly onto the bedroom partition.
  // The older plate has a side connection instead.
  const pipe=(u,y,l,h,c)=>f.rearFlue?B(0,-u,y,h,l,h,c):B(u,0,y,l,h,h,c);
  pipe(.49,2.371,.32,.189,iron);
  pipe(.368,2.34,.044,.251,0x766348);
  pipe(.584,2.322,.031,.286,0x716455);
  const front=d*.471;
  B(0,front+.019,.297,.479,.066,.663,iron);
  B(0,front+.058,.477,.419,.031,.449,0x565248);
  B(0,front+.081,.504,.362,.018,.39,iron);
  for(const sign of pair) {
    B(-.193,front+.088,.702+sign*.147,.076,.027,.044,0x877654);
    B(.105*sign,front+.094,.424,.058,.022,.026,0x85765a);
  }
  for(let i=-4;i<=4;i++) B(.04*i,front+.058,.337,.021,.018,.061,0x736751);
  B(.151,front+.101,.639,.026,.045,.136,0x806940);
  B(.126,front+.116,.77,.117,.031,.025,0xb49862);
}

// A coat left on a wooden hanger above a pair of button boots. The
// sleeves have their own taper and fall forward of the skirt at the cuff.
export function coatStand(f,w,d) {
  const {p,B,use}=f, charcoal=0x353841,lapel=0x25282d,leather=0x43302a;
  use(61);
  B(0,-d/2+.053,1.914,w,.054,.109,oak);
  B(0,-d/2+.054,1.994,w+.018,.063,.017,edge);
  B(0,0,0,w,d,.045,dark);
  B(0,0,.045,w-.016,d-.019,.017,edge);
  for(const x of [-.29,0,.29]) {
    use(69);
    B(x,-.034,1.94,.019,.104,.019,0x9c7f54);
    B(x,.019,1.94,.021,.02,.061,0xac8850);
  }
  use(69);
  loop(f,-.018,0,1.941,.032,.04,.004,0xb5955d,-PI*.48,PI);
  use(61);
  B(0,0,1.819,.039,.03,.09,oak);
  for(const s of pair) {
    const hem=(u,v)=>{
      const x=.024+.2*u+.026*cos(v*PI*2)*u+.023*u*v;
      return [s*x,.047+.015*sin(12*u+v)+.023*cos(v*6+u)+.017*sin(PI*v),
        1.856-.084*u-v*(1.048-.086*u)-.027*v*cos(7*u)];
    };
    use(122);
    fabric(p,10,12,hem,(i,j)=>tint(charcoal,.88+.14*cos(i*1.28+j*.33)));
    fabric(p,10,9,(u,v)=>{
      const a=u*TAU,r=.063-.021*v;
      return [s*(.224+.039*v+.035*sin(v*3.29)+r*cos(a)),.027+.064*v+r*.74*sin(a),
        1.754-.598*v+.037*cos(a)*(1-v)+.008*sin(v*21+a)];
    },(i,j)=>j===8?lapel:tint(charcoal,.89+.13*cos(i*.63)));
    // The collar turns back from the neck and over the hanger.
    const collar=(x,z,h)=>p(s*x,z,h);
    quad(collar(0,-.018,1.85),collar(.09,-.018,1.816),collar(.113,.09,1.83),collar(.024,.087,1.871),lapel);
    quad(collar(0,.084,1.845),collar(.024,.087,1.871),collar(.078,.112,1.813),collar(.041,.112,1.765),0x3e4146);
    const fold=(x,h)=>p(s*x,.112,h);
    quad(fold(.025,1.867),fold(.106,1.834),fold(.135,1.731),fold(.036,1.682),lapel);
    tri(fold(.036,1.707),fold(.159,1.74),fold(.025,1.394),0x44474c);
    quad(fold(.058,1.268),fold(.193,1.28),fold(.195,1.249),fold(.059,1.241),lapel);
    use(107);
    const x=s*.144;
    B(x,-.066,.062,.103,.111,.03,0x2b2019);
    // Vary the instep through consecutive transverse sections.
    const sections=[[-.12,.04,.084],[-.086,.059,.161],[-.032,.053,.155],
      [.021,.056,.104],[.079,.059,.074],[.125,.051,.063],[.146,.019,.032]];
    fabric(p,10,sections.length-1,(u,v)=>{
      const [z,r,h]=sections[Math.round(v*(sections.length-1))];
      return [x+r*cos(PI*u),z,.082+h*sin(PI*u)];
    },(i,j)=>j===4?dark:leather);
    turn(f,x,-.065,.178,[[0,.049],[.038,.056,leather],[.088,.053,leather],[.168,.062,leather],
      [.174,.064,edge],[.18,.061,leather],[.18,.053,dark],[.122,.043,ink],[.122,0,0x221d19]],12);
    for(let j=0;j<5;j++) B(x+s*.027,-.015,.22+.028*j,.01,.009,.009,0x936f48);
  }
  use(122);
  B(0,.002,1.226,.206,.027,.579,lapel);
  B(0,-.013,.814,.129,.041,.427,lapel);
  B(0,.017,1.552,.086,.018,.268,0x565156);
  for(let i=0;i<4;i++) B(-.033,.11,1.111+.092*i,.015,.007,.016,0x746b5c);
}

// A lidded slop pail sits on the lower shelf. Shaving soap, strop and
// razor are kept to the right of the basin, within reach of the glass.
export function shaving(f,w,d) {
  const {B,p,use,R}=f;
  use(glaze);
  turn(f,.141,.004,.128,[[0,.131],[.017,.133,blue],[.041,.129,porcelain],[.214,.151,porcelain],
    [.229,.158,blue],[.237,.152,linen],[.244,.154,blue],[.276,.061,porcelain],[.276,0,porcelain]],16);
  R(.141,.004,.404,.023,.036,.039,blue);
  loop(f,.141,.004,.318,.16,.194,.005,0x7a7165,0,PI);
  for(let j=0;j<2;j++) {
    B(-.307,.031,.128+j*.072,.312,.286,.069,j?linen:paper);
    B(-.25,.031,.128+j*.072,.011,.29,.071,blue);
  }
  // Lipped shaving mug and boar brush.
  turn(f,.48,.139,.8,[[0,.047],[.009,.055,blue],[.072,.057,porcelain],
    [.08,.058,blue],[.08,.05,linen],[.05,.047,porcelain],[.05,0,paper]],16);
  loop(f,.534,.139,.845,.02,.024,.004,porcelain);
  turn(f,.464,.137,.85,[[0,.009],[.052,.017,dark],[.078,.013,edge],[.084,.016,0x988151],
    [.108,.025,0x856545],[.13,.033,0xbaa383],[.14,0,0xdfd1b5]],10);
  use(107);
  B(.234,.193,.8,.302,.052,.007,dark);
  B(.223,.193,.807,.169,.019,.014,0x312721);
  use(69);
  B(.223,.179,.814,.14,.008,.006,silver);
  R(.157,.19,.819,.004,.004,.004,gold);
  // Bevelled rectangular glass above the splashback.
  use(61);
  B(-.112,-.355,1.272,.669,.045,.858,oak);
  B(-.112,-.328,1.292,.624,.022,.818,edge);
  use(mirror);
  B(-.112,-.313,1.315,.578,.014,.77,0x93a6a6);
  const point=(x,h)=>p(x,-.305,h);
  quad(point(-.398,1.686),point(.176,1.933),point(.176,1.969),point(-.398,1.717),0xacbcbc);
}

// A covered water carafe and its tumbler on the other side of the missal.
export function waterSet(f) {
  const {use}=f;
  use(0);
  for(const [x,z] of [[-.002,-.169],[-.031,.11]]) {
    turn(f,x,z,.8,[[0,.071],[.006,.078,silver],[.012,.076,linen],[.009,.062,porcelain],[.009,0,linen]],14);
  }
  use(cutGlass);
  const glass=0xa8bdb6;
  turn(f,-.002,-.169,.81,[[0,.052],[.014,.063,0x839d98],[.041,.068,glass],
    [.127,.058,0xa5b9b6],[.171,.028,0x839894],[.216,.025,glass],[.23,.036,0xd2d5c0],
    [.235,.022,0x94a6a2],[.25,.031,glass],[.268,.023,0xe0dcce],[.275,0,glass]],16);
  turn(f,-.031,.11,.81,[[0,.029],[.013,.031,0x738885],[.092,.038,glass],
    [.094,.036,0xe7ddc7],[.042,.032,0x889c96],[.042,0,0xb2c3bc]],14);
}

// Correspondence awaiting an answer, divided between the slots of a
// small desk rack. The lower corners disappear behind the front rail.
export function pigeonholes(f) {
  const {B,p,use}=f;
  use(61);
  B(0,0,.8,.487,.248,.029,dark);
  for(const i of pair) B(i*.229,0,.829,.027,.239,.173,oak);
  for(let j=0;j<3;j++) {
    const z=.105-.099*j;
    B(0,z,.829,.449,.019,.089+j*.051,oak);
    B(0,z,.903+j*.051,.465,.022,.013,edge);
    if(j===2) break;
    for(let i=0;i<2;i++) {
      const x=-.09+i*.144-.017*j,y=.86+j*.067+.02*i;
      const at=(u,v,d)=>p(x+u+.007*v,z-.034-i*.025-.023*v+d,y+.141*v+.084*u*(i?1:-1));
      use(0);
      quad(at(-.12,0,0),at(.12,0,0),at(.12,1,0),at(-.12,1,0),j?paper:linen);
      tri(at(-.12,1,.001),at(.12,1,.001),at(0,.41,.001),j?0xc9b89a:0xe0ccad);
      for(let l=0;l<8;l++) {
        const seal=k=>at(.012*cos(k*PI/4),.43+.074*sin(k*PI/4),.002);
        tri(seal(l),seal(l+1),at(0,.43,.004),wine);
      }
      use(61);
    }
  }
}

// A small pot of maidenhair on the console, clear of the double doors.
export function fern(f) {
  const {p,use}=f,rand=randomStream(1527);
  use(0);
  turn(f,0,0,.8,[[0,.093],[.016,.12,linen],[.025,.119,blue],[.021,.082,porcelain],
    [.146,.126,porcelain],[.154,.133,blue],[.169,.131,linen],[.169,.117,porcelain],
    [.149,.11,0x473327],[.149,0,0x403326]],16);
  for(let i=0;i<18;i++) {
    const a=i*2.4,v=.157+.22*rand(),h=.22+.29*rand();
    const at=(t,w,y)=>p(v*t*cos(a)-w*sin(a),v*t*sin(a)+w*cos(a),.95+h*t*(1.81-1.27*t)+y);
    const col=tint(0x507245,.7+.52*rand());
    for(let j=0;j<10;j++) {
      const t=j*.1;
      quad(at(t,-.002,0),at(t,.002,0),at(t+.1,.002,0),at(t+.1,-.002,0),0x415435);
      if(j<2) continue;
      for(const k of pair) {
        const w=(.024+.037*sin(PI*t))*k;
        const root=at(t,0,0),tip=at(t+.14,w,-.022);
        tri(root,at(t+.018,w*.84,.001),tip,col);
        tri(root,tip,at(t+.2,w*.75,-.006),tint(col,1.18));
      }
    }
  }
}

// Low leather rest for the chair beside the bedroom's south wall.
export function footstool(f,w,d) {
  const {B,use,p}=f;
  use(61);
  for(const i of pair) for(const j of pair)
    turn(f,i*(w/2-.044),j*(d/2-.042),0,[[0,.019],[.015,.023,dark],[.061,.016,oak],
      [.106,.031,edge],[.129,.027,oak],[.147,.024,dark]],8);
  B(0,0,.141,w,d,.044,oak);
  use(107);
  fabric(p,14,10,(u,v)=>{
    const a=u*2-1,b=v*2-1;
    return [a*(w/2-.014*b*b),b*(d/2-.014*a*a),
      .182+.09*Math.pow(Math.max(0,(1-a*a)*(1-b*b)),.32)];
  },(i,j)=>tint(0x45574a,.94+.06*cos(3*i+j)));
}

// Small coloured plates in pearwood frames above the reading table.
// The pale margin, plate mark and shadow under the rail are separate.
export function botanical(f,w,h,rose) {
  const {p,B,use}=f;
  const y=1.644;
  use(61);
  B(0,.027,y,w,.047,h,dark);
  B(0,.054,y+.017,w-.034,.025,h-.034,edge);
  B(0,.07,y+.031,w-.062,.012,h-.062,dark);
  use(0);
  B(0,.077,y+.039,w-.078,.009,h-.078,0xe5dac1);
  B(0,.083,y+.095,w-.172,.004,h-.19,0xb09a74);
  B(0,.086,y+.099,w-.18,.003,h-.198,0xf5e9cf);
  const at=(x,t,z=0)=>p(x,.088+z,y+.151+t);
  const stem=(x,t,u,v)=>quad(at(x-.002,t),at(x+.002,t),at(u+.001,v),at(u-.001,v),0x706044);
  const leaf=(x,t,u,v,k)=>{
    const a=(v-t)*k,b=(x-u)*k;
    for(const s of pair)
      tri(at(x,t,.002),at((x+u)*.5+s*a,(t+v)*.5+s*b,.002),at(u,v,.002),s===1?0x5b693e:0x93915d);
  };
  if(rose) {
    stem(-.047,0,.025,.316);
    for(const s of pair) {
      const u=.124*s,v=.219+.046*s;
      stem(-.018,.142,u,v);
      leaf(u*.47,.171,u*.58,v+.03,.244);
      leaf(u*.63,.188,u,.167+.039*s,.264);
      leaf(u*.84,v-.02,u*1.17,v+.044,.226);
      leaf(-.021,.105,-.039+.093*s,.084+.036*s,.25);
    }
    for(let j=0;j<5;j++) {
      const a=j*TAU/5,x=.027+.046*cos(a),t=.344+.046*sin(a);
      const edge=k=>at(x+.047*cos(k*PI/4),t+.045*sin(k*PI/4),.004+.0006*j);
      for(let i=0;i<8;i++)
        tri(at(x,t,.004+.0006*j),edge(i),edge(i+1),0xb87369,0xd69987,0xe0ab99);
    }
    for(let j=0;j<10;j++) {
      const dot=i=>at(.027+.022*cos(i*TAU/10),.344+.022*sin(i*TAU/10),.008);
      tri(at(.027,.344,.008),dot(j),dot(j+1),0x956338);
    }
  } else {
    const x=t=>-.06+.14*t+.019*sin(t*PI);
    for(let j=0;j<23;j++) {
      const t=j/23;
      stem(x(t),.427*t,x(t+1/23),.427*(t+1/23));
      if(j<3) continue;
      for(const s of pair) {
        const k=(1-t)*.161;
        leaf(x(t),.427*t,x(t)+s*k,.427*t+k*(s<0?.79:.24),.082);
      }
    }
  }
  for(const i of [-1,0,1]) B(i*.033,.09,y+.13,.028,.001,.003,0x7d6850);
}

// Small lake study in the sitting room. A distant campanile, a boat
// and reflected sails break up the lighter band between the two shores.
export function lakeStudy(f,w,h) {
  const {p,B,use}=f;
  const base=2.16-h/2,rand=randomStream(1814);
  use(61);
  B(0,.02,base,w,.052,h,dark);
  B(0,.052,base+.021,w-.042,.035,h-.042,oak);
  B(0,.071,base+.039,w-.078,.015,h-.078,dark);
  B(0,.082,base+.047,w-.094,.015,h-.094,0xaf9161);
  use(0);
  const at=(x,y,layer)=>p((x-.5)*(w-.123),.093+layer*.0012,base+.061+y*(h-.122));
  const band=(a,b,bottom,top,c,k)=>quad(at(a,bottom,k),at(b,bottom,k),at(b,top,k),at(a,top,k),c);
  const sky=0xb0c3c7,haze=0xeddcbc;
  tri(at(0,0,0),at(0,1,0),at(1,1,0),haze,sky,sky);
  tri(at(0,0,0),at(1,1,0),at(1,0,0),haze,sky,haze);
  for(let i=0;i<60;i++) {
    const x=.03+.81*rand(),y=.62+.328*rand();
    tri(at(x,y,1),at(x+.091*rand(),y+.021*rand(),1),at(x+.146,y+.011,1),0xd9d3c0);
  }
  for(let j=0;j<4;j++) {
    const ridge=x=>.699-.104*j+.078*cos(6*x+2*j)+.069*sin(x*15+4*j)+.018*sin(x*39+7*j)+.021*rand();
    let last=ridge(0);
    for(let i=0;i<76;i++) {
      const x=i/76,u=(i+1)/76,t=ridge(u);
      const base=[0x8b9c9d,0x758a89,0x677d71,0x495c50][j];
      quad(at(x,.17,2+j),at(u,.17,2+j),at(u,t,2+j),at(x,last,2+j),tint(base,.97+.05*rand()));
      last=t;
    }
  }
  for(let i=0;i<15;i++) {
    const x=.41+.27*rand(),y=.312+.029*rand(),b=.023+.037*rand();
    band(x,x+b,y,y+.045,0xd5bb94,6);
    tri(at(x-.004,y+.045,7),at(x+b*.35,y+.067,7),at(x+b+.004,y+.045,7),0x81563d);
  }
  band(.557,.579,.332,.495,0xdfc69d,8);
  tri(at(.55,.492,9),at(.568,.565,9),at(.586,.492,9),0x484a3e);
  band(.562,.57,.454,.478,0x5b4e3a,9);
  band(0,1,0,.324,0x839e9c,10);
  for(let j=0;j<170;j++) {
    const x=.933*rand(),y=.318*rand();
    band(x,x+.012+.054*rand(),y,y+.002+.006*rand(),tint(0xa1b4af,.68+.48*rand()),11);
  }
  tri(at(.37,.213,12),at(.412,.379,12),at(.405,.213,12),0xf5e0bb);
  tri(at(.424,.214,12),at(.417,.338,12),at(.454,.219,12),0xd4b389);
  quad(at(.357,.206,13),at(.467,.214,13),at(.445,.194,13),at(.373,.192,13),dark);
  for(let i=0;i<12;i++) {
    const x=.378+rand()*.035;
    band(x,x+.031*rand(),.077+i*.009,.08+i*.009,0xd4bd98,12);
  }
  for(const s of pair) {
    const shore=(x,y,k)=>at(s<0?x:1-x,y,k);
    tri(shore(0,0,14),shore(.56,0,14),shore(0,.31,14),0x4c5542);
    for(let j=0;j<10;j++) {
      const x=.038+.21*rand(),y=.28-.55*x,h=.138+.59*rand()*(s<0?1:.56);
      const k=15+j*.22;
      quad(shore(x-.007,y,k),shore(x+.007,y,k),shore(x+.002,y+h,k),shore(x-.003,y+h,k),0x443b2f);
      for(let i=0;i<14;i++) {
        const t=rand(),u=x+.058*(rand()-.5),r=.012+.033*(1-t),v=y+h*(.24+t*.75);
        tri(shore(Math.max(0,u-r),v,k+.1),shore(u,v+.046,k+.1),shore(u+r,v+.008,k+.1),tint(0x394c3b,.77+.49*rand()));
      }
    }
  }
}

// A short wall-hung tester leaves the window end of the bed open.
// The falls gather behind the two posts, clear of the lamp and its chimney.
export function tester(f) {
  const {p,B,use}=f;
  use(61);
  for(const [y,w,d,h,c] of [[3.279,1.718,.815,.107,oak],[3.386,1.756,.834,.024,gold],
    [3.41,1.791,.852,.048,dark],[3.458,1.81,.862,.015,edge]]) B(0,d/2,y,w,d,h,c);
  for(const side of pair) {
    B(side*.789,.068,2.962,.075,.112,.32,dark);
    for(let j=0;j<5;j++) B(side*.789,.125+.047*j,3.026+.05*j,.063,.06,.257-.05*j,oak);
  }
  // Gathered lining behind the headboard, with a narrow return at the sides.
  textile(use,p,'damask');
  for(let i=0;i<36;i++){
    const at=(j,h)=>p((j-18)*.043,.067+.017*cos(j*2.13+.43*h),h);
    quad(at(i,1.26),at(i+1,1.26),at(i+1,3.28),at(i,3.28),tint(pine,.75+.12*sin(i*2.13)));
  }
  for(const side of pair) {
    textile(use,(x,z,y)=>p(z,x,y),'rep');
    const rows=[[.47,.165,.41],[.83,.145,.38],[1.51,.078,.24],[1.56,.078,.24],
      [1.73,.101,.32],[2.47,.15,.544],[3.28,.193,.782]];
    const at=(i,j)=>{
      const [h,w,z]=rows[j],u=i/18;
      return p(side*(.741+w*(.47-u*.42)+.033*sin(29*u+j*.19)*w/.19),
        .108+u*(z-.108),h+(j===0?.025*cos(18*u):0));
    };
    for(let i=0;i<18;i++) for(let j=0;j<rows.length-1;j++)
      quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),
        j===2||i===17?gold:tint(0x42665a,.87+.14*cos(i*1.61+j*.22)));
  }
  // Three scallops with a woven guard following the lower edge.
  textile(use,p,'rep');
  const hem=(i,t)=>{
    const u=i/48,fall=.151+.155*sin(3*PI*u)**2;
    return p((u-.5)*1.699,.783+.019*sin(i*1.73)+.028*t,3.287-fall*t);
  };
  for(let i=0;i<48;i++) for(const [a,b,c] of [[0,.87,0x476959],[.87,.94,gold],[.94,1,pine]])
    quad(hem(i,a),hem(i+1,a),hem(i+1,b),hem(i,b),tint(c,.9+.15*cos(i*1.73)));
}

// Piped horsehair bolster. The end discs draw in towards covered buttons.
export function couchRoll({p,use}) {
  use(123);
  const at=(i,z,r)=>p(-.596+r*cos(i*TAU/20),z,.69+r*sin(i*TAU/20));
  const rows=[[-.359,0],[-.359,.012],[-.368,.115],[-.369,.145],[-.354,.149],[-.348,.144],
    [.343,.144],[.349,.149],[.364,.145],[.366,.12],[.35,.013],[.354,0]];
  for(let j=1;j<rows.length;j++) for(let i=0;i<20;i++){
    const v=(k,n)=>at(k,...rows[n]);
    if(j===1) tri(v(i,0),v(i+1,1),v(i,1),pine);
    else if(j===rows.length-1) tri(v(i,j-1),v(i+1,j-1),v(i,j),pine);
    else quad(v(i,j-1),v(i+1,j-1),v(i+1,j),v(i,j),j===4||j===8?0xc8ae77:
      tint(0x6d8070,j===6?1:.95+.064*sin(i*2.4)));
  }
}

// Matching gilt bronze lights flank a covered porcelain garniture.
export function mantel(f) {
  const {B,use}=f;
  for(const s of pair) {
    use(69);
    turn(f,.643*s,-.085,1.392,[[0,.094],[.015,.094,edge],[.028,.086,gold],[.046,.046,0xb68a47],
      [.081,.025,gold],[.109,.041,edge],[.134,.025,gold],[.24,.016,0xb78342],
      [.262,.031,gold],[.284,.019,edge],[.292,.067,gold],[.301,.068,edge],
      [.305,.031,gold],[.357,.027,edge],[.365,.034,gold],[.366,0,gold]],10);
    use(0);
    const h=s>0?.131:.174;
    turn(f,.643*s,-.085,1.758,[[0,.018],[h,.017,linen],[h-.004,0,paper]],8);
    B(.643*s,-.085,1.754+h,.004,.004,.012,ink);
  }
  use(glaze);
  turn(f,0,-.091,1.392,[[0,.129],[.022,.129,gold],[.033,.116,blue],[.062,.076,porcelain],
    [.091,.079,gold],[.133,.137,blue],[.179,.167,porcelain],[.259,.189,porcelain],
    [.319,.165,porcelain],[.368,.119,blue],[.378,.129,gold],[.388,.128,blue],
    [.398,.131,gold],[.432,.076,porcelain],[.437,.026,blue],[.467,.035,gold],[.49,0,gold]],20);
  use(69);
  for(const s of pair) loop(f,.164*s,-.091,1.684,.061,.074,.009,gold,s<0?PI/2:-PI/2,s<0?1.5*PI:PI/2);
}

export function enamel({p,use}) {
  use(glaze);
  // Sprigs follow the belly of the jar in the same profile as the glaze.
  for(let j=0;j<12;j++) {
    const point=(a,h)=>{const r=.169+.275*h;
      return p(r*sin(j*PI/6+a),r*cos(j*PI/6+a)-.091,1.571+h);};
    for(const s of pair) for(const y of [.009,.038]) {
      tri(point(0,y),point(.139*s,y+.012),point(.205*s,y+.033),blue);
      tri(point(0,y),point(.205*s,y+.033),point(.053*s,y+.023),0x52758c);
    }
    quad(point(-.013,.003),point(.013,.003),point(.012,.078),point(-.012,.078),blue);
  }
}

// A washable panel set behind the marble top, stopping below the glass.
export function splash({p,B,use}) {
  use(glaze);
  B(0,-.403,.798,1.305,.026,.456,0x9b9685);
  for(let j=0;j<3;j++) for(let i=0;i<9;i++){
    const x=(i-4)*.144,y=.802+j*.146;
    const at=(a,b,z)=>p(x+a,z,y+b);
    quad(at(-.071,0,-.387),at(.071,0,-.387),at(.071,.144,-.387),at(-.071,.144,-.387),
      [porcelain,0xede9d8,0xf8f2df][(i+2*j)%3]);
    if(j!==2) continue;
    for(const s of pair) {
      const v=(a,b)=>at(s*a,b,-.385);
      quad(v(0,.067),v(.036,.045),v(.069,.074),v(.038,.088),blue);
      tri(v(0,.07),v(.024,.105),v(0,.128),0x597b84);
    }
  }
  B(0,-.387,1.239,1.316,.029,.019,blue);
}
