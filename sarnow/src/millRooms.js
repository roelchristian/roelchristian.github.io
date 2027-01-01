import {openShell} from './serviceLeaves.js';
import {box,ring,quad,tri,tint,randomStream,surface,TAU} from './mesh.js';
import {mx,mz,width,length,base,rise,bay,flights,cells,gearZ,spindle,runs,wheel,countershaft} from './millPlan.js';

const oak=0x92603c,elm=0xb28653,dark=0x553522,walnut=0x70432a,iron=0x373934,brass=0xc19454,
  lime=0xe4d6b6,stone=0xaea18b,pine=0xceaa79,linen=0xd3bd95,green=0x48594c,black=0x282520;
const both=[-1,1];
function frame(x,y,z) {
  const p=(u,h,v)=>[mx+x+u,y+h,mz+z+v];
  const b=(u,h,v,...args)=>box(...p(u,h,v),...args);
  const r=(u,h,v,...args)=>ring(...p(u,h,v),...args);
  return {p,b,r};
}

// The horizontal axle turns the pit wheel, then the upright shaft. Its
// spur wheel drives the two smaller pinions at the runner spindles.
function cog(cx,y,cz,vertical,teeth,radius,thick,phase=0) {
  const {p}=frame(cx,y,cz);
  const pt=(i,r,h)=>{
    const a=(i+phase)*TAU/teeth;
    return vertical?p(r*Math.cos(a),r*Math.sin(a),h):p(r*Math.cos(a),h,r*Math.sin(a));
  };
  function wedge(i,j,r,R,h,H,col) {
    for(const d of [h,H]) quad(pt(i,r,d),pt(j,r,d),pt(j,R,d),pt(i,R,d),col);
    for(const a of [i,j]) quad(pt(a,r,h),pt(a,R,h),pt(a,R,H),pt(a,r,H),col);
    for(const t of [r,R]) quad(pt(i,t,h),pt(j,t,h),pt(j,t,H),pt(i,t,H),col);
  }
  const h=thick/2,root=radius-.055;
  for(let i=0;i<teeth;i++) {
    surface(61);
    wedge(i,i+1,root*.73,root,-h,h,i%2?walnut:oak);
    wedge(i-.194,i+.194,root-.016,radius+.06,-h*.86,h*.86,i%3?elm:pine);
    surface(0);
    wedge(i,i+1,0,radius*.32,-h-.04,h+.04,iron);
    if(i%Math.max(2,Math.round(teeth/6))===0) {
      surface(61);
      wedge(i-.23,i+.23,radius*.22,root*.82,-h*.87,h*.87,oak);
    }
  }
  surface(0);
}
// The outside wheel is animated independently of the room. Equal pulleys
// preserve both sense and angular velocity on the raised countershaft.
export const axlePose=t=>shaftPose(t,wheel[1]);
function shaftPose(t,y) {
  const x=wheel[0],a=-.31*t,c=Math.cos(a),s=Math.sin(a);
  return [c,s,0,0,-s,c,0,0,0,0,1,0,x-c*x+s*y,y-s*x-c*y,0,1];
}
function spin(u,speed) {
  const x=mx+u,z=mz+gearZ;
  return t=>{
    const a=t*speed,c=Math.cos(a),s=Math.sin(a);
    return [c,0,s,0,0,1,0,0,-s,0,c,0,x-c*x+s*z,0,z-s*x-c*z,1];
  };
}
export const rotors=[
  {pose:t=>shaftPose(t,countershaft),build(){
    cog(spindle,countershaft,gearZ+.39,true,24,.78,.19);
    const {p}=frame(spindle,countershaft,gearZ);
    for(let i=0;i<16;i++) {
      const at=(j,z)=>p(.215*Math.cos(j*TAU/16),.215*Math.sin(j*TAU/16),z);
      quad(at(i,.385),at(i,3.71),at(i+1,3.71),at(i+1,.385),i%2?iron:black);
    }
  }},
  {pose:spin(spindle,-.62),build(){
    const {r}=frame(spindle,0,gearZ);
    r(0,4,0,.111,2.997,.111,iron,12);
    cog(spindle,5.64,gearZ,false,12,.39,.163,.5);
    cog(spindle,6.293,gearZ,false,42,1.5,.244);
  }},
  ...runs.map(u=>({pose:spin(u,1.86),build(){
    const {r}=frame(u,0,gearZ);
    r(0,4.36,0,.083,3.6,.083,iron,10);
    cog(u,6.293,gearZ,false,14,.5,.207,.5);
    r(0,8.01,0,.068,.26,.068,iron,6);
  }}))
];
export const driveBounds={l:mx-4.35,r:mx+1.65,n:mz+10.47,f:mz+15.91,b:3.99,t:8.3};

function stairs({b,p},run) {
  const {x,start,end}=run,dir=Math.sign(end-start);
  surface(61);
  for(let j=0;j<17;j++) {
    const v=start+(j+.5)*.3,h=(j+1)*rise/17;
    b(x,h-.078,v,1.57,.077,.326,j%2?oak:walnut);
    b(x,h-.065,v-dir*.149,1.57,.067,.043,elm);
  }
  for(const k of both) {
    const u=x+k*.751;
    const a=(s,t,h)=>p(u+s,rise*t+h,start+t*(end-start));
    for(const s of [-.046,.046]) for(const h of [-.22,1]) {
      quad(a(s,0,h),a(s,1,h),a(s,1,h+.101),a(s,0,h+.101),walnut);
      quad(a(-.046,0,h),a(.046,0,h),a(.046,1,h),a(-.046,1,h),elm);
    }
    for(let j=0;j<=5;j++) b(u,j*rise/5-.12,start+j*(end-start)/5,.095,1.2,.095,oak);
  }
}
function shell(i,y) {
  const f=frame(0,y,0),{p,b,r}=f,rand=randomStream(874+i*73);
  surface(61);
  // Leave the well over the ascending flight open. The boards on the
  // landing continue right across the building.
  const cut=flights[i-1];
  for(let j=0;j<106;j++) {
    const v=(j-52.5)*.3;
    const section=(a,d)=>{
      b((a+d)/2,-.142,v,d-a,.142,.2999,tint(0xa5784b,.84+rand()*.22));
      b((a+d)/2,-.002,v-.148,d-a,.004,.005,dark);
    };
    if(cut && v> -9.9 && v< -4.5) {
      section(-6.25,cut.x-.81);
      section(cut.x+.81,6.25);
    } else section(-6.25,6.25);
  }
  if(i===2) b(0,3.23,0,width,.14,length,walnut);
  for(const k of both) {
    surface(30);
    b(6.193*k,0,0,.366,3.28,length,lime);
    b(0,0,k*15.61,width,3.28,.36,lime);
    surface(61);
    b(k*5.967,0,0,.13,.24,length,dark);
    b(0,0,k*15.37,width,.24,.136,dark);
    for(let j=-4;j<=4;j++) {
      const z=j*bay,x=5.939*k;
      if((!i && j===(k===1?0:-1)) || (k===-1 && !j)) {
        b(x,0,z,.125,2.7,2.84,black);
        for(let n=-5;n<=5;n++) b(x-k*.082,.043,z+n*.247,.112,2.56,.238,n%2?oak:walnut);
        for(const a of both) {
          for(const h of [.37,2.22]) b(x-k*.167,h,z+a*.723,.092,.125,1.235,iron);
          b(x-k*.157,.01,z+a*1.45,.21,2.717,.155,dark);
        }
        b(x-k*.099,2.63,z,.245,.2,3.06,dark);
        continue;
      }
      windowFrame(f,k,0,z);
    }
    for(const u of [-4.25,0,4.25]) if(k<0 || u!==0) windowFrame(f,0,k,u);
    surface(61);
    for(let j=-4;j<5;j++) b(k*5.918,0,(j-.5)*bay,.18,3.12,.177,walnut);
    for(const [a,d] of [[-15.44,-9.7],[-4.6,15.44],[-9.7,-4.6]]) {
      if(i<2 && a===-9.7 && k===1 && i===1) continue;
      b(k*2.24,2.72,(a+d)/2,.23,.264,d-a,dark);
    }
  }
  surface(61);
  for(let j=-5;j<=5;j++) {
    const v=j*2.83;
    const end=i<2 && v< -4.5 && v> -9.8?flights[i].x-.85:6;
    b((end-6)/2,2.829,v,end+6,.151,.171,walnut);
  }
  if(i<2) stairs(f,flights[i]);
  // The stair rail on the upper floor guards the long edge of the well.
  if(cut) {
    for(const k of both) {
      for(let j=0;j<=4;j++) b(cut.x+.791*k,0,-9.69+1.27*j,.084,.986,.084,oak);
      for(const h of [.49,.948]) b(cut.x+.791*k,h,-7.15,.084,.081,5.16,elm);
    }
    for(const h of [.49,.948]) b(cut.x,h,cut.start,1.65,.079,.086,elm);
  }
  for(const z of [-12.9,-2.3,6.1,10.8]) {
    const x=z>9?2.72:.28;
    surface(18);
    b(x,2.486,z,.026,.76,.026,iron);
    r(x,2.323,z,.245,.177,.058,green,10);
    r(x,2.067,z,.139,.054,.131,iron,8);
    surface(62);
    r(x,2.121,z,.103,.206,.108,0xf7cc86,8);
    surface(18);
    for(const k of both) b(x+k*.117,2.099,z,.021,.254,.021,iron);
  }
  surface(0);
}
function windowFrame(f,nx,nz,a) {
  const part=(off,h,w,H,d,col)=>f.b(nx*(5.99-d)+nz*(a+off),h,nz*(15.412-d)+nx*(a+off),nx?.09:w,H,nx?w:.09,col);
  surface(61);
  part(0,.719,1.62,1.87,.018,dark);
  surface(41);
  part(0,.804,1.412,1.68,.071,0xd1cfb2);
  surface(61);
  for(const k of [-1,0,1]) part(.694*k,.794,.069,1.713,.127,oak);
  for(let j=0;j<4;j++) part(0,.786+j*.551,1.43,.048,.126,elm);
  part(0,.679,1.766,.122,.195,walnut);
}

function sack({r,b},u,h,v,colour,size=1) {
  surface(0);
  r(u,h,v,.243*size,.547*size,.324*size,colour,9);
  r(u,h+.547*size,v,.325*size,.242*size,.061*size,tint(colour,1.064),9);
  r(u,h+.784*size,v,.068*size,.039*size,.079*size,dark,8);
  r(u,h+.823*size,v,.076*size,.109*size,.159*size,colour,9);
  for(const k of both) b(u,h+.309*size,v+k*.303*size,.136*size,.056*size,.014,0x944b31);
}
function hopper({p,b},x,h,v,w,d,H) {
  surface(61);
  const a=(s,t,q)=>p(x+s*(.084+(w/2-.084)*q),h+H*q,v+t*(.084+(d/2-.084)*q));
  for(const k of both) {
    quad(a(-1,k,0),a(1,k,0),a(1,k,1),a(-1,k,1),elm);
    quad(a(k,-1,0),a(k,1,0),a(k,1,1),a(k,-1,1),oak);
    b(x,h+H,v+k*d/2,w+.09,.091,.067,walnut);
    b(x+k*w/2,h+H,v,.073,.091,d,walnut);
  }
  surface(0);
  b(x,h+H-.086,v,w*.82,.045,d*.82,0xdaae5f);
}
function furnish(y,{u,v,w,d,kind,k}) {
  const f=frame(u,y,v),{b,p,r}=f;
  const rand=randomStream(Math.floor(15431+u*379+v*119));
  const feet=(h=.81)=>{
    for(const a of both) for(const t of both) b(a*(w/2-.121),0,t*(d/2-.121),.137,h,.137,walnut);
  };
  const boards=(h=.81)=>{
    feet(h);
    for(const k of [-1,0,1]) b(0,h-.1,k*d/3,w,.1,d/3-.01,k?oak:elm);
  };
  surface(61);
  if(kind==='post') {
    b(0,0,0,w,2.89,d,oak);
    b(0,.031,0,.341,.267,.349,iron);
    b(0,2.53,0,.351,.219,.792,walnut);
    for(const t of both) for(const a of both) {
      const pt=(z,h)=>p(a*.084,h,z*t);
      quad(pt(.08,1.798),pt(.08,2.07),pt(.72,2.71),pt(1.01,2.71),oak);
    }
  } else if(kind==='chimney'||kind==='wall') {
    surface(kind==='chimney'?37:30);
    b(0,0,0,w,3.086,d,kind==='chimney'?0xb48a6d:lime);
    surface(61);
    b(0,0,0,w+.041,.23,d+.041,walnut);
    if(kind==='wall') b(0,2.01,0,w+.058,.115,d+.058,walnut);
  } else if(kind==='stack'||kind==='landing') {
    const n=Math.max(1,Math.floor(w/.666)),m=Math.max(1,Math.floor(d/.666));
    b(0,0,0,w,.104,d,walnut);
    for(let j=0;j<m;j++) for(let i=0;i<n;i++) {
      if(i+j && rand()<.17) continue;
      const x=(i-(n-1)/2)*.672,z=(j-(m-1)/2)*.672;
      sack(f,x,.104,z,tint(linen,.76+.26*rand()),.835+.23*rand());
    }
  } else if(kind==='rack'||kind==='press') {
    for(const i of both) for(const t of both) b(i*(w/2-.069),0,t*(d/2-.07),.081,2.37,.087,walnut);
    for(let i=0;i<4;i++) {
      const h=.383+i*.573;
      b(0,h-.064,0,w,.064,d,oak);
      for(let j=0;j<Math.floor(d/.58);j++) {
        const z=-d/2+.319+.607*j;
        if(kind==='press'||(i+j)%3) {
          b(0,h,z,w*.73,.247,.498,i%2?pine:elm);
          b(-Math.sign(u)*w*.375,h+.086,z,.013,.079,.177,iron);
        } else {
          r(0,h,z,.152,.34,.201,walnut);
          r(0,h+.313,z,.203,.039,.207,iron);
          r(0,h+.353,z,.169,.003,.169,0xc89549);
        }
      }
    }
  } else if(kind==='desk'||kind==='work') {
    boards();
    if(kind==='desk') {
      b(0,.81,.082,.786,.049,.515,0x693828);
      for(const t of both) {
        b(t*.186,.86,.083,.361,.016,.481,lime);
        for(let i=0;i<9;i++) b(t*.186,.877,-.104+.041*i,.275,.003,.005,walnut);
      }
      r(.59,.81,.148,.078,.118,.064,iron);
      b(.59,.918,.148,.022,.22,.02,black);
      for(let j=0;j<5;j++) b(-.93,.814+j*.062,-.081,.451,.058,.31,j%2?green:walnut,.04*j);
    } else {
      for(let j=0;j<4;j++) {
        const x=-1.03+.388*j;
        b(x,.814,0,.046,.057,.69,walnut,.091*j);
        b(x-.023*j,.866,-.265,.292,.084,.115,iron);
      }
      r(.901,.81,0,.34,.125,.34,elm,18);
      r(.901,.936,0,.304,.009,.304,0x766347,18);
      for(let j=0;j<3;j++) b(-.56,.012,j*.266-.26,1.33,.273,.208,oak);
    }
  } else if(kind==='stool') {
    feet(.419);r(0,.419,0,.246,.061,.249,elm);
  } else if(kind==='scale') {
    b(0,0,0,w,.177,d,walnut);
    b(0,.177,0,w-.11,.056,d-.079,iron);
    b(.66,.23,0,.154,1.423,.159,iron);
    b(0,1.578,0,1.848,.065,.065,brass);
    for(let j=0;j<28;j++) b(-.832+j*.061,1.607,0,.011,.03,.069,iron);
    b(.175,1.481,0,.118,.24,.177,iron);
    r(.874,1.014,0,.016,.594,.016,iron);
    r(.874,.917,0,.107,.143,.113,brass);
    sack(f,-.359,.236,0,linen);
  } else if(kind==='cart') {
    b(0,.363,0,1.012,.1,1.34,oak);
    for(const k of both) {
      b(k*.382,.471,.4,.081,.692,.081,elm);
      b(k*.382,1.112,.558,.077,.074,.411,walnut);
      const pt=(i,t,s)=>p(k*t,.37+.354*s*Math.sin(i*TAU/14),.354*s*Math.cos(i*TAU/14));
      for(let i=0;i<14;i++) {
        quad(pt(i,.534,1),pt(i+1,.534,1),pt(i+1,.624,1),pt(i,.624,1),iron);
        quad(pt(i,.624,.82),pt(i,.624,1),pt(i+1,.624,1),pt(i+1,.624,.82),walnut);
        if(i%2===0) tri(pt(i,.624,0),pt(i,.624,1),pt(i+.41,.624,1),elm);
      }
    }
    sack(f,0,.463,-.137,linen,.857);
  } else if(kind==='packing'||kind==='chute') {
    const boxZ=kind==='chute'?0:-.35;
    b(0,kind==='chute'?0:1.11,boxZ,.37,kind==='chute'?2.99:1.88,.346,oak);
    for(const h of [1.22,2.34]) b(0,h,boxZ,.408,.089,.389,iron);
    if(kind==='packing') {
      b(0,1.096,boxZ,.57,.079,.462,dark);
      b(.19,1.312,boxZ,.867,.041,.393,elm);
      b(.595,1.298,boxZ,.067,.142,.474,iron);
      b(.595,1.322,boxZ-.312,.089,.073,.224,walnut);
      b(0,0,0,w,.12,d,walnut);
      for(const t of both) b(.73*t,.12,-.356,.089,1.004,.089,oak);
      b(0,1.052,-.355,1.575,.089,.104,oak);
      surface(0);
      r(0,.121,-.193,.319,.516,.356,linen);
      r(0,.637,-.193,.356,.419,.167,0xcdab79);
      sack(f,.516,.124,.271,linen,.678);
    }
  } else if(kind==='gearing') {
    for(const s of both) {
      b(s*2.92,0,-.2,.174,2.957,.178,walnut);
      b(s*2,.01,-.5,.388,.317,.378,stone);
      b(s*2,.321,-.5,.253,.149,.253,iron);
      b(s*2.91,0,-2.45,.125,.986,.125,oak);
      for(const h of [.494,.956]) b(s*2.91,h,0,.114,.077,5.03,oak);
    }
    for(const h of [.494,.956]) b(0,h,-2.45,5.98,.084,.097,elm);
    b(0,2.743,-.5,6.11,.196,.26,dark);
    b(0,.016,-.5,.694,.202,.694,stone);
    b(0,0,1.63,1.14,.663,.69,stone);
    b(0,.623,1.63,1.227,.125,.784,walnut);
    for(const t of both) b(.342*t,.746,1.63,.162,.489,.623,iron);
  } else if(kind==='stones') {
    surface(16);
    r(0,0,0,1.015,.249,1.011,stone,24);
    r(0,.249,0,.878,.19,.877,lime,24);
    surface(61);
    r(0,.439,0,.931,.539,.929,elm,24);
    for(const h of [.467,.865]) r(0,h,0,.945,.057,.945,iron,24);
    for(let i=0;i<24;i++) {
      const a=i*TAU/24;
      b(.925*Math.cos(a),.439,.925*Math.sin(a),.021,.53,.018,walnut,a);
    }
    r(0,.978,0,.96,.071,.96,oak,24);
    r(0,1.05,0,.193,.011,.193,black);
    for(const k of both) {
      b(k*.728,1.046,0,.103,.433,.124,walnut);
      b(0,1.408,k*.367,1.669,.115,.107,oak);
      b(k*.728,1.353,0,.108,.121,.959,elm);
    }
    hopper(f,0,1.334,0,1.352,1.22,.909);
    b(0,1.23,.109,.241,.104,.482,walnut);
    // Feed shoe, cord and adjustable peg on the horse.
    b(0,1.203,.086,.308,.035,.517,elm);
    for(const t of both) {
      b(.143*t,1.223,.084,.031,.091,.499,elm);
      b(.12*t,1.215,-.156,.012,.274,.013,linen);
    }
    b(.411,1.281,-.401,.045,.249,.058,iron);
    b(.411,1.518,-.401,.233,.061,.088,elm);
  } else if(kind==='outlet') {
    b(0,.378,.19,.344,.261,.958,oak);
    b(0,0,-.33,.371,.627,.35,walnut);
    b(0,.608,-.33,.429,.056,.428,elm);
    b(0,.011,-.33,.402,.069,.422,iron);
    for(const z of [-.088,.392]) b(0,.361,z,.361,.295,.047,iron);
  } else if(kind==='bolter') {
    feet(1.208);
    for(const h of [.352,1.953]) b(0,h,0,w,.135,d,walnut);
    for(let j=0;j<7;j++) {
      const z=(j-3)*.855;
      for(const t of both) b(t*(w/2-.08),.369,z,.119,1.61,.092,oak);
    }
    const at=(i,z,R)=>p(R*Math.cos(i*TAU/8),1.237+.066*z+R*Math.sin(i*TAU/8),z);
    for(let i=0;i<8;i++) {
      quad(at(i,-2.65,.55),at(i,2.65,.55),at(i+1,2.65,.55),at(i+1,-2.65,.55),i%2?linen:lime);
      for(let j=-2;j<=2;j++) quad(at(i,j,.567),at(i,j+.099,.567),at(i+1,j+.099,.567),at(i+1,j,.567),iron);
    }
    for(let j=-1;j<=1;j++) b(0,.009,j*1.65,1.18,.355,1.492,elm);
    hopper(f,0,2.091,2.18,.95,.915,.569);
  } else if(kind==='bins') {
    b(0,0,0,w,.21,d,walnut);
    for(const t of both) {
      b(t*(w/2-.06),0,0,.121,1.49,d,oak);
      b(0,0,t*(d/2-.06),w,1.49,.121,oak);
    }
    for(let i=0;i<3;i++) {
      const x=k?0:(i-1)*w/3,z=k?(i-1)*d/3:0;
      const a=k?w:w/3,l=k?d/3:d;
      b(x,0,z,.119,1.534,.119,walnut);
      b(x-a/2+.057,0,z,.114,1.53,l,elm);
      b(x,0,z-l/2+.057,a,1.53,.108,elm);
      surface(0);
      b(x,.41,z,a-.198,.917-.162*i,l-.196,i===1?0xac884e:0xdab171);
      surface(61);
      for(const h of [.239,.847,1.312]) b(x,h,z,a+.024,.049,l+.027,walnut);
    }
  } else if(kind==='hoist') {
    for(const t of both) b(0,0,t*1.043,.176,3.07,.19,walnut);
    b(0,2.62,0,.32,.284,2.492,oak);
    for(let i=0;i<12;i++) {
      const a=i*TAU/12;
      b(.254*Math.cos(a),1.69+.254*Math.sin(a),0,.132,.127,1.97,i%2?elm:oak);
    }
    b(0,1.714,1.24,.123,.135,.637,iron);
    b(0,1.138,1.49,.084,.658,.092,iron);
    b(.178,1.177,1.49,.39,.083,.093,elm);
    for(let i=0;i<11;i++) {
      const a=i*TAU/11;
      b(.324*Math.cos(a),1.69+.324*Math.sin(a),0,.073,.151,1.056,linen);
    }
  } else if(kind==='dressing') {
    for(const k of both) b(0,0,.71*k,2.23,.44,.168,oak);
    surface(16);
    r(0,.441,0,1.012,.36,1.012,stone,32);
    r(0,.802,0,.199,.013,.199,black,16);
    for(let i=0;i<15;i++) {
      const a=i*TAU/15;
      b(.564*Math.cos(a),.803,.564*Math.sin(a),.775,.007,.026,0x746452,a+.237);
    }
    b(0,.843,.55,.442,.091,.101,iron);
    b(0,.837,.297,.043,.041,.531,oak);
  }
  surface(0);
}
// Stone dresser's picks and spare hoops on the end wall.
function tools(y) {
  const {b,p}=frame(-1.23,y,15.236);
  surface(61);
  b(0,1.68,.1,3.13,.19,.134,walnut);
  for(const k of both) b(k*1.38,1.737,.014,.063,.063,.123,iron);
  for(let i=0;i<4;i++) {
    const x=-1.245+.388*i;
    b(x,1.659,-.01,.071,.084,.265,oak);
    b(x,1.013+.069*i,-.046,.046,.803-.069*i,.059,elm);
    b(x-.022,1.766,-.046,.287,.089,.091,iron);
  }
  surface(0);
  for(let i=0;i<3;i++) {
    const x=.464+.391*i;
    b(x,1.664,-.006,.047,.071,.267,oak);
    const pt=(j,r)=>p(x+Math.cos(j*TAU/20)*r,1.442-.046*i+Math.sin(j*TAU/20)*r,-.051*i);
    const r=.295+.046*i;
    for(let j=0;j<20;j++) quad(pt(j,r),pt(j+1,r),pt(j+1,r-.031),pt(j,r-.031),i===1?elm:iron);
  }
}
function spill(x,y,z,grain) {
  const {p}=frame(x,y+.008,z),rand=randomStream(Math.floor(2771+x*137+z*71));
  surface(0);
  for(let j=0;j<46;j++) {
    const a=rand()*TAU,d=rand()**1.6;
    const u=Math.cos(a)*d*.678,v=Math.sin(a)*d*.355;
    const w=grain?.013:.011+.09*(1-d)*rand();
    const h=grain?.008:w*.514;
    const colour=tint(grain?0xddb261:0xd6b888,.82+.23*rand());
    quad(p(u-w,0,v),p(u,.001,v+h),p(u+w,0,v),p(u,0,v-h),colour);
  }
}
export function buildMillRooms() {
  for(let i=0;i<3;i++) {
    const y=base+i*rise;
    if(i===0) openShell('mill',null,()=>shell(i,y),true);
    else shell(i,y);
    for(const item of cells[i]) furnish(y,item);
    if(i===2) tools(y);
    for(const u of runs) spill(u,y,i===0?9.966:i===1?9.88:10.06,i===2);
  }
}
