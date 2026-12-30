// Small working groups placed in the existing outdoor cells. No independent
// draws, per-frame transforms or extra light sources.
import {terrain} from './estate.js';
import {frame} from './buildings.js';
import {quad,tri,ring,TAU,randomStream,tint,surface} from './mesh.js';
import {stations} from './domesticPlan.js';

const iron=0x403e39, oak=0x7b573b, ash=0xac8150, straw=0xcba05d;

// The pile is solid. Only the projecting, freshly split ends and the
// irregular, bark-covered top row need individual faces.
function wood({p,block},rand) {
  const rows=3+Math.floor(3*rand());
  const top=rows*.193;
  block(0,-.17,0,2.31,top+.17,.55,0x50382a);
  for(const s of [-1,1]) block(s*1.19,-.16,0,.096,top+.41,.53,oak);
  for(let j=0;j<rows;j++) for(let i=0;i<11;i++){
    const u=(i-5)*.208, h=j*.193, v=.28+.043*rand(), cut=.062*(rand()-.5);
    const col=tint(0xc1905d,.75+.45*rand());
    quad(p(u-.1,h+.025,v),p(u+.085,h+.004,v),p(u+.096,h+.136,v),
      p(u-.073+cut,h+.188,v),col);
    if(j===rows-1){
      const a=p(u+.012,top+.081*rand(),v),b=p(u+.012,top+.051,-.3);
      for(const side of [-1,1])
        quad(a,b,p(u+.103*side,top-.048,-.3),p(u+.103*side,top-.048,v),tint(oak,.6+.36*rand()));
    }
  }
}

// Two rust-red selvage threads, an uneven hem, and small split pegs.
// The line itself remains in place after the washing is taken indoors.
function line({p,block,floor},rand) {
  const a=floor(-2.21,0),b=floor(2.21,0);
  for(const side of [-1,1]) block(side*2.21,(side<0?a:b)-.2,0,.112,2.48,.112,oak);
  const cord=(u,h=0,v=0)=>{
    const t=.5+u/4.42;
    return p(u,a+(b-a)*t+2.115-.65*t*(1-t)+h,v);
  };
  for(let i=0;i<10;i++) {
    const u=-2.21+.442*i;
    quad(cord(u),cord(u+.442),cord(u+.442,.023),cord(u,.023),0x70583e);
  }
  surface(121);
  let u=-2.02+.17*rand();
  for(const w of rand()<.5?[1.64,.63,1.17]:[.56,.81,1.46,.54]) {
    const drop=w*.61+.31+.24*rand(),cloth=tint(rand()<.85?0xf9efd9:0x889ba3,.88+.1*rand());
    const point=(i,t)=>cord(u+i*w/4,-t*(drop-.014*(i%2)),t*(.11+.137*(i%2)));
    for(let i=0;i<4;i++) {
      const patch=(l,r,col)=>quad(point(i,l),point(i+1,l),point(i+1,r),point(i,r),col);
      patch(0,.92,tint(cloth,i%2?.935:1));
      patch(.92,.95,w<1?0x996054:0xa9aaa1);
      patch(.95,1,cloth);
    }
    for(const x of [u+.03,u+w-.03])
      quad(cord(x,-.057,.013),cord(x+.028,-.057,.013),cord(x+.044,.092),cord(x+.01,.092),ash);
    u+=w+.157;
  }
  surface(0);
}

function bed({p,ground},rand) {
  const variation=Math.floor(3*rand());
  for(let j=-1;j<=1;j++) {
    const z=j*.94;
    surface(36);
    for(let i=-3;i<3;i++){
      const row=(n,s)=>ground(n*.64,z+s*.43,s===0?.145:-.042);
      for(const s of [-1,1]) quad(row(i,s),row(i+1,s),row(i+1,0),row(i,0),0x704d36);
    }
    surface(90);
    const bulb=(variation+j)%3===0;
    for(let i=0;i<6;i++) {
      const u=(i-2.5)*.61,v=z+.07*(rand()-.5);
      const col=tint(bulb?0x779058:0x647633,.8+.47*rand());
      const root=ground(u,v,.11);
      if(bulb) ring(...root,.096,.21,.135,tint(col,1.28),5);
      for(let k=0;k<5;k++) {
        const a=(i+1)*1.39+k*TAU/5, r=.23+.09*rand(),h=bulb?.17:.35+.16*rand();
        const tip=s=>[root[0]+r*Math.cos(a+s),root[1]+h*(s===0?1:.65),root[2]+r*Math.sin(a+s)];
        quad(root,tip(-.46),tip(0),tip(.46),tint(col,.91+.25*rand()));
      }
    }
    surface(0);
  }
  // A short hurdle of runner beans behind some of the cabbage rows.
  if(variation!==1) return;
  const stake=(i,s)=>ground(i*.84,1.31,s);
  for(let i=-2;i<=2;i++) {
    const b=stake(i,-.06),t=stake(i,1.43);
    quad(b,[b[0]+.035,b[1],b[2]+.022],[t[0]+.035,t[1],t[2]+.022],t,oak);
    if(i===2) break;
    quad(t,stake(i,1.39),stake(i+1,1.39),stake(i+1,1.43),ash);
    surface(90);
    for(let k=0;k<6;k++) {
      const h=.17+.204*k;
      tri(stake(i,h),stake(i,h+.21),ground(i*.84+(k%2?.28:-.23),1.13,h+.15),0x637639);
    }
    surface(0);
  }
}

// Chopped bedding breaks the dark face of a recently turned heap.
function midden({p,block,ground},rand) {
  for(const s of [-1,1]) block(s*1.07,-.23,0,.1,.82,1.55,0x62452f);
  block(0,-.26,-.72,2.1,.88,.12,oak);
  surface(36);
  const top=p(-.14,.76+.24*rand(),-.16),edge=[],waist=[];
  for(let i=0;i<15;i++) {
    const a=i*TAU/15,x=Math.cos(a),z=Math.sin(a);
    edge.push(ground(x*1.19,z*.85,-.13));
    waist.push(p(.85*x,.29+.25*rand(),.59*z));
  }
  for(let i=0;i<15;i++) {
    const j=(i+1)%15;
    quad(edge[i],edge[j],waist[j],waist[i],tint(0x503622,.79+.41*rand()));
    tri(waist[i],waist[j],top,tint(0x61412a,.75+.5*rand()));
    const at=(t,s)=>waist[i].map((v,k)=>v+(top[k]-v)*t+(waist[j][k]-v)*s+(k===1?.009:0));
    for(const t of [.1,.33,.54]) {
      const f=rand()*.28;
      tri(at(t,f),at(t+.047,f),at(t-.15+rand()*.29,f+.19),tint(straw,.6+.32*rand()));
    }
  }
  surface(0);
  // Four iron tines and a long ash handle left in the straw.
  const handle=(h,u=0,v=0)=>p(.15+.31*h+u,h,v+.15*h);
  for(const s of [-.105,-.035,.035,.105])
    tri(handle(.69,s),handle(.98,s-.014),handle(.98,s+.014),iron);
  tri(handle(.98,-.13),handle(.98,.13),handle(1.1),iron);
  for(const [u,v] of [[.023,0],[0,.023]])
    quad(handle(1.04,-u,-v),handle(1.04,u,v),handle(2.28,u,v),handle(2.28,-u,-v),ash);
}

function hen({ground},u,v,a,colour,peck) {
  const [x,y,z]=ground(u,v,.038), c=Math.cos(a), s=Math.sin(a);
  const pt=(r,h,b=0)=>[x+c*r-s*b,y+h,z+s*r+c*b];
  // Breast, wings, two tail feathers, and the bent neck of a feeding bird.
  const breast=pt(.162,.21),tail=pt(-.178,.25),keel=pt(-.02,.096),back=pt(-.03,.329);
  const head=peck?pt(.24,.073):pt(.153,.396);
  for(const k of [-1,1]) {
    const side=pt(-.02,.209,k*.115);
    tri(keel,breast,side,colour); tri(side,keel,tail,colour);
    tri(side,tail,back,tint(colour,.8)); tri(side,back,breast,colour);
    tri(pt(-.1,.22),pt(-.26,.37,.08*k),pt(-.28,.28,.014*k),tint(colour,.48));
    tri(side,breast,head,colour); tri(side,back,head,colour);
    quad(pt(-.027,-.06,k*.046),pt(-.013,-.06,k*.046),pt(.036,.16,k*.046),pt(.013,.16,k*.046),0xab7432);
  }
  ring(...head,.052,.062,.048,colour,5);
  const h=peck?.073:.396,r=peck?.24:.153;
  tri(pt(r,h+.057),pt(r+.034,h+.109),pt(r+.049,h+.044),0xaa3424);
  tri(pt(r+.04,h+.023),pt(r+.098,h+(peck?-.04:.008)),pt(r+.04,h+.05),0xe7a941);
}

function run(f,rand) {
  const {p,block,ground,floor}=f;
  surface(36);
  for(let i=-2;i<2;i++) {
    const at=(i,s)=>ground(.92*i,1.31*s,.042);
    quad(at(i,-1),at(i,1),at(i+1,1),at(i+1,-1),0xa47e54);
  }
  surface(0);
  for(const s of [-1,1]) {
    for(const u of [-1.82,0,1.82]) block(u,floor(u,s*1.29)-.14,s*1.29,.098,1.18,.1,oak);
    for(const along of [true,false]) {
      const at=(t,h)=>along?ground(t*1.82,s*1.29,h):ground(s*1.82,t*1.29,h);
      for(const h of [.22,.81]) quad(at(-1,h),at(1,h),at(1,h+.078),at(-1,h+.078),oak);
      const count=along?24:17;
      for(let k=0;k<count;k++){
        const t=-1+(2*k+1)/count,h=.87+.11*rand();
        quad(at(t-.023,.03),at(t+.023,.03),at(t+.02,h),at(t-.021,h),tint(ash,.6+.4*rand()));
      }
    }
  }
  // Small, raised house with an open pop-hole and a cleated ramp.
  for(const x of [-1.49,-.61]) block(x,-.14,-.67,.096,.48,.81,oak);
  block(-1.05,.31,-.67,1.19,.87,.92,0x896241);
  block(-1.05,.319,-.205,.37,.439,.021,0x2f231a);
  surface(42);
  quad(p(-1.75,1.32,-1.22),p(-.35,1.32,-1.22),p(-.35,1.14,-.08),p(-1.75,1.14,-.08),0x605041);
  surface(0);
  quad(p(-1.24,.316,-.18),p(-.86,.316,-.18),ground(-.86,.67,.045),ground(-1.24,.67,.045),oak);
  for(let j=0;j<4;j++) block(-1.05,.27-.068*j,-.06+.205*j,.38,.027,.047,ash);
  for(const [x,z,c] of [[.85,.48,0xead8b3],[-.38,.76,0x994c28],[.04,-.27,0x46362d],[1.19,-.65,0xc98242]])
    hen(f,x+.18*rand(),z+.14*rand(),rand()*TAU,c,rand()<.54);
  ring(...ground(.43,.74,.043),.15,.08,.18,oak,8);
  ring(...ground(.43,.74,.124),.149,.014,.149,straw,8);
}

// Iron-hooped milk cans with shoulders, lids and folded side handles.
function milk({p},rand) {
  for(const [u,v,s] of [[-.46,-.09,.96],[.02,.09,1.1],[.49,-.1,.77]]) {
    const zinc=tint(0x91918a,.9+.18*rand());
    for(const [y,r,h,t,col] of [[0,.184,.54,.184,zinc],[.54,.184,.094,.112,zinc],
      [.634,.112,.061,.112,zinc],[.695,.137,.033,.137,iron],[.728,.115,.027,.08,zinc],
      [.04,.19,.024,.19,iron],[.5,.19,.022,.19,iron]])
      ring(...p(u,y*s,v),r,h*s,t,col,10);
    for(const side of [-1,1]) {
      const x=u+.18*side;
      quad(p(x,.54*s,v),p(x+.054*side,.49*s,v),p(x+.054*side,.36*s,v),p(x,.33*s,v),iron);
    }
  }
}

// Slatted boxes at the kitchen door, one left stacked on a closed one.
function produce({p,block},rand) {
  for(const [u,h,full,col] of [[-.76,0,true,0xa6ad66],[0,0,false,0],[0,.411,true,0x89412e],[.77,0,true,0xac864c]]) {
    block(u,h,-.02,.712,.046,.576,oak);
    for(const side of [-1,1]) {
      for(const k of [-1,1]) block(u+.317*side,h,k*.245,.051,.405,.051,oak);
      for(let j=0;j<3;j++) {
        block(u,h+.05+.11*j,side*.284,.718,.093,.031,ash);
        block(u+side*.356,h+.05+.11*j,0,.03,.092,.538,ash);
      }
    }
    if(!full) continue;
    block(u,h+.056,0,.645,.24,.494,0x60412b);
    for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++)
      ring(...p(u+i*.2,h+.26,j*.169),.094,.123+.081*rand(),.058,tint(col,.78+.45*rand()),6);
    // A loose handful of carrot tops.
    if(u>0) for(let j=0;j<7;j++)
      tri(p(u,.32,0),p(u+.65*rand()-.32,.52+rand()*.13,.39*rand()-.19),p(u+.08,.32,.03),0x60703d);
  }
}

function sacks({p,block},rand) {
  for(const z of [-.43,.43]) block(0,-.07,z,2.19,.22,.134,0x67462e);
  for(let j=-4;j<=4;j++) block(j*.236,.15,0,.22,.052,1.15,tint(ash,.7+rand()*.36));
  for(const [x,z] of [[-.76,-.24],[-.22,-.27],[.39,-.24],[-.44,.29],[.18,.29],[.79,.24]]) {
    const h=.46+.23*rand(), linen=tint(0xb99e74,.8+.36*rand());
    for(const [y,r,l,t,col] of [[0,.22,.52,.273,linen],[.52,.273,.44,.052,linen],[.96,.065,.048,.065,oak],[1.008,.048,.132,.104,linen]])
      ring(...p(x,.2+y*h,z),r,h*l,t,col,7,.92);
    for(const dx of [-.022,.022])
      quad(p(x+dx,.207,z+.22),p(x+dx+.015,.207,z+.22),
        p(x+dx+.015,.2+h*.51,z+.265),p(x+dx,.2+h*.51,z+.265),0x875b49);
  }
}

function barrow({p,block},rand,x,z) {
  // The central wheel sits between the two forward extensions of the shafts.
  const rim=(i,r,v)=>p(-.799+r*Math.cos(i*TAU/14),.253+r*Math.sin(i*TAU/14),v);
  for(let i=0;i<14;i++) {
    quad(rim(i,.255,-.047),rim(i,.255,.047),rim(i+1,.255,.047),rim(i+1,.255,-.047),iron);
    for(const v of [-.047,.047])
      quad(rim(i,.255,v),rim(i,.211,v),rim(i+1,.211,v),rim(i+1,.255,v),oak);
    if(i%2===0) quad(rim(i-.17,.212,0),rim(i+.17,.212,0),rim(i+.57,.036,0),rim(i-.57,.036,0),ash);
  }
  block(-.8,.205,0,.1,.099,.398,iron);
  block(.022,.39,0,.838,.065,.525,oak);
  for(const s of [-1,1]) {
    block(.37,-.024,s*.19,.069,.444,.068,oak);
    for(const v of [-.031,.031]) {
      const a=s*.124+v,b=s*.283+v;
      quad(p(-.87,.203,a),p(-.87,.291,a),p(1.08,.544,b),p(1.08,.457,b),ash);
    }
    for(let i=0;i<3;i++) {
      const t=(i,side)=>p(.022+side*(.42+.038*i),.441+i*.112,s*(.26+.039*i));
      quad(t(i,-1),t(i,1),t(i+1,1),t(i+1,-1),tint(oak,1+.08*i));
      const e=(i,side)=>p(.022+s*(.42+.038*i),.441+i*.112,side*(.26+.039*i));
      quad(e(i,-1),e(i,1),e(i+1,1),e(i+1,-1),tint(ash,1-.08*i));
    }
  }
  // Kitchen kindling, barn straw and loose bedding from the stalls.
  if(z> -60) {
    for(let j=0;j<3;j++) for(let k=-1;k<=1;k++)
      block(.02*rand(),.456+j*.12,k*.178+.027*rand(),.72+.14*rand(),.11,.154,tint(ash,.65+.6*rand()));
  } else {
    const hay=x>100;
    block(0,.48,0,.84,.21,.51,hay?straw:0x603f26);
    ring(...p(0,.69,0),.452,.19,.091,hay?0xc09e52:0x85623a,9,.65);
    for(let i=0;i<90;i++) {
      const u=.83*(rand()-.5),v=.54*(rand()-.5),h=.898-.43*Math.hypot(u,1.49*v);
      tri(p(u,h,v),p(u+.018,h+.023,v),p(u+.33*(rand()-.5),h+.12*rand(),v+.23*(rand()-.5)),
        tint(straw,.68+.58*rand()));
    }
  }
}

// A woollen saddle rug airing on a trestle and a pair of leather girths.
function tack({p,block}) {
  for(const side of [-1,1]) {
    const leg=(y,z)=>p(side*.51,y,z);
    for(const s of [-1,1])
      quad(leg(-.03,s*.31),leg(-.03,s*.4),leg(1.16,s*.045),leg(1.12,-s*.06),oak);
    block(0,.36,side*.24,1.22,.087,.058,ash);
  }
  block(0,1.12,0,1.52,.094,.176,oak);
  block(-.15,1.21,0,1.08,.032,.22,0x4f5a4e);
  for(const side of [-1,1]) {
    const at=(u,h)=>p(u,h,side*(.109+.29*(1.24-h)));
    for(const [l,r,col] of [[.47,.55,0x434939],[.55,.581,0xab8454],[.581,1.24,0x555b49]])
      quad(at(-.69,l),at(.39,l),at(.39,r),at(-.69,r),col);
    for(const x of [.47,.61])
      quad(at(x,.38),at(x+.064,.38),at(x+.062,1.22),at(x,1.22),0x573526);
  }
}

const builders={wood,line,bed,run,midden,milk,produce,sacks,barrow,tack};
export function addDomesticLife() {
  surface(0);
  for(const [kind,x,z,a] of stations) {
    const y=terrain(x,z),f=frame(x,y,z,a);
    f.floor=(u,v)=>{
      const [i,,j]=f.p(u,0,v);
      return terrain(i,j)-y;
    };
    f.ground=(u,v,h)=>f.p(u,f.floor(u,v)+h,v);
    builders[kind](f,randomStream(Math.round(x*65537+z*8191)),x,z);
  }
}
