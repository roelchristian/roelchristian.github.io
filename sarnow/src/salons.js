import {lustre,parkView,teaService} from './blueSalon.js';
import {cover as coverTag,squab} from './upholstery.js';
import {palaceFloor} from './palaceThresholds.js';
// Plate XXXI, rooms 4–7. The paired stoves, twelve covers, bench and
// two ranges of linen presses follow the drawing. Loose pieces are inferred.
import {box,quad,tri,ring,surface,TAU,tint,randomStream} from './mesh.js';
import {fortepiano} from './fortepiano.js';
import {musicCabinet,pianoStool,musicStand} from './musicFurniture.js';
import {upholstered} from './palaceTextiles.js';

const walnut=0x70422d, dark=0x44291f, gilt=0xb18e56, ivory=0xf7ecd5;
const blue=0x435e71, velvet=0x5b798e, leather=0x6b3128;
const sides=[-1,1], use=id=>surface(id,3);
const fixtures=[];
export const salonFurniture=[];

// The local front (+z) looks into the room. Keep the footprint available
// for the plan and collision checks even before the mesh is requested.
function frame(e,s,face='S') {
  const [u,v]=({S:[1,0],N:[-1,0],E:[0,1],W:[0,-1]})[face];
  const p=(x,z,h)=>[s+u*z-v*x,palaceFloor+h,-11-e-u*x-v*z];
  const B=(x,z,h,w,d,r,col)=>box(...p(x,z,h),u?d:w,r,u?w:d,col);
  const R=(x,z,h,a,r,b,col,n=10)=>ring(...p(x,z,h),a,r,b,col,n);
  return {p,B,R};
}
function place(e,s,face,w,d,draw,...args) {
  const [a,b]=(face==='N'||face==='S')?[w/2,d/2]:[d/2,w/2];
  salonFurniture.push([e-a,s-b,e+a,s+b]);
  fixtures.push(()=>draw(frame(e,s,face),w,d,...args));
}

function seat(f,w,d,col,arms=false,covering='morocco') {
  if(arms) return upholstered({...f,use,covering},w,d,col);
  const {B}=f;
  use(61);
  const a=w/2-.054,b=d/2-.063;
  for(const i of sides) {
    B(i*a,b,0,.052,.052,.395,walnut);
    B(i*a,-b,0,.061,.069,1.015,walnut);
  }
  B(0,0,.348,w-.046,d-.034,.061,dark);
  B(0,-b,.508,w-.05,.072,.475,walnut);
  B(0,-b,.961,w,.095,.072,walnut);
  use(coverTag(covering,f.p));
  squab(f.p,0,0,.408,w-.104,d,.079,col);
  B(0,-b,.55,w-.194,.115,.379,col);
}

function buffet({B},w,d) {
  use(61);
  const count=Math.round(w/.65), k=(w-.14)/count;
  B(0,0,.075,w-.045,d-.025,.881,dark);
  B(0,0,.126,w,d,.073,walnut);
  B(0,0,.911,w,d,.045,walnut);
  B(0,0,.956,w+.062,d+.054,.061,ivory);
  for(let j=0;j<count;j++) {
    const x=(j-(count-1)/2)*k;
    B(x,d/2,.214,k-.021,.054,.672,walnut);
    B(x,d/2+.03,.27,k-.118,.01,.552,dark);
    B(x,d/2+.04,.289,k-.158,.025,.514,0x8a5334);
    B(x+.12,d/2+.069,.637,.036,.056,.042,gilt);
  }
}

function stove({B},w,d) {
  use(0);
  const tile=0xc8d8c4, trim=0x709089;
  B(0,0,0,w,d,.22,trim);
  for(const [y,height,breadth,c] of [[.22,.96,.92,tile],[1.18,.124,1,trim],[1.304,1.58,.79,tile],
    [2.884,.096,.91,trim],[2.98,.089,.99,tile],[3.069,.052,.93,gilt]]) {
    B(0,0,y,w*breadth,d*breadth,height,c);
    if(height<.9) continue;
    const n=Math.round(height/.32);
    for(let j=1;j<n;j++) B(0,0,y+height*j/n,w*breadth+.006,d*breadth+.006,.011,trim);
    for(const i of sides) {
      B(i*w*breadth/6,0,y,.01,d*breadth+.008,height,trim);
      B(0,i*d*breadth/6,y,w*breadth+.008,.01,height,trim);
    }
  }
  B(0,.472*d,.316,.429,.061,.523,gilt);
  B(0,.506*d,.349,.37,.026,.46,0x35312c);
  for(let i=-2;i<=2;i++) B(i*.058,.53*d,.42,.017,.024,.172,0xa38249);
}

// The folds narrow at the cords, above a short train.
function curtains(e,s,face,col) {
  const {B,p,R}=frame(e,s,face);
  use(0);
  B(0,.25,4.18,2.57,.081,.075,walnut);
  use(123);
  B(0,.32,3.923,2.32,.127,.283,col);
  B(0,.33,3.91,2.342,.14,.022,tint(col,.77));
  if(col===blue) {
    use(69);
    for(const side of sides) R(side*1.287,.25,4.153,.055,.114,.054,gilt,10);
    use(123);
    for(let j=0;j<36;j++) {
      const v=(i,k)=>p((i/36-.5)*2.31,.406+.012*Math.cos(i*2.618),3.934-.128*Math.sin(i/12*Math.PI)**2+k);
      quad(v(j,0),v(j+1,0),v(j+1,.278),v(j,.278),tint(col,.9+.1*Math.cos(j*2.618)));
      quad(v(j,-.016),v(j+1,-.016),v(j+1,0),v(j,0),0xbc9e69);
    }
  }
  for(const i of sides) {
    const fold=(k,y,w)=>p(i*(1.054+(k/10-.53)*w),.244+(k%2)*.083,y);
    for(let k=0;k<10;k++) {
      const drape=(y,a,h,b)=>quad(fold(k,y,a),fold(k+1,y,a),fold(k+1,h,b),fold(k,h,b),tint(col,k%2?.89:1.17));
      drape(.035,.535,1.49,.239);
      drape(1.49,.239,4.18,.691);
    }
    B(i*1.046,.297,1.445,.277,.131,.076,gilt);
    B(i*.977,.348,1.212,.037,.036,.234,gilt);
    B(i*.977,.348,1.142,.069,.063,.112,gilt);
  }
}

// A distant ridge, the park and reflected sky, in a stepped gilt frame.
function landscape(e,s,face,w,seed) {
  const {p,B}=frame(e,s,face), rand=randomStream(seed),h=w*.59;
  use(0);
  for(const [z,a,c] of [[.039,.34,dark],[.072,.293,gilt],[.093,.21,0x9c682d],[.106,.094,gilt]]) {
    B(0,z,2.54-(h+a)/2,w+a,.041,h+a,c);
  }
  const at=(x,y,z=0)=>p(w*x,.13+z,2.54+h*y);
  tri(at(-.5,-.5),at(.5,-.5),at(.5,.5),0xedca8b,0xedca8b,0x5d7a88);
  tri(at(-.5,-.5),at(.5,.5),at(-.5,.5),0xedca8b,0x5d7a88,0x5d7a88);
  for(const [z,level,c] of [[.006,.02,0x737e80],[.011,-.061,0x505e46],[.016,-.265,0x9a8242],[.021,-.324,0x343e2a]]) {
    let last=level;
    for(let i=0;i<22;i++) {
      const x=i/22-.5,next=level+.084*Math.cos(i*.46+seed)+rand()*.079;
      const bottom=z===.006?-.159:z===.011?-.198:-.5;
      quad(at(x,bottom,z),at(x,last,z),at(x+1/22,next,z),at(x+1/22,bottom,z),tint(c,.94+rand()*.1));
      last=next;
    }
  }
  for(let j=0;j<13;j++) {
    const x=(rand()*.19+.27)*(j%2?1:-1);
    tri(at(x-.034,-.34,.03),at(x+.034,-.34,.03),at(x,.08+rand()*.33,.03),tint(0x313b2a,.84+rand()*.52));
  }
}

function pendant(e,s,n) {
  const {R}=frame(e,s);
  use(69);
  R(0,0,4.831,.181,.11,.44,gilt,20);
  R(0,0,3.061,.025,1.77,.025,gilt);
  R(0,0,2.772,.061,.284,.226,gilt);
  R(0,0,3.056,.226,.194,.069,gilt);
  for(let j=0;j<n;j++) {
    const a=j*TAU/n,x=.548*Math.cos(a),z=.548*Math.sin(a);
    box(s+z/2,palaceFloor+3.083,-11-e-x/2,.579,.032,.033,gilt,Math.PI/2-a);
    R(x,z,3.017,.028,.136,.124,gilt);
    use(100);
    R(x,z,3.153,.088,.135,.134,0xffe8bb);
    R(x,z,3.288,.134,.081,.077,0xffebc6);
    use(69);
    R(x,z,3.369,.081,.017,.081,gilt);
  }
}

export function posy({R},h) {
  use(0);
  R(0,0,h,.109,.151,.157,ivory);
  R(0,0,h+.151,.157,.114,.073,0x77929a);
  R(0,0,h+.265,.073,.037,.096,gilt);
  for(let j=0;j<9;j++) {
    const x=.119*Math.cos(j*2.4),z=.119*Math.sin(j*2.4);
    R(x*.59,z*.59,h+.295,.034,.109,.107,0x426244,6);
    R(x,z,h+.383,.063,.099,.052,[0xd5877b,ivory,0x9b3f45][j%3],7);
  }
}

function tea({R,p}) {
  use(61);
  R(0,0,.021,.336,.085,.24,dark);
  R(0,0,.106,.13,.411,.073,walnut);
  R(0,0,.517,.073,.133,.245,walnut);
  R(0,0,.65,.528,.055,.528,dark,24);
  R(0,0,.705,.534,.024,.534,gilt,24);
  R(0,0,.729,.527,.027,.527,walnut,24);
  teaService({p});
}

export function cover({B,R}) {
  use(0);
  R(0,0,.822,.099,.028,.144,0xc7bfa5,16);
  R(0,0,.85,.144,.008,.144,gilt,16);
  R(0,0,.858,.136,.005,.136,0xfff8ea,16);
  B(0,0,.863,.09,.188,.021,ivory);
  use(69);
  for(const i of sides) B(i*.19,0,.822,.022,.219,.009,0xb4af9c);
  R(.144,-.205,.822,.036,.084,.009,0xb2b7ac,7);
  R(.144,-.205,.906,.016,.073,.043,0xb2b7ac,9);
}

function dining({B},w,d) {
  use(61);
  for(const i of sides) for(const j of sides) B(i*.706,j*2,0,.117,.119,.769,walnut);
  B(0,0,.691,w,d,.104,dark);
  use(0);
  B(0,0,.484,w+.025,d+.025,.338,ivory);
  B(0,0,.532,w+.029,d+.029,.026,0xdac49b);
  for(const i of sides) {
    cover(frame(-5.19,22.6+i*2.06,i>0?'S':'N'));
    for(let j=-2;j<=2;j++) cover(frame(-5.19+i*.626,22.6+.912*j,i>0?'E':'W'));
    const {R}=frame(-5.19,22.6+i*.967);
    use(69);
    R(0,0,.822,.114,.057,.056,gilt);
    R(0,0,.879,.04,.217,.018,gilt);
    R(0,0,1.096,.017,.045,.073,gilt);
    use(0);
    R(0,0,1.141,.026,.213,.026,ivory,8);
  }
  posy(frame(-5.19,22.6),.822);
}

function folded({B},x,z,y,w,d,n) {
  use(0);
  for(let j=0;j<n;j++) {
    const dx=x+.019*Math.sin(j*7.2+y*96),h=y+j*.068;
    B(dx,z,h,w-.012*(j%3),d-.007*j,.064,[0xe8dec3,ivory,0xfff9e9][j%3]);
    if(j===n-1) B(dx-w*.29,z,h+.001,.027,d+.002,.064,0xa95544);
  }
}

function press(f,w,d) {
  const {B}=f;
  use(61);
  B(0,-d/2+.051,.135,w,.09,2.612,dark);
  B(0,0,.034,w,d,.191,walnut);
  B(0,0,2.737,w+.085,d+.063,.108,walnut);
  const bay=(w-.077)/4;
  for(let i=-2;i<=2;i++) B(i*bay,0,.225,.073,d,2.512,walnut);
  for(let i=0;i<5;i++) B(0,0,.225+i*.5,w,d+.018,.052,0xa3744e);
  for(let i=0;i<4;i++) {
    const x=(i-1.5)*bay;
    if(i===0 || i===3) {
      B(x,d*.5,.231,bay-.044,.047,2.493,walnut);
      for(const y of [.312,1.455]) {
        B(x,d*.5+.025,y,bay-.177,.022,1.095,dark);
        B(x,d*.5+.036,y+.047,bay-.267,.021,.997,0x935e3a);
      }
      B(x+(i===0?1:-1)*.306,d*.5+.076,1.196,.045,.078,.051,gilt);
    } else {
      for(let j=0;j<5;j++) {
        const y=.277+j*.5;
        if(j===1) for(const k of sides) folded(f,x+k*.21,.052,y,.378,.441,4+k);
        else folded(f,x,.05,y,.734,.454,3+(i+j)%4);
      }
      use(61);
    }
    B(x,d*.5+.017,.214,.124,.014,.048,gilt);
  }
}

function workTable(f,w,d) {
  const {B}=f;
  use(61);
  for(const i of sides) for(const j of sides) B(i*(w/2-.087),j*(d/2-.087),0,.089,.089,.813,walnut);
  B(0,0,.172,w-.099,d-.104,.055,walnut);
  B(0,0,.729,w-.096,d-.101,.091,dark);
  B(0,0,.815,w,d,.066,0xc39467);
  folded(f,-.722,0,.881,.621,.642,3);
  folded(f,.717,-.085,.881,.647,.47,5);
  use(0);
  B(0,.05,.881,.66,d+.081,.015,ivory);
  B(0,d/2+.028,.386,.66,.023,.509,ivory);
  for(const i of sides) B(.259*i,d/2+.043,.387,.018,.008,.507,0xa95544);
}

function carpet(e,s,w,d) {
  const {p}=frame(e,s);
  use(101);
  const a=p(-w/2,-d/2,.012),b=p(w/2,-d/2,.012),c=p(w/2,d/2,.012),f=p(-w/2,d/2,.012);
  tri(a,b,c,0,0xff0000,0xffff00);
  tri(a,c,f,0,0xffff00,0x00ff00);
}

// The lake enfilade stays open past the tail. Keep the passage door's
// inward swing clear between the cabinet and the keyboard.
place(-3.94,10.789,'S',2.269,.88,seat,velvet,true,'velvet');
place(-4.75,12.272,'S',1.07,1.07,tea);
place(-3.71,12.315,'W',.747,.718,seat,blue,true,'damask');
place(-7.35,11.95,'E',.747,.718,seat,blue,true,'damask');
place(-1.81,11.09,'W',1.07,.58,musicCabinet);
place(-4.02,15.30,'E',1.36,2.24,fortepiano);
place(-2.45,15.30,'W',.45,.45,pianoStool);
place(-3.63,14.18,'E',.56,.5,musicStand);
place(-2.027,16.371,'W',.942,.883,stove);
place(-2.027,18.042,'W',.942,.883,stove);
place(-5.19,22.6,'S',1.76,4.696,dining);
for(const i of sides) {
  for(let j=-2;j<=2;j++) place(-5.19+i*1.17,22.6+j*.912,i>0?'W':'E',.51,.568,seat,leather);
  place(-5.19,22.6+i*2.667,i>0?'N':'S',.61,.58,seat,leather,true);
}
place(-5.19,27.19,'N',3.352,.782,buffet);

// Waiting room between the secretary's office and the inner passage.
place(6.181,24.116,'E',3.142,.602,seat,0x465c45,true,'horsehair');
place(8.62,24.366,'W',.85,.542,buffet);
place(10.651,31.308,'E',3.986,.68,press);
place(16.185,31.308,'W',3.986,.68,press);
place(14.647,31.298,'W',2.239,.917,workTable);

export function buildSalons() {
  carpet(-4.12,11.978,2.963,3.202);
  carpet(-5.19,22.6,4.284,7.466);
  for(const build of fixtures) build();
  for(const s of [11.95,15.42]) curtains(-8.16,s,'E',blue);
  for(const s of [19,22.58,26.05]) curtains(-8.16,s,'E',0x774d45);
  parkView(frame(-3.84,10.22,'S'),2.04,false);
  parkView(frame(-3.76,16.98,'N'),1.59,true);
  landscape(-5.19,27.72,'N',3.286,61);
  landscape(-1.47,20.918,'W',2.495,29);
  landscape(5.79,24.116,'E',2.21,51);
  lustre(frame(-4.757,13.591));
  pendant(-5.19,22.6,8);
  pendant(7.47,24.646,3);
  // Porcelain stacked on the sideboard, papers between the court windows.
  for(const e of [-6.309,-4.071]) {
    const {R}=frame(e,27.19);
    for(let j=0;j<6;j++) R(0,0,1.017+j*.038,.124,.037,.161,ivory,16);
  }
  const {B}=frame(8.62,24.366,'W');
  B(0,0,1.017,.426,.296,.038,leather);
  B(0,0,1.055,.407,.265,.008,ivory);
  for(let j=0;j<6;j++) B(0,j*.029-.108,1.063,.31,.006,.001,walnut);
  surface(0);
}
