// All fittings stay within the tower's existing furniture and wall clearances.
// Keep the coarser work in the static scene. The nearby pass carries inlay,
// dial graduations, gilt bindings and the joints of the old store.
import {CASTLE,observingFloor,towerFloors,observingLevel} from './castlePlan.js';
import {register} from './exteriorDetail.js';
import {box,ring,quad,tri,tint,TAU,randomStream,surface} from './mesh.js';

const {x:X,y:Y,z:Z}=CASTLE;
const at=(x,y,z)=>[X+x,Y+y,Z+z];
const timber=(x,y,z,...rest)=>box(...at(x,y,z),...rest);
const round=(x,y,z,...rest)=>ring(...at(x,y,z),...rest);
const {cos,sin}=Math;
const oak=0x765039, walnut=0x482f22, dark=0x2f221c, brass=0xc19753, light=0xe3cb90,
  slate=0x383f40, ink=0x272727, vellum=0xdac69c, indigo=0x35464b, madder=0x7d3831;
function flat(x,y,z,w,d,col) {
  quad(at(x-w/2,y,z-d/2),at(x+w/2,y,z-d/2),at(x+w/2,y,z+d/2),at(x-w/2,y,z+d/2),col);
}
// The inside face of the tower is a 32-sided drum. Interpolate along each
// chord so even very thin panels sit proud of the plaster at their centres.
function bay(i){
  const a=i*TAU/32,b=(i+1)*TAU/32;
  return (u,y,r=3.30)=>at(r*(cos(a)*(1-u)+cos(b)*u),y,r*(sin(a)*(1-u)+sin(b)*u));
}
function lining(){
  surface(17);
  for(let i=0;i<32;i++){
    const q=bay(i);
    const strip=(y,h,r,c)=>quad(q(0,y,r),q(1,y,r),q(1,y+h,r),q(0,y+h,r),c);
    // Oiled oak panelling in the cabinet, a scrubbed skirting upstairs.
    strip(4,.93,3.30,oak);
    quad(q(.08,4.17,3.29),q(.92,4.17,3.29),q(.92,4.82,3.29),q(.08,4.82,3.29),walnut);
    for(const y of [4,8]) strip(y,.12,3.25,walnut);
    strip(4.91,.088,3.24,walnut);
    strip(4.998,.028,3.27,oak);
    strip(7.52,.29,3.28,walnut);
    strip(11.4,.41,3.28,walnut);
  }
  // Joists run to a trimmer at the stair opening.
  surface(61);
  for(const h of [7.81,11.81]){
    for(const z of [-2.56,-1.75,-.94,-.13,.68]){
      if(h>10 && Math.abs(z)<.8) continue;
      timber(0,h-.17,z,2*Math.sqrt(3.35**2-z*z),.17,.14,walnut);
    }
    for(const x of [-1.48,1.48]) timber(x,h-.17,1.81,.16,.17,2.28,walnut);
  }
  // Thick stone flags in short broken courses, staggered at the portal.
  surface(16);
  const rng=randomStream(1652);
  for(let j=-6;j<=6;j++){
    const a=.494*j-.24,b=a+.48;
    const edge=z=>Math.sqrt(3.32**2-z*z);
    for(let x=-3.66+(j%2)*.33;x<3.36;x+=.82){
      const start=z=>Math.max(-edge(z),x),end=z=>Math.min(edge(z),x+.804);
      if(end(a)-start(a)<.03 || end(b)-start(b)<.03) continue;
      quad(at(start(a),.035,a),at(end(a),.035,a),at(end(b),.035,b),at(start(b),.035,b),tint(0x948775,.88+.25*rng()));
    }
  }
  for(let i=0;i<4;i++) flat(3.43+i*.44,.032,0,.431,1.56,tint(0xa89a83,.95+.06*rng()));
}
function storeCourses() {
  const rnd=randomStream(1324);
  surface(16);
  for(let i=1;i<31;i++){
    const p=bay(i);
    const light=[15,16,23,24].includes(i);
    for(let row=0;row<9;row++){
      const y=.038+.329*row;
      if(light && row>=5 && row<=7) continue;
      const left=.01+rnd()*.009,right=.98+rnd()*.011;
      const r=3.292+.019*rnd(),col=tint(0x93846c,.85+.27*rnd()+row*.013);
      const cut=(a,b)=>quad(p(a,y,r),p(b,y+.007,r),p(b-.009,y+.309,r),p(a+.012,y+.306,r),col);
      if((i+row)%3===0){
        const u=.28+.42*rnd();
        cut(left,u-.016);cut(u+.013,right);
      }else cut(left,right);
    }
  }
  surface(61);
  for(let i=0;i<4;i++) for(let j=-3;j<=3;j++){
    const z=.27*j+(i%2)*.058,y=.155+i*.238;
    // Radial drying cracks on the cut ends of the firewood.
    const a=rnd()*TAU;
    tri(at(-2.34,y,z),at(-2.34,y+.085*cos(a),z+.085*sin(a)),
      at(-2.34,y+.085*cos(a+.18),z+.085*sin(a+.18)),dark);
  }
  surface(18);
  for(const x of [-.62,.62]){
    for(let i=0;i<5;i++) timber(x,.11+i*.14,-2.317,.016,.016,.015,slate);
    timber(x,.858,-2.71,.078,.009,.73,slate);
  }
  surface(17);
  for(let i=-1;i<=1;i++) timber(i*.38,.106,-2.365,.345,.485,.035,oak);
  surface(0);
}
function study(){
  // A woven rug and a turned-back blanket on the day bed.
  surface(216);
  for(const [inset,col] of [[0,dark],[.028,madder],[.061,vellum],[.079,indigo],[.17,vellum],[.19,madder]])
    flat(-.7,4.008+inset*.05,-.2,2.35-2*inset,1.36-2*inset,col);
  const rhombus=(x,y,z,r,c)=>quad(at(x-r,y,z),at(x,y,z-r),at(x+r,y,z),at(x,y,z+r),c);
  for(let i=-1;i<=1;i++){
    const x=-.7+i*.62;
    rhombus(x,4.021,-.2,.30,vellum);
    rhombus(x,4.025,-.2,.268,indigo);
    rhombus(x,4.029,-.2,.163,madder);
    rhombus(x,4.033,-.2,.09,light);
  }
  for(let i=-7;i<=7;i++) for(const s of [-1,1])
    rhombus(-.7+.14*i,4.019,-.2+s*.556,.047,i%2?madder:vellum);
  const fold=(i,x)=>{
    const z=-.83+i*.044;
    return at(x,4.581+.026*cos(i*1.57)+.009*sin(i+x),z);
  };
  for(let i=0;i<13;i++){
    const col=[1,3,10,12].includes(i)?0xc59661:madder;
    quad(fold(i,-2.95),fold(i,-2.12),fold(i+1,-2.12),fold(i+1,-2.95),col);
    const hem=j=>at(-2.093+.014*cos(j*1.57),4.17+.022*sin(j*1.7),-.83+j*.044);
    quad(fold(i,-2.12),hem(i),hem(i+1),fold(i+1,-2.12),tint(col,.86));
  }
  // Fire grate, cast mouldings, a hooded flue collar and a pen tray.
  surface(18);
  for(const y of [4.18,4.81,4.95]) round(-1.86,y,-2.05,.287,.035,.284,slate,12);
  for(let i=-2;i<=2;i++) timber(-1.86+.042*i,4.33,-1.74,.024,.113,.024,ink);
  round(-1.86,7.69,-2.05,.12,.12,.18,slate,10);
  timber(.54,4.80,-2.29,.39,.019,.095,walnut);
  timber(.53,4.821,-2.29,.30,.012,.013,oak,.097);
  timber(.68,4.821,-2.276,.032,.012,.012,brass,.097);
}
// The observing floor has a flush brass meridian through the axis of
// the pier and a fitted case for the eyepieces.
function meridian(){
  const h=observingFloor;
  surface(18);
  const point=(i,r)=>at(r*cos(i*TAU/64),h+.011,r*sin(i*TAU/64));
  for(let i=0;i<64;i++){
    for(const [r,t,c] of [[.68,.75,walnut],[.75,.78,brass]])
      quad(point(i,r),point(i+1,r),point(i+1,t),point(i,t),c);
    if(i%8===0){
      const r=i%16?.57:.43;
      tri(point(i-1,.68),point(i,r),point(i,.68),light);
      tri(point(i+1,.68),point(i,r),point(i,.68),brass);
    }
  }
  for(const s of [-1,1]) flat(1.43*s,h+.009,0,1.29,.023,brass);
  surface(61);
  timber(.55,h+.785,-1.76,.34,.074,.25,walnut);
  timber(.55,h+.86,-1.76,.302,.008,.221,indigo);
  timber(.55,h+.855,-1.878,.34,.229,.026,oak);
  timber(.55,h+.873,-1.862,.30,.193,.012,indigo);
  surface(18);
  for(let i=-1;i<=1;i++){
    const x=.55+i*.095;
    round(x,h+.869,-1.745,.034,.072+i*.022,.034,brass,9);
    round(x,h+.941+i*.022,-1.745,.041,.023,.041,ink,9);
    round(x,h+.964+i*.022,-1.745,.026,.004,.026,0x446470,9);
  }
  timber(.55,h+.812,-1.63,.05,.04,.012,brass);
}
// An ivory rule along the near edge of the chart, and open brass
// dividers on the unoccupied strip beside the chart.
function drawingTools(){
  const h=towerFloors[observingLevel-1]+.795;
  surface(17);
  timber(.05,h,-1.873,.51,.009,.036,vellum);
  surface(18);
  for(const side of [-1,1]){
    const z=-2.31,angle=.16*side;
    timber(.793-.13*sin(angle),h-.011,z+.13*cos(angle),.012,.014,.26,brass,angle);
    const tip=(u,v)=>at(.793+u*cos(angle)-v*sin(angle),h-.004,z+v*cos(angle)+u*sin(angle));
    tri(tip(-.007,.26),tip(.007,.26),tip(0,.309),ink);
  }
  round(.793,h-.011,-2.31,.022,.022,.022,brass,8);
  round(.793,h+.011,-2.31,.009,.005,.009,slate,6);
  surface(0);
}
function fineWork(){
  const rule=towerFloors[observingLevel-1]+.806;
  for(let i=0;i<=48;i++){
    const d=i%8===0?.026:i%4===0?.019:.009;
    flat(-.19+.01*i,rule,-1.891+d*.5,.002,d,ink);
  }
  const facet=(x,y,z,w,h,c)=>quad(at(x,y,z-w/2),at(x,y+h,z-w/2),
    at(x,y+h,z+w/2),at(x,y,z+w/2),c);
  surface(18);
  for(let j=0;j<5;j++) for(let k=0;k<13-j;k++){
    const z=-.83+.095*k,y=4.271+.35*j,h=.22+.022*((k+2*j)%4);
    facet(2.569,y+.031,z,.087,.009,brass);
    facet(2.569,y+h-.108,z,.076,.059,k%3?walnut:madder);
    facet(2.566,y+h-.08,z,.048,.007,light);
  }
  // A divided compass card, and a knurled boss at the needle's pivot.
  const card=(i,r)=>at(.59+r*cos(i*TAU/32),8.979,-2.53+r*sin(i*TAU/32));
  for(let i=0;i<32;i++){
    const r=i%4?.102:.073;
    quad(card(i,.129),card(i+.23,.129),card(i+.23,r),card(i,r),ink);
  }
  round(.59,8.992,-2.53,.018,.016,.011,brass,8);
  const dial=(i,r)=>at(-2.544,9.844+sin(i*TAU/60)*r,cos(i*TAU/60)*r);
  for(let i=0;i<60;i++){
    quad(dial(i,.238),dial(i+1,.238),dial(i+1,.253),dial(i,.253),i<30?light:brass);
    if(i%5) quad(dial(i,.228),dial(i+.18,.228),dial(i+.18,.213),dial(i,.213),ink);
  }
  // Glazed door with two brass hinges and a small catch.
  for(const s of [-1,1]){
    timber(-2.578,8.28,s*.214,.047,1.19,.038,oak);
    timber(-2.55,8.83+s*.45,.23,.025,.103,.045,brass);
  }
  timber(-2.55,8.81,-.19,.032,.038,.086,brass);
  surface(17);
  for(const z of [-.57,.13]) for(let j=0;j<3;j++){
    const y=8.09+j*.216;
    timber(2.387,y,z,.04,.189,.656,walnut);
    timber(2.365,y+.016,z,.024,.156,.618,oak);
    timber(2.34,y+.067,z,.033,.05,.125,brass);
    timber(2.315,y+.052,z,.027,.022,.106,dark);
  }
  surface(0);
}

export function castleRooms(){
  lining();
  study();
  drawingTools();
  meridian();
  surface(0);
  register(at(0,8.5,0),9.3,()=>{
    storeCourses();
    fineWork();
  });
}
