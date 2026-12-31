import {openShell} from './serviceLeaves.js';
import {casement,thresholdTrim} from './exteriorDetail.js';
import {grassWind} from './herbs.js';
import {hearth} from './hearths.js';
// Street elevation after Plate VIII. All joinery is laid out in the same
// local frame as the floor plan, including the return into the kitchen.
import {inn,wing,world,innFloor,back,left,right,windows,doors,walls,openings,items} from './innPlan.js';
import {box,ring,tri,quad,tint,surface,TAU,randomStream} from './mesh.js';
import {roomAt} from './illumination.js';
import {inscription} from './lettering.js';

const signs=[-1,1],oak=0x956439,elm=0xb78a56,beam=0x5a3825,walnut=0x73452c,iron=0x353433,
  brass=0xbb9052,stone=0xb5a58e,cream=0xe8dab7,linen=0xf0e7cf,sage=0x697960,green=0x36534a,
  pottery=0xa55132,blue=0x405972,black=0x29221e;
function joinery(y,u=0,v=0,a=0) {
  const [x,z]=world(u,v),t=inn[4]+a,c=Math.cos(t),s=Math.sin(t);
  const p=(i,h,j)=>[x+c*i-s*j,y+h,z+s*i+c*j];
  const b=(i,h,j,w,H,d,col,angle=0)=>box(...p(i,h,j),w,H,d,col,t+angle);
  const r=(i,h,j,R,H,S,col,n=10)=>ring(...p(i,h,j),R,H,S,col,n);
  const face=(i,h,j,w,H,col)=>quad(p(i-w/2,h,j),p(i+w/2,h,j),p(i+w/2,h+H,j),p(i-w/2,h+H,j),col);
  return {p,b,r,face};
}
function bays(y,inside) {
  const frame=(u,v,du,dv)=>joinery(y,u-(inside?.32:0)*du,v-(inside?.32:0)*dv,Math.atan2(-du,dv)+(inside?Math.PI:0));
  for(const [u,v,du,dv] of windows) {
    const {b,face,p}=frame(u,v,du,dv);
    surface(61);
    b(0,.618,.059,1.54,.09,.26,oak);
    face(0,.69,.016,1.4,1.7,beam);
    surface(inside?41:2,inside?0:roomAt(p(0,1.47,0),u<4.45?.91:.48));
    face(0,.74,.032,1.24,1.57,inside?0xd5d6be:0x485c5c);
    surface(61);
    for(const k of [-1,0,1]) b(k*.625,.69,.069,k?.094:.058,1.66,.073,cream);
    for(let j=0;j<=3;j++) b(0,.693+.536*j,.068,1.34,j===0||j===3?.069:.037,.064,cream);
    if(!inside) {
      casement((i,j,t)=>p(i,.74+j,t),1.24,1.57,cream,.102);
      b(0,2.36,.055,1.5,.088,.17,cream);
      for(const k of signs) {
        const x=k*.997;
        for(let i=-1;i<=1;i++) face(x+i*.191,.704,.05,.187,1.64,tint(sage,1+i*.058));
        for(const h of [.88,2.07]) {
          face(x,h,.07,.556,.102,0x766547);
          face(x-k*.089,h+.033,.078,.366,.039,iron);
        }
      }
    } else if(v>0 || u>4.45) {
      b(0,1.387,.128,1.39,.026,.027,brass);
      surface(0);
      for(let i=0;i<14;i++) {
        const col=i%2?0xcbbd9e:linen;
        face((i-6.5)*.089,.846,.135,.09,.543,col);
        face((i-6.5)*.089,.898,.143,.09,.019,i%2?0x83523d:0x9a624a);
      }
    }
  }
  for(const {u,v,du,dv,width:w} of doors) {
    const {b,face,r,p}=frame(u,v,du,dv);
    if(!inside) thresholdTrim(p,w,2.31,.135,oak,true);
    surface(61);
    b(0,0,.019,w+.26,2.39,.056,beam);
    b(0,2.36,.066,w+.44,.126,.184,elm);
    for(const k of signs) {
      b(k*(w+.105)/2,0,.08,.1,2.36,.11,oak);
      const x=k*w/4;
      b(x,.013,.069,w/2-.024,2.306,.07,oak);
      for(const h of [.126,.848]) {
        face(x,h,.114,w/2-.163,.627,beam);
        face(x,h+.042,.119,w/2-.226,.546,elm);
      }
      surface(inside?41:2,inside?0:1);
      face(x,1.59,.113,w/2-.147,.605,inside?0xe3d8b9:0x35403e);
      surface(61);
      face(x,1.59,.122,.035,.605,cream);
      face(x,1.866,.123,w/2-.147,.037,cream);
      for(const h of [.12,1.48]) face(k*(w/2-.13),h,.13,.265,.053,iron);
    }
    surface(18);
    b(.104,.91,.135,.067,.242,.027,iron);
    b(.168,1.062,.185,.18,.028,.051,brass);
    if(!inside) {
      surface(16);
      for(let i=0;i<3;i++) b(0,-.49,.48-.136*i,w+1-.3*i,.269+.11*i,.96-.272*i,tint(stone,.92+i*.04));
      surface(18);
      for(const k of signs) {
        const a=k*(w/2+.34);
        b(a,2.16,.204,.045,.06,.405,iron);
        r(a,2.036,.374,.159,.126,.039,iron,6);
        r(a,1.799,.374,.093,.237,.107,0xe7b874,6);
        r(a,1.753,.374,.108,.046,.119,iron,6);
        for(const j of signs) b(a+.087*j,1.792,.395,.021,.25,.021,iron);
      }
    }
  }
  surface(0);
}

export function innFront(terrain,frame) {
  return openShell('inn',terrain,()=>streetFront(terrain,frame));
}
function streetFront(terrain,frame) {
  const y=innFloor(terrain),{b,p,r}=joinery(y);
  const {roof}=frame(inn[0],y,inn[1],inn[4]);
  surface(16);
  b(0,-.87,0,27.19,.87,10.68,stone);
  const ku=(left+right)/2,kv=back+wing[3]/2;
  b(ku,-.88,kv,8.82,.88,7.66,stone);
  surface(30);
  b(0,0,0,27,3.35,10.5,0xefe0be);
  b(ku,0,kv,8.7,2.87,7.5,0xe1cdab);
  surface(61);
  b(0,2.79,0,27.11,.57,10.6,0xc6ae8a);
  b(0,3.18,0,27.33,.16,10.79,beam);
  b(ku,2.68,kv,8.88,.17,7.68,beam);
  roof(0,3.35,.775,28.21,13.45,4.33,19.12,.14,0x6e5441,false,42);
  roof(ku,2.88,kv,9.68,8.54,2.68,5.5,.12,0x775b42,false,42);
  surface(61);
  b(0,7.637,.775,19.21,.136,.229,0x483931);
  for(const u of [-7.63,7.83]) {
    surface(37);
    b(u,5.95,-.52,.84,2.35,.76,0x9c6246);
    surface(16);
    b(u,8.24,-.52,1.04,.151,.935,stone);
    b(u,8.388,-.52,.77,.05,.58,black);
  }
  surface(37);
  b(-7.27,3.67,-10.2,.73,2.07,.76,0x965e46);
  b(-7.27,5.74,-10.2,.93,.158,.96,stone);
  hearth(p(-7.27,5.898,-10.2),'range');
  hearth(p(7.83,8.438,-.52),'inn');
  bays(y,false);
  surface(61);
  b(0,3.02,7.08,27.5,.239,.232,oak);
  for(let j=0;j<=9;j++) {
    const u=j*2.96-13.32;
    b(u,-.3,7.08,.19,3.41,.19,oak);
    b(u,-.61,7.08,.366,.8,.366,stone);
    b(u,.152,7.08,.294,.111,.294,beam);
    b(u,2.839,7.08,.294,.173,.29,elm);
    b(u,3.06,6.18,.136,.214,2.43,beam);
    for(const k of signs) {
      const pt=(a,h)=>p(u+k*a,h,7.08);
      quad(pt(0,2.22),pt(0,2.48),pt(.57,3.06),pt(.829,3.06),oak);
    }
  }
  for(const k of signs) {
    const x=k*8.6;
    for(const t of signs) b(x+1.53*t,-.46,6.4,.175,.555,.443,beam);
    b(x,.025,6.4,3.16,.085,.138,walnut);
    for(const j of signs) b(x,.094,6.4+j*.124,4,.092,.235,oak);
    const u=k*4.57;
    b(u,4.69,4.11,1.12,1.16,1.59,walnut);
    b(u,4.78,4.93,.87,.93,.065,0x414b49);
    b(u,4.76,4.99,.068,.96,.075,cream);
    b(u,5.17,4.99,.916,.062,.068,cream);
    tri(p(u-.81,5.84,5),p(u+.81,5.84,5),p(u,6.56,5),cream);
    for(const t of signs) quad(p(u+.875*t,5.84,5.11),p(u,6.59,5.11),p(u,6.59,2.2),p(u+.875*t,5.84,2.2),beam);
  }
  // Tying rail and a hollow oak trough on the sides of the approach.
  for(const k of signs) {
    b(8.73+k*2.16,-.58,10.27,.177,1.46,.177,beam);
    b(-8.42+k*1.17,-.59,9.74,.301,.531,.739,walnut);
    b(-8.42+k*1.66,-.1,9.74,.12,.394,.73,oak);
    b(-8.42,-.1,9.74+k*.315,3.28,.394,.093,oak);
  }
  b(-8.42,-.098,9.74,3.35,.107,.672,beam);
  b(-8.42,.151,9.74,3.22,.012,.55,0x556966);
  b(8.73,.67,10.27,4.66,.172,.149,oak);
  for(let j=-1;j<=1;j++) {
    const u=8.73+1.39*j;
    b(u,.63,10.27,.072,.253,.211,iron);
    for(let i=0;i<9;i++) {
      const pt=(i,r)=>p(u+Math.sin(i*TAU/9)*r,.603+Math.cos(i*TAU/9)*r,10.39);
      quad(pt(i,.073),pt(i,.091),pt(i+1,.091),pt(i+1,.073),iron);
    }
  }
  const rand=randomStream(1857);
  grassWind(3,y-.33);
  for(const a of [-12.47,-10.38,-7.23,-4.48,4.5,7.24,10.4,12.1]) for(let i=0;i<11;i++) {
    const x=a+.86*rand(),z=5.52+.43*rand();
    for(let j=0;j<5;j++) tri(p(x-.028,-.447,z),p(x+.032,-.447,z),
      p(x+rand()*.31-.15,-.261+rand()*.213,z+rand()*.37-.18),j%2?0x71763d:0x8a934c);
  }
  surface(61);
  // Painted board on the lintel and the green bush suspended by two links.
  b(0,2.56,5.39,2.68,.509,.084,beam);
  b(0,2.59,5.44,2.6,.45,.035,green);
  surface(0);
  inscription('KARCZMA',(u,h)=>p(u*.034,2.682+h*.029,5.469),cream);
  for(const k of signs) b(-4.06+k*.27,2.55,7.24,.026,.64,.026,iron);
  for(let i=0;i<26;i++) {
    const a=i*TAU/26;
    r(-4.06+.437*Math.cos(a),2.088+.437*Math.sin(a),7.25,.136,.148,.101,
      i%5===0?0xb1964c:i%2?0x566431:0x374b26,5);
  }
  surface(0);
}

function shell(y) {
  const {b,p}=joinery(y);
  surface(61);
  b(0,-.11,0,27,.096,10.5,beam);
  const rand=randomStream(1592);
  for(let j=0;j<37;j++) {
    const v=(j-18)*.278;
    let a=-13.22;
    while(a<13.22) {
      const w=Math.min(13.22-a,3.5+2.4*rand());
      b(a+w/2,-.02,v,w-.008,.02,.272,tint(0xab8052,.8+rand()*.26));
      a+=w;
    }
  }
  const mid=(left+right)/2;
  surface(16);
  b(mid,-.08,-8.48,8.7,.069,7,0x604b3e);
  for(let i=0;i<15;i++) for(let j=0;j<12;j++)
    b(mid+(i-7)*.56,-.017,-5.24-j*.56,.55,.017,.55,tint(0x995b43,.81+.3*rand()));
  surface(30);
  b(0,3.13,0,27,.15,10.5,0xd4c7a9);
  b(mid,2.82,-8.5,8.7,.134,7,0xc2b49b);
  for(const {u,v,w,d} of walls) {
    const h=v< -5.3?2.83:3.14;
    surface(30);
    b(u,.46,v,w,h-.46,d,cream);
    surface(61);
    b(u,0,v,w+.02,.48,d+.02,v< -5.3?0x847961:0x745039);
    for(const a of [.045,.455]) b(u,a,v,w+.066,.067,d+.066,beam);
  }
  for(const {u,v,w,d,vertical} of openings) {
    surface(30);
    b(u,2.25,v,w,.89,d,cream);
    surface(61);
    b(u,2.13,v,w+.094,.145,d+.094,walnut);
    b(u,0,v,w+.056,.022,d+.056,stone);
    for(const k of signs) {
      b(u+(vertical?0:k*w/2),0,v+(vertical?k*d/2:0),vertical?w+.09:.117,2.18,vertical?.117:d+.09,oak);
    }
  }
  surface(61);
  for(let i=-6;i<=6;i++) {
    const u=i*2.025;
    b(u,2.932,0,.195,.218,10.06,beam);
    for(const k of signs) b(u,2.77,k*4.67,.255,.17,.55,walnut);
  }
  for(const u of [-7.4,-5.48,-3.48,-1.46]) b(u,2.667,-8.39,.17,.172,6.64,beam);
  b(-4.37,2.757,.49,17.62,.182,.231,walnut);
  b(-7.63,2.21,-.37,.77,.94,.78,stone);
  // Darken the floor beneath the furniture, keeping the rugs clear.
  surface(0);
  for(const {u,v,w,d,kind} of items) {
    if(kind==='rug') continue;
    const a=w*.51,h=d*.49;
    quad(p(u-a,.003,v-h),p(u+a,.003,v-h),p(u+a,.003,v+h),p(u-a,.003,v+h),v< -5.1?0x613b2d:0x785536);
  }
  bays(y,true);
}
export function lamp({b,r},u,v,top) {
  surface(18);
  b(u,2.452,v,.019,Math.max(.02,top-2.45),.019,iron);
  r(u,2.386,v,.136,.071,.04,iron);
  r(u,2.296,v,.287,.11,.117,green,12);
  r(u,2.278,v,.29,.022,.289,brass,12);
  r(u,2.056,v,.069,.093,.132,brass);
  r(u,2.149,v,.134,.038,.088,brass);
  surface(62);
  r(u,2.187,v,.081,.095,.061,0xffde93);
  surface(0);
}
export function furnish(y,{kind,u,v,w,d,variant:k},frame=joinery) {
  const turn=kind==='shelf'&&k || (kind==='bed'||kind==='wash')&&k<0;
  const {b,p,r,face}=frame(y,u,v,turn?Math.PI:0);
  const rand=randomStream(284+Math.round((u+14)*317+v*6));
  function legs(h,t=.084) {
    for(const i of signs) for(const j of signs) b(i*(w*.5-.127),0,j*(d*.5-.083),t,h,t,walnut);
  }
  function jug(x,h,z,s=1,col=pottery) {
    surface(0);
    r(x,h,z,.086*s,.144*s,.128*s,col);
    r(x,h+.144*s,z,.128*s,.118*s,.062*s,col);
    r(x,h+.262*s,z,.06*s,.044*s,.085*s,col);
    r(x,h+.306*s,z,.062*s,.004*s,.062*s,black);
    b(x+.147*s,h+.115*s,z,.03*s,.139*s,.03*s,col);
    for(const t of [.107,.237]) b(x+.099*s,h+t*s,z,.106*s,.028*s,.03*s,col);
    r(x,h+.116*s,z,.127*s,.023*s,.131*s,cream);
  }
  function bowl(x,h,z,col=linen) {
    surface(0);
    r(x,h,z,.074,.065,.139,col);
    r(x,h+.065,z,.14,.014,.14,blue);
    r(x,h+.079,z,.124,.002,.124,0xc5b69b);
  }
  function bottle(x,h,z) {
    surface(0);
    const col=[green,0x4b502b,0x69391b,0x34483a][Math.floor(rand()*4)];
    const h0=h+.157+rand()*.087;
    r(x,h,z,.053,h0-h,.053,col,8);
    r(x,h0,z,.053,.052,.022,col,8);
    r(x,h0+.052,z,.022,.093,.022,col,8);
    r(x,h0+.145,z,.024,.017,.024,oak,8);
    if(rand()>.47) r(x,h+.065,z,.055,.082,.055,cream,8);
  }
  function mug(x,h,z) {
    surface(0);
    r(x,h,z,.067,.139,.076,0xcba767,8);
    r(x,h+.139,z,.077,.012,.077,cream,8);
    r(x,h+.151,z,.061,.002,.061,beam,8);
    b(x+.091,h+.05,z,.022,.078,.027,brass);
    for(const a of [.04,.117]) b(x+.08,h+a,z,.052,.019,.02,brass);
  }
  function bread(x,h,z) {
    r(x,h,z,.173,.053,.185,0x9a4b21,10);
    r(x,h+.053,z,.185,.07,.126,0xc17d38,10);
    for(const a of [-.074,0,.074]) b(x+a,h+.122,z,.018,.007,.156,0xe0ad66,-.46);
  }
  surface(61);
  if(kind==='bench' || kind==='settle') {
    b(0,.413,0,w,.065,d,oak);
    b(0,.19,0,w-.28,.082,.061,walnut);
    for(const i of signs) {
      b(i*(w*.5-.24),0,0,.092,.42,d*.87,walnut);
      b(i*(w*.5-.24),.338,0,.245,.076,d*.88,beam);
    }
    if(kind==='settle') for(const i of [-1,0,1]) b(0,.487+i*.16+.204,-.29,w,.131,.069,walnut);
  } else if(kind==='table'||kind==='work') {
    const h=kind==='work'?.91:.783;
    legs(h-.084,.104);
    for(const j of signs) {
      b(0,h-.185,j*(d/2-.096),w-.187,.105,.069,walnut);
      b(j*(w/2-.127),.164,0,.088,.092,d-.088,beam);
    }
    b(0,.164,0,w-.204,.086,.075,walnut);
    for(let j=-1;j<=1;j++) b(0,h-.087,j*d/3,w,.087,d/3-.007,tint(elm,1+j*.046));
    surface(0);
    if(kind==='work') {
      b(0,h,0,1.09,.045,.62,oak);
      bread(.218,h+.046,.04);
      b(-.19,h+.052,.06,.311,.013,.054,0xabab9b,.2);
      b(-.414,h+.055,.015,.161,.028,.045,beam,.2);
      jug(-.93,h,.21,1.27);bowl(-.76,h,-.189);
      for(let i=0;i<8;i++) {
        const x=.824+.182*(i%2)+.03*rand(),z=-.29+Math.floor(i/2)*.169;
        const col=i%3?0xb67436:0x7a873a;
        r(x,h,z,.039,.073,.076,col,7);
        r(x,h+.073,z,.076,.067,.028,col,7);
        r(x,h+.14,z,.017,.037,.007,green,5);
      }
    } else {
      if(k===5 || k===1) {
        b(0,h+.001,0,.637,.006,d+.014,linen);
        for(const j of signs) {
          b(0,h-.214,j*(d/2+.007),.637,.222,.014,linen);
          for(const t of [.154,.19]) b(0,h-t,j*(d/2+.016),.638,.014,.009,0x963b2b);
        }
      }
      if(k!==3) jug(-.012,h+.008,.045,.96,k%2?green:pottery);
      for(const i of signs) {
        const x=i*(w*.5-.468);
        mug(x,h+.002,i*.21);
        if(k%2) bowl(x-.206*i,h+.002,-i*.165);
        if(k===0 || k===2) b(x-.202*i,h+.002,-i*.128,.13,.006,.185,cream,i*.29);
      }
      if(k===3) {
        b(0,h+.001,0,.55,.036,.35,walnut);
        for(let j=0;j<5;j++) for(const t of signs) r((j-2)*.091,h+.037,t*.104,.033,.022,.033,(t*j)%2?black:cream,8);
      } else if(w>3) bread(-.617,h+.002,-.091);
    }
  } else if(kind==='stool') {
    for(let i=0;i<3;i++) b(.143*Math.sin(i*TAU/3),0,.143*Math.cos(i*TAU/3),.047,.445,.047,walnut);
    r(0,.421,0,.215,.061,.218,oak);
  } else if(kind==='counter'||kind==='dresser'||kind==='chest'||kind==='wash'||kind==='desk') {
    const h=kind==='chest'?.57:kind==='counter'?1.059:.843;
    b(0,.056,0,w-.09,h-.12,d-.059,walnut);
    b(0,0,0,w,.138,d,beam);
    b(0,h-.088,0,w,.088,d,elm);
    const count=Math.ceil(w/.77);
    for(let i=0;i<count;i++) {
      const x=((i+.5)/count-.5)*w;
      face(x,.179,d/2,.86*w/count,h-.31,beam);
      face(x,.217,d/2+.011,.76*w/count,h-.395,oak);
      b(x,h-.267,d/2+.03,.107,.024,.063,brass);
    }
    if(kind==='counter') {
      for(const i of [-1,0,1]) b(i*2,.147,.399,.046,.044,.168,brass);
      b(0,.145,.478,4.23,.045,.048,brass);
      for(let i=0;i<4;i++) mug(-1.94+i*.236,h,.113);
      jug(.3,h,0,1.12,blue);bowl(.82,h,.054);
      b(1.65,h,0,.523,.042,.364,0x5f2922);
      for(const i of signs) {
        b(1.65+i*.124,h+.042,0,.236,.01,.328,cream);
        for(let j=0;j<8;j++) b(1.65+i*.124,h+.053,-.122+j*.031,.177,.003,.005,0x836b52);
      }
      b(1.92,h+.006,.042,.019,.019,.267,black,.31);
    } else if(kind==='wash') {
      jug(.31,h,0,1.36,linen);
      r(-.218,h,0,.156,.144,.252,linen);
      r(-.218,h+.145,0,.212,.003,.212,0x93a39b);
      b(-.23,1.15,.42,.59,.71,.074,beam);
      b(-.23,1.2,.367,.49,.6,.042,0x95a6a0);
    } else if(kind==='desk') {
      b(0,h,0,.53,.038,.418,green);
      b(0,h+.04,0,.458,.007,.389,cream);
      bottle(.04,h,.52);mug(-.11,h,-.51);
    } else if(kind==='dresser') {
      for(let j=0;j<6;j++) jug(-1.34+j*.53,h,.03,1+.25*rand(),j%2?blue:pottery);
    } else {
      for(const i of signs) b(i*.56,h,0,.049,.013,d,iron);
    }
  } else if(kind==='shelf') {
    for(const j of [-1,0,1]) b(j*(w/2-.067),0,-.17,.093,2.34,.177,walnut);
    for(let j=0;j<4;j++) {
      const h=.684+j*.497;
      b(0,h-.06,0,w,.06,d,oak);
      for(let i=0;i<9;i++) {
        const x=(i-4)*w*.102;
        if(k || j===0) {
          if(i%3===1) jug(x,h,0,.88,i%2?pottery:green);
          else for(let l=0;l<1+i%3;l++) bowl(x,h+l*.046,0);
        } else if(j===2 && i%2) mug(x,h,0);
        else {
          bottle(x-.101,h,.033);
          if(rand()>.28) bottle(x+.08,h,-.091);
        }
      }
      surface(61);
    }
  } else if(kind==='keg') {
    const a=w*.429;
    for(const [h,R,H,S] of [[0,a,.44,a*1.15],[.44,a*1.15,.433,a]]) r(0,h,0,R,H,S,oak,14);
    for(const h of [.059,.251,.615,.787]) {
      const R=a*(1.17-.31*Math.abs(.44-h));
      r(0,h,0,R,.049,R,iron,14);
    }
    r(0,.873,0,a,.025,a,beam,14);
    r(0,.898,0,a*.9,.016,a*.9,elm,14);
    b(0,.33,a,.071,.059,.168,brass);
  } else if(kind==='sacks') {
    for(let i=0;i<2;i++) {
      const z=i*.738-.37;
      r(0,0,z,.28,.58,.37,0xc2a476);
      r(0,.58,z,.37,.208,.081,0xd5bc89);
      r(0,.788,z,.081,.139,.153,0xa48b59);
    }
  } else if(kind==='pegs') {
    b(0,1.701,0,w,.16,.085,oak);
    for(let j=-1;j<=1;j++) b(j*.43,1.779,-.084,.043,.042,.183,iron);
    b(-.36,.576,-.107,.376,1.13,.139,k?green:0x504435);
    r(.319,1.79,-.053,.245,.041,.245,0x594132);
    r(.319,1.831,-.053,.157,.14,.126,0x80644a);
  } else if(kind==='bed') {
    legs(.421);
    b(0,.289,0,w,.17,d,walnut);
    b(0,.442,0,w-.047,.18,d-.077,linen);
    b(0,.618,.801,.834,.132,.414,cream);
    b(0,.746,.797,.761,.032,.322,linen);
    // Two travelling boots set beside the footboard.
    for(const t of signs) {
      if(frame!==joinery)continue;
      const x=k*(.74+t*.122);
      b(x,.019,-.867,.184,.128,.37,0x3f2c23);
      r(x,.093,-.778,.092,.342,.106,0x573c2c);
      r(x,.435,-.778,.082,.004,.082,black);
    }
    for(const j of signs) {
      b(0,.282,j*(d/2-.046),w,j>0?.75:.486,.085,oak);
      for(const i of signs) r(i*(w/2-.046),0,j*(d/2-.046),.057,j>0?1.12:.83,.052,walnut);
    }
    surface(0);
    b(0,.615,-.251,w-.029,.061,1.49,k>0?0x8e4732:green);
    b(0,.676,.39,w-.03,.025,.201,linen);
    for(let j=0;j<5;j++) b(0,.677,-.81+j*.069,w-.03,.006,j%2?.032:.013,cream);
  } else if(kind==='rug') {
    surface(0);
    b(0,.005,0,w,.011,d,0x743e2d);
    for(let j=-10;j<=10;j++) b(0,.016,j*.082,w,.004,j%3?.013:.047,j%2?sage:0xc69c6c);
  } else if(kind==='stove'||kind==='range') {
    const stove=kind==='stove',h=stove?2.35:1.037;
    surface(16);
    b(0,0,0,w,.204,d,stone);
    b(0,.2,0,w-.096,h-.2,d-.096,stove?green:cream);
    b(0,h,0,w,.119,d,stove?sage:iron);
    if(stove) {
      for(let j=0;j<7;j++) for(let i=0;i<4;i++) {
        const col=tint(0x58806b,.89+.182*rand());
        for(const t of signs) {
          b((i-1.5)*(w-.107)/4,.23+j*.301,t*(d/2-.046),(w-.142)/4,.287,.026,col);
          b(t*(w/2-.046),.23+j*.301,(i-1.5)*(d-.107)/4,.026,.287,(d-.142)/4,col);
        }
      }
      b(0,h+.119,0,.48,.71,.46,stone);
    } else {
      b(-.57,1.143,0,.629,1.7,d,0xcdbe9f);
      b(0,2.048,0,w,.134,d,walnut);
      b(-.166,2.179,0,w-.353,.67,d-.25,cream);
      for(const j of signs) {
        r(.21,1.155,.531*j,.24,.324,.263,j>0?iron:pottery);
        r(.21,1.479,.531*j,.281,.078,.091,iron);
        r(.21,1.552,.531*j,.054,.054,.061,brass);
      }
    }
    b(w/2,.306,0,.07,.599,.701,iron);
    b(w/2+.04,.387,0,.019,.425,.493,black);
    surface(62);
    for(let j=0;j<13;j++) {
      const z=(j-6)*.033,a=w/2+.057;
      tri(p(a,.395,z-.043),p(a,.404,z+.046),p(a,.448+rand()*.215,z+rand()*.076-.038),j%2?0xd84c17:0xff8d26);
    }
    surface(0);
    for(let j=-2;j<=2;j++) b(w/2+.085,.394,j*.095,.022,.393,.015,iron);
    b(w/2+.091,.462,0,.021,.018,.498,iron);
    b(w/2+.094,.735,.313,.1,.039,.152,iron);
  } else if(kind==='logs') {
    for(let j=0;j<4;j++) for(let i=0;i<5-j;i++)
      b((i-2+j*.5)*.226,.018+j*.128,0,.206,.12,d*.9,tint(oak,.73+.34*rand()),(rand()-.5)*.08);
  } else if(kind==='sink') {
    legs(.79);
    b(0,.747,0,w,.109,d,oak);
    for(const j of signs) {
      r(j*.533,.855,0,.262,.299,.351,walnut);
      r(j*.533,1.111,0,.354,.044,.359,iron);
      r(j*.533,1.155,0,.316,.003,.316,0x647f80);
    }
  } else if(kind==='clock') {
    b(0,0,0,.422,1.68,.344,walnut);
    b(0,1.68,0,.549,.692,.46,beam);
    b(0,2.372,0,.57,.076,.53,elm);
    b(.281,1.78,0,.029,.47,.404,cream);
    for(let i=0;i<12;i++) b(.305,2+.167*Math.sin(i*TAU/12),.16*Math.cos(i*TAU/12),.021,.03,.022,iron);
    b(.306,2,0,.025,.143,.021,iron);
    b(.306,2,-.061,.025,.026,.13,iron);
  }
}

export function buildInn(terrain) {
  const y=innFloor(terrain),f=joinery(y);
  openShell('inn',terrain,()=>shell(y),true);
  for(const item of items) furnish(y,item);
  for(const {kind,u,v} of items) if(kind==='table'||kind==='work') lamp(f,u,v,kind==='work'?2.83:3.13);
  for(const [u,v] of [[-5.5,-2.86],[11.3,-2.46],[11.3,2.46],[6.6,-2.38]]) lamp(f,u,v,3.13);
  surface(0);
}
