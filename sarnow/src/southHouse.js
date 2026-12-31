// The old wing, Plates XXXI and XXXII. Door swings, the cellar slide
// and the covered-way route set the limits of the working furniture.
import {suite} from './southFittings.js';
import {quad,tri} from './mesh.js';

export const household=suite(false), school=suite(true);
const oak=0x99633d, dark=0x553428, pewter=0xb3b9b1, brass=0xd0a252;
const chalk=0xfff4da, iron=0x393738, sage=0x54726a, blue=0x335770, red=0x8a382a;

// A simpler stove with horizontal courses and a cast-iron fire door.
function range({B,use},w,d,c) {
  use(0);
  B(0,0,0,w,d,.194,dark);
  B(0,0,.194,w*.86,d*.86,2.25,c);
  for(const y of [.194,1.08,2.444]) B(0,0,y,w,d,.098,chalk);
  for(const y of [1.412,1.746,2.08]) B(0,0,y,w*.88,d*.88,.024,chalk);
  B(0,d*.432,.413,w*.54,.062,.433,iron);
  B(0,d*.467,.451,w*.45,.024,.354,0x625444);
  B(w*.151,d*.515,.631,.086,.093,.04,brass);
}
function plates({R,use},x,z,y) {
  use(0);
  R(x,z,y,.115,.078,.13,0xd9d7ca,8);
  R(x,z,y+.078,.105,.029,.146,chalk,8);
}
function urn({R,B,use},x,z,y,c) {
  use(0);
  R(x,z,y,.121,.089,.059,c);
  R(x,z,y+.089,.059,.135,.143,c);
  R(x,z,y+.224,.143,.145,.115,c);
  R(x,z,y+.369,.13,.063,.037,c);
  R(x,z,y+.432,.028,.055,.034,dark,6);
  for(const i of [-1,1]) {
    B(x+i*.16,z,y+.304,.112,.032,.03,c);
    B(x+i*.206,z,y+.25,.023,.031,.08,dark);
  }
  B(x,z+.142,y+.136,.042,.139,.035,brass);
  B(x,z+.204,y+.108,.029,.028,.09,brass);
}
function paper({B,R,use},x,z,y) {
  use(0);
  B(x,z,y,.41,.29,.014,chalk);
  for(let i=0;i<4;i++) B(x-.02,z+i*.031-.09,y+.014,.27,.008,.002,0x967f64);
  R(x+.294,z-.088,y,.055,.089,.038,blue,7);
  B(x+.286,z+.084,y,.014,.212,.015,dark);
}

// 23. The keys hang on separate pegs over the housekeeper's desk.
household.place(22.47,31.4,'E',2.18,.69,'press',oak);
household.place(26.32,29.37,'S',2.09,.79,'desk',sage);
household.detail(26.32,29.37,'S',f=>{
  paper(f,-.22,.03,.79);
  const {B,use}=f;
  use(61);
  B(0,-.48,1.4,1.38,.07,.38,dark);
  use(0);
  for(let i=-2;i<=2;i++) {
    const x=.24*i, y=1.48+(i%2)*.042;
    B(x,-.404,1.703,.038,.111,.034,brass);
    B(x,-.368,y,.028,.025,1.72-y,brass);
    B(x+.035,-.368,y,.068,.025,.047,brass);
  }
});
household.place(26.46,30.22,'N',.59,.58,'chair',sage,'linen');
household.place(28.35,33.17,'N',1.03,.96,range,0xbec8a9);
household.place(29.11,31.23,'W',1.72,.68,'chest',oak);
household.place(29.47,31.23,'W',1.03,.08,'mirror');
household.place(23.21,33.33,'N',1.85,.76,'sofa',0x765442,'horsehair');
household.rug(25.91,31.36,3.41,1.87,0x964a34);
household.lamp(25.8,31);

// 24–25. The serving tables flank the route from the covered way.
// A low run of drawers leaves both windows free.
household.place(22.32,37.12,'S',.97,.96,range,0xd5cfad);
household.place(29.04,38.29,'W',3.19,.76,'table',oak);
household.detail(29.04,38.29,'W',f=>{
  plates(f,-.87,0,.79);
  plates(f,-.45,0,.79);
  urn(f,.6,0,.79,pewter);
});
household.place(23,40.73,'N',2.66,.65,'chest',oak);
household.place(27.92,40.74,'N',2.58,.61,'press',dark);
household.place(15.13,40.69,'N',3.28,.72,'chest',oak);
household.place(19.15,40.69,'N',3.36,.72,'chest',oak);
household.place(13.74,38.17,'E',2.9,.67,'press',dark);
household.place(20.63,37.42,'W',1.78,.59,'shelf',dark);
household.detail(20.63,37.42,'W',f=>{
  for(const y of [.2,.64,1.08]) for(const x of [-.52,0,.52]) plates(f,x,0,y);
  for(let i=-3;i<=3;i++) {
    const x=i*.185;
    f.R(x,0,1.52,.059,.093,.019,pewter,6);
    f.R(x,0,1.613,.031,.129,.072,0xd9e4dd,7);
  }
});
household.detail(15.13,40.69,'N',f=>{
  for(const x of [-.46,.46]) urn(f,x,0,.95,pewter);
});
household.lamp(25.5,38.83);
household.lamp(17.1,38.8);

// 26. Brass coffee urn and a squat hand mill on the scrubbed table.
household.place(20.9,33.15,'N',.93,.94,range,0xa7b8b1);
household.place(19.66,29.44,'S',2.84,.83,'table',oak);
household.detail(19.66,29.44,'S',f=>{
  urn(f,.72,.05,.79,brass);
  const {B,R}=f;
  B(-.69,0,.79,.264,.261,.198,dark);
  B(-.69,.13,.81,.202,.018,.093,oak);
  B(-.69,.154,.845,.043,.036,.032,brass);
  R(-.69,0,.988,.055,.122,.138,brass);
  R(-.69,0,1.11,.119,.004,.119,iron);
  B(-.69,0,1.11,.019,.019,.064,iron);
  B(-.593,0,1.174,.214,.026,.015,iron);
  R(-.5,0,1.189,.023,.056,.031,dark,7);
});
household.place(18.37,31.08,'E',1.96,.58,'chest',oak);
household.lamp(19.65,31.18);

// 27. Cast-iron warming cupboards with brass rails and a flue.
household.place(4.87,24.63,'W',4.91,.75,({B,use},w,d)=>{
  use(0);
  B(0,0,0,w,d,1.04,iron);
  B(0,0,1.04,w+.05,d+.05,.074,pewter);
  B(w*.41,-.195,1.114,.245,.245,3.836,iron);
  for(let i=-2;i<=2;i++) {
    const x=i*.968;
    B(x,.389,.099,.92,.043,.85,0x655c52);
    B(x,.415,.155,.83,.025,.74,iron);
    B(x,.452,.76,.424,.075,.042,brass);
  }
});
household.detail(4.87,24.63,'W',f=>{
  for(const x of [-1.54,-1.08,.88]) plates(f,x,0,1.114);
});
household.place(1.95,26.47,'E',1.84,.61,'table',oak);
household.lamp(3.47,24.71);

// A timber seat behind a screen and a washstand on each floor.
for(const level of [household,school]) {
  level.place(30.68,29.59,'S',.96,.88,({B,R,use},w,d)=>{
    use(61);
    B(0,0,0,w,d,.44,oak);
    B(0,-.38,.44,w,.088,.71,dark);
    B(0,0,.44,w,d,.055,dark);
    // The old range retains lift-out pans behind a framed access panel.
    B(0,.439,.061,w-.11,.023,.33,dark);
    B(0,.453,.084,w-.16,.018,.284,oak);
    B(0,-.297,.495,.517,.049,.526,oak);
    B(0,-.266,.534,.442,.021,.448,dark);
    use(0);
    R(0,.043,.495,.205,.026,.195,oak,16);
    R(0,.043,.521,.155,.008,.151,chalk,16);
    R(0,.043,.529,.137,.004,.137,0x211913,16);
    for(const sign of [-1,1]) {
      B(sign*.17,-.236,.495,.074,.087,.025,brass);
      B(sign*.312,.467,.058,.076,.014,.041,iron);
    }
    B(0,.471,.31,.153,.041,.019,brass);
  });
  level.place(30.84,30.58,'N',1.49,.098,({B,use},w,d)=>{
    use(61);
    B(0,0,0,w,d,1.86,oak);
    B(0,0,1.86,w+.053,d+.061,.066,dark);
  });
  level.place(30.49,32.28,'E',1.15,.66,'wash');
  level.lamp(31.7,31.6);
}

// Upstairs a shaving glass, soap dish and hand towel fill the space
// above the basin. The plate is set against the partition, clear of the screen.
school.place(29.995,32.28,'E',.783,.075,'mirror');
school.detail(30.49,32.28,'E',({B,use})=>{
  use(0);
  B(.131,.187,.842,.198,.113,.021,0xbac0ba);
  B(.131,.187,.863,.101,.074,.039,chalk);
  for(const x of [-.41,.41]) B(x,.321,.713,.035,.167,.032,brass);
  B(0,.405,.713,.855,.027,.033,brass);
  B(-.063,.398,.742,.387,.101,.026,chalk);
  B(-.063,.44,.251,.387,.023,.497,chalk);
  B(-.063,.454,.295,.387,.006,.016,red);
});

// 29. Only the yard door serves the slide. The two leaves are shut.
household.lamp(2.79,38.81);
household.place(4.09,37.24,'W',.69,.69,({R,use})=>{
  use(61);
  R(0,0,0,.27,.42,.344,oak);
  R(0,0,.42,.344,.42,.27,oak);
  use(0);
  for(const y of [.09,.33,.51,.75]) {
    const r=.282+.175*Math.min(y,.84-y);
    R(0,0,y,r,.041,r,iron);
  }
});

// 30. The head footman's box room.
household.place(30.54,39.64,'N',.91,2.13,'bed',blue);
household.place(32.72,37.46,'W',1.66,.61,'press',oak);
household.place(31.99,40.69,'N',1.42,.63,'wash');
household.lamp(31.54,38.75);

// XXXII, 20. Keep the two high casements recognisable from the court.
// A little schooner stands under a. The stool is at b.
school.place(28.29,29.33,'S',1.86,.79,'table',oak);
school.detail(28.29,29.33,'S',({B,p,use})=>{
  use(61);
  B(0,0,.79,.59,.21,.07,dark);
  B(0,0,.86,.75,.176,.108,red);
  for(const side of [-1,1]) {
    quad(p(-.375,.088*side,.86),p(.375,.088*side,.86),
      p(.53,.112*side,1.008),p(-.47,.112*side,1.008),blue);
  }
  B(.03,0,.99,1.012,.236,.032,oak);
  for(const [x,h] of [[-.238,.482],[.095,.694]]) {
    B(x,0,1.022,.018,.018,h,dark);
    use(0);
    tri(p(x,0,1.022+h),p(x-.293,0,1.09),p(x,0,1.123),chalk);
  }
  tri(p(.121,0,1.618),p(.487,0,1.061),p(.125,0,1.137),0xe2d4b2);
  tri(p(.095,0,1.718),p(-.114,0,1.68),p(.095,0,1.65),red);
});
school.place(24.5,29.39,'S',.67,.49,'stool',oak);
school.place(23.17,30.67,'E',1.21,2.17,'bed',blue);
school.place(22.41,32.79,'E',1.41,.66,'chest',oak);
school.place(28.49,33.41,'N',1.73,.62,'press',dark);
school.place(29.15,31.39,'W',1.26,.7,'wash');
school.place(26.34,33.29,'N',1.45,.78,'desk',sage);
school.detail(26.34,33.29,'N',f=>paper(f,-.06,0,.79));
school.place(26.37,32.43,'S',.51,.55,'chair',sage,'linen');
school.place(26.34,33.79,'N',1.27,.08,'picture',blue);
school.rug(25.87,31.27,3.73,2.22,0x80402e);
school.lamp(25.81,31.19);

// 29. The guest bedroom next to the mending room.
school.place(16.26,30.94,'W',1.61,2.24,'bed',sage);
school.place(17.06,32.74,'W',1.34,.68,'chest',oak);
school.place(16.72,29.35,'S',.62,.62,'table',dark);
school.place(10.69,32.52,'E',1.79,.71,'press',dark);
school.place(10.67,30.34,'E',1.59,.71,'wash');
school.place(10.26,30.34,'E',.91,.08,'mirror');
school.place(13.19,29.42,'S',.75,.79,'armchair',red);
school.place(14.25,33.13,'N',.94,.92,range,0xccc9a9);
school.place(17.46,30.94,'W',1.24,.08,'picture',sage);
school.rug(13.47,31.37,3.09,2.09,sage);
school.lamp(13.85,31.28);

// 30. The three desks on the window side face the slate.
for(const e of [23.82,27.71,31.58]) {
  school.place(e,39.96,'S',2.22,.74,'table',oak);
  school.detail(e,39.96,'S',f=>{
    paper(f,.39,.034,.79);
    f.B(-.54,.03,.79,.413,.303,.043,dark);
    f.B(-.54,.03,.833,.37,.26,.009,0x536264);
    f.B(-.51,.09,.846,.146,.012,.012,chalk);
  });
  school.place(e+.25,40.71,'N',.53,.56,'chair',dark);
}
school.detail(28.73,36.432,'S',({B,p,use})=>{
  use(61);
  B(0,0,1.13,3.47,.092,1.86,oak);
  B(0,.097,1.1,3.6,.241,.07,dark);
  use(0);
  B(0,.056,1.217,3.28,.037,1.688,0x293839);
  B(.54,.146,1.17,.127,.023,.023,chalk);
  B(.93,.146,1.17,.19,.091,.065,0x67523e);
  // Similar triangles and their perpendiculars.
  function line(x,y,u,v) {
    const k=.009/Math.hypot(v-y,u-x),a=k*(v-y),b=k*(x-u);
    quad(p(x+a,.077,y+b),p(x-a,.077,y-b),p(u-a,.077,v-b),p(u+a,.077,v+b),0xd4d2bc);
  }
  for(const [x,r] of [[-1.41,1.11],[.26,.81]]) {
    line(x,1.54,x+r,1.54);
    line(x,1.54,x+r*.36,1.54+r);
    line(x+r,1.54,x+r*.36,1.54+r);
    line(x+r*.36,1.54,x+r*.36,1.54+r);
    line(x+r*.36+.074,1.54,x+r*.36+.074,1.614);
    line(x+r*.36,1.614,x+r*.36+.074,1.614);
  }
});
school.place(22.36,37.07,'S',.91,.91,range,0x98a28c);
school.place(21.95,39.11,'E',1.46,.63,'books',dark);
school.place(23.52,36.41,'S',2.04,.08,'picture','world');
school.place(23.65,37.39,'S',1.47,.71,'desk',sage);
school.place(23.7,36.69,'S',.51,.51,'chair',sage,'linen');
school.detail(23.65,37.39,'S',f=>paper(f,.08,.025,.79));
school.lamp(24.62,38.81);
school.lamp(30.29,38.81);

// 31. The north room holds the flat-irons and small clothes.
// On the other side of the passage the linen lies ready to fold.
school.place(21.02,33.19,'N',.92,.91,range,0xc5b28d);
school.place(21.14,30.66,'W',3.16,.68,'shelf',oak);
school.detail(21.14,30.66,'W',({B,use})=>{
  use(0);
  for(const [x,y] of [[-.93,.2],[0,.64],[.95,.64],[-.89,1.08],[.05,1.52],[.91,1.52]]) {
    for(let i=0;i<3;i++) B(x+i*.023,0,y+i*.091,.682,.475,.089,i===2?chalk:0xe0d8c3);
    B(x,.026,y+.268,.057,.42,.01,red);
  }
});
school.place(18.52,29.92,'E',1.79,.75,'table',oak);
school.detail(18.52,29.92,'E',({B,use})=>{
  use(0);
  for(const x of [-.43,.43]) {
    B(x,0,.79,.221,.124,.071,iron);
    for(const i of [-1,1]) B(x+i*.084,0,.861,.028,.03,.104,iron);
    B(x,0,.965,.226,.047,.048,dark);
  }
});
school.lamp(19.68,31.1);
school.place(13.71,38.82,'E',4.24,.71,'press',oak);
school.place(20.62,38.82,'W',4.24,.71,'press',oak);
school.place(17.09,40.06,'N',3.67,1.01,'table',oak);
school.detail(17.09,40.06,'N',({B,R,use})=>{
  use(0);
  B(0,0,.79,2.46,.87,.037,chalk);
  for(const i of [-1,1]) B(i*1.027,0,.827,.019,.862,.004,red);
  for(const [x,c] of [[-1.48,red],[-1.29,blue],[1.43,chalk]]) {
    R(x,0,.79,.072,.165,.072,oak,7);
    R(x,0,.819,.079,.108,.079,c,7);
  }
});
school.place(15.88,39.25,'S',.56,.5,'stool',oak);
school.place(18.39,39.25,'S',.56,.5,'chair',sage,'linen');
school.lamp(17.08,38.97);


// Retiring room. The screen separates the basin from the close stool.
household.place(11.07,6.49,'S',.811,.58,'wash',dark);
household.place(11.07,6.2,'S',.78,.065,'mirror');
household.place(10.29,8.56,'E',.77,.72,({B,R,use},w,d)=>{
  B(0,0,0,w,d,.09,dark);
  B(0,0,.09,w-.06,d-.06,.36,oak);
  B(0,0,.45,w,d,.05,dark);
  B(0,-.32,.5,w,.06,.63,oak);
  B(0,-.28,.56,w-.12,.036,.51,dark);
  use(0);
  R(0,.026,.5,.21,.021,.22,chalk,18);
  R(0,.026,.521,.18,.004,.18,0x756253,18);
  for(const i of [-1,1]) B(.24*i,-.262,.5,.09,.07,.038,brass);
});

// Plate and linen on the service route behind the little dining room.
household.place(1.98,31.02,'E',3.12,.69,'press',dark);
household.place(4.91,29.36,'W',1.77,.73,'table',oak);
household.detail(4.91,29.36,'W',f=>{
  for(const x of [-.61,-.25,.11]) {
    plates(f,x,-.12,.79);
    if(x<0) plates(f,x,-.12,.897);
  }
  urn(f,.54,.03,.79,pewter);
  f.B(-.16,.17,.79,.93,.21,.024,pewter);
  for(let i=0;i<7;i++) f.B(i*.11-.49,.17,.814,.043,.164,.018,dark);
});
household.place(6.22,29.49,'E',1.86,.64,'press',oak);
household.place(6.84,33.36,'N',1.74,.7,'chest',oak);
household.detail(6.84,33.36,'N',({B,use})=>{
  use(150);
  for(const [x,n] of [[-.57,5],[0,3],[.57,4]]) for(let i=0;i<n;i++){
    const z=.01*Math.sin(i*8+x);
    B(x,z,.95+i*.052,.51,.46,.052,i%2?chalk:0xebe1c7);
    B(x+.16,z,.951+i*.052,.019,.464,.052,red);
  }
});
household.place(9.19,29.37,'S',.93,.67,'shelf',oak);
household.lamp(3.35,30.64);
household.lamp(7.17,31.4);

// The plans kept in the little recess beside the map room.
household.place(-7.34,-27.34,'S',1.26,.57,'chest',dark);
household.detail(-7.34,-27.34,'S',({B,R,use})=>{
  use(0);
  for(let i=0;i<6;i++){
    const x=-.46+i*.17,z=-.09+.044*(i%2),h=.51+.13*(i%3);
    R(x,z,.95,.067,h,.067,i%2?chalk:0xe2cf9d);
    R(x,z,.95+h,.049,.002,.049,0x796245);
    R(x,z,1.19,.07,.032,.07,red);
  }
  B(0,.147,.95,.94,.19,.066,sage);
  B(0,.147,1.016,.91,.18,.024,chalk);
});
for(const e of [3.03,8.14]) school.place(e,-9.26,'S',1.83,.74,'sofa',sage,'linen');
