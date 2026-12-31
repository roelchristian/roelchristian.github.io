// Plate XXXI, 12–15. Local coordinates match the furniture in southCount.
import {suite} from './southFittings.js';
import {lathe} from './libraryCraft.js';
import {penwork} from './jozefEffects.js';
import {glaze} from './jozefLight.js';
import {quad,tri,TAU,tint} from './mesh.js';

export const office=suite(false), study=suite(false);
const gold=0xc3a066,bronze=0x876038,ink=0x342c26,wood=0x693921,edge=0x935735,
  paper=0xe9dabc,red=0x842f29;
const {sin,cos}=Math;

// A curved pad with a slip of stained blotting paper under the walnut sole.
function blotter({p,B,use},x,z) {
  const v=(i,s,h)=>p(x+i*.009,z+s*.046,.8+h+i*i*.00022);
  use(0);
  for(let i=-8;i<8;i++) {
    quad(v(i,-1,0),v(i+1,-1,0),v(i+1,1,0),v(i,1,0),0xcc9b8d);
    for(const s of [-1,1]) {
      quad(v(i,s,0),v(i+1,s,0),v(i+1,s,.005),v(i,s,.005),0xdcb39f);
      quad(v(i,s,.005),v(i+1,s,.005),v(i+1,s,.024),v(i,s,.024),wood);
    }
  }
  use(61);
  B(x,z,.823,.152,.098,.017,wood);
  B(x,z,.84,.145,.09,.005,edge);
  use(69);
  lathe(p,x,z,.845,[[0,.023],[.006,.023,gold],[.011,.012,bronze],
    [.025,.013,ink],[.039,.024,wood],[.049,.021,edge],[.056,0,wood]]);
}

// Double blind rules and gilt corner ornaments on the writing leathers.
function desk(room,e,s,face,w,d) {
  room.detail(e,s,face,({p,use})=>{
    const a=w/2-.126,b=d/2-.12;
    use(69);
    for(const i of [-1,1]) for(const j of [-1,1]) {
      const v=(x,z)=>p(i*(a-x),j*(b-z),.801);
      for(const k of [0,.008]) {
        const c=k?bronze:gold;
        quad(v(k,k),v(a,k),v(a,k+.002),v(k,k+.002),c);
        quad(v(k,k+.002),v(k+.002,k+.002),v(k+.002,b),v(k,b),c);
      }
      for(let n=0;n<6;n++) {
        const t=TAU*n/6,leaf=(r,u)=>v(.036+r*cos(t)-u*sin(t),.036+r*sin(t)+u*cos(t));
        quad(leaf(.002,0),leaf(.012,.004),leaf(.023,0),leaf(.012,-.004),gold);
      }
    }
  });
}
desk(office,6.78,12.38,'N',2.76,1.08);
desk(office,8.57,18.84,'W',1.97,.82);
desk(study,-8.91,29.34,'S',2.06,.813);

office.detail(6.78,12.38,'N',f=>{
  blotter(f,.53,.154);
  const {B,p,use}=f;
  // Folding rule, brass hinge and alternating half-centimetre graduations.
  use(0);
  B(.023,-.224,.8,.5,.031,.008,0xd3ad73);
  for(let n=-49;n<=49;n++) {
    const x=.023+n*.005,z=-.2085-(n%10===0?.018:n%2?.005:.01);
    quad(p(x,z,.809),p(x+.001,z,.809),p(x+.001,-.209,.809),p(x,-.209,.809),ink);
  }
  use(69);
  f.R(.023,-.224,.809,.013,.002,.013,gold);
  f.R(.023,-.224,.811,.004,.002,.004,bronze);
  use(0);
  B(-.949,.024,.87,.207,.105,.002,paper);
  penwork(f,-1.027,.002,.873,.158,.057,4);
});

office.detail(8.57,18.84,'W',f=>{
  blotter(f,-.735,.082);
  const {B,p,use}=f;
  // Stepped correspondence rack with letters leaning against each partition.
  use(61);
  B(.649,-.039,.8,.305,.232,.021,wood);
  for(let j=0;j<4;j++) {
    const z=-.146+j*.069;
    B(.649,z,.821,.291,.011,.174-j*.036,edge);
    if(j===3) break;
    for(let i=0;i<3;i++) {
      use(0);
      const v=(x,t)=>p(.65+x+.011*sin(i+j),z+.057-.009*i-.029*t,.823+t*(.189-.028*j-.009*i+x*.043));
      quad(v(-.12,0),v(.12,0),v(.12,1),v(-.12,1),tint(paper,.89+i*.05));
      tri(v(-.12,1),v(.12,1),p(.65,z+.039-.009*i,.958-.028*j-.009*i),0xd1bb97);
    }
    use(61);
  }
  for(const i of [-1,1]) B(.649+i*.142,-.04,.821,.012,.222,.092,wood);
});
office.detail(1.93,19.42,'E',({B,use})=>{
  for(let j=0;j<4;j++) for(let k=-1;k<=1;k++) {
    const x=k*.647,y=.16+j*.44;
    use(69);
    B(x,.279,y,.171,.009,.037,bronze);
    use(0);
    B(x,.285,y+.005,.155,.003,.026,paper);
    for(let i=0;i<3;i++) B(x-.05+.045*i,.287,y+.016,.022+.011*cos(i+j+k),.002,.003,ink);
  }
});

study.detail(-8.91,29.34,'S',f=>{
  const {p,B,R,use}=f;
  // Pen rest, sealing wax with a melted end and a porcelain ink pot.
  use(69);
  for(const x of [.425,.561]) B(x,.192,.8,.012,.062,.021,gold);
  B(.493,.192,.809,.14,.014,.007,bronze);
  use(0);
  B(.491,.18,.821,.181,.012,.012,red);
  B(.578,.18,.822,.016,.009,.008,0x521c16);
  B(.481,.205,.821,.197,.009,.009,wood);
  use(69);
  B(.39,.205,.821,.025,.011,.01,gold);
  tri(p(.378,.2,.824),p(.378,.21,.824),p(.355,.205,.822),ink);
  use(glaze);
  lathe(p,.444,-.151,.8,[[0,.046],[.008,.05,0xbeb9a5],[.053,.048,0xe6e1d3],
    [.069,.029,0xf6eddb],[.081,.029,0xd5c6a6],[.083,.019,0xfff2cd]],16);
  use(0);
  R(.444,-.151,.874,.02,.006,.02,0x1b2029,16);
  R(.669,-.136,1.067,.025,.007,.023,0xe7d7ad);
  for(const [x,h] of [[-.014,.032],[.012,.019]])
    R(.669+x,-.123,1.221-h,.004,h,.003,0xffebc2,7);
});

// Enamel dial in front of the plain distant face. All marks are radial.
study.detail(-4.73,28.72,'S',({p,use})=>{
  const point=(a,r,z)=>p(r*sin(a),z,1.374+r*cos(a));
  use(glaze);
  for(let i=0;i<64;i++) {
    const a=TAU*i/64,b=TAU*(i+1)/64;
    tri(point(a,.12,.134),point(b,.12,.134),point(0,0,.134),0xf5eed7);
    use(69);
    for(const [r,z,t,h,c] of [[.12,.134,.124,.143,gold],[.124,.143,.132,.139,bronze],[.132,.139,.136,.107,gold]])
      quad(point(a,r,z),point(b,r,z),point(b,t,h),point(a,t,h),c);
    use(glaze);
  }
  use(0);
  for(let i=0;i<60;i++) {
    const a=i*TAU/60,r=i%5?.109:.104;
    quad(point(a-.008,r,.135),point(a+.008,r,.135),point(a+.008,.116,.135),point(a-.008,.116,.135),ink);
  }
  ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].forEach((digits,i)=>{
    const a=i*TAU/12;
    [...digits].forEach((letter,j)=>{
      const x=(j-(digits.length-1)/2)*.01;
      const v=(u,r)=>p(r*sin(a)+(x+u)*cos(a),.136,1.374+r*cos(a)-(x+u)*sin(a));
      const stroke=(l,h)=>quad(v(l-.0013,.074),v(l+.0013,.074),v(h+.0013,.099),v(h-.0013,.099),ink);
      if(letter==='I') stroke(0,0);
      else for(const sign of [-1,1]) stroke(letter==='V'?0:-sign*.004,sign*.004);
    });
  });
  for(const [a,r,z] of [[TAU*10.26/12,.072,.139],[TAU*16/60,.105,.141]]) {
    const v=(u,t)=>p(t*sin(a)+u*cos(a),z,1.374+t*cos(a)-u*sin(a));
    quad(v(0,-.021),v(.005,.025),v(0,r),v(-.005,.025),0x192530);
  }
  use(69);
  for(let i=0;i<12;i++) tri(point(0,0,.146),point(i*TAU/12,.008,.143),point((i+1)*TAU/12,.008,.143),gold);
});

// Moulded lozenges in the upper stove tiles, with a cast vent below.
function stove(room,e,s,w,d,c) {
  room.detail(e,s,'S',({p,B,use})=>{
    use(glaze);
    for(let row=4;row<9;row++) for(let col=-1;col<=1;col++) {
      const x=col*w*.27,y=.347+row*.284,z=d*.405+.008;
      const v=(a,r,h)=>p(x+r*cos(a),z+h,y+r*sin(a));
      for(let i=0;i<8;i++) {
        const a=i*TAU/8,b=(i+1)*TAU/8,r=i%2?.046:.083,t=i%2?.083:.046;
        quad(v(a,r,0),v(b,t,0),v(b,t*.7,.013),v(a,r*.7,.013),tint(c,1.04));
        tri(v(a,r*.7,.013),v(b,t*.7,.013),v(0,0,.007),tint(c,.88));
      }
    }
    use(69);
    const z=d*.52+.016;
    B(0,z,.462,.255,.012,.088,ink);
    for(let i=-4;i<=4;i++) B(i*.028,z+.008,.464,.009,.013,.085,bronze);
    for(const y of [.454,.55]) B(0,z+.008,y,.273,.017,.009,bronze);
    for(const y of [.486,.733]) B(-w*.208,z-.016,y,.044,.043,.056,ink);
  });
}
stove(office,2.19,10.88,.97,.97,0xb5c7af);
stove(study,-10.46,29.4,.8,.863,0xe1d6b2);
