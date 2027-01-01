// Plate XXXII, north-west return. Keep the court windows in 27 clear.
// The two chambers over the map room now serve visitors.
import {nightPot} from './southFittings.js';
import {northKit} from './northKit.js';
import {quad,tri,surface,tint,TAU} from './mesh.js';

const {place,detail,build,lights,lamp,furniture}=northKit(true);
export {build as buildNorthGuests,furniture as northGuestFurniture,lights as northGuestLights};

const mahogany=0x643320,walnut=0x71472e,brass=0xd0a054,linen=0xfaf0da;
const peacock=0x28595d,blue=0x48667c,claret=0x803a3b,sage=0x738470;
const use=id=>surface(id,3);

function trunk({B},w,d) {
  const hide=0x48291f;
  use(61);
  B(0,0,.021,w,d,.412,0x77533a);
  B(0,0,.433,w+.013,d+.014,.117,0x926640);
  for(const i of [-1,1]) {
    B(i*w*.31,0,.018,.055,d+.028,.546,hide);
    B(i*w*.31,d/2+.02,.338,.079,.014,.081,brass);
    B(i*w*.31,d/2+.029,.351,.055,.01,.056,hide);
    for(const j of [-1,1]) for(const y of [.008,.471])
      B(i*(w/2-.046),j*(d/2-.036),y,.119,.099,.087,brass);
    B(i*.11,d/2+.013,.237,.046,.052,.087,brass);
  }
  B(0,d/2+.055,.247,.231,.026,.041,hide);
  B(0,d/2+.013,.383,.084,.018,.097,brass);
  B(0,d/2+.023,.414,.015,.008,.025,hide);
}

// An oval dressing glass between turned uprights on a low stretcher.
function glass({p,B,R},w,d) {
  use(61);
  for(const i of [-1,1]) {
    const x=i*(w/2-.05);
    B(x,0,.024,.089,d,.081,walnut);
    R(x,0,.105,.048,.31,.037,mahogany);
    R(x,0,.415,.033,1.514,.027,walnut);
    R(x,0,1.929,.049,.084,.014,brass);
    B(i*.389,0,1.173,.098,.041,.038,brass);
  }
  B(0,0,.168,w-.106,.053,.073,mahogany);
  const edge=(i,k,z)=>p(.38*k*Math.cos(i*TAU/24),z,1.18+.821*k*Math.sin(i*TAU/24));
  for(let i=0;i<24;i++) {
    for(const [a,z,b,t,c] of [[1,-.044,1,.044,mahogany],[1,.044,.93,.056,walnut],[.93,.056,.887,.029,brass]]) {
      quad(edge(i,a,z),edge(i+1,a,z),edge(i+1,b,t),edge(i,b,t),c);
    }
    tri(edge(i+1,1,-.044),edge(i,1,-.044),p(0,-.044,1.18),mahogany);
    const colour=j=>tint(0xb8c7bd,.96+.16*Math.sin(j*TAU/24));
    tri(edge(i,.887,.029),edge(i+1,.887,.029),p(0,.029,1.18),colour(i),colour(i+1),0xd0dad3);
  }
}

// A folded note, visiting cards and a pen laid on the leather blotter.
function writing({B,R}) {
  use(0);
  B(0,.025,.8,.568,.414,.017,claret);
  B(0,.025,.817,.51,.371,.004,0xd5b283);
  B(-.042,.023,.821,.217,.276,.005,linen);
  B(-.042,.023,.826,.215,.005,.001,0xdbbb8a);
  B(.148,.049,.821,.012,.161,.012,mahogany);
  B(.148,-.043,.821,.008,.025,.008,brass);
  B(.426,-.046,.8,.153,.136,.023,mahogany);
  B(.426,-.046,.823,.086,.082,.069,0x222e29);
  R(.426,-.046,.892,.038,.024,.028,brass);
  B(-.425,.031,.8,.151,.102,.022,linen);
  B(-.416,.024,.822,.151,.102,.003,0xe9d4ac);
  R(-.416,.024,.825,.023,.006,.022,claret);
}

// A tray for the valet's blacking brushes. The bristles face upwards
// beside a shallow tin, the lid resting against its rim.
function blacking({B,R}) {
  B(0,0,.8,.442,.31,.023,mahogany);
  for(const i of [-1,1]) {
    B(0,.147*i,.823,.442,.016,.035,walnut);
    B(.213*i,0,.823,.016,.28,.035,walnut);
    const z=i*.064;
    B(-.09,z,.823,.183,.088,.026,walnut);
    use(0);
    for(let j=0;j<8;j++) B(-.16+.021*j,z,.849,.018,.068,.031,i>0?0x38261e:0xab8055);
  }
  use(69);
  R(.104,-.043,.823,.069,.044,.069,0x675a47,12);
  R(.104,-.043,.867,.061,.003,.061,0x211d1a,12);
  R(.134,.08,.823,.067,.014,.067,brass,12);
}

// The visitor's felt hat rests on the shelf above the oak pegs.
// Fold the side panels back against the wall and leave the skirts parted.
function hatShelf({B,p,R},w) {
  B(0,.17,2.18,w,.34,.046,walnut);
  B(0,.03,1.955,w,.06,.212,mahogany);
  for(const i of [-1,1]) B(i*(w/2-.074),.132,1.948,.054,.245,.232,walnut);
  for(const x of [-.36,0,.36]) {
    B(x,.13,2.045,.037,.14,.037,brass);
    B(x,.19,2.048,.04,.038,.07,brass);
  }
  use(0);
  R(.34,.18,2.226,.166,.013,.176,0x332721,18);
  R(.34,.18,2.239,.112,.146,.106,0x40332d,18);
  R(.34,.18,2.24,.114,.044,.113,0x231b18,18);
  quad(p(-.51,.089,1.912),p(-.21,.089,1.912),p(-.21,.089,.848),p(-.51,.089,.848),0x1d2632);
  for(const i of [-1,1]) {
    const at=(x,y,z)=>p(-.36+i*x,z,y);
    const rows=[[2.065,0,.075,.136],[1.902,0,.257,.215],[1.438,.006,.19,.19],[.814,.061,.235,.246]];
    for(let j=1;j<rows.length;j++) {
      const [y,a,b,z]=rows[j-1],[h,c,d,t]=rows[j];
      quad(at(a,y,z),at(b,y,z-.051),at(d,h,t-.051),at(c,h,t),0x374452);
      quad(at(b,y,z-.051),at(b,y,.061),at(d,h,.061),at(d,h,t-.051),0x212d3b);
    }
    quad(at(.173,1.924,.187),at(.257,1.902,.151),at(.327,1.197,.202),at(.241,1.185,.23),0x2c3946);
    quad(at(.07,2.078,.152),at(.166,1.929,.208),at(.009,1.571,.206),at(0,1.768,.221),0x212c3a);
  }
  for(let j=0;j<4;j++) B(-.405,.202+j*.008,1.488-j*.085,.017,.013,.018,0x1b1c20);
}

// 27. The headboard and both passages follow the plate.
for(const s of [-23,-26.4]) detail(9.29,s,'W',1.48,0,'drapes',claret);
detail(2.388,-26.415,'S',0,0,nightPot);
place(2.957,-26.415,'S',1.594,2.24,'bed',claret);
place(4.255,-27.189,'S',.694,.582,'table',walnut);
detail(4.255,-27.189,'S',0,0,'lamp');
place(2.196,-21.63,'N',1.074,1.02,'stove',0xd5c7a9);
place(5.196,-21.481,'N',2.184,.723,'desk',peacock);
place(5.196,-22.246,'S',.558,.579,'chair',claret);
detail(5.91,-21.526,'N',0,0,'lamp');
detail(5.196,-21.481,'N',0,0,writing);
place(8.01,-25.96,'W',.824,.809,'armchair',claret);
place(7.461,-27.264,'S',1.019,.601,trunk);
detail(5.736,-24.231,'S',4.815,3.841,'rug',claret);
detail(5.196,-20.97,'N',1.54,.956,'picture');
detail(2.957,-27.725,'S',1.084,1.216,'picture',0x655956);
lamp(5.736,-24.231);

// 36, the water closet beside the new anteroom.
place(8.352,-33.441,'S',1.733,.624,'press',walnut);
place(9.315,-29.843,'W',1.571,.656,'washstand',walnut);
place(5.208,-32.828,'E',1.039,.544,glass);
place(7.768,-28.844,'N',1.434,.548,'stool',blue);
detail(7.768,-28.275,'N',1.61,0,hatShelf);
detail(7.123,-31.211,'S',2.19,2.84,'rug',blue);
detail(9.81,-29.84,'W',.88,.066,'mirror');
detail(9.83,-30.94,'W',.81,0,'towel',blue);
place(9.37,-32.06,'W',1.15,.604,'chest',mahogany);
detail(9.37,-32.06,'W',0,0,'linen',blue);
detail(4.555,-31.13,'E',1.28,.86,'picture',sage);
lamp(7.123,-31.211);
place(2.027,-29.091,'E',.713,.765,'wc');


// Keep the waiting bench clear of both through routes. A panelled
// linen cupboard replaces the store, with a card table beside it.
function hallPiece({B,use},w,d,bench) {
  use(61);
  const h=bench ? .43 : .76;
  for(const a of [-1,1]) for(const b of [-1,1])
    B(a*(w/2-.08),b*(d/2-.08),0,.065,.065,h,walnut);
  B(0,0,h-.105,w-.075,d-.075,.105,walnut);
  B(0,0,h,w,d,.042,walnut);
  if(bench) {
    B(0,0,h+.042,w-.04,d-.04,.085,blue);
    B(0,-d/2+.035,h+.1,w,.07,.56,walnut);
    B(0,-d/2+.08,h+.15,w-.12,.04,.45,blue);
  } else {
    B(0,0,.805,.4,.27,.02,brass);
    for(const a of [-1,1]) B(.065*a,.03*a,.826,.105,.065,.006,0xfff4db);
  }
}
place(3.87,-32.03,'W',1.64,.55,hallPiece,false);
detail(4.26,-32.03,'W',.88,.06,'mirror');
place(2.58,-33.42,'S',1.97,.58,({B,use},w,d)=>{
  use(61);
  B(0,0,0,w,d,2.18,walnut);
  B(0,0,2.18,w+.08,d+.06,.08,0x483021);
  for(const a of [-1,1]) {
    B(a*.48,.3,.12,.94,.035,1.98,0x865738);
    for(const y of [.19,1.14]) B(a*.48,.32,y,.81,.025,.87,walnut);
    B(a*.08,.36,1.09,.04,.07,.06,brass);
  }
});
place(2.53,-30.69,'N',1.78,.68,hallPiece,true);
detail(2.53,-30.12,'N',1.23,.84,'picture',0x596651);
detail(2.04,-31.98,'S',2.51,1.88,'rug',claret);
lamp(2.08,-32.02);

// 19. Maciek’s narrow bed is laid along the party wall with the audience room.
place(12.802,-31.406,'S',.976,2.035,'bed',sage);
place(10.679,-30.047,'E',1.06,.583,'chest',walnut);
detail(10.679,-29.75,'E',0,0,'lamp');
detail(10.679,-30.26,'E',0,0,blacking);
place(10.66,-31.09,'S',.49,.495,'stool',sage);
detail(10.19,-30.047,'E',.698,.056,'mirror');
detail(10.17,-31.28,'E',.75,0,'towel',sage);
detail(12.63,-28.71,'N',1.43,.71,'blind');
detail(11.687,-31.049,'S',.987,2.189,'rug',sage);
place(12.582,-29.238,'N',1.278,.596,'washstand',walnut);
lamp(11.69,-30.726);


// 28 and 29. Two independent rooms west of the passage.
for(const [s,col,wide] of [[-26.05,sage,false],[-22.58,blue,true]]) {
  detail(-8.29,wide?-23:-26.4,'E',1.48,0,'drapes',col);
  place(-6.28,s-.36,'S',wide?1.47:1.07,2.08,'bed',col);
  place(-5.07,s-.97,'S',.62,.53,'table',walnut);
  detail(-5.07,s-.97,'S',0,0,'lamp');
  place(-3.51,s-1.14,'S',1.54,.6,'press');
  place(-3.77,s+1.16,'N',1.25,.57,'washstand');
  place(-7.64,s+.87,'E',.63,.6,'chair',col);
  detail(-3.77,wide?-20.996:-24.435,'N',.794,.058,'mirror');
  detail(-4.94,wide?-20.985:-24.42,'N',.845,0,'towel',col);
  detail(-6.28,wide?-24.2:-27.725,'S',wide?1.3:.82,wide?.839:.63,'picture',wide?blue:sage);
  detail(-4.49,s,'S',1.56,1.55,'rug',col);
  lamp(-4.7,s);
}

// The visitor's leather trunk is within reach of the foot of the bed.
// His man keeps his own smaller case beside the clothes press.
place(-6.27,-21.349,'N',1.13,.54,trunk);
place(-2.119,-25.086,'W',.943,.543,trunk);
