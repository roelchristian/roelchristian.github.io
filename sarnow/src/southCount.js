// Plate XXXI, 12–18. Business is transacted on the court side. The
// Count’s private writing table and bed are in the older lake return.
import {books} from './library.js';
import {dispatch,lathe,readersTools,seat} from './libraryCraft.js';
import {bound,fauteuil,penwork} from './jozefEffects.js';
import {quad,randomStream} from './mesh.js';
import {pieces,suite,waterCloset,nightPot} from './southFittings.js';

export const count=suite(false);
const {place,detail,rug,lamp}=count;
const brass=0xcaa154, dark=0x41291f, walnut=0x75432b, baize=0x305546;
const oxblood=0x803932, leather=0x64342a, paper=0xffeed0, iron=0x302e2a;

// Translate the library fittings onto the supporting surface.
function frame({B,R,p},x=0,z=0,y=0) {
  const move=fn=>(u,v,h,...args)=>fn(x+u,z+v,y+h,...args);
  return {block:move(B),turn:move(R),p:move(p)};
}

export function bookcase(f,w,d,c) {
  const {B,p,use}=f, rand=randomStream(Math.round(w*1000)), layout=randomStream(435);
  pieces.shelf(f,w,d,c,'shelf');
  B(0,0,2.055,w+.054,d+.045,.025,dark);
  B(0,0,2.08,w+.086,d+.068,.032,c);
  for(const side of [-1,1]) {
    const x=side*(w/2-.034);
    B(x,d/2,.16,.046,.034,1.82,c);
    B(x,d/2+.017,.21,.012,.006,1.72,dark);
    B(x,0,0,.115,d,.079,dark);
  }
  for(let j=0;j<4;j++) {
    const h=.2+.44*j;
    use(61);
    B(0,d/2,h-.04,w-.13,.019,.029,dark);
    books((x,z,y)=>p(x,z+d/2-.22,y),.08-w/2,w-.16,h,.397,rand,j<2,layout);
  }
}

export function writingDesk(f,w,d,c) {
  const {B,use}=f;
  pieces.desk(f,w,d,c,'desk');
  B(0,0,.712,w-.022,d-.022,.014,dark);
  use(69);
  B(0,0,.79,w-.201,d-.191,.002,0xae8954);
  use(107);
  B(0,0,.792,w-.209,d-.199,.008,c);
  use(69);
  B(0,d/2-.045,.649,.058,.009,.044,brass);
  use(0);
  B(0,d/2-.039,.66,.008,.004,.019,iron);
}

const visitor=f=>seat(frame(f),false);

// Day-book with red rules, a narrow money column and a ribbon marker.
export function ledger(f) {
  const {B,R,p,use}=f;
  use(107);
  B(0,.08,.8,.55,.37,.012,oxblood);
  use(0);
  for(const side of [-1,1]) {
    const x=side*.129;
    B(x,.08,.812,.25,.35,.043,0xd6bb88);
    B(x,.08,.855,.252,.351,.005,paper);
    B(x+.056,.08,.86,.002,.326,.001,oxblood);
    penwork(f,x-.108,-.036,.862,.153,.24,9);
    for(let j=0;j<9;j++) {
      const z=j*.24/9-.036;
      B(x+.095,z,.861,.026+.009*Math.cos(j*side+1),.002,.001,dark);
    }
    B(x,.208,.86,.223,.002,.001,oxblood);
  }
  B(.015,.099,.863,.011,.375,.002,oxblood);
  B(.015,.281,.8,.011,.003,.063,oxblood);
  use(61);
  B(-.48,-.15,.8,.291,.116,.024,dark);
  use(69);
  for(const x of [-.56,-.4]) {
    lathe(p,x,-.15,.824,[[0,.042],[.008,.048,brass],[.056,.045,iron],
      [.067,.028,iron],[.079,.029,brass],[.086,.035,brass],[.096,0,brass]],8);
  }
  B(-.49,.071,.8,.011,.185,.011,walnut);
  B(-.49,-.021,.8,.012,.023,.012,brass);
  quad(p(-.496,-.032,.804),p(-.484,-.032,.804),p(-.489,-.059,.801),p(-.491,-.059,.801),iron);
  lathe(p,.39,-.1,.8,[[0,.029],[.012,.03,brass],[.024,.012,brass],
    [.05,.014,dark],[.081,.026,walnut],[.094,.022,dark],[.1,0,dark]],9);
}

// Stacks of tied deeds, the red tapes left visible over the edge.
function bundles({B,p,use},x,z,y,n) {
  use(0);
  for(let i=0;i<n;i++) {
    const a=x+(i%2)*.033, b=y+i*.08;
    B(a,z,b,.41,.29,.077,i%2?0xd7bd8e:0xefe1be);
    // Only the exposed faces of the labels and tapes are visible.
    const front=(x,h,d=.146)=>p(a+x,z+d,b+h);
    quad(front(-.069,.014),front(.069,.014),front(.069,.056),front(-.069,.056),paper);
    quad(front(-.058,.031,.147),front(-.011,.031,.147),
      front(-.011,.035,.147),front(-.058,.035,.147),dark);
    for(const d of [-.148,.148]) quad(front(.043,0,d),front(.059,0,d),
      front(.059,.078,d),front(.043,.078,d),oxblood);
    quad(front(.043,.078,-.148),front(.059,.078,-.148),
      front(.059,.078,.148),front(.043,.078,.148),oxblood);
    quad(front(-.205,.079,-.027),front(.205,.079,-.027),
      front(.205,.079,-.013),front(-.205,.079,-.013),oxblood);
  }
}

// Cast-iron letter-copying press with a screw and brass-tipped handle.
function copier({B,R,use}) {
  use(0);
  B(0,0,.791,.573,.394,.057,iron);
  B(0,0,.848,.41,.324,.051,leather);
  B(0,0,.899,.437,.34,.039,iron);
  for(const k of [-1,1]) B(k*.251,0,.848,.053,.091,.309,iron);
  B(0,0,1.157,.567,.094,.066,iron);
  R(0,0,.938,.028,.391,.028,iron);
  use(69);
  for(let i=0;i<12;i++) R(0,0,.953+i*.016,.035,.006,.031,brass,8);
  R(0,0,1.223,.055,.026,.046,brass,8);
  for(const k of [-1,1]) {
    B(k*.105,0,1.305,.212,.026,.026,iron);
    R(k*.216,0,1.28,.037,.072,.037,brass,8);
  }
}

// 12. Keep the double doors clear of the business table and leave the
// centre of the room open for callers from the inner passage.
place(2.19,10.88,'S',.97,.97,'stove',0xb5c7af);
place(6.78,12.38,'N',2.76,1.08,writingDesk,baize);
detail(6.78,12.38,'N',f=>{
  ledger(f);
  bundles(f,.94,0,.8,3);
  bound(f,-.937,.03,.8,.34,.401,.068,leather);
});
place(7.08,11.28,'S',.74,.72,fauteuil,leather,'morocco');
for(const e of [6.11,7.45]) place(e,13.42,'N',.59,.59,visitor);
place(1.98,12.99,'E',2.26,.59,bookcase,walnut);
place(3.52,16.34,'N',1.81,.72,'sofa',baize,'wool');
place(3.52,16.75,'N',1.98,.08,'picture','palace');
place(7.57,16.4,'N',2.39,.61,'chest',walnut);
detail(7.57,16.4,'N',f=>{
  dispatch(frame(f,0,0,-.09));
  bundles(f,-.72,0,.95,2);
  bundles(f,.7,0,.95,4);
});
place(7.57,16.75,'N',1.51,.08,'picture',0x718978);
rug(5.74,13.4,4.86,4.19,oxblood);
lamp(5.74,13.4,true);

// 13. A copying station by the window, pigeonholes opposite.
place(8.57,18.84,'W',1.97,.82,writingDesk,leather);
place(7.64,18.84,'E',.59,.59,visitor);
detail(8.57,18.84,'W',ledger);
place(2.99,17.68,'S',1.84,.76,'table',walnut);
detail(2.99,17.68,'S',f=>{
  copier(f);
  bundles(f,.59,0,.791,3);
});
place(1.93,19.42,'E',2.11,.55,'shelf',walnut);
detail(1.93,19.42,'E',f=>{
  for(let j=0;j<4;j++) {
    const h=.2+j*.44;
    for(const x of [-.323,.323]) f.B(x,0,h,.027,.493,.414,walnut);
    for(let k=-1;k<=1;k++) if(j!==k+2) bundles(f,.647*k,.07,h,2+(j+k+1)%3);
  }
});
place(4.15,20.71,'N',2.76,.62,'press',dark);
lamp(5.2,19.2);

// 14. The writing table faces into the small private study. A stove
// stands by the north wall so both leaves of the cabinet can open.
place(-10.46,29.4,'S',.8,.863,'stove',0xe1d6b2);
place(-8.91,29.34,'S',2.06,.813,writingDesk,oxblood);
detail(-8.91,29.34,'S',f=>{
  const {B,R,p,use}=f;
  readersTools(frame(f,-.18,-.69,-.054));
  use(0);
  B(-.117,.088,.8,.245,.334,.004,paper);
  penwork(f,-.209,-.018,.805,.187,.183,11);
  B(.24,.046,.8,.208,.126,.008,0xf5dfba);
  R(.24,.046,.808,.015,.005,.016,oxblood,10);
  B(.065,.107,.8,.011,.175,.01,dark);
  use(69);
  B(.065,.011,.8,.01,.021,.009,brass);
  lathe(p,.669,-.136,.8,[[0,.093],[.019,.105,brass],[.031,.063,0x937044],
    [.057,.024,brass],[.131,.016,brass],[.156,.039,0xaa7e3d],[.18,.016,brass],
    [.222,.021,brass],[.235,.072,brass],[.244,.074,0x916635],[.25,.03,brass],[.27,.029,brass],[.271,0,brass]]);
  use(0);
  R(.669,-.136,1.071,.019,.15,.017,paper,10);
  R(.669,-.136,1.221,.002,.009,.002,iron,6);
});
place(-9.61,30.11,'N',.662,.614,fauteuil,leather,'morocco');
place(-10.31,31.15,'N',1.29,.471,bookcase,dark);
place(-9.17,28.89,'S',1.65,.08,'picture','estate');
rug(-8.99,30.03,3.8,2.19,baize);
lamp(-9.05,30.17);

// 15. A portico clock on the cabinet chest, with its hanging pendulum.
place(-4.73,28.72,'S',2.04,.64,'chest',dark);
detail(-4.73,28.72,'S',({B,R,use})=>{
  use(0);
  B(0,0,.95,.56,.273,.085,dark);
  B(0,0,1.035,.524,.251,.019,brass);
  for(const x of [-.207,.207]) R(x,0,1.054,.032,.463,.032,brass,8);
  B(0,0,1.517,.545,.25,.06,dark);
  B(0,0,1.577,.487,.223,.029,brass);
  B(0,0,1.233,.31,.211,.284,brass);
  B(0,.108,1.247,.258,.017,.255,paper);
  for(let j=0;j<12;j++) {
    const a=j*Math.PI/6;
    B(.109*Math.cos(a),.122,1.367+.109*Math.sin(a),.011,.014,.013,iron);
  }
  B(0,.12,1.371,.011,.011,.106,iron);
  B(.038,.12,1.371,.076,.011,.011,iron);
  B(0,0,1.115,.012,.012,.118,brass);
  R(0,0,1.08,.056,.067,.056,brass,8);
});
place(-2.08,29.47,'W',1.88,.81,'sofa',oxblood,'morocco');
place(-1.52,29.47,'W',1.57,.08,'picture',0x84704d);
place(-3.41,29.69,'W',.81,.719,'table',walnut);
detail(-3.41,29.69,'W',f=>{
  bound(f,-.046,-.016,.79,.372,.275,.054,baize);
  bound(f,-.016,.01,.846,.29,.22,.037,leather);
  f.use(0);
  f.B(.053,.131,.849,.036,.042,.002,paper);
});
place(-2.92,33.35,'N',2.37,.59,bookcase,walnut);
rug(-3.82,31.1,3.97,3.87,0x795344);
lamp(-3.82,31.1);

// 16. A low kneeler beneath the wall cross. The western window and
// the little wash closet beyond the foot of the bed remain accessible.
place(-10.05,33.17,'S',1.56,2.25,'bed',0x475c49);
detail(-9.49,32.59,'E',nightPot);
place(-8.93,32.42,'S',.512,.61,'chest',walnut);
place(-7.13,33.04,'W',1.47,.685,'press',dark);
place(-7.17,37.16,'W',1.53,.69,'chest',walnut);
place(-6.71,37.16,'W',1.07,.08,'mirror');
place(-10.61,37.02,'E',.76,.774,({B,use})=>{
  use(61);
  for(const x of [-.313,.313]) B(x,-.248,0,.067,.095,.819,walnut);
  B(0,-.248,.819,.759,.293,.078,walnut);
  B(0,.147,0,.758,.444,.112,walnut);
  use(0);
  B(0,.147,.112,.741,.439,.078,oxblood);
  B(0,-.502,1.308,.057,.044,.715,dark);
  B(0,-.502,1.758,.421,.044,.061,dark);
});
place(-10.05,31.98,'S',1.26,.08,'picture',0x9c886e);
rug(-8.87,35.7,3.37,3.64,0x963932);
lamp(-8.8,35.13);
place(-10.73,40.68,'E',.67,.75,waterCloset,walnut);
place(-9.05,40,'W',1.36,.647,'wash');

// 17. Hat and gloves left on the chest beside the glass.
place(-5.77,37.15,'E',1.94,.673,'press',walnut);
place(-4.57,37.92,'N',1.45,.56,'chest',walnut);
place(-4.57,38.249,'N',1.08,.08,'mirror');
detail(-4.57,37.92,'N',({B,p,use})=>{
  // Beaver, with a silk band and the brim turned up at either side.
  use(0);
  const felt=0x302f2b;
  const brim=(u,v,h)=>p(-.277+.88*u,v,h+.60*u*u);
  lathe(brim,0,0,.95,[[0,.001],[0,.199,felt],[.009,.201,iron],
    [.012,.12,0x3a3835],[.012,0,felt]],20);
  lathe((u,v,h)=>p(-.277+.88*u,v,h),0,0,.96,[[0,.116],
    [.022,.119,felt],[.023,.121,iron],[.062,.118,0x514942],
    [.063,.115,iron],[.136,.119,felt],[.155,.126,felt],[.16,.118,iron],
    [.154,0,0x3a3935]],18);
  B(-.372,.071,1,.062,.017,.028,iron);
  for(const x of [.159,.285]) {
    const z=x>.2?.028:-.018;
    B(x,z+.022,.95,.09,.155,.012,0xe8c294);
    B(x,z+.081,.962,.097,.055,.006,0xd1a881);
    for(let i=0;i<4;i++) {
      const len=[.064,.079,.072,.053][i];
      B(x-.033+i*.022,z-.054-len/2,.951,.02,len+.004,.01,0xe8c294);
    }
    B(x-.044,z-.024,.959,.029,.082,.009,0xd8b382);
    for(let i=-1;i<=1;i++) B(x+.017*i,z+.005,.962,.002,.072,.002,0xb68e61);
  }
});
place(-2.74,36.56,'W',.567,.546,'stool',baize);
rug(-4.43,36.24,2.53,2.85,0xa37d52);
lamp(-4.12,36.33);

// 18. A narrow cot, hanging rail and boot brush for the valet.
place(-1.632,39.86,'S',.868,2.16,'bed',0x76786b);
place(-1.6,37.62,'E',1.08,.637,'table');
detail(-1.6,37.62,'E',({B,R,p,use})=>{
  use(0);
  for(const x of [-.31,-.064]) {
    // Stiff boot shafts, stacked heels, rounded toe caps and boot pulls.
    B(x,-.078,.79,.108,.1,.029,dark);
    B(x,.038,.819,.115,.282,.016,iron);
    R(x,.175,.79,.056,.044,.057,iron,10);
    use(107);
    lathe((u,v,h)=>p(x+u,.111+1.96*v,h),0,0,.835,[[0,.061],
      [.035,.064,dark],[.06,.051,leather],[.074,0,dark]],10);
    lathe((u,v,h)=>p(x+u,-.042+1.24*v,h),0,0,.835,[[0,.061],
      [.089,.057,leather],[.104,.061,dark],[.12,.057,leather],
      [.22,.061,dark],[.403,.077,iron],[.454,.076,leather],
      [.454,.066,walnut],[.41,.065,dark],[.409,0,iron]],12);
    use(0);
    for(const side of [-1,1]) B(x+side*.068,-.043,1.27,.007,.029,.05,walnut);
  }
  B(.29,.043,.79,.123,.23,.059,iron);
  B(.29,.043,.849,.134,.242,.042,walnut);
  R(.244,-.194,.79,.064,.042,.066,dark,9);
  B(0,-.423,1.68,1.16,.056,.123,walnut);
  for(const x of [-.43,0,.43]) B(x,-.336,1.719,.046,.129,.053,brass);
});
lamp(-.834,39.68);


// Paired garniture on the cabinet commode. The gilt collars pick up
// the clock's columns, and the same dark marble recurs at the plinths.
detail(-4.73,28.72,'S',({B,p,use})=>{
  const stone=0x34473f;
  for(const side of [-1,1]) {
    use(0);
    const x=side*.675;
    B(x,0,.95,.22,.22,.046,stone);
    lathe(p,x,0,.996,[[0,.098],[.012,.097,brass],[.045,.04,stone],
      [.061,.045,brass],[.095,.098,stone],[.177,.122,stone],
      [.234,.118,stone],[.243,.12,brass],[.283,.067,stone],
      [.312,.069,stone],[.324,.086,brass],[.358,.031,stone],
      [.387,.019,brass],[.404,0,brass]],14);
    use(69);
    for(const k of [-1,1])
      lathe(p,side*.207,0,1.285+k*.193,[[0,.033],[.015,.045,brass],[.03,.032,brass]],8);
  }
  use(61);
  for(const x of [-.975,.975]) {
    B(x,.33,.157,.067,.028,.709,walnut);
    for(const y of [.168,.812]) B(x,.334,y,.076,.036,.036,brass);
  }
});

// The chamberstick is carried by a loop on its pan. A second book
// has been left open on the prie-dieu, with the ribbon down one side.
detail(-8.93,32.42,'S',f=>{
  const {B,R,p,use}=f;
  use(69);
  lathe(p,-.091,-.113,.95,[[0,.074],[.014,.103,brass],[.042,.119,brass],
    [.042,.112,0xe4bf76],[.023,.097,0x896232],[.023,.044,brass],
    [.048,.022,brass],[.087,.02,brass],[.096,.037,brass],[.111,.03,brass],[.111,0,brass]],14);
  for(let i=0;i<12;i++) {
    const v=(j,r)=>p(.059+r*Math.cos(j*Math.PI/6),-.113,.999+r*Math.sin(j*Math.PI/6));
    quad(v(i,.046),v(i+1,.046),v(i+1,.034),v(i,.034),brass);
  }
  use(0);
  R(-.091,-.113,1.061,.018,.126,.017,paper);
  R(-.091,-.113,1.187,.002,.009,.001,iron,6);
  bound(f,.029,.124,.95,.213,.164,.038,oxblood);
  B(.029,.124,.99,.005,.04,.002,brass);
  B(.029,.115,.99,.025,.005,.002,brass);
});
detail(-10.61,37.02,'E',f=>{
  const {B,use}=f;
  use(107);
  B(0,-.247,.897,.31,.206,.007,dark);
  use(0);
  for(const side of [-1,1]) {
    const x=.074*side;
    B(x,-.247,.904,.143,.197,.029,0xc9a768);
    B(x,-.247,.933,.144,.198,.003,paper);
    B(x,-.325,.936,.072,.004,.001,oxblood);
    penwork(f,x-.057,-.305,.937,.114,.137,11);
  }
  B(.004,-.208,.935,.009,.218,.004,oxblood);
  B(.004,-.098,.851,.009,.004,.087,oxblood);
  use(69);
  for(const y of [1.348,1.977]) B(0,-.476,y,.048,.009,.017,brass);
  B(0,-.476,1.768,.032,.011,.029,brass);
});

// A fitted shaving case, badger brush, lather bowl and the pair of
// ground-glass bottles under the Count's dressing glass.
detail(-7.17,37.16,'W',({B,p,use})=>{
  const silver=0xbfc0b4, china=0xece8dc, green=0x48675c;
  B(0,0,.95,1.557,.711,.032,0xddd2b8);
  use(107);
  B(-.42,.01,.982,.404,.239,.055,leather);
  B(-.42,-.107,1.037,.404,.02,.209,leather);
  use(0);
  B(-.42,-.094,1.047,.378,.009,.186,baize);
  B(-.42,.016,1.037,.378,.206,.004,baize);
  for(const z of [-.039,.046]) {
    B(-.46,z,1.041,.177,.027,.017,paper);
    B(-.32,z,1.043,.142,.023,.008,silver);
    B(-.39,z,1.058,.011,.011,.002,iron);
  }
  B(-.42,.13,1.013,.036,.008,.024,brass);
  for(const x of [.364,.536]) {
    const h=x<.5?.134:.092;
    lathe(p,x,-.169,.982,[[0,.062],[h,.061,green],[h+.022,.025,green],
      [h+.057,.024,green],[h+.059,.031,silver],[h+.083,.031,silver],[h+.084,0,silver]],8);
    B(x,-.112,1.008,.054,.005,.054,paper);
  }
  lathe(p,.05,.041,.982,[[0,.066],[.017,.065,china],[.084,.111,china],
    [.09,.112,0x395675],[.09,.104,china],[.051,.074,china],[.05,0,0xd7caa8]],14);
  lathe(p,-.127,.084,.982,[[0,.032],[.017,.034,dark],[.052,.024,walnut],
    [.07,.03,silver],[.079,.03,silver],[.107,.039,0x564839],
    [.135,.046,0xb2a080],[.151,0,0xddcea9]],12);
  use(150);
  for(let i=0;i<3;i++) {
    B(.443,.125,.982+.036*i,.324,.268,.036,china);
    B(.548,.125,.983+.036*i,.01,.271,.036,0x496275);
  }
});
