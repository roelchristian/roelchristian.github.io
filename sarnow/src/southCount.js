// Plate XXXI, 12–18. Business is transacted on the court side. The
// Count’s private writing table and bed are in the older lake return.
import {suite} from './southFittings.js';

export const count=suite(false);
const {place,detail,rug,lamp}=count;
const brass=0xcaa154, dark=0x41291f, walnut=0x75432b, baize=0x305546;
const oxblood=0x803932, leather=0x64342a, paper=0xffeed0, iron=0x302e2a;

// Open account book, ruled in two columns, inkstand and a brass seal.
function ledger({B,R,use}) {
  use(0);
  B(0,.08,.801,.55,.37,.057,oxblood);
  for(const side of [-1,1]) {
    B(side*.128,.08,.858,.249,.35,.027,paper);
    B(side*.128+.058,.08,.885,.003,.326,.002,oxblood);
    for(let j=0;j<7;j++) B(side*.128-.023,j*.036-.036,.885,.159,.006,.002,0x63534b);
  }
  B(-.48,-.15,.801,.291,.116,.028,dark);
  for(const x of [-.56,-.4]) {
    B(x,-.15,.829,.093,.089,.076,iron);
    R(x,-.15,.905,.04,.015,.04,brass,8);
  }
  B(-.5,.066,.802,.018,.241,.015,walnut);
  R(.39,-.1,.801,.034,.034,.035,brass,8);
  R(.39,-.1,.835,.015,.079,.033,dark,8);
}

// Stacks of tied deeds, the red tapes left visible over the edge.
function bundles({B,use},x,z,y,n) {
  use(0);
  for(let i=0;i<n;i++) {
    const a=x+(i%2)*.033, b=y+i*.078;
    B(a,z,b,.41,.29,.077,i%2?0xd7bd8e:0xefe1be);
    B(a,z,b,.016,.294,.079,oxblood);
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
  R(0,0,.938,.037,.391,.037,brass);
  for(const k of [-1,1]) {
    B(k*.105,0,1.305,.212,.026,.026,iron);
    R(k*.216,0,1.28,.037,.072,.037,brass,8);
  }
}

// 12. Keep the double doors clear of the business table and leave the
// centre of the room open for callers from the inner passage.
place(2.19,10.88,'S',.97,.97,'stove',0xb5c7af);
place(6.78,12.38,'N',2.76,1.08,'desk',baize);
detail(6.78,12.38,'N',f=>{
  ledger(f);
  bundles(f,.94,0,.801,3);
});
place(7.08,11.28,'S',.74,.72,'armchair',leather);
for(const e of [6.11,7.45]) place(e,13.42,'N',.53,.54,'chair',baize);
place(1.98,12.99,'E',2.26,.59,'books',walnut);
place(3.52,16.34,'N',1.81,.72,'sofa',baize);
place(3.52,16.75,'N',1.98,.08,'picture','palace');
place(7.57,16.4,'N',2.39,.61,'chest',walnut);
detail(7.57,16.4,'N',f=>{
  bundles(f,-.72,0,.95,2);
  bundles(f,.7,0,.95,4);
});
place(7.57,16.75,'N',1.51,.08,'picture',0x718978);
rug(5.74,13.4,4.86,4.19,oxblood);
lamp(5.74,13.4,true);

// 13. A copying station by the window, pigeonholes opposite.
place(8.57,18.84,'W',1.97,.82,'desk',leather);
place(7.64,18.84,'E',.58,.55,'chair',baize);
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
place(-8.91,29.34,'S',2.06,.813,'desk',oxblood);
detail(-8.91,29.34,'S',({B,R,use})=>{
  use(0);
  // A sheet of personal correspondence, one sealed letter and a taper.
  B(-.49,.077,.801,.245,.334,.012,paper);
  for(let i=0;i<7;i++) B(-.49,i*.029-.023,.813,i===6?.091:.185,.005,.001,dark);
  B(.083,0,.801,.208,.126,.011,0xf5dfba);
  R(.083,0,.812,.018,.009,.018,oxblood,8);
  R(.669,-.136,.801,.108,.032,.091,brass);
  R(.669,-.136,.833,.027,.198,.014,brass);
  R(.669,-.136,1.031,.041,.033,.058,brass);
  R(.669,-.136,1.064,.019,.157,.019,paper,8);
});
place(-9.61,30.11,'N',.662,.614,'armchair',leather);
place(-10.31,31.15,'N',1.29,.471,'books',dark);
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
place(-2.08,29.47,'W',1.88,.81,'sofa',oxblood);
place(-1.52,29.47,'W',1.57,.08,'picture',0x84704d);
place(-3.41,29.69,'W',.81,.719,'table',walnut);
detail(-3.41,29.69,'W',({B,use})=>{
  use(0);
  B(0,0,.79,.317,.238,.055,baize);
  B(0,.006,.798,.31,.241,.034,paper);
});
place(-2.92,33.35,'N',2.37,.59,'books',walnut);
rug(-3.82,31.1,3.97,3.87,0x795344);
lamp(-3.82,31.1);

// 16. A low kneeler beneath the wall cross. The western window and
// the little wash closet beyond the foot of the bed remain accessible.
place(-10.05,33.17,'S',1.56,2.25,'bed',0x475c49);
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
place(-9.05,40,'W',1.36,.647,'wash');

// 17. Hat and gloves left on the chest beside the glass.
place(-5.77,37.15,'E',1.94,.673,'press',walnut);
place(-4.57,37.92,'N',1.45,.56,'chest',walnut);
place(-4.57,38.249,'N',1.08,.08,'mirror');
detail(-4.57,37.92,'N',({B,R,use})=>{
  use(0);
  R(-.277,0,.95,.188,.02,.193,iron,14);
  R(-.277,0,.97,.116,.14,.124,iron,14);
  R(-.277,0,.972,.12,.041,.122,0x4f4e46,14);
  for(const x of [.186,.289]) {
    B(x,0,.95,.093,.217,.014,0xe8c294);
    B(x+.025,.047,.964,.076,.058,.009,0xd1a881);
  }
});
place(-2.74,36.56,'W',.567,.546,'stool',baize);
rug(-4.43,36.24,2.53,2.85,0xa37d52);
lamp(-4.12,36.33);

// 18. A narrow cot, hanging rail and boot brush for the valet.
place(-1.632,39.86,'S',.868,2.16,'bed',0x76786b);
place(-1.6,37.62,'E',1.08,.637,'table');
detail(-1.6,37.62,'E',({B,R,use})=>{
  use(0);
  for(const x of [-.31,-.064]) {
    B(x,.041,.79,.137,.318,.126,dark);
    B(x,-.041,.916,.134,.151,.37,iron);
    B(x,-.041,1.286,.145,.159,.048,leather);
  }
  B(.29,.043,.79,.123,.23,.059,iron);
  B(.29,.043,.849,.134,.242,.042,walnut);
  R(.244,-.194,.79,.064,.042,.066,dark,9);
  B(0,-.423,1.68,1.16,.056,.123,walnut);
  for(const x of [-.43,0,.43]) B(x,-.336,1.719,.046,.129,.053,brass);
});
lamp(-.834,39.68);
