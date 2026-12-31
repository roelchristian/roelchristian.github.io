import {drop,swag} from './looms.js';
import {faded} from './palaceTextiles.js';
// Plate XXXII. The long view through the drawing and morning rooms
// should take in the lake windows and stop just to the left of the bed.
import {quad,tri,tint,TAU} from './mesh.js';
import {suite} from './southFittings.js';

export const countess=suite(true);
const {place,detail,rug,lamp}=countess;
const silk=0x885f63, damson=0x674f59, eau=0x6a7e78, flax=0xd6bf99;
const mahogany=0x613225, gilt=0xae9061, cream=0xfff0d6, brass=0xa87737;
const sides=[-1,1];

// Silk curtains gathered at the cords. A narrower pair hangs from a
// shallow half-tester at the head of the Countess's bed.
function hangings({B,p,use},colour,top,spread) {
  const fabric=colour===damson?'velvet':colour===eau?'taffeta':'damask';
  colour=faded(colour,.18);
  use(61);
  B(0,.03,top,2*spread+.56,.125,.066,mahogany);
  swag(p,use,2*spread+.48,.135,top,.294,colour,fabric);
  for(const k of sides) {
    drop(p,use,k,.051,[[.041,spread,.46,.049],[.32,spread+.015,.375,.043],
      [1.32,spread,.181,.021],[top-.03,spread,.69,.05]],colour,fabric);
    B(k*spread,.052,1.29,.204,.134,.045,tint(colour,.77));
  }
}
for(const [e,s,c] of [[-8,11.95,silk],[-8,15.42,silk],[-8,19,eau],
  [-8,22.58,damson],[-8,26.05,damson],[-11,30.48,silk]]) {
  detail(e,s,'E',f=>hangings(f,c,4.89,1));
}

// Cut flowers in a porcelain vase with a cobalt band.
function peonies({R,p,use}) {
  use(0);
  R(0,0,.79,.073,.16,.122,cream);
  R(0,0,.95,.123,.034,.115,0x324a78);
  R(0,0,.984,.115,.09,.058,cream);
  R(0,0,1.074,.058,.021,.074,gilt);
  for(let i=0;i<8;i++) {
    const a=i*2.4, x=Math.sin(a),z=Math.cos(a),r=i*.024,h=1.383-.013*i;
    tri(p(0,0,1.05),p(.026,0,1.05),p(x*r,z*r,h),0x49623a);
    tri(p(0,0,1.09),p(x*.21,z*.21,1.135),p(x*.26,z*.26,1.25),0x375833);
    const c=[0xffefdf,0xdc9ea4,0xffd9cd][i%3];
    R(x*r,z*r,h-.065,.035,.068,.073,tint(c,.84),7);
    R(x*r,z*r,h,.073,.047,.04,c,7);
  }
}

// 7. A small circle of chairs east of the double doors.
rug(-4.9,13.57,5.2,4.88,0x85473e,false,'knotted');
lamp(-4.92,13.6,true);
place(-2.03,16.34,'W',.92,.89,'stove',0xe8dab7);
place(-3.53,10.77,'S',2.3,.89,'sofa',silk,'damask');
place(-3.53,10.22,'S',1.76,.08,'picture',0x677452);
place(-4.46,15.25,'N',.84,.87,'armchair',silk,'damask');
place(-3.05,15.11,'N',.84,.87,'armchair',silk,'damask');
place(-3.68,13.09,'S',1.3,.79,'table',mahogany);
detail(-3.68,13.09,'S',peonies);
place(-1.78,11.66,'W',1.64,.56,'chest',mahogany);
place(-1.47,11.66,'W',1.39,.08,'mirror');

// 34. Coffee for one on the long work table opposite the window.
rug(-4.71,18.99,4.56,2.43,0x6f8879,false,'kilim');
lamp(-4.38,18.94);
place(-4.08,19.16,'W',.83,1.97,'table',mahogany);
place(-2.64,19.13,'W',.61,.65,'chair',eau,'linen');
place(-1.47,19,'W',1.37,.08,'picture',0x809a9a);
detail(-4.08,19.16,'W',({B,R,p,use})=>{
  use(0);
  B(0,-.38,.79,.67,.9,.012,cream);
  // The morning post, with one seal still intact.
  for(const t of [0,.044,.071]) B(-.084+t,.503+t,.79+t/5,.26,.157,.009,0xe5d7b7);
  R(.003,.572,.813,.021,.006,.021,0x8d2b21,7);
  R(0,-.61,.802,.093,.013,.107,gilt);
  R(0,-.61,.815,.051,.086,.071,cream);
  R(0,-.61,.901,.064,.003,.064,0x462a21);
  B(.078,-.61,.847,.056,.035,.031,gilt);
  R(-.076,-.206,.802,.076,.198,.063,0xbac4c4);
  R(-.076,-.206,1,.065,.051,.015,cream);
  R(-.076,-.206,1.051,.018,.032,.021,gilt);
  for(const x of [-1,1]) {
    const q=(u,y)=>p(-.076+x*u,-.206,y);
    quad(q(.053,.849),q(.156,.98),q(.159,1),q(.05,.934),brass);
  }
});

// 9. Two runs of shallow cupboards flank the gap opposite the foot
// of the bed. The head is set away from the morning-room door.
rug(-5.22,24.49,4.84,4.9,0x805569);
lamp(-5.53,24.91);
place(-3.36,23.54,'S',1.8,2.4,'bed',damson);
detail(-3.36,22.82,'S',f=>{
  const {B,use}=f;
  use(61);
  B(0,-.935,3.189,2.18,1.936,.079,mahogany);
  B(0,-.935,3.17,2.21,1.942,.033,gilt);
  B(0,.106,3.069,2.181,.212,.104,mahogany);
  B(0,.211,3.088,2.184,.015,.016,gilt);
  B(0,-1.895,2.01,.061,.067,.78,mahogany);
  B(0,-1.895,2.54,.468,.067,.061,mahogany);
  hangings(f,damson,3.11,1.06);
});
for(const s of [22.55,25.97]) place(-1.74,s,'W',2.49,.48,'press',mahogany);
place(-5.32,22.46,'S',.55,.56,'table',mahogany);
detail(-5.32,22.46,'S',({R,B,use})=>{
  use(0);
  R(0,0,.79,.097,.054,.036,brass);
  R(0,0,.844,.027,.248,.016,gilt);
  R(0,0,1.092,.164,.182,.084,0xffdfa3);
  B(.13,.145,.79,.186,.138,.046,0x482f26);
  B(.13,.15,.796,.18,.138,.031,flax);
});
place(-7.17,24.35,'E',.86,.81,'armchair',damson,'velvet');
place(-3.76,27.67,'N',1.39,.08,'picture',0x6e8471);

// 8. A writing table and a hearth chair in the small return.
rug(-8.89,31.33,3.53,3.69,eau);
lamp(-8.87,31.49);
place(-7.31,33.06,'N',.91,.91,'stove',0xa4c4b9);
place(-10.13,32.88,'N',.95,1,'armchair',eau,'linen');
place(-9.65,29.19,'S',1.58,.73,'desk',eau);
place(-9.65,30.03,'N',.56,.54,'chair',eau,'linen');
detail(-9.65,29.19,'S',({B,R,use})=>{
  // A sheet left on the blotter, a brass pen rest and an ink bottle.
  use(0);
  B(-.071,.026,.79,.47,.36,.009,damson);
  B(-.049,.021,.799,.297,.327,.004,cream);
  for(let i=0;i<5;i++) B(-.061,i*.023-.098,.803,i===4?.118:.207,.004,.002,0x695c59);
  for(const x of [.252,.449]) B(x,.048,.79,.022,.08,.022,gilt);
  B(.347,.045,.812,.326,.013,.013,mahogany);
  R(.469,-.116,.79,.065,.085,.051,0x27465b,8);
  R(.469,-.116,.875,.049,.024,.054,gilt,8);
});
place(-9.67,28.76,'S',1.28,.08,'picture',0x687f6a);
place(-4.59,28.76,'S',2.14,.72,'sofa',damson,'velvet');
place(-4.58,28.33,'S',1.43,.08,'picture',0x576d7a);
place(-2.52,33.41,'N',1.56,.6,'chest',mahogany);
lamp(-4.13,31.19);

// 10 and 11. The toilet glass has a low stand for the scent bottles.
lamp(-3.07,36.05);
rug(-2.86,36.25,2.66,2.4,silk);
place(-2.19,34.59,'S',2,.68,'table',mahogany);
place(-2.19,34.22,'S',1.35,.08,'mirror');
place(-2.19,35.43,'N',.64,.47,'stool',silk);
detail(-2.19,34.59,'S',({B,R,use})=>{
  use(0);
  B(0,-.12,.79,1.75,.37,.046,cream);
  for(const x of [-.7,-.5,.53]) {
    const c=x<0?0x85aaaa:0xbf8274;
    R(x,-.127,.836,.046,.13,.062,c,8);
    R(x,-.127,.966,.062,.048,.02,c,8);
    R(x,-.127,1.014,.021,.041,.035,gilt,8);
  }
  B(0,.052,.836,.42,.028,.04,flax);
  B(.13,.052,.865,.18,.06,.03,cream);
});
// A cheval glass on pivot pins, set back from the maid's door.
place(-.014,35.16,'W',1.13,.61,({B,R,p,use},w,d)=>{
  for(const i of sides) {
    const x=i*.478;
    B(x,0,.044,.091,d,.067,mahogany);
    for(const j of sides) R(x,j*.242,0,.037,.044,.037,brass,6);
    R(x,0,.111,.063,.283,.04,mahogany);
    R(x,0,.394,.038,1.689,.032,mahogany);
    for(const h of [.394,1.22,2.083]) R(x,0,h,.056,.043,.056,gilt);
    R(x,0,2.126,.057,.09,.012,brass);
    B(x,0,1.214,.175,.044,.046,brass);
  }
  B(0,0,.19,.951,.056,.072,mahogany);
  B(0,0,.298,.827,.077,1.881,mahogany);
  use(69);
  B(0,.039,.339,.746,.012,1.799,gilt);
  use(0);
  B(0,.049,.361,.706,.015,1.755,0x93aca9);
  for(const h of [.85,1.083])
    quad(p(-.35,.058,h),p(.35,.058,h+.48),p(.35,.058,h+.556),p(-.35,.058,h+.076),0xb7c8c2);
});
place(-5.42,38.03,'N',.95,.42,'chest',mahogany);
place(-10.62,35.23,'E',1.56,.54,'chest',mahogany);
place(-7.22,34.46,'S',.91,.34,'press',mahogany);
lamp(-9.13,35.19);
// Bonnet boxes in the short clothes room. The dress hangs clear of both doors.
detail(-10.62,35.23,'E',({B,R,use})=>{
  use(0);
  for(const [x,h,c] of [[-.42,.34,eau],[.082,.22,silk],[.534,.278,flax]]) {
    R(x,0,.95,.204,h,.204,c,12);
    R(x,0,.95+h,.216,.048,.216,cream,12);
    B(x,.205,1.004,.117,.009,.065,cream);
    B(x,.212,1.034,.073,.004,.008,brass);
  }
});
detail(-8.525,36.215,'N',({B,p,use})=>{
  B(0,.042,2.071,1.408,.084,.146,mahogany);
  use(0);
  for(const x of [-.49,0,.49]) {
    B(x,.122,2.119,.036,.152,.036,brass);
    B(x,.189,2.121,.036,.032,.058,gilt);
  }
  // Gathered skirt, waist sash and two hanging sleeves.
  for(const i of sides) {
    const point=(x,y)=>p(i*x,.159,y);
    quad(point(.055,2.012),point(.268,1.924),point(.298,1.346),point(.178,1.352),damson);
    quad(point(0,2.138),point(.268,1.924),point(.146,1.504),point(0,1.504),silk);
  }
  for(let i=-5;i<5;i++) {
    const edge=(j,w,h)=>p(j*w,.172+.032*(j%2===0),h);
    quad(edge(i,.03,1.53),edge(i+1,.03,1.53),edge(i+1,.088,.363),edge(i,.088,.363),
      tint(silk,i%2?.84:1.1));
  }
  B(0,.186,1.493,.322,.058,.059,damson);
  B(0,.22,1.5,.056,.014,.042,gilt);
});

// 12. An oval copper slipper bath. Higher at the head, with a rolled
// lip and a pale enamelled lining. Two continuous shells share the rim.
function bath({p,R,use},w,d) {
  use(0);
  for(const x of sides) for(const z of sides)
    R(.29*x,.61*z,0,.064,.184,.038,brass,7);
  const point=(i,k,y,lift=0)=>{
    const a=i*TAU/24;
    return p(w*.5*k*Math.cos(a),d*.5*k*Math.sin(a),y+lift*(1-Math.sin(a))**3);
  };
  for(let i=0;i<24;i++) {
    const strip=(k,y,l,a,h,b,c)=>quad(point(i,k,y,l),point(i+1,k,y,l),
      point(i+1,a,h,b),point(i,a,h,b),c);
    strip(.66,.16,0,.95,.621,.027,0xa95631);
    strip(.95,.621,.027,1,.65,.027,brass);
    strip(1,.65,.027,.9,.66,.027,gilt);
    strip(.9,.66,.027,.616,.209,0,cream);
    tri(point(i,.616,.209),point(i+1,.616,.209),p(0,0,.209),0xe2dac6);
  }
}
place(-10.27,39.83,'S',.99,2.16,bath);
place(-8.38,37.98,'N',1.29,.51,'wash');
lamp(-10.01,38.28);
// A narrow towel horse along the stair partition, clear of the rolled bath lip.
place(-8.977,40.11,'W',1.05,.36,({B,use},w,d)=>{
  for(const i of sides) {
    B(i*.48,0,0,.072,d,.065,mahogany);
    B(i*.48,0,.065,.049,.055,1.08,mahogany);
  }
  for(const y of [.18,.815,1.067]) B(0,0,y,.97,.046,.038,brass);
  use(0);
  for(const x of [-.211,.211]) {
    B(x,0,1.105,.389,.123,.024,cream);
    for(const i of sides) {
      const y=.384+i*.081+x*.227;
      B(x,i*.05,y,.389,.023,1.105-y,cream);
      for(const h of [.047,.079]) B(x,i*.063,y+h,.39,.005,.012,eau);
    }
  }
});
place(-1.26,40.74,'N',.69,.74,({B,R,use},w,d)=>{
  use(61);
  B(0,0,0,w,d,.427,mahogany);
  B(0,0,.427,w+.04,d+.04,.062,0x915539);
  use(0);
  R(0,0,.489,.24,.028,.24,cream);
  R(0,0,.517,.164,.006,.164,0x382820);
});

// 13–14. The sleeping room and the recess for night duty.
lamp(2.55,38.89);
place(3.55,40.02,'S',.97,2.07,'bed',0x7a8b77);
place(1.39,40.66,'N',.99,.61,'wash');
place(4.19,37.54,'W',1.62,.61,'press');
// At the head of the maid's bed, an open workbox and a candle on a chamber stick.
place(2.476,39.851,'W',.851,.64,'table',0x925f3c);
place(1.61,39.847,'E',.492,.494,'chair',eau,'linen');
detail(2.476,39.851,'W',({B,R,use})=>{
  B(-.122,0,.79,.388,.282,.126,mahogany);
  B(-.122,-.129,.916,.388,.035,.263,mahogany);
  B(-.122,-.108,.937,.346,.015,.224,silk);
  use(0);
  B(-.122,.01,.916,.349,.22,.006,flax);
  B(-.122,.15,.843,.045,.019,.042,brass);
  for(const [x,c] of [[-.247,cream],[-.153,eau],[-.058,damson]]) {
    R(x,.006,.922,.039,.092,.039,c,8);
    R(x,.006,1.014,.043,.009,.043,flax,8);
  }
  R(.251,0,.79,.102,.036,.132,brass);
  R(.251,0,.826,.049,.078,.039,gilt);
  R(.251,0,.904,.025,.143,.024,cream,8);
  R(.251,0,1.047,.004,.018,.004,mahogany,5);
});
place(-2.29,29.61,'S',.61,2.18,({B,use},w,d)=>{
  use(0);
  for(const x of sides) {
    for(const z of sides) B(.281*x,.984*z,0,.041,.041,z<0?.84:.56,0x423b31);
    B(.281*x,0,.348,.04,d,.043,0x423b31);
    B(.281*x,0,.328,.054,.079,.08,brass);
  }
  B(0,0,.388,w,d,.142,cream);
  B(0,.209,.528,w+.012,d-.398,.049,0x798868);
  B(0,-.774,.53,.55,.402,.098,cream);
  B(0,-.996,.74,.59,.028,.04,brass);
});
detail(-1.52,28.4,'S',({B,R,use})=>{
  use(0);
  B(0,-.068,2.23,.107,.205,.099,mahogany);
  R(0,0,2.061,.106,.17,.047,brass);
  R(0,0,2.046,.113,.028,.113,gilt);
  R(0,0,2.016,.026,.042,.026,mahogany);
});


// Black marble clock and a pair of short gilt candlesticks on the pier
// commode. The enamel dial and the hands lie parallel to the mirror.
detail(-1.78,11.66,'W',({B,R,p,use})=>{
  const stone=0x363638;
  use(69);
  for(const i of sides) {
    for(const j of sides) R(.218*i,j*.114,.95,.036,.046,.028,brass,8);
    const x=i*.59;
    R(x,0,.95,.098,.038,.072,brass);
    R(x,0,.988,.072,.056,.023,gilt);
    R(x,0,1.044,.023,.176,.016,brass);
    R(x,0,1.22,.037,.045,.074,gilt);
    R(x,0,1.265,.049,.059,.032,brass);
    use(0);
    const len=i<0?.138:.174;
    R(x,0,1.324,.023,len,.022,cream);
    R(x,0,1.324+len,.003,.012,.003,stone,5);
    use(69);
  }
  B(0,0,.996,.582,.318,.023,gilt);
  B(0,0,1.019,.572,.31,.081,stone);
  B(0,0,1.1,.513,.28,.017,brass);
  B(0,0,1.117,.435,.244,.34,stone);
  for(const i of sides) R(.196*i,.125,1.117,.018,.34,.018,brass,8);
  B(0,0,1.457,.476,.266,.024,gilt);
  B(0,0,1.481,.5,.279,.038,stone);
  R(0,0,1.519,.094,.041,.046,gilt);
  R(0,0,1.56,.046,.081,.066,brass);
  R(0,0,1.641,.066,.065,.009,gilt);
  use(0);
  const dial=(i,r,z,offset=0)=>{
    const a=i*TAU/24;
    return p(r*Math.sin(a)+offset*Math.cos(a),z,1.29+r*Math.cos(a)-offset*Math.sin(a));
  };
  for(let i=0;i<24;i++) {
    quad(dial(i,.163,.124),dial(i+1,.163,.124),dial(i+1,.143,.15),dial(i,.143,.15),
      i<8||i>17?0xe2c58a:brass);
    tri(dial(i,.143,.15),dial(i+1,.143,.15),dial(i,0,.15),cream);
    if(i%2===0) quad(dial(i,.11,.151,-.004),dial(i,.135,.151,-.004),
      dial(i,.135,.151,.004),dial(i,.11,.151,.004),stone);
  }
  for(const [i,r] of [[7,.077],[11,.118]])
    tri(dial(i,-.023,.153,-.009),dial(i,-.023,.153,.009),dial(i,r,.153),stone);
});

// Leather photograph album and a partially opened painted fan.
detail(-3.68,13.09,'S',({B,p,use})=>{
  use(0);
  for(const y of [.79,.842]) B(-.435,.048,y,.301,.39,.012,damson);
  B(-.435,.048,.802,.29,.375,.04,flax);
  B(-.58,.048,.8,.013,.39,.043,damson);
  B(-.435,.048,.854,.192,.271,.004,gilt);
  B(-.435,.048,.858,.182,.261,.003,damson);
  B(-.288,.048,.813,.03,.057,.021,brass);
  const fan=(j,r)=>p(.422+r*Math.sin(j*.119),.27-r*Math.cos(j*.119),.793+(j%2===0?0:.013));
  for(let i=-5;i<5;i++){
    tri(fan(0,0),fan(i,.153),fan(i+1,.153),i%2?flax:cream);
    quad(fan(i,.153),fan(i+1,.153),fan(i+1,.318),fan(i,.318),i%2?eau:0x92a09a);
    quad(fan(i,.318),fan(i+1,.318),fan(i+1,.327),fan(i,.327),gilt);
  }
});

// A dish for the spoon, sugar in a covered bowl, and a letter knife.
detail(-4.08,19.16,'W',({B,R,use})=>{
  use(0);
  R(.228,-.325,.802,.075,.086,.099,cream);
  R(.228,-.325,.888,.103,.012,.1,gilt);
  R(.228,-.325,.9,.1,.039,.025,cream);
  R(.228,-.325,.939,.021,.026,.013,gilt,8);
  B(.239,-.637,.802,.097,.269,.012,cream);
  B(.239,-.607,.814,.014,.148,.008,0xa4a9a2);
  R(.239,-.693,.814,.028,.009,.032,0xc5c9c0,8);
  B(.25,.465,.79,.025,.262,.009,flax);
  B(.25,.621,.79,.046,.112,.019,mahogany);
  B(.25,.572,.791,.049,.017,.022,gilt);
});

// Two carved brackets carry the canopy from the wall. Velvet falls
// between them and is gathered at the sides with silk cords.
detail(-3.36,22.82,'S',({B,R,p,use})=>{
  use(61);
  for(const k of sides) {
    B(k*.924,-1.878,2.25,.103,.074,.928,mahogany);
    const face=(x,z,y)=>p(k*.924+x,z,y);
    for(const i of sides) tri(face(i*.041,-1.836,2.38),face(i*.041,-1.836,3.17),
      face(i*.041,-.994,3.17),mahogany);
    quad(face(-.041,-1.836,2.38),face(.041,-1.836,2.38),face(.041,-.994,3.17),
      face(-.041,-.994,3.17),mahogany);
    use(0);
    R(k*1.06,.132,1.05,.056,.148,.019,gilt);
    R(k*1.06,.132,1.198,.025,.108,.018,brass);
    B(k*1.06,.109,1.292,.045,.066,.031,brass);
  }
  use(123);
  for(const k of sides) {
    const point=(i,f)=>{
      const a=i/12,drop=Math.sin(a*Math.PI);
      return p(k*(.997*a),.146+.035*(i%2)+.043*drop,3.08-f*(.223+.227*drop));
    };
    for(let i=0;i<12;i++) {
      quad(point(i,0),point(i+1,0),point(i+1,1),point(i,1),i%2?damson:0x795a63);
      quad(point(i,1),point(i+1,1),point(i+1,1.055),point(i,1.055),flax);
    }
  }
  use(0);
});

// A ribbon marker and the small cross on the leather-bound missal.
detail(-5.32,22.46,'S',({B,R,use})=>{
  use(0);
  B(.13,.145,.836,.011,.079,.003,gilt);
  B(.13,.132,.836,.056,.009,.004,gilt);
  B(.178,.221,.808,.012,.063,.003,0x902929);
  R(-.15,.13,.79,.064,.016,.077,cream);
  R(-.15,.13,.806,.042,.094,.051,0xa5bfbe);
  R(-.15,.13,.9,.051,.005,.051,flax);
});

// Slotted rosewood stationery box, letters sorted by size.
detail(-9.65,29.19,'S',({B,use})=>{
  use(61);
  B(-.516,-.113,.79,.377,.291,.025,mahogany);
  for(const i of sides) B(-.516+i*.182,-.113,.815,.014,.286,.208,mahogany);
  for(let i=0;i<4;i++){
    B(-.516,-.252+i*.09,.815,.356,.015,.245-i*.051,mahogany);
    if(i<3) B(-.515+i*.016,-.22+i*.09,.815,.291-i*.022,.041,.293-i*.049,i%2?flax:cream);
  }
  use(0);
  B(-.516,.032,.846,.102,.009,.042,gilt);
  B(-.516,.039,.853,.085,.009,.028,flax);
});

// Open jewel casket and a string of pearls laid out on the marble.
detail(-2.19,34.59,'S',({B,R,use})=>{
  use(61);
  B(-.245,-.14,.836,.269,.193,.079,mahogany);
  B(-.245,-.229,.915,.269,.029,.178,mahogany);
  use(0);
  B(-.245,-.207,.928,.241,.019,.15,damson);
  B(-.245,-.14,.915,.246,.147,.006,silk);
  B(-.245,-.037,.889,.034,.018,.036,brass);
  for(const k of sides) {
    R(-.245+.051*k,-.137,.921,.019,.012,.024,gilt,8);
    R(-.245+.051*k,-.137,.933,.017,.017,.01,cream,8);
  }
  for(let i=0;i<34;i++) {
    const a=i*TAU/34;
    R(.188+.169*Math.sin(a),-.119+.085*Math.cos(a),.836,.009,.018,.009,i===0?gilt:cream,6);
  }
  R(.695,.131,.79,.079,.066,.079,silk,12);
  R(.695,.131,.856,.083,.011,.083,gilt,12);
  R(.695,.131,.867,.083,.043,.026,cream,12);
  R(.695,.131,.91,.023,.02,.016,brass);
});

// A shallow slatted bath bridge rests on both rolled edges.
detail(-10.27,40.22,'S',({B,R,use})=>{
  use(61);
  for(const x of sides) B(.419*x,0,.645,.084,.318,.047,mahogany);
  for(let i=-2;i<=2;i++) B(0,i*.064,.692,1.008,.055,.026,0x987049);
  use(0);
  B(.185,0,.718,.207,.145,.016,cream);
  B(.185,0,.734,.138,.083,.041,0xe7bd79);
  R(-.244,0,.718,.069,.147,.072,0x497069);
  R(-.244,0,.865,.072,.049,.025,0x497069);
  R(-.244,0,.914,.027,.045,.029,flax,8);
  B(-.244,.068,.749,.088,.015,.076,cream);
  B(-.244,.078,.786,.067,.004,.013,mahogany);
});

// The folded petticoats are edged in two narrow bands of drawn thread.
detail(-5.42,38.03,'N',({B,use})=>{
  use(150);
  for(let i=0;i<3;i++) {
    const x=i*.019-.077,z=.018*(i%2),y=.95+i*.066;
    B(x,z,y,.582,.347,.066,i===1?0xe9dbc2:cream);
    for(const h of [.016,.032]) B(x,z+.174,y+h,.58,.005,.006,flax);
  }
  use(0);
});
