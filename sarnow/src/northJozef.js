// Józef’s enlarged north-west suite. The former Lake Saloon is the private reception room.
import {nightPot,pieces} from './southFittings.js';
import {northKit} from './northKit.js';
import {inscription} from './lettering.js';
import {books} from './library.js';
import {randomStream,tri,quad} from './mesh.js';
import * as personal from './jozefEffects.js';

export const jozef=northKit(true);
const {place,detail,lamp}=jozef;
const walnut=0x633925, gilt=0xc7a15b, green=0x31534c;
const slate=0x485f6a, wine=0x754b42;

// The former public Lake Saloon is now Józef's own reception room.
// Keep the double-leaf entrance and the route to his private lobby clear.
detail(-11.29,-30.48,'E',1.48,0,personal.curtains,slate);
detail(-7.55,-30.9,'S',5.9,4.6,personal.carpet,slate);
place(-7.65,-29.22,'N',2.30,.83,personal.fauteuil,slate);
detail(-7.65,-29.22,'N',2.30,.83,personal.settee);
place(-7.65,-30.48,'N',1.18,.77,personal.table);
detail(-7.65,-30.48,'N',0,0,personal.coffee);
place(-8.65,-32.04,'S',.81,.81,personal.fauteuil,slate);
place(-6.65,-32.04,'S',.81,.81,personal.fauteuil,slate);
place(-5.35,-33.32,'S',1.88,.92,chimneypiece);
place(-4.7,-28.86,'N',1.50,.48,personal.table);
detail(-4.7,-28.86,'N',0,0,({B,R,use})=>{
  use(69);
  R(0,0,.8,.147,.014,.168,0xa49c8e,20);
  R(0,0,.814,.168,.007,.158,0xe9e3cd,20);
  R(0,0,.821,.146,.003,.146,0xb8b6ae,20);
  use(0);
  for(const i of [-1,1]) {
    B(i*.036,i*.019,.824+(i+1)*.001,.096,.058,.002,0xfff4db);
    B(i*.036,i*.019,.826+(i+1)*.001,.058,.003,.001,0x665549);
  }
});
detail(-4.15,-28.84,'N',0,0,personal.oilLamp);
detail(-7.65,-28.275,'N',2.22,1.41,personal.lakeStudy);
detail(-8.65,-33.86,'S',1.68,1.04,'picture',0x556152);
detail(-4.7,-28.275,'N',.84,1.04,portrait,-1);
lamp(-7.55,-30.9,true);
lamp(-4.1,-31.36);

// Match the stamped spines downstairs. Two low cupboards carry the
// bookcase, with a gap for a volume taken down from the middle shelf.
function bookpress({B,p,use},w,d) {
  const random=randomStream(189501);
  use(61);
  B(0,-d/2+.018,0,w,.036,3.12,0x321d17);
  B(0,0,0,w,d,.684,walnut);
  for(const i of [-1,1]) {
    B(i*w*.25,d/2,.07,w*.5-.03,.03,.565,0x8b5835);
    B(i*w*.25,d/2+.02,.122,w*.5-.135,.024,.46,walnut);
    B(i*.079,d/2+.051,.373,.04,.042,.088,gilt);
  }
  for(const x of [-1,0,1]) B(x*(w/2-.033),0,.684,.066,d,2.39,walnut);
  for(let j=0;j<7;j++) {
    const y=.684+.332*j;
    B(0,0,y,w,d+.02,.035,walnut);
    B(0,d/2+.012,y+.023,w,.012,.007,gilt);
    for(const i of [-1,1]) {
      const a=i*w*.25-w*.25+.07;
      const reserve=i===1 && j===0 ? .71 : 0;
      books(p,a+reserve,w*.5-.14-reserve-(i===1 && j===3?.20:0),y+.036,.296,random,false);
    }
  }
  B(0,0,3.008,w+.04,d+.055,.098,walnut);
  B(0,0,3.106,w+.072,d+.08,.019,gilt);
  B(0,0,3.125,w+.098,d+.12,.06,walnut);
  // Recessed flutes and projecting caps on the three stiles.
  for(const x of [-(w/2-.033),0,w/2-.033]){
    for(const [h,b,t] of [[.683,.116,.066],[.749,.091,.03],[2.932,.09,.034],[2.966,.112,.042]])
      B(x,.251,h,b,.054,t,0x885635);
    for(const a of [-.021,0,.021]) {
      const v=(u,z,h)=>p(x+a+u,.24+z,h);
      for(const s of [-1,1]) quad(v(0,.002,.789),v(.008*s,.012,.789),
        v(.008*s,.012,2.925),v(0,.002,2.925),s<0?0x39231a:0x956038);
    }
  }
  // Flat portfolios occupy one low bay. Linen tapes wrap the boards.
  for(let j=0;j<4;j++) {
    const x=.402+(j%3)*.012,h=.72+j*.069,z=.026-.012*(j%2);
    use(107);
    B(x,z,h,.596,.37,.064,[green,0x65382a,slate,0x865138][j]);
    use(0);
    B(x,z+.186,h+.007,.57,.005,.05,0xddc8a2);
    for(const s of [-1,1]) B(x+s*.19,z,h,.024,.38,.069,0xb3aa8e);
    B(x,z+.19,h+.008,.153,.005,.048,0xffedc5);
    for(const y of [.024,.038]) B(x,z+.194,h+y,.068+j*.01,.003,.003,0x614a38);
  }
  use(61);
  B(.765,0,.719,.025,d-.009,.298,walnut);
  for(const s of [-1,1]) {
    B(s*.725,.257,3.023,.263,.02,.067,0x41271d);
    B(s*.725,.269,3.03,.235,.008,.053,gilt);
    B(s*.725,.275,3.037,.209,.005,.039,0xebd5a6);
    use(0);
    inscription(s<0?'I':'II',(x,y)=>p(s*.725+x*.003,.279,3.043+y*.003),0x472a18);
    use(61);
  }
}
// The former sitting room is a private study, reached only from the lobby.
// The desk receives the northern light; the bookpress faces the writing table.
place(4.35,-39.55,'W',3.15,.48,bookpress);
place(2.78,-40.31,'S',1.914,.889,personal.table,true);
place(2.78,-39.24,'N',.633,.657,'chair',wine,'morocco');
detail(3.42,-40.53,'S',0,0,personal.oilLamp);
detail(2.78,-40.31,'S',0,0,personal.fieldDesk);
place(.49,-40.08,'E',1.046,.427,personal.letterPress);
detail(.23,-40.08,'E',0,0,personal.mountedPlan);
detail(2.79,-41.29,'S',1.47,0,personal.curtains,green);
detail(2.47,-38.88,'S',3.3,3.05,personal.carpet,green);
place(3.55,-36.72,'N',1.18,.57,personal.commode);
detail(3.87,-36.72,'N',0,0,personal.oilLamp);
detail(3.29,-36.72,'N',0,0,personal.pigeonholes);
lamp(2.47,-38.88);

// The enlarged bedroom has a separate reading area towards both lake
// windows. The bed faces west from the blind internal wall of the old study.
place(-1.26,-39.85,'W',1.393,2.19,personal.bed);
detail(-.70,-38.64,'W',0,0,nightPot);
place(-.70,-38.64,'W',.714,.652,personal.table);
detail(-.80,-38.85,'W',0,0,personal.oilLamp);
detail(-.70,-38.64,'W',0,0,personal.bedside);
detail(-.70,-38.64,'W',0,0,personal.waterSet);
detail(-2.75,-39.95,'S',2.9,2.35,'rug',green);
place(-5.3,-38.53,'N',1.65,.57,personal.commode);
place(-7.589,-34.8,'W',.88,.86,personal.stove,0xe1d8bc);
place(-9.9,-36.1,'E',.807,.826,personal.fauteuil,green,'wool');
place(-9.42,-34.68,'N',.91,.623,personal.table);
detail(-9.42,-34.68,'N',0,0,personal.reading);
detail(-9.71,-34.56,'N',0,0,personal.oilLamp);
detail(-9.42,-34.211,'N',0,0,personal.pull);
place(-8.84,-36.10,'E',.509,.364,personal.footstool);
for(const sign of [-1,1]) detail(-9.24+.36*sign,-34.21,'N',.602,.737,personal.botanical,sign===1);
detail(-9.05,-37.58,'S',3.3,4.65,personal.carpet,green);
for(const s of [-35,-39.52]) detail(-11.29,s,'E',1.48,0,personal.curtains,green);
for(const e of [-9.56,-5.45,-1.32]) detail(e,-41.29,'S',1.47,0,personal.curtains,green);
lamp(-9.1,-37.46);
lamp(-3.25,-39.75);

// The dressing room remains directly accessible from the bedroom;
// the linen lobby is now a circulation space rather than a furnished room.
place(-5.45,-37.47,'S',1.27,.59,personal.washstand);
detail(-5.45,-37.47,'S',1.27,.59,personal.shaving);
place(-4.99,-35.39,'W',.732,.309,personal.coatStand);
place(-6.21,-35.43,'E',1.20,.607,'press',walnut);
detail(-6.21,-35.43,'E',0,0,personal.travellingCase);
place(-5.69,-34.518,'N',1.388,.536,personal.commode);
detail(-5.69,-34.518,'N',0,0,personal.brushes);
lamp(-5.49,-35.99);
place(-4.05,-34.63,'N',.65,.75,'wc',walnut);
lamp(-4.05,-35.36);
// The small valet's stand fits in the blind south-west angle; the
// remaining lobby is unobstructed, including every door's sweep.
place(-2.95,-36.58,'E',.46,.36,'table',walnut);
detail(-2.95,-36.58,'E',0,0,({B,R,use})=>{
  use(69);
  R(0,0,.800,.084,.010,.102,0xaba196,12);
  B(.018,.008,.810,.126,.080,.004,0xfff0d4);
  B(.018,.008,.815,.067,.003,.001,0x635b52);
});
lamp(-1.76,-37.1);

// A shallow grey marble surround with a recessed iron grate.
function chimneypiece({B,R,p,use},w,d) {
  const stone=0xbab4a6, vein=0x827f78, iron=0x282425;
  use(0);
  B(0,0,0,w,d,.055,vein);
  B(0,-.325,.055,1.54,.25,1.17,iron);
  for(const i of [-1,1]) {
    B(i*.676,-.15,.055,.264,.57,1.1,stone);
    B(i*.676,-.14,.055,.312,.64,.148,vein);
    B(i*.676,-.14,.946,.318,.64,.112,vein);
    for(const x of [-.061,0,.061]) B(i*.676+x,.138,.238,.021,.016,.68,0x99958c);
    R(i*.392,.204,.055,.044,.32,.018,iron);
    use(69);
    R(i*.392,.204,.375,.041,.057,.026,gilt);
    use(0);
  }
  B(0,-.16,1.058,1.62,.6,.21,stone);
  B(0,-.14,1.268,1.738,.66,.052,vein);
  B(0,-.12,1.32,w,.71,.072,stone);
  // The billet ends show split heartwood and a dark bark edge.
  B(0,.01,.059,.88,.383,.018,iron);
  for(const s of [-1,1]) B(s*.366,.011,.077,.039,.372,.048,iron);
  for(let i=0;i<3;i++) {
    const z=i===2?0:(i-.5)*.155,h=i===2?.302:.19;
    const at=(j,s,r=1)=>{
      const a=j*Math.PI/5+.62*i,k=r*(.071+.009*Math.sin(j*2.513274+i));
      return p(.033*(i-1)+s*(.435-.01*i),z+k*Math.cos(a)+s*.017*(i-1),h+k*Math.sin(a));
    };
    for(let j=0;j<10;j++){
      quad(at(j,-1),at(j,1),at(j+1,1),at(j+1,-1),[0x37271f,0x534031,0x291f1c][j%3]);
      for(const s of [-1,1]) {
        quad(at(j,s),at(j+1,s),at(j+1,s,.85),at(j,s,.85),0x392820);
        tri(at(j,s,.85),at(j+1,s,.85),at(j,s,0),j===3?0x725137:0xb58a5d);
      }
    }
    B(0,.2,.121+i*.082,.84,.03,.022,iron);
  }
}
detail(-5.35,-33.32,'S',0,0,personal.mantel);
detail(-5.35,-33.82,'S',1.61,.055,(f,w,d)=>{
  // Raise the landscape clear of the garniture.
  const {p,B}=f;
  B(0,-.032,2.03,w-.05,.035,w*.69-.02,walnut);
  pieces.picture({...f,p:(x,z,y)=>p(x,z,y+.49),
    B:(x,z,y,...rest)=>B(x,z,y+.49,...rest)},w,d,0x626a60,'picture');
});
detail(-.02,-39.85,'W',0,0,personal.tester);
detail(-7.51,-40.48,'S',0,0,personal.couchRoll);
detail(-5.45,-37.47,'S',0,0,personal.splash);

// A fall-front secrétaire and its dark leather writing surface.
place(-10.06,-33.41,'S',1.27,.76,({B,use},w,d)=>{
  use(61);
  B(0,-.12,0,w,.52,1.39,walnut);
  B(0,-.12,1.39,w+.065,.58,.065,0x43291f);
  for(let i=0;i<3;i++) {
    B(0,.148,.07+i*.22,w-.09,.035,.207,0x835138);
    for(const s of [-1,1]) B(s*.37,.179,.157+i*.22,.079,.036,.03,gilt);
  }
  B(0,.155,.76,w,.45,.04,walnut);
  B(0,.267,.8,w-.1,.189,.004,green);
  B(0,.148,.802,w-.12,.024,.47,0x301f19);
  for(let i=-3;i<=3;i++) B(i*.162,.19,.802,.02,.091,.47,walnut);
  B(0,.19,1.27,w-.1,.12,.035,walnut);
});

// Keep the window recesses free. The low couch occupies the pier between them.
place(-7.51,-40.48,'S',1.83,.755,({B,R,use},w,d)=>{
  use(61);
  for(const x of [-.83,.83]) for(const z of [-.31,.31])
    R(x,z,0,.029,.31,.052,walnut,8);
  B(0,0,.303,w,d,.094,walnut);
  B(0,.378,.347,w,.012,.012,gilt);
  use(123);
  B(0,0,.397,w-.03,d,.15,0x65776b);
  for(const i of [-1,1]) {
    B(i*.843,0,.547,.124,d,.21,green);
    B(i*.799,0,.757,.206,d,.055,0x596d60);
  }
});
detail(-5.3,-38.111,'N',1.56,.96,'picture',0x60695a);
place(-3.79,-37.29,'W',.86,.49,({B,R,use})=>{
  use(61);
  for(const i of [-1,1]) {
    B(i*.39,0,.018,.06,.48,.069,walnut);
    R(i*.39,0,.087,.031,1.48,.024,walnut);
    B(i*.356,0,1.017,.102,.07,.063,gilt);
    R(i*.39,0,1.567,.042,.062,.012,gilt);
  }
  B(0,0,.214,.674,.067,1.614,walnut);
  B(0,.036,.251,.601,.012,1.54,gilt);
  use(124);
  B(0,.044,.265,.575,.008,1.513,0xa3aba5);
});
detail(-1.33,-37.887,'S',.52,.67,portrait,1);

// Paired cut-paper profiles mounted on ivory within oval gilt slips.
function portrait({p,B,use},w,h,side) {
  B(0,.036,2.03-h/2,w,.052,h,0x37241b);
  use(0);
  const at=(x,y,z)=>p(side*x*w,z,2.03+y*h);
  for(const [r,z,c] of [[.45,.063,gilt],[.425,.065,0x4a3124],[.40,.067,0xd5c5a2]]) {
    const edge=i=>at(r*Math.cos(i*Math.PI/18),r*Math.sin(i*Math.PI/18),z);
    for(let i=0;i<36;i++) tri(at(0,0,z),edge(i),edge(i+1),c);
  }
  const rows=[[-.28,-.216,.18],[-.2,-.178,.111],[-.12,-.071,.036],[-.064,-.084,.051],
    [-.055,-.102,.124],[-.022,-.125,.131],[0,-.132,.12],[.015,-.137,.161],
    [.088,-.146,.125],[.161,-.142,.118],[.223,-.118,.083],[.265,-.043,.021]];
  for(let i=1;i<rows.length;i++) {
    const [a,l,r]=rows[i-1],[b,x,y]=rows[i];
    quad(at(l,a,.07),at(r,a,.07),at(y,b,.07),at(x,b,.07),0x292322);
  }
}

// Small effects use a separate, visibility-culled batch in Detailed mode.
export const jozefFine=northKit(true);
jozefFine.detail(-5.35,-33.32,'S',0,0,personal.enamel);
jozefFine.detail(-1.26,-39.85,'W',0,0,personal.slippers);
jozefFine.detail(-5.19,-28.86,'N',0,0,personal.fern);
jozefFine.detail(-10.06,-33.41,'S',0,0,f=>{
  personal.bound(f,-.348,.002,1.455,.238,.32,.051,wine);
  personal.bound(f,-.334,.017,1.508,.196,.27,.046,green);
});

// The fall-front is just deep enough for the open letter. The pigeonholes
// hold envelopes edgeways, their folded flaps towards the writer.
jozefFine.detail(-10.06,-33.41,'S',0,0,f=>{
  const {B,R,p,use}=f;
  use(0);
  for(const [bay,n] of [[-3,4],[-2,3],[0,1],[1,5],[2,2]]) {
    for(let i=0;i<n;i++) {
      const x=(bay+.5)*.162+.004*(i%3),z=.17+i*.013,h=.804+.18+.013*((bay+i+4)%4);
      quad(p(x-.061,z,.804),p(x+.061,z,.804),p(x+.061,z,h),p(x-.061,z,h),i%2?0xe3cfb4:0xf3e6cf);
      tri(p(x-.06,z+.006,h),p(x+.06,z+.006,h),p(x,z+.006,h-.06),0xb8a489);
      tri(p(x-.056,z+.007,h),p(x+.056,z+.007,h),p(x,z+.007,h-.056),0xeadabe);
    }
  }
  B(-.08,.307,.804,.22,.136,.002,0xf8edce);
  personal.penwork(f,-.171,.258,.807,.173,.097,8);
  B(.214,.309,.804,.184,.012,.013,0x302520);
  B(.116,.309,.805,.022,.01,.009,gilt);
  R(.44,.303,.804,.048,.069,.044,0x303639,8);
  use(69);
  R(.44,.303,.873,.039,.018,.034,gilt,6);
  R(.44,.303,.891,.014,.013,.008,walnut,6);
});

// A striped travelling rug folds over the foot of the couch. The warp
// bends around the front roll, with a short fringe hanging clear of it.
detail(-7.51,-40.48,'S',0,0,({p,use})=>{
  use(150);
  const profile=[[-.33,.558],[.348,.556],[.38,.55],[.394,.531],[.414,.245]];
  const at=(i,j,drop=0)=>{
    const [z,y]=profile[j],u=i/16;
    return p(.078+.535*u+.023*z,z+.006*Math.sin(21*u)*(j/4),
      y+.005*Math.sin(27*u)+.008*Math.cos(12*u)*(j/4)-drop);
  };
  for(let i=0;i<16;i++) {
    const band=Math.min(i,15-i),c=band===2||band===5?0xd7c6a2:band===3?wine:0x536677;
    for(let j=0;j<4;j++) quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),c);
    const d=.046+.008*Math.cos(i*3);
    quad(at(i,4),at(i+.56,4),at(i+.77,4,d),at(i+.26,4,d),0xcdbc99);
  }
});

// Morocco dispatch box with lift handle and a packet of cartes de visite.
jozefFine.detail(-5.3,-38.53,'N',0,0,f=>{
  const {B,R,use}=f;
  use(107);
  B(-.37,0,.8,.609,.389,.171,0x4b2921);
  B(-.37,0,.971,.615,.395,.054,0x603327);
  use(69);
  for(const i of [-1,1]) {
    B(-.37+.284*i,0,.8,.036,.399,.227,gilt);
    B(-.37+.081*i,0,1.025,.026,.046,.021,gilt);
    B(-.37+.081*i,0,1.046,.012,.012,.012,gilt);
  }
  B(-.37,0,1.051,.166,.022,.023,walnut);
  B(-.37,.203,.918,.076,.009,.084,gilt);
  B(-.37,.209,.942,.01,.004,.021,0x392522);
  personal.bound(f,.438,-.022,.8,.421,.344,.074,green);
  use(0);
  for(const x of [.337,.435]) {
    const patch=(a,z,d,h,c)=>quad(f.p(x-a,z,h),f.p(x+a,z,h),f.p(x+a,d,h),f.p(x-a,d,h),c);
    patch(.035,.016,.128,.877,0xf2e3c5);
    patch(.03,.02,.106,.878,0x9b8266);
    patch(.013,.04,.073,.879,0x534033);
    patch(.023,.073,.106,.879,0x514030);
  }
});

// Closer views pick out the individual links of the pull and the folded
// hand towel on a brass rail clear of the inward opening door.
jozefFine.detail(-4.05,-34.63,'N',0,0,({B,use})=>{
  use(69);
  for(let i=0;i<32;i++) {
    const h=1.313+i*.029;
    for(const sign of [-1,1]) B(.28145+sign*.008,-.135,h,.004,.004,.021,gilt);
    B(.28145,-.135,h+.021,.017,.004,.006,gilt);
  }
});
detail(-4.65,-35.4,'E',0,0,({B,R,use})=>{
  use(69);
  B(0,.091,1.223,.456,.017,.018,gilt);
  for(const side of [-1,1]) B(side*.222,.045,1.216,.018,.094,.032,gilt);
  use(150);
  B(0,.091,.631,.327,.035,.615,0xf1e8cd);
  B(0,.114,.778,.327,.018,.46,0xe6dac4);
  for(const y of [.811,.836]) B(0,.124,y,.327,.005,.009,0x496573);
});
