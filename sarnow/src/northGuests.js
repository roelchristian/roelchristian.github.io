// Plate XXXII, north-west return. Keep the court windows in 27 clear.
// The guest’s man has the small chamber beyond the dressing room on this plan.
import {northKit} from './northKit.js';
import {quad,tri,surface,tint,TAU} from './mesh.js';

const {place,detail,build,lights,lamp,furniture}=northKit(true);
export {build as buildNorthGuests,furniture as northGuestFurniture,lights as northGuestLights};

const mahogany=0x643320,walnut=0x71472e,brass=0xd0a054,linen=0xfaf0da;
const peacock=0x28595d,blue=0x48667c,claret=0x803a3b,sage=0x738470;
const use=id=>surface(id,3);

// A closed Viennese grand with a curved treble cheek and a hinged front flap.
// Local x runs from bass to treble as seen from the stool.
function grand({B,R,p}) {
  const casewood=0x3f221a,ebony=0x211916;
  use(61);
  for(const [x,z] of [[-.64,.78],[.64,.78],[-.39,-.83]]) {
    R(x,z,0,.043,.075,.052,brass);
    R(x,z,.075,.061,.068,.048,casewood);
    R(x,z,.143,.034,.342,.064,mahogany);
    R(x,z,.485,.064,.063,.082,casewood);
    B(x,z,.548,.156,.156,.083,casewood);
  }
  for(const i of [-1,1]) {
    B(.095*i,.614,.099,.032,.041,.486,casewood);
    B(i*.054,.692,.081,.033,.151,.023,brass);
    B(i*.688,.889,.625,.093,.238,.218,casewood);
  }
  B(0,.612,.057,.27,.114,.087,casewood);
  B(0,.877,.624,1.46,.242,.09,mahogany);
  B(0,.877,.714,1.32,.224,.014,ebony);
  use(0);
  const step=.0245;
  for(let i=0;i<52;i++) {
    const x=(i-25.5)*step;
    B(x,.909,.728,step-.001,.17,.023,linen);
    if(i!==51 && i%7!==1 && i%7!==4)
      B(x+step/2,.863,.751,.014,.102,.017,ebony);
  }
  const rim=[[-.73,.814],[-.73,-.795],[-.688,-.944],[-.554,-1.005],[-.24,-1.005],
    [-.06,-.953],[.088,-.817],[.18,-.604],[.224,-.356],[.31,-.172],[.413,-.048],
    [.612,.03],[.73,.034],[.73,.814]];
  use(61);
  for(let i=0;i<rim.length;i++) {
    const a=rim[i],b=rim[(i+1)%rim.length];
    const v=(q,y)=>p(...q,y);
    tri(v(a,.617),v(b,.617),p(-.51,.136,.617),casewood);
    tri(v(b,.979),v(a,.979),p(-.51,.136,.979),mahogany);
    for(const [lo,hi,col] of [[.617,.913,casewood],[.913,.926,brass],[.926,.979,mahogany]]) {
      quad(v(a,lo),v(b,lo),v(b,hi),v(a,hi),col);
    }
  }
  B(0,.534,.979,1.47,.56,.038,casewood);
  B(0,.259,1.017,1.441,.014,.008,brass);
  B(0,.583,1.017,.744,.046,.286,mahogany);
  B(0,.625,1.017,.808,.135,.038,casewood);
  B(0,.814,.849,.14,.005,.024,brass);
}

// Porcelain coffee service on a brass tray, with a pair of cups.
function coffee({R,B}) {
  use(69);
  R(0,0,.8,.336,.021,.354,brass,20);
  R(0,0,.821,.332,.003,.331,0x786042,20);
  use(0);
  for(const sign of [-1,1]) {
    const x=.184*sign;
    R(x,.084,.824,.065,.014,.091,linen);
    R(x,.084,.838,.036,.067,.063,linen);
    R(x,.084,.905,.064,.006,.064,brass);
    R(x,.084,.911,.058,.001,.058,0x4b2414);
    B(x+sign*.068,.084,.863,.033,.016,.031,linen);
  }
  R(0,-.094,.824,.076,.121,.116,linen);
  R(0,-.094,.945,.116,.081,.071,linen);
  R(0,-.094,1.026,.072,.008,.073,brass);
  R(0,-.094,1.034,.073,.03,.022,linen);
  R(0,-.094,1.064,.018,.023,.021,brass);
  for(let i=0;i<4;i++) R(-.101-.021*i,-.094,.928+.027*i,.034-.004*i,.035,.029-.004*i,linen,8);
  for(const y of [.907,1.004]) B(.127,-.094,y,.092,.019,.018,linen);
  B(.164,-.094,.913,.018,.019,.091,linen);
}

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

// Small ebonised clock on the commode. The enamel dial is recessed
// behind a brass bezel, with individual divisions and blued hands.
function clock({B,p}) {
  const ebony=0x31231e;
  B(0,0,.8,.557,.271,.045,ebony);
  B(0,0,.845,.513,.252,.017,brass);
  B(0,0,.862,.469,.224,.478,ebony);
  B(0,0,1.34,.508,.244,.027,brass);
  B(0,0,1.367,.554,.284,.052,ebony);
  use(0);
  const at=(t,r,z)=>p(r*Math.sin(t),z,1.108+r*Math.cos(t));
  for(let i=0;i<36;i++) {
    const t=i*TAU/36,u=(i+1)*TAU/36;
    quad(at(t,.201,.113),at(u,.201,.113),at(u,.178,.132),at(t,.178,.132),brass);
    tri(at(t,.178,.13),at(u,.178,.13),p(0,.13,1.108),linen);
    if(i%3===0) quad(at(t-.021,.139,.132),at(t+.021,.139,.132),
      at(t+.021,.162,.132),at(t-.021,.162,.132),ebony);
  }
  for(const [t,r] of [[-.983,.1],[1.047,.147]]) {
    tri(at(t+1.57,.009,.134),at(t-1.57,.009,.134),at(t,r,.134),0x1f2b37);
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

// 26. The door by the window gives onto the guest passage. Keep a clear
// route across the middle of the room from there to the central corridor.
detail(-11.29,-30.48,'E',1.48,0,'drapes',peacock);
detail(-6.6,-31.05,'S',6.88,4.2,'rug',peacock);
place(-4.47,-32.667,'S',1.48,2.022,grand);
place(-4.47,-31.27,'N',.63,.39,'stool',peacock);
place(-7.68,-29.258,'N',2.344,.834,'sofa',peacock);
place(-7.68,-30.304,'N',1.04,.832,'table',mahogany);
detail(-7.68,-30.304,'N',0,0,coffee);
place(-8.66,-31.459,'S',.803,.813,'armchair',peacock);
place(-7.14,-31.459,'S',.803,.813,'armchair',peacock);
place(-2.097,-33.227,'S',1.033,1.008,'stove',0xd5dbc3);
place(-3.607,-28.717,'N',2.36,.621,'chest',mahogany);
detail(-4.354,-28.717,'N',0,0,'lamp');
detail(-3.607,-28.717,'N',0,0,clock);
detail(-7.68,-33.87,'S',2.234,1.372,'picture');
detail(-6.109,-28.275,'N',2.452,1.304,'picture','palace');
lamp(-6.345,-30.978,true);

// 27. The headboard and both passages follow the plate.
for(const s of [-22.58,-26.05]) detail(9.29,s,'W',1.48,0,'drapes',claret);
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

// 36, the water closet and a small store off the service passage.
place(8.352,-33.441,'S',1.733,.624,'press',walnut);
place(9.315,-29.843,'W',1.571,.656,'washstand',walnut);
place(5.208,-32.828,'E',1.039,.544,glass);
place(7.768,-28.844,'N',1.434,.548,'stool',blue);
detail(7.123,-31.211,'S',2.19,2.84,'rug',blue);
lamp(7.123,-31.211);
place(2.027,-29.091,'E',.713,.765,'wc');
place(2.882,-30.583,'N',2.223,.611,'press',walnut);
place(3.813,-32.237,'W',1.232,.534,'chest',walnut);
lamp(2.88,-31.98);

// 28. The narrow bed is laid along the party wall with the audience room.
place(12.802,-31.406,'S',.976,2.035,'bed',sage);
place(10.679,-30.047,'E',1.06,.583,'chest',walnut);
detail(10.679,-30.047,'E',0,0,'lamp');
place(12.582,-29.238,'N',1.278,.596,'washstand',walnut);
lamp(11.69,-30.726);

// 29. A communicating pair by the lake and a single room beyond.
for(const [x,c] of [[-9.56,blue],[-5.45,blue],[-1.32,sage],[2.79,claret]])
  detail(x,-41.29,'S',1.47,0,'drapes',c);
detail(-11.29,-39.52,'E',1.48,0,'drapes',blue);
place(-5.532,-37.618,'N',1.528,2.148,'bed',blue);
place(-6.718,-36.862,'N',.647,.547,'table',walnut);
detail(-6.718,-36.862,'N',0,0,'lamp');
place(-9.769,-36.868,'N',1.694,.694,'press',walnut);
place(-10.148,-39.761,'E',.733,.779,'armchair',blue);
place(-7.476,-40.691,'S',1.52,.593,'washstand',walnut);
detail(-5.532,-36.35,'N',1.053,1.377,'picture');
detail(-7.619,-39.042,'S',4.419,2.607,'rug',blue);
lamp(-7.619,-39.042);
for(const [x,c] of [[-1.32,sage],[2.79,claret]]) {
  place(x+1.083,-39.573,'S',1.047,2.066,'bed',c);
  place(x+1.216,-37.215,'W',1.328,.682,'press',walnut);
  place(x-.09,-40.492,'S',.654,.563,'table',walnut);
  detail(x-.09,-40.492,'S',0,0,'lamp');
  detail(x-.087,-38.716,'S',.898,2.203,'rug',c);
  lamp(x,-38.716);
}
place(1.395,-40.068,'E',1.324,.577,'washstand',walnut);
