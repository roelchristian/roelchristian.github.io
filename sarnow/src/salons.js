import {drop,swag,binding} from './looms.js';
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
  // Separate throats into the masonry spine beside the passage.
  B(0,-.46,2.46,.186,.265,.186,0x373330);
  B(0,-.364,2.429,.248,.044,.248,0x78634e);
  B(0,.472*d,.316,.429,.061,.523,gilt);
  B(0,.506*d,.349,.37,.026,.46,0x35312c);
  for(let i=-2;i<=2;i++) B(i*.058,.53*d,.42,.017,.024,.172,0xa38249);
}

// The folds narrow at the cords, above a short train.
function curtains(e,s,face,col) {
  const {B,p,R}=frame(e,s,face);
  use(0);
  B(0,.25,4.18,2.57,.081,.075,walnut);
  const fabric=col===blue?'damask':'taffeta';
  if(col===blue){
    use(69);
    for(const side of sides) R(side*1.287,.25,4.153,.055,.114,.054,gilt,10);
  }
  swag(p,use,2.342,.373,4.21,col===blue?.418:.308,col,fabric);
  for(const i of sides) {
    drop(p,use,i,.287,[[.035,1.04,.535,.049],[.28,1.045,.452,.042],
      [1.49,1.046,.239,.02],[4.18,1.035,.691,.046]],col,fabric);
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

export function tea({R,p}) {
  use(61);
  R(0,0,0,.336,.106,.24,dark);
  R(0,0,.106,.13,.411,.073,walnut);
  R(0,0,.517,.073,.133,.245,walnut);
  R(0,0,.65,.528,.055,.528,dark,24);
  R(0,0,.705,.534,.024,.534,gilt,24);
  R(0,0,.729,.527,.027,.527,walnut,24);
  teaService({p});
}

// The back is the most conspicuous face of a chair drawn up to table.
// Sweep the crest and its narrow moulding between the two uprights.
export function diningChair({B,R,p},w,d,formal=false) {
  const a=w/2-.049,b=d/2-.056,wood=formal?0x633928:walnut;
  const hide=formal?0x603330:leather;
  use(61);
  for(const side of sides) {
    const x=side*a;
    B(x,-b,0,.052,.053,.987,wood);
    R(x,b,0,.016,.256,.032,wood,8);
    R(x,b,.256,.038,.027,.031,dark,8);
    B(x,b,.283,.059,.059,.121,wood);
    B(x,-b,.985,.065,.063,.033,dark);
    if(formal) {
      R(x,-b,1.018,.021,.037,.032,wood,8);
      R(x,-b,1.055,.032,.041,.009,wood,8);
    }
  }
  B(0,0,.348,w-.04,d-.046,.056,wood);
  B(0,-b,.566,2*a,.046,.043,wood);
  for(const side of sides) {
    B(side*(a-.032),-b,.609,.022,.047,.34,wood);
    B(side*(a-.058),-b-.026,.613,.008,.009,.319,0xb9854c);
  }
  function section(t) {
    const h=.965+(formal?.085:.046)*(1-t*t);
    return [[-.033,-.041],[-.033,.01],[-.039,.015],[-.039,.026],[.032,.026],[.032,-.041]]
      .map(([z,y])=>p(t*a,z-b,y+h));
  }
  let prev=section(-1);
  for(let i=1;i<=8;i++) {
    const next=section(i/4-1);
    for(let j=0;j<6;j++) {
      const k=(j+1)%6;
      quad(prev[j],prev[k],next[k],next[j],j===2?0xae7443:wood);
    }
    prev=next;
  }
  use(coverTag('morocco',p));
  squab(p,0,.011,.404,w-.047,d-.04,.084,hide);
  B(0,-b,.602,2*a-.066,.05,.335,hide);
  use(61);
  // A central splat covers the back seam and carries the carved boss.
  B(0,-b-.026,.604,.065,.016,formal?.417:.377,wood);
  B(0,-b-.036,.631,.033,.008,.282,0x905538);
  for(const side of sides) {
    const t=p(0,-b-.043,.785),u=p(.063*side,-b-.043,.785);
    for(const y of [.697,.873]) {
      const v=p(0,-b-.043,y),m=p(0,-b-.061,.785);
      tri(v,u,m,y>.785?0xb27946:0x88512f);
      tri(t,v,u,wood);
    }
  }
}

// A low open salt and a pepper caster share a chased foot.
export function cruet({R,B},x,z) {
  use(69);
  B(x,z,.822,.193,.094,.012,0xacaaa2);
  R(x-.043,z,.834,.032,.035,.049,0xc7c9bf,8);
  R(x-.043,z,.869,.044,.004,.044,0xfffae9,8);
  R(x+.052,z,.834,.029,.023,.019,gilt,8);
  R(x+.052,z,.857,.019,.051,.032,0xa8b3b2,8);
  R(x+.052,z,.908,.032,.029,.012,0xe1ded1,8);
  R(x+.052,z,.937,.009,.012,.008,gilt,6);
}

export function breadDish({R,B},z) {
  use(69);
  R(0,z,.822,.149,.05,.208,0xb4a88e,16);
  R(0,z,.872,.208,.009,.208,gilt,16);
  use(123);
  B(0,z,.881,.297,.297,.008,ivory);
  use(0);
  for(const i of sides) for(const j of sides) {
    const x=i*.071,t=z+j*.071;
    R(x,t,.889,.043,.032,.069,0xb77536);
    R(x,t,.921,.069,.036,.041,i===j?0xe4ad61:0xd4984a);
    B(x,t,.957,.055,.008,.003,0xf4d29c);
  }
}

// Local +z faces the diner. The raised rim, gilt line and recessed well
// share edges so the porcelain stays legible at a grazing angle.
export function cover(f,formal=false) {
  const {B,R,p}=f, enamel=formal?0x284758:0x42644e;
  use(0);
  R(0,0,.822,.091,.026,.141,0xcabfa8,16);
  R(0,0,.848,.141,.004,.141,gilt,16);
  R(0,0,.852,.135,.002,.135,enamel,16);
  R(0,0,.854,.123,.002,.123,0xfff9ec,16);
  use(123);
  if(formal) {
    // Pleats meeting at a crown, folded back over the foot.
    for(let i=0;i<8;i++){
      const a=i*TAU/8,b=(i+1)*TAU/8;
      const foot=t=>p(.093*Math.cos(t),.078*Math.sin(t),.856);
      const peak=(t,j)=>p(.047*Math.cos(t),.047*Math.sin(t),j%2?.953:1.018);
      const v=peak(a,i),u=peak(b,i+1);
      quad(foot(a),foot(b),u,v,i%2?ivory:0xfffcf0);
      tri(v,u,p(0,0,.914),0xdacbb2);
    }
  } else {
    B(0,0,.856,.109,.182,.016,ivory);
    B(.009,0,.872,.083,.18,.009,0xfff9ec);
    B(.009,.062,.881,.083,.009,.002,enamel);
  }
  use(69);
  const silver=0xc7c7bd;
  for(const x of formal?[-.218,-.174]:[-.174]) {
    B(x,.036,.822,.017,.146,.008,silver);
    B(x,-.048,.822,.029,.024,.009,silver);
    for(let i=-1;i<=1;i++) B(x+i*.011,-.085,.824,.005,.05,.004,silver);
  }
  B(.178,.066,.822,.021,.104,.014,ivory);
  B(.174,-.049,.824,.022,.127,.006,silver);
  if(formal) {
    B(.223,.034,.822,.016,.162,.009,silver);
    R(.223,-.072,.822,.015,.012,.025,silver,8);
  }
  goblet(f,.112,-.212,.822,false);
  if(formal) goblet(f,.211,-.171,.822,true);
}

function goblet({R},x,z,h,wine) {
  use(69);
  R(x,z,h,.033,.007,.009,0xd2d8d3,8);
  R(x,z,h+.007,.006,.065,.005,0xbac9c8,6);
  R(x,z,h+.072,.012,.036,.039,wine?0x78363b:0x99b3b5,8);
  R(x,z,h+.108,.039,wine?.025:.048,.034,0xdbe5df,8);
}

// The cloth hangs free of the rails. Work round the four edges in order
// so that adjoining falls meet even where the corners hang lower.
export function linen({p,B},w,d,formal) {
  use(61);
  B(0,0,.741,w-.024,d-.024,.068,dark);
  use(123);
  B(0,0,.809,w,d,.013,0xfffaec);
  for(const i of sides) for(const long of [true,false]) {
    const n=Math.ceil((long?d:w)/.085);
    function edge(j) {
      const t=2*j/n-1,corner=Math.pow(Math.abs(t),14);
      const fold=(.016+.012*Math.sin(j*1.65)+.006*Math.sin(j*.49))*(1-corner)+.023*corner;
      const hem=(formal?.48:.523)-.119*corner+.005*Math.sin(j*Math.PI*6/n);
      const pt=(a,h)=>long?p(i*(w/2+a),i*t*(d/2+a*corner),h):p(-i*t*(w/2+a*corner),i*(d/2+a),h);
      return [pt(0,.822),pt(fold*.84,hem+.054),pt(fold*.89,hem+.037),pt(fold,hem)];
    }
    let prev=edge(0);
    for(let j=1;j<=n;j++){
      const next=edge(j);
      for(let k=0;k<3;k++) quad(prev[k],next[k],next[k+1],prev[k+1],k===1?(formal?0xc3ab7d:0x93a085):ivory);
      prev=next;
    }
  }
}

export function compote({R},z,h) {
  use(69);
  R(0,z,h,.103,.028,.05,gilt);
  R(0,z,h+.028,.047,.095,.023,gilt);
  R(0,z,h+.123,.061,.076,.183,0xe0d8be,16);
  R(0,z,h+.199,.185,.012,.185,gilt,16);
  use(0);
  for(let i=0;i<10;i++) {
    const r=i<7?.121:.05,x=r*Math.cos(i*2.69),y=z+r*Math.sin(i*2.69);
    const b=h+(i<7?.211:.273),c=[0x983f32,0xdca354,0x91a151][i%3];
    R(x,y,b,.022,.046,.049,c,7);
    R(x,y,b+.046,.049,.041,.021,c,7);
    R(x,y,b+.087,.004,.016,.003,dark,5);
  }
}

export function decanters(f,h) {
  const {B,R}=f;
  use(69);
  B(0,0,h,1.25,.465,.021,0xbead91);
  B(0,0,h+.021,1.21,.425,.005,0x80908b);
  for(const i of sides) {
    const x=i*.157,b=h+.026;
    R(x,0,b,.085,.153,.095,i<0?0x693039:0xb88646,12);
    R(x,0,b+.153,.095,.074,.026,0xb9cbc8,12);
    R(x,0,b+.227,.026,.078,.036,0xdbe5de);
    R(x,0,b+.305,.022,.039,.049,0x9bacac,8);
    R(x,0,b+.344,.049,.036,.019,0xe8ece1,8);
    for(const z of [-.083,.083]) for(const a of [.36,.49]) goblet(f,i*a,z,b,false);
  }
}
// Place the same twelve settings in either orientation. The older room
// uses the original north-south frame, the family room faces the lake.
function dining(f,w,d,at=(x,z,face)=>frame(-5.19+x,22.6+z,face)) {
  const {B}=f;
  use(61);
  for(const i of sides) for(const j of sides) B(i*.706,j*2,0,.117,.119,.769,walnut);
  linen(f,w+.025,d+.025,false);
  compote(f,0,.822);
  for(const i of sides) {
    breadDish(f,i*1.436);
    cruet(f,.279*i,.49*i);
    cover(at(0,i*2.06,i>0?'S':'N'));
    for(let j=-2;j<=2;j++) cover(at(i*.626,.912*j,i>0?'E':'W'));
    const {R}=at(0,i*.967);
    use(69);
    R(0,0,.822,.114,.057,.056,gilt);
    R(0,0,.879,.04,.217,.018,gilt);
    R(0,0,1.096,.017,.045,.073,gilt);
    use(0);
    R(0,0,1.141,.023,.212,.019,ivory,8);
    R(0,0,1.353,.003,.013,.002,dark,5);
  }

}

export function familyTable({place},e,s) {
  const turn={S:'E',E:'N',N:'W',W:'S'};
  const at=(x,z,face='S')=>frame(e+z,s-x,turn[face]);
  place(e,s,'E',1.76,4.696,(f,w,d)=>dining(f,w,d,at));
  for(const i of sides){
    for(let j=-2;j<=2;j++)place(e+j*.912,s+i*1.22,i>0?'N':'S',.51,.568,diningChair);
    place(e+i*2.72,s,i>0?'W':'E',.61,.58,'armchair',leather,'morocco');
  }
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
  binding(p,use,w,d,0x785044,true,.012);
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
  for(let j=-2;j<=2;j++) place(-5.19+i*1.17,22.6+j*.912,i>0?'W':'E',.51,.568,diningChair);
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
  curtains(-11.16,11.3,'E',blue);
  curtains(-8.16,14.7,'E',blue);
  for(const s of [18.9,23,26.4]) curtains(-8.16,s,'E',0x774d45);
  parkView(frame(-3.84,10.22,'S'),2.04,false);
  parkView(frame(-3.76,16.98,'N'),1.59,true);
  landscape(-5.19,27.72,'N',3.286,61);
  landscape(-1.47,20.918,'W',2.495,29);
  landscape(5.79,24.116,'E',2.21,51);
  lustre(frame(-4.757,13.591));
  pendant(-5.19,22.6,8);
  pendant(7.47,24.646,3);
  // Porcelain stacked on the sideboard, papers between the court windows.
  const sideboard=frame(-5.19,27.19,'N');
  decanters(sideboard,1.017);
  for(const i of sides) {
    const {B,R}=sideboard;
    use(61);
    const x=i*.792;
    B(x,0,1.017,.24,.32,.051,walnut);
    use(0);
    for(let j=0;j<4;j++) {
      B(x,.005*(j%2),1.068+.038*j,.213,.292,.037,ivory);
      B(x,.152+.005*(j%2),1.084+.038*j,.197,.004,.005,0xb8a481);
    }
    use(69);
    R(i*1.463,0,1.017,.092,.038,.061,gilt);
    R(i*1.463,0,1.055,.048,.193,.108,0xbabcb3);
    R(i*1.463,0,1.248,.108,.032,.112,gilt);
    R(i*1.463,0,1.28,.094,.005,.094,0x515248);
  }
  use(0);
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
