// Plate XXXII. The long view through the drawing and morning rooms
// should take in the lake windows and stop just to the left of the bed.
import {quad,tri,tint,TAU} from './mesh.js';
import {suite} from './southFittings.js';

export const countess=suite(true);
const {place,detail,rug,lamp}=countess;
const silk=0x96536a, damson=0x694159, eau=0x658782, flax=0xd6bf99;
const mahogany=0x613225, gilt=0xdab061, cream=0xfff0d6, brass=0xa87737;
const sides=[-1,1];

// Silk curtains gathered at the cords. A narrower pair hangs from a
// shallow half-tester at the head of the Countess's bed.
function hangings({B,p,use},colour,top,spread) {
  use(0);
  B(0,.03,top,2*spread+.56,.125,.066,gilt);
  B(0,.038,top-.23,2*spread+.48,.13,.23,colour);
  B(0,.039,top-.258,2*spread+.5,.146,.035,gilt);
  for(const k of sides) {
    const fold=(i,y,width)=>p(k*(spread+width*(i/6-.5)),(i%2)*.097,y);
    for(let i=0;i<6;i++) {
      const drape=(y,w,h,t)=>quad(fold(i,y,w),fold(i+1,y,w),fold(i+1,h,t),
        fold(i,h,t),tint(colour,i%2?.79:1.14));
      drape(.041,.46,1.32,.181);
      drape(1.32,.181,top-.18,.69);
    }
    B(k*spread,.052,1.29,.204,.134,.062,gilt);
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
rug(-4.9,13.57,5.2,4.88,0x85473e);
lamp(-4.92,13.6,true);
place(-2.03,16.34,'W',.92,.89,'stove',0xe8dab7);
place(-3.53,10.77,'S',2.3,.89,'sofa',silk);
place(-3.53,10.22,'S',1.76,.08,'picture',0x677452);
place(-4.46,15.25,'N',.84,.87,'armchair',silk);
place(-3.05,15.11,'N',.84,.87,'armchair',silk);
place(-3.68,13.09,'S',1.3,.79,'table',mahogany);
detail(-3.68,13.09,'S',peonies);
place(-1.78,11.66,'W',1.64,.56,'chest',mahogany);
place(-1.47,11.66,'W',1.39,.08,'mirror');

// 34. Coffee for one on the long work table opposite the window.
rug(-4.71,18.99,4.56,2.43,0x6f8879);
lamp(-4.38,18.94);
place(-4.08,19.16,'W',.83,1.97,'table',mahogany);
place(-2.64,19.13,'W',.61,.65,'chair',eau);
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
place(-7.17,24.35,'E',.86,.81,'armchair',damson);
place(-3.76,27.67,'N',1.39,.08,'picture',0x6e8471);

// 8. A writing table and a hearth chair in the small return.
rug(-8.89,31.33,3.53,3.69,eau);
lamp(-8.87,31.49);
place(-7.31,33.06,'N',.91,.91,'stove',0xa4c4b9);
place(-10.13,32.88,'N',.95,1,'armchair',eau);
place(-9.65,29.19,'S',1.58,.73,'desk',eau);
place(-9.65,30.03,'N',.56,.54,'chair',eau);
place(-9.67,28.76,'S',1.28,.08,'picture',0x687f6a);
place(-4.59,28.76,'S',2.14,.72,'sofa',damson);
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
place(-5.42,38.03,'N',.95,.42,'chest',mahogany);
place(-10.62,35.23,'E',1.56,.54,'chest',mahogany);
place(-7.22,34.46,'S',.91,.34,'press',mahogany);
lamp(-9.13,35.19);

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
