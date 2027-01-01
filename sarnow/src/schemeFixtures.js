import {chambers} from './jozefChambers.js';
import {saloon} from './jozefSaloon.js';
import {gallery} from './jozefGallery.js';
import {stateCeiling,privateCeiling} from './saloonCeilings.js';
import {lustre} from './blueSalon.js';
import {recordCase,sortingTop,recordRuns,sortingStation,register} from './northGround.js';
import {hallGroups,residenceHallFurniture} from './halls.js';
import {fortepiano} from './fortepiano.js';
import {musicCabinet,pianoStool} from './musicFurniture.js';
import {tea,familyTable,decanters,posy} from './salons.js';
import {morningRooms} from './morningRooms.js';
import {stateDining,curtains} from './stateDining.js';
import {stateApproach} from './stateApproach.js';
import {stateService,familyPantry} from './stateService.js';
import {buildUpperHall,upperHallFurniture} from './upperHall.js';
import {writingDesk,ledger,bookcase} from './southCount.js';
import {peonies,bath} from './southCountess.js';
import {suite,nightPot,waterCloset} from './southFittings.js';
import * as J from './jozefEffects.js';
import {display} from './stateApartments.js';
import {longFurniture,buildLongRoom,libraryPress,tallLadderSite,tallLadder} from './library.js';
import {cards,buildGreatSaloon,greatSaloonFurniture} from './greatSaloon.js';
import {scroll} from './libraryCraft.js';
import {quad,tri,filterTriangles} from './mesh.js';
import {storey} from './palaceStairs.js';
import {atticRise} from './backStairPlan.js';

export function relocate(move,draw) {
  filterTriangles(next=>(a,b,c,...args)=>next(move(a),move(b),move(c),...args),draw);
}
function privateSuite({place,detail,lamp}) {
  detail(-9,54.5,'S',privateCeiling);
  const slate=0x485f6a,green=0x31534c;
  const effect=(e,s,face,fn,...args)=>detail(e,s,face,f=>fn(f,...args));
  effect(-9,54.8,'S',J.carpet,4.5,4.4,slate);
  place(-9,52.75,'S',2.30,.83,J.fauteuil,slate);
  place(-9,54.05,'S',1.18,.77,J.table);
  effect(-9,54.05,'S',J.coffee);
  for(const e of [-10,-8])place(e,55.6,'N',.81,.81,J.fauteuil,slate);
  place(-6,53.2,'W',1.5,.48,J.table);
  place(-11.8,58.35,'N',.88,.86,(f,w,d)=>J.stove({...f,rearFlue:true},w,d,0xe1d8bc));
  effect(-6.39,61.22,'W',nightPot);
  place(-6.39,61.22,'W',.714,.652,J.table);
  for(const fn of [J.bedside,J.waterSet])effect(-6.39,61.22,'W',fn);
  place(-6.44,62.43,'W',1.393,2.19,J.bed);
  effect(-6.44,62.43,'W',J.slippers);
  effect(-8.3,62.43,'S',J.carpet,3.3,3.8,green);
  place(-9.8,65.48,'N',1.65,.57,J.commode);
  place(-11.87,60.13,'E',.807,.826,J.fauteuil,green,'wool');
  place(-11.85,61.46,'N',.91,.623,J.table);
  effect(-11.85,61.46,'N',J.reading);
  for(const s of [53.75,57.25,60.75,64.25])effect(-12.83,s,'E',J.curtains,1.52,0,s<59?slate:green);
  place(-.18,57.5,'W',1.914,.889,J.table,true);
  place(-1.42,57.5,'E',.6,.58,'chair',green);
  place(-2.68,58.55,'N',2.45,.48,bookcase,0x60402a);
  place(-2.82,56.44,'S',1.046,.427,J.letterPress);
  place(-3.86,65.49,'N',1.27,.59,J.washstand);
  effect(-3.86,65.49,'N',J.shaving,1.27,.59);
  place(-.07,63,'W',1.20,.607,'press');
  effect(-.07,63,'W',J.travellingCase);
  place(-.63,65.49,'N',1.388,.536,J.commode);
  place(-2.88,52.46,'S',.732,.309,J.coatStand);
  for(const [e,s] of [[-9,54.5],[-9,62.5],[-2,57.5],[-2,64]])lamp(e,s);
}
// Furniture on the principal floor. Keep the cross-passage from the
// Little room to the central table and both ends of the stacks clear.
// Oak reading desks. The stop, gilt edges, leaves and ribbons all use
// the slope of the hinged board. Local z increases towards the reader.
function folioStand(f,w,d,bible) {
  const {p,B,R,use}=f;
  const oak=0x69422b, dark=0x432a20, gilt=0xbf9752;
  const hide=bible?0x6b2924:0x25493c;
  use(61);
  B(0,0,0,w-.08,d-.04,.082,dark);
  B(0,0,.082,w-.12,d-.08,.042,oak);
  for(const i of [-1,1]){
    const x=i*.39;
    for(const [y,r,h,t] of [[.124,.098,.085,.075],[.209,.075,.1,.104],[.309,.104,.124,.053],[.433,.053,.35,.045],[.783,.045,.098,.093],[.881,.093,.069,.093]])
      R(x,0,y,r,h,t,oak,8);
    use(69);
    for(const y of [.21,.88])R(x,0,y,.098,.014,.098,gilt,8);
    use(61);
    B(x,0,.95,.174,.68,.05,dark);
    // Solid triangular cheeks meet the underside along its entire slope.
    for(const side of [-1,1]){
      const u=x+side*.064;
      tri(p(u,-.32,1),p(u,-.32,1.32),p(u,.32,1),oak);
    }
    quad(p(x-.064,-.32,1),p(x+.064,-.32,1),p(x+.064,-.32,1.32),p(x-.064,-.32,1.32),dark);
  }
  B(0,0,.26,.75,.058,.075,dark);
  const q=(x,z,h)=>p(x,.894*z+.447*h,1.16-.447*z+.894*h);
  function slab(x,z,y,a,b,t,c) {
    const v=Array.from({length:8},(_,i)=>q(x+(i&1?.5:-.5)*a,z+(i&2?.5:-.5)*b,y+(i&4?t:0)));
    for(const [i,j,k,l] of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])quad(v[i],v[j],v[k],v[l],c);
  }
  slab(0,0,0,w,.79,.045,oak);
  slab(0,.337,.045,w,.039,.119,dark);
  use(69);
  slab(0,.337,.164,w,.04,.008,gilt);
  use(107);
  slab(0,0,.045,1.014,.633,.027,hide);
  for(const side of [-1,1]){
    const thick=(bible?.078:.093)+side*(bible?.009:.021);
    const edge=bible?0xd8b368:0xe3cca6;
    // The two page blocks meet in the sewn gutter. Follow each curved
    // leaf down to the boards so the edges never mask the printed type.
    const leaf=(u,z,t=1)=>q(side*.49*u,z,.072+t*(thick+.024*Math.sin(Math.PI*u)- (thick-.043)*Math.pow(1-u,10)));
    use(0);
    quad(leaf(1,-.303,0),leaf(1,.303,0),leaf(1,.303),leaf(1,-.303),edge);
    for(let j=0;j<10;j++){
      const x=j/10,y=(j+1)/10;
      use(0);
      for(const z of [-.303,.303])quad(leaf(x,z,0),leaf(y,z,0),leaf(y,z),leaf(x,z),edge);
      for(const t of [.28,.57,.83])quad(leaf(x,.3035,t),leaf(y,.3035,t),leaf(y,.3035,t+.018),leaf(x,.3035,t+.018),0xa27a45);
      use((bible?188:190)+(side>0?1:0));
      const uv=(u,v)=>(Math.round(255*(side>0?u:1-u))<<16)|(v<<8);
      const a=leaf(x,-.303),b=leaf(y,-.303),c=leaf(y,.303),d=leaf(x,.303);
      if(side>0){
        tri(a,b,c,uv(x,0),uv(y,0),uv(y,255));
        tri(a,c,d,uv(x,0),uv(y,255),uv(x,255));
      }else{
        tri(a,c,b,uv(x,0),uv(y,255),uv(y,0));
        tri(a,d,c,uv(x,0),uv(x,255),uv(y,255));
      }
    }
    use(69);
    for(const k of [-1,1])slab(side*.499,k*.279,.072,.015,.057,.006,gilt);
  }
  use(122);
  slab(.081,.317,.175,.019,.083,.003,0x972f26);
  quad(q(.071,.358,.178),q(.09,.358,.178),q(.09,.416,.052),q(.071,.416,.052),0x972f26);
  use(61);
}

function loosePapers(f) {
  const {B,use}=f;
  use(107);
  B(0,0,.8,1.18,.641,.015,0x42594a);
  use(0);
  for(let i=0;i<7;i++)B(.012*(i%3),.035-i*.007,.815+i*.004,1.098-.009*i,.53,.004,i%2?0xe2c99d:0xf0dfb8);
  J.penwork(f,-.413,.138,.844,.512,.116,7);
  const surface={p:(x,z,h)=>f.p(x,z,h-.011)};
  scroll(surface,-.173,-.026,.054,.034,0x812b32);
  scroll(surface,-.024,.031,.048,-.031,0x385144);
  use(69);
  f.R(.436,.181,.843,.058,.016,.054,0xa37e48);
  f.R(.436,.181,.859,.037,.032,.016,0xb89356);
}

function readingRooms({place,detail,rug,lamp,furniture},name) {
  const green=0x36584c, wine=0x763e39, blue=0x465d70;
  function window(e,s,colour) {
    detail(e,s,'E',f=>J.curtains(f,1.52,0,colour));
  }
  function readingChair(e,s,face,colour) {
    place(e,s,face,.83,.84,J.fauteuil,colour,'wool');
  }
  function lampTable(e,s,face) {
    place(e,s,face,1.08,.623,J.table);
    detail(e,s,face,J.reading);
    detail(e+(face==='S'?.32:-.32),s,face,J.oilLamp);
  }
  switch(name) {
    case 'Little room':
      window(-10.91,-18.9,blue);
      rug(-8.34,-18.9,3.52,3.26,blue);
      place(-8.34,-18.9,'S',1.58,.89,J.table);
      detail(-8.34,-18.9,'S',periodicals);
      readingChair(-8.34,-17.79,'N',blue);
      readingChair(-8.34,-20.01,'S',blue);
      place(-6.89,-17.37,'N',1.32,.56,bookcase,0x754830);
      indexCabinet({furniture,detail},-3.16,-20.425,'S',1.94,.54);
      place(-1.16,-20.285,'S',1.54,.77,J.table);
      detail(-1.16,-20.285,'S',loosePapers);
      place(-3.36,-17.66,'N',1.22,.88,folioStand,true);
      place(-1.59,-17.66,'N',1.22,.88,folioStand,false);
      rug(-2.45,-18.96,3.46,1.22,green);
      return true;
    case 'Old study':
      for(const s of [-57.25,-53.75])window(-12.91,s,wine);
      rug(-8.45,-55.5,6.9,4.71,wine,true);
      place(-7.42,-55.5,'W',1.96,.91,J.table,true);
      detail(-7.42,-55.5,'W',correspondence);
      detail(-7.21,-56.19,'W',J.oilLamp);
      readingChair(-8.52,-55.5,'E',wine);
      place(-6.42,-55.09,'W',.6,.61,'chair',green);
      place(-10.16,-58.635,'S',3.76,.55,bookcase,0x63402a);
      for(const [e,w] of [[-6.75,2.83],[-4.69,1.16]])place(e,-58.635,'S',w,.55,bookcase,0x63402a);
      place(-1.18,-58.61,'S',1.58,.57,J.commode);
      lampTable(-11.18,-52.62,'N');
      readingChair(-11.18,-53.71,'S',green);
      place(-5.68,-52.37,'N',3.48,.56,bookcase,0x63402a);
      place(-.93,-52.47,'N',1.55,.67,(f,w,d)=>{
        f.B(0,0,0,w-.04,d-.04,.04,0x42291b);
        display(f,w,d,'archive');
      });
      return true;
    case 'Map room':
      for(const s of [-64.25,-60.75])window(-12.91,s,blue);
      for(const e of [-10.75,-6.25])detail(e,-65.91,'S',f=>J.curtains(f,1.52,0,blue));
      rug(-10.29,-62.5,3.54,4.46,blue);
      place(-10.29,-62.5,'E',2.24,1.17,writingDesk,green);
      detail(-10.29,-62.5,'E',collation);
      place(-9.24,-62.5,'W',.6,.61,'chair',green);
      place(-10.29,-59.38,'N',3.52,.54,J.commode);
      detail(-10.29,-59.38,'N',f=>{
        for(let j=0;j<3;j++)J.bound(f,-.8+j*.018,0,.8+j*.061,.53,.37,.061,[wine,green,blue][j]);
      });
      lamp(-10.29,-62.5);
      return true;
    case 'Library':
      for(let i=0;i<7;i++)window(-10.91,-48+(i+.5)*27.2/7,green);
      // The catalogue shares the north end with the fireside.
      lamp(-5.25,-46.66);
      lamp(-5.25,-22.14,true);
      rug(-3.04,-44.44,3.16,3.9,green,true);
      lampTable(-9.91,-22.40,'S');
      readingChair(-8.14,-22.40,'W',green);
      place(-3.04,-44.44,'S',2.14,1.02,writingDesk,green);
      detail(-3.04,-44.44,'S',catalogue);
      for(const i of [-1,1])place(-3.04,-44.44+i*1.08,i>0?'N':'S',.62,.61,'chair',wine);
      lampTable(-8.42,-31.18,'N');
      place(-8.72,-41.47,'W',1.52,.73,writingDesk,green);
      detail(-8.72,-41.47,'W',ledger);
      place(-9.62,-41.47,'E',.58,.58,'chair',green);
      // Paired presses with a common back leave a passage to the hearth.
      for(const x of [-40.80,-38.25,-27.92]) {
        place(-4.88,x,'S',4.38,.56,libraryPress,7);
        place(-4.88,x-.63,'N',4.38,.56,libraryPress,7);
        // Panel the exposed ends and tie both halves to a common base.
        detail(-4.88,x-.315,'S',({B,use})=>{
          B(0,0,0,4.42,1.20,.076,0x43291e);
          B(0,0,.076,4.38,.071,2.224,0x43291e);
          for(const side of [-1,1]) {
            B(side*2.20,0,.076,.028,1.19,2.17,0x644028);
            for(const z of [-.49,0,.49]) B(side*2.22,z,.13,.021,.067,2.05,0x835337);
            for(const y of [.13,2.11]) B(side*2.22,0,y,.021,1.05,.07,0x835337);
            use(69);
            B(side*2.235,0,1.49,.022,.23,.098,0xba9054);
            use(61);
            B(side*2.247,0,1.49,.004,.188,.06,0x43291e);
          }
        });
      }
      // Stop short of the entrance and the tall run with its ladder.
      for(const x of [-45.62,-42.72,-31.46,-28.56,-25.66,-22.76])
        place(.14,x,'W',2.76,.54,libraryPress,16);
      const site=tallLadderSite(.14,-30.76);
      place(site[0],site[1],'S',site[2],site[3],()=>relocate(([x,y,z])=>[x,y+storey,z],()=>tallLadder(site)));
      return true;
    default:return false;
  }
}

// The gallery is only three metres across. Two consultation tables stand
// on the solid deck inside the rail, opposite the runs of panelled presses.
function upperReadingRooms({place,detail,rug},name) {
  const green=0x36584c, wine=0x733d32;
  function press(e,s,face,w) {
    place(e,s,face,w,.45,libraryPress,8);
  }
  if(name==='Library gallery') {
    const centres=[-44,-40.9,-37.8,-31,-27.9,-24.8];
    for(const s of centres)place(.185,s,'W',3,.45,libraryPress,8);
    for(const s of [-40.9,-27.9]) {
      place(-2.035,s,'E',1.16,.62,J.table);
      detail(-2.035,s,'E',J.reading);
      detail(-2.035,s-.34,'E',f=>J.bound(f,0,0,.8,.224,.319,.052,wine));
    }
    rug(-.91,-34.4,1.17,21.72,wine);
    // The shallow returns overlook the well. Keep the cross-aisles and
    // the turn to Theology clear of tables and cupboard doors.
    for(const s of [-46.9,-21.9]) {
      rug(-4.42,s,6.15,1.19,wine);
      place(-9.23,s,'S',1.32,.62,J.table);
      detail(-9.23,s,'S',s< -30?ledger:J.reading);
      place(-10.36,s,'E',.6,.61,'chair',green);
    }
    return true;
  }
  if(name==='Theology') {
    for(const e of [-8.37,-2.13])press(e,-20.485,'S',3.7);
    place(-8.47,-18.61,'W',1.65,.84,writingDesk,green);
    detail(-8.47,-18.61,'W',ledger);
    place(-9.42,-18.61,'E',.58,.57,'chair',wine);
    return true;
  }
  if(name!=='Law'&&name!=='History')return false;
  const law=name==='Law',s=law?-62.5:-55.5;
  // In Law the two north lights leave a pier between the windows.
  if(law)press(-8.5,-65.685,'S',2.53);
  else for(const e of [-10.18,-6.27])press(e,-58.685,'S',3.78);
  // Leave a common line of sight through History and Law.
  if(law)press(-2.06,s-3.185,'S',3.66);
  else press(-1.11,s-3.185,'S',1.75);
  for(const e of [-10.18,-6.27])press(e,s+3.185,'N',3.78);
  press(-1.11,s+3.185,'N',1.75);
  rug(-7.5,s,4.86,3.7,law?wine:green);
  place(-7.05,s,'E',1.86,.84,writingDesk,green);
  detail(-7.05,s,'E',law?ledger:correspondence);
  place(-6.11,s,'W',.58,.57,'chair',green);
  return true;
}

// A folded broadsheet in a wooden newspaper holder. Use flat ink marks
// for the columns, reserving solid geometry for the fold and the clamp.
function periodicals(f) {
  const {B,p,use}=f;
  use(0);
  B(-.18,.02,.8,.801,.55,.012,0xdbc599);
  B(-.18,.02,.812,.794,.547,.002,0xefe2c4);
  B(-.18,.02,.814,.008,.545,.001,0xc2ab82);
  for(const x of [-.38,.02]) {
    B(x,-.161,.814,.348,.003,.001,0x604c37);
    for(let i=0;i<3;i++) {
      const u=x+(i-1)*.115;
      B(u,-.134,.814,.081,.012,.001,0x5c4834);
      for(let j=0;j<23;j++) {
        const z=-.11+j*.016,w=j%7===6?.071:.102;
        quad(p(u-.051,z,.815),p(u-.051+w,z,.815),p(u-.051+w,z+.004,.815),p(u-.051,z+.004,.815),0x827460);
      }
    }
  }
  for(let i=0;i<11;i++)B(-.38+i*.04,-.204,.814,.021,.037,.001,0x4b4030);
  B(-.578,.02,.814,.022,.668,.017,0x74462a);
  use(69);
  for(const z of [-.2,.24])B(-.578,z,.831,.027,.025,.006,0xc19953);
  J.bound(f,.493,-.08,.8,.298,.408,.032,0x714737);
  J.bound(f,.511,-.044,.832,.27,.382,.021,0x435b69);
}

function correspondence(f) {
  const {B,R,use}=f;
  use(107);
  B(.04,.028,.8,.65,.47,.009,0x743c2e);
  use(0);
  B(.03,.02,.809,.603,.428,.004,0xe8d6b0);
  for(const x of [-.231,.059])J.penwork(f,x,-.132,.814,.226,.31,13);
  B(.56,-.17,.8,.321,.136,.023,0x4c3124);
  for(const x of [.48,.64]) {
    R(x,-.17,.823,.046,.067,.037,0x243638);
    use(69);
    R(x,-.17,.89,.041,.016,.039,0xba9554);
    use(0);
  }
  B(.52,.061,.8,.009,.265,.009,0x673921);
  B(.52,.206,.8,.006,.025,.006,0xb29a61);
  J.bound(f,-.612,.18,.8,.33,.236,.051,0x75382c);
}

function catalogue(f) {
  const {B,use}=f;
  J.reading({...f,B:(x,z,...a)=>B(x,z+.198,...a),p:(x,z,h)=>f.p(x,z+.198,h)});
  for(let j=0;j<3;j++)J.bound(f,-.716+.012*j,-.065,.8+.053*j,.347,.432,.053,[0x713627,0x34493f,0x593829][j]);
  // A removable slip tray, with staggered index tabs.
  use(61);
  B(.609,-.061,.8,.34,.521,.024,0x553021);
  for(const i of [-1,1]){
    B(.609+i*.161,-.061,.824,.018,.52,.102,0x804b2c);
    B(.609,-.061+i*.25,.824,.308,.02,.102,0x804b2c);
  }
  use(0);
  for(let i=0;i<14;i++) {
    const z=-.279+i*.032;
    B(.609,z,.824,.282,.031,.142,i%2?0xdbc69c:0xf1e1bd);
    if(i%4===0)B(.51+i*.016,z,.966,.065,.008,.027,0xb89c64);
  }
  B(.372,.252,.8,.244,.134,.006,0xf2e3c3);
  J.penwork(f,.279,.212,.807,.19,.077,4);
}

function collation(f) {
  const {B,use}=f;
  use(107);
  B(-.21,0,.8,1.38,.894,.024,0x743f33);
  use(0);
  for(let j=0;j<3;j++)B(-.2+j*.016,.02-j*.014,.824+j*.006,1.285,.814,.006,0xe1c99e+j*0x050505);
  // Register folds and ruled survey lines on the uppermost proof.
  for(let i=0;i<7;i++)B(-.168+(i-3)*.19,-.008,.842,.002,.734,.001,0x9d8967);
  for(let i=0;i<5;i++)B(-.168,-.008+(i-2)*.18,.842,1.16,.002,.001,0xa79474);
  J.penwork(f,.094,.209,.844,.259,.103,5);
  use(69);
  for(const i of [-1,1])f.R(-.168+i*.552,-.316,.842,.044,.035,.039,0xb18b49);
  B(.727,0,.8,.048,.802,.009,0xc99b55);
  for(let j=0;j<32;j++)B(.712,j*.024-.372,.809,j%4?.017:.031,.002,.001,0x5a4129);
}
// The side doors divide each long wall of the stair hall into two bays.
// Keep the foot of the stair and the cross passage free on both storeys.
function stairHall({place,detail},upper) {
  const brass=0xb59758, cream=0xf1dfb8, dark=0x422921;
  function consoleTable({B,R,use},w,d) {
    for(const side of [-1,1]) {
      for(const k of [-1,1]) {
        const x=side*(w/2-.12),z=k*(d/2-.1);
        R(x,z,0,.049,.09,.067,brass,8);
        R(x,z,.09,.043,.57,.073,dark,8);
        R(x,z,.66,.08,.09,.062,brass,8);
      }
      B(side*(w/2-.12),0,.14,.07,d-.14,.06,dark);
    }
    B(0,0,.14,w-.23,.062,.06,dark);
    B(0,0,.75,w-.08,d-.06,.135,dark);
    B(0,d/2-.024,.777,w-.16,.02,.08,brass);
    B(0,d/2-.01,.79,w-.21,.016,.054,0x784831);
    use(131);
    B(0,0,.885,w,d,.068,cream);
    B(0,0,.953,w-.044,d-.044,.024,0xe2d3b9);
    // Paired covered porcelain vases with gilt mounts and ring handles.
    const glaze=upper?0x33595c:0x34435b;
    for(const x of [-.66,.66]) {
      use(69);
      let y=.977;
      for(const [r,h,t,c] of [[.16,.046,.16,brass],[.126,.11,.063,glaze],
        [.07,.052,.15,brass],[.15,.28,.21,glaze],[.21,.029,.21,brass],
        [.21,.117,.116,glaze],[.116,.035,.135,brass],[.135,.083,.034,glaze],
        [.034,.065,.049,brass],[.049,.044,.006,brass]]) {
        R(x,0,y,r,h,t,c,12);y+=h;
      }
      for(const i of [-1,1]) {
        B(x+i*.22,0,1.451,.105,.042,.032,brass);
        B(x+i*.26,0,1.309,.028,.042,.155,brass);
        B(x+i*.21,0,1.306,.125,.042,.028,brass);
      }
    }
  }
  for(const i of [-1,1]) {
    const face=i<0?'S':'N',bay=upper?7.52:16.48,seat=24-bay;
    place(bay,i*8.47,face,2.36,.65,consoleTable);
    place(bay,i*8.82,face,2.12,.065,'mirror');
    place(seat,i*8.42,face,2.54,.71,'sofa',upper?0x46625d:0x793d38,'damask');
    place(seat,i*8.82,face,2.65,.065,'picture',i<0?0x546451:0x4d6067);
    // The benches on either side of the axial portal face the stair.
    place(upper?4.61:19.39,i*5.71,upper?'E':'W',2.12,.62,'sofa',
      upper?0x46625d:0x793d38,'damask');
    detail(bay,i*8.81,face,({B,R,use})=>{
      use(69);
      for(const j of [-1,1]) {
        B(j*1.22,0,1.11,.102,.11,2.14,cream);
        B(j*1.22,.065,1.19,.036,.026,1.98,brass);
      }
      B(0,0,3.25,2.69,.196,.082,cream);
      B(0,.008,3.332,2.78,.212,.039,brass);
      R(0,0,3.371,.11,.16,.016,brass);
    });
  }
}

// One side of the strongbox opens towards the working aisle. The lock
// plate, strap ends and carrying handles follow the same front as the lid.
function deedChest({B,R,use},w,d) {
  const iron=0x393933, oak=0x734528;
  for(const side of [-1,1])B(side*(w/2-.145),0,0,.14,d-.034,.102,0x483023);
  B(0,0,.102,w,d,.514,oak);
  B(0,0,.616,w+.022,d+.02,.089,0x573422);
  use(69);
  for(const side of [-1,1]){
    for(const x of [side*(w/2-.056),side*w*.23]){
      B(x,0,.705,.066,d+.038,.012,iron);
      B(x,d/2+.012,.098,.066,.018,.613,iron);
      for(const h of [.162,.559,.666])B(x,d/2+.024,h,.016,.008,.016,0xad8955);
    }
    const x=side*(w/2+.012);
    for(const z of [-.122,.122])B(x,z,.322,.052,.039,.142,iron);
    B(x+side*.029,0,.304,.026,.277,.029,iron);
  }
  B(0,d/2+.016,.403,.179,.019,.239,iron);
  B(0,d/2+.032,.536,.062,.021,.142,0x987442);
  B(0,d/2+.029,.45,.018,.009,.042,0x171615);
  use(61);
}

// Shallow slip drawers with one open file. The front travels with the box.
function slipCabinet({B,use},w,d) {
  const dark=0x492d20,brass=0xb69051;
  B(0,0,0,w-.056,d-.043,.128,dark);
  B(0,0,.128,w,d,1.07,0x734329);
  B(0,0,1.198,w+.06,d+.034,.048,dark);
  const dx=(w-.104)/4;
  for(let i=0;i<4;i++)for(let j=0;j<5;j++) {
    const x=(i-1.5)*dx,y=.169+.2*j,open=i===1&&j===3;
    const z=d/2+(open?.224:0);
    use(61);
    if(open){
      B(x,z-.113,y,dx-.038,.23,.022,0x492d20);
      for(const side of [-1,1])B(x+side*(dx/2-.024),z-.111,y,.018,.226,.115,0x804831);
      use(0);
      for(let k=0;k<14;k++)B(x,z-.204+.013*k,y+.022,dx-.087,.013,k%4?.132:.161,k%4?0xe8d7ae:0xb99a67);
    }
    use(61);
    B(x,z,y,dx-.014,.039,.188,(i+j)%3?0x855036:0x76412b);
    use(69);
    B(x,z+.026,y+.092,.154,.017,.067,brass);
    B(x,z+.036,y+.102,.132,.004,.047,0xead9b4);
    for(let k=0;k<3;k++)B(x-.017+k*.018,z+.039,y+.112,.008,.003,.025,dark);
    B(x,z+.039,y+.044,.092,.044,.019,brass);
  }
  use(61);
  for(let i=0;i<3;i++)J.bound({B,use},.37-i*.014,0,1.246+i*.056,.43,.315,.056,[0x38463e,0x74382b,dark][i]);
}

// Include the protruding file and pull in the walk and the indoor plan.
function indexCabinet({furniture,detail},e,s,face,w,d) {
  const extra=.283;
  furniture.push(face==='W'?[e-d/2-extra,s-w/2,e+d/2,s+w/2]:[e-w/2,s-d/2,e+w/2,s+d/2+extra]);
  detail(e,s,face,f=>slipCabinet(f,w,d));
}

function archiveRoom({place,detail,lamp,furniture}) {
  // Short linen blinds shade the papers without obscuring the window catches.
  for(const s of [-46.1666667,-42.5,-38.8333333])detail(-10.91,s,'E',({B,use})=>{
    const hem=s===-42.5?3.73:2.94;
    for(const i of [-1,1])B(i*.826,.104,4.57,.059,.214,.118,0x593e29);
    B(0,.194,4.585,1.78,.079,.087,0x6b4829);
    use(122);
    B(0,.193,hem,1.551,.013,4.585-hem,0xd3c49f);
    B(0,.193,hem-.024,1.59,.026,.035,0x71553b);
    B(.823,.192,2.14,.009,.009,2.45,0xb79b6c);
    B(.823,.192,2.066,.028,.028,.074,0x744f29);
  });
  const {e,s,w,d,drop}=sortingStation;
  place(e,s,'S',w,d,(f,w,d)=>sortingTop(f,w,d,drop));
  for(const [a,b,face,width,depth,seed,rows] of recordRuns){
    const draw=f=>recordCase(f,width,depth,seed,rows);
    if(rows===6)place(a,b,face,width,depth,draw);
    else detail(a,b,face,draw);
  }
  // Sealed originals, the instruments of title and a plan above the chest.
  place(.055,-45.28,'W',2.12,.71,deedChest);
  place(.382,-45.28,'W',1.68,.06,'picture','estate');
  indexCabinet({furniture,detail},.117,-39.68,'W',1.84,.55);
  place(-8.86,-42.5,'E',2.28,.94,writingDesk,0x31534c);
  detail(-8.86,-42.5,'E',f=>register(f,0,0,0x733525));
  place(-7.83,-42.5,'W',.65,.62,'chair',0x436055);
  place(-5.25,-40.27,'N',2.55,1.22,J.table);
  detail(-5.25,-40.27,'N',collation);
  detail(-5.25,-40.27,'N',f=>{
    for(let j=0;j<3;j++)J.bound(f,.83,-.08,.8+.068*j,.481,.42,.068,[0x65302a,0x365347,0x593d2c][j]);
  });
  for(const i of [-1,1])place(-5.25,-40.27+i*1.13,i>0?'N':'S',.58,.58,'chair',0x704532);
  lamp(e,s);
  lamp(-5.25,-40.27);
}

function librarianRoom({place,detail,rug,lamp,furniture}) {
  const green=0x395947,wine=0x774138;
  for(const e of [33.25,37.75])detail(e,-52.09,'N',f=>J.curtains(f,1.52,0,green));
  // The return shelf and index flank the entrance. Keep the central passage
  // clear between the visitor's chair and the chair by the second window.
  place(32.98,-57.145,'S',3.17,.53,bookcase,0x6b3d27);
  indexCabinet({furniture,detail},37.86,-57.125,'S',1.94,.54);
  place(37.86,-57.38,'S',1.65,.06,'picture','palace');
  place(39.665,-55.59,'W',1.04,.46,J.letterPress);
  rug(33.37,-54.65,3.84,3.28,green,true);
  place(33.25,-54.65,'E',2.12,.99,writingDesk,green);
  detail(33.25,-54.65,'E',f=>register(f,0,0,green));
  detail(32.998,-53.8,'E',J.oilLamp);
  place(34.35,-54.65,'W',.77,.76,J.fauteuil,green,'wool');
  place(32.28,-54.93,'E',.58,.57,'chair',wine);
  place(31.12,-54.65,'E',1.56,.06,'picture','world');
  rug(37.42,-54.23,2.46,2.77,wine);
  place(37.56,-53.65,'N',1.19,.623,J.table);
  detail(37.56,-53.65,'N',J.reading);
  detail(37.19,-53.65,'N',J.oilLamp);
  place(37.56,-54.62,'S',.84,.83,J.fauteuil,wine,'wool');
  lamp(35.5,-54.75);
}

// The lake rooms share the dining room's joinery and window treatment.
// Keep the enfilade at e=-6 clear of chairs even at the card tables.
function familyParlour({place,detail,rug,lamp}) {
  const blue=0x526779,wood=0x674435;
  for(const s of [19+1/6,23.5,27+5/6])detail(-10.68,s,'E',f=>curtains(f,blue));
  lamp(-8.35,21.34,true);
  lamp(-2.65,25.8,true);
  rug(-8.43,21.34,3.78,5.03,0x784f44,true,'wilton');
  place(-9.93,21.34,'E',2.32,.87,'sofa',blue,'damask');
  place(-8.35,21.34,'S',1.07,1.07,tea);
  for(const i of [-1,1])place(-8.35,21.34+1.24*i,i>0?'N':'S',.81,.76,'armchair',blue,'damask');
  place(-10.86,21.34,'E',1.44,.072,'mirror');
  place(-8.86,17.58,'S',2.32,.68,'chest',wood);
  detail(-8.86,17.58,'S',f=>posy(f,.95));
  place(-8.86,17.14,'S',2.24,.071,'picture','palace');

  // A music corner on the inner wall, away from the windows and stove.
  place(-2.31,20.06,'W',1.36,2.24,fortepiano);
  place(-3.88,20.06,'E',.45,.45,pianoStool);
  place(-.01,21.56,'W',1.18,.58,musicCabinet);
  place(-2.31,17.5,'S',2.67,.55,bookcase,wood);
  place(-.22,28.71,'W',1.02,.96,'stove',0xe3d5bc);
  place(-.14,25.92,'W',2.26,.85,'sofa',0x496557,'velvet');
  place(.36,25.92,'W',2.1,.07,'picture',0x757859);
  place(-2.84,29.44,'N',2.46,.65,bookcase,wood);

  // A letter left unfinished on the lake side, with a closed album.
  place(-8.87,25.67,'E',1.98,.89,writingDesk,0x405a4d);
  place(-7.94,25.67,'W',.59,.59,'chair',blue);
  detail(-8.87,25.67,'E',f=>{
    const {B,R,use}=f;
    J.bound(f,-.601,-.08,.8,.34,.45,.059,0x783a34);
    use(0);
    B(0,0,.8,.235,.31,.004,0xffeed3);
    J.penwork(f,-.096,-.106,.805,.185,.173,9);
    B(.174,.035,.8,.012,.194,.012,wood);
    R(.258,-.191,.8,.046,.067,.043,0x27262a,8);
    R(.258,-.191,.867,.034,.016,.034,0xad8951,8);
    B(.543,.056,.8,.202,.119,.007,0xefe4cb);
    R(.543,.056,.807,.015,.004,.016,0x852f2e,8);
  });
  place(-8.42,29.34,'N',1.95,.83,'sofa',blue,'damask');
  place(-8.42,29.86,'N',1.85,.073,'picture',0x526655);
}

function cardRoom({place,detail,rug,lamp}) {
  const walnut=0x673e2e,claret=0x78403a;
  for(const s of [32.25,36.75])detail(-10.68,s,'E',f=>curtains(f,claret));
  for(const [e,s,laid] of [[-8.51,34.5,true],[-2.55,32.61,false]]){
    lamp(e,s,true);
    rug(e,s,3.44,3.44,laid?0x775448:0x4d6052,false,'wilton');
    place(e,s,laid?'S':'E',.98,.98,f=>cards(f,laid));
    for(const i of [-1,1]){
      place(e+i*.94,s,i>0?'W':'E',.57,.56,'chair',claret);
      place(e,s+i*.94,i>0?'N':'S',.57,.56,'chair',claret);
    }
    // The second rubber is over. A pencil, score and boxed counters remain.
    if(!laid)detail(e,s,'E',f=>{
      const {B,R,use}=f;
      use(0);
      B(-.16,0,.779,.22,.29,.005,0xf2e5c7);
      B(-.16,0,.784,.002,.26,.001,walnut);
      B(-.16,-.089,.784,.20,.002,.001,walnut);
      for(const i of [-1,1])J.penwork(f,-.193+i*.052,-.059,.785,.067,.133,i<0?6:4);
      B(.009,.02,.779,.011,.168,.011,walnut);
      B(.212,-.023,.779,.264,.158,.031,walnut);
      B(.212,-.023,.81,.246,.141,.004,0x3d5343);
      for(const i of [-1,0,1])for(const j of [-1,1])
        R(.212+.071*i,-.023+.032*j,.814,.024,.024+.007*i,.024,j>0?claret:0xf6e7cc,8);
      B(.212,.182,.779,.072,.102,.019,0xf7e5cc);
      B(.212,.182,.798,.065,.096,.002,0x3d4a62);
    });
  }
  place(-.23,31.02,'W',.96,.94,'stove',0xd9ccb1);
  place(-.16,36.87,'W',2.21,.77,'chest',walnut);
  detail(-.16,36.87,'W',f=>decanters(f,.95));
  place(.36,36.87,'W',1.82,.074,'mirror');
  place(-3.12,38.37,'N',2.42,.8,'sofa',claret,'horsehair');
  place(-3.12,38.86,'N',2.35,.072,'picture',0x665d47);
  place(-8.64,30.53,'S',2.34,.62,bookcase,walnut);
  place(-8.64,38.46,'N',2.35,.67,'chest',walnut);
  detail(-8.64,38.46,'N',f=>{
    J.bound(f,-.584,0,.95,.28,.347,.04,claret);
    J.bound(f,-.57,0,.992,.251,.32,.031,0x30493f);
    posy(f,.95);
  });
  place(-8.64,38.86,'N',1.94,.073,'picture','palace');
}

// Leave the door architraves and the two deep window reveals exposed.
function diningJoinery({detail}) {
  const oak=0x69402a,shadow=0x3e2419,edge=0x92603a;
  for(const [e,s,face,width] of [
    [-8.82,39.09,'S',4.1],[-2.43,39.09,'S',5.55],
    [-7.04,47.91,'N',7.68],[-.59,47.91,'N',1.92],
    [.41,40.85,'W',3.46],[.41,46.15,'W',3.46],
    [-10.91,43.5,'E',2.51],[-10.91,39.7,'E',1.14],[-10.91,47.3,'E',1.14]
  ]) detail(e,s,face,({B})=>{
    B(0,.013,0,width,.032,1.23,shadow);
    const n=Math.round(width/.87),bay=width/n;
    for(let j=0;j<n;j++){
      const x=(j+.5)*bay-width/2;
      B(x,.029,.151,bay-.018,.026,1.008,oak);
      B(x,.044,.229,bay-.154,.012,.849,edge);
      B(x,.055,.247,bay-.191,.014,.813,j%2?0x71442c:0x77492e);
    }
    B(0,.034,0,width,.073,.154,oak);
    B(0,.035,1.146,width,.077,.083,oak);
    B(0,.045,1.229,width,.091,.028,edge);
  });
  // Continuous frieze above the openings, with a stepped plaster cornice.
  for(const [e,s,face,w] of [[-5.25,39.09,'S',11.32],[-5.25,47.91,'N',11.32],
    [-10.91,43.5,'E',8.82],[.41,43.5,'W',8.82]])
    detail(e,s,face,({B,use})=>{
      B(0,.024,4.157,w,.055,.092,oak);
      use(0);
      B(0,.03,4.249,w,.065,.386,0x476052);
      B(0,.043,4.293,w,.035,.026,0xc19e62);
      B(0,.047,4.635,w,.106,.112,0xd2bb95);
      B(0,.088,4.747,w,.184,.12,0xead8b7);
      B(0,.124,4.867,w,.258,.083,0xb9a07c);
    });
  // Two smaller family likenesses above the settee.
  detail(-8.84,47.91,'N',({B,p,use})=>{
    for(const i of [-1,1]){
      const x=i*.602;
      B(x,.056,1.51,1.092,.116,1.322,shadow);
      B(x,.119,1.55,1.012,.036,1.242,0xba9251);
      B(x,.14,1.579,.948,.016,1.184,shadow);
      const a=p(x-.46,.15,2.746),b=p(x+.46,.15,2.746),c=p(x+.46,.15,1.596),d=p(x-.46,.15,1.596);
      use(186+i);
      tri(a,b,c,0,0xff0000,0xffff00);
      tri(a,c,d,0,0xffff00,0x00ff00);
      use(61);
      B(x,.123,1.512,.202,.023,.036,0xb89a6a);
    }
  });
}

function familyChina({B,R,p,use},w,d) {
  const wood=0x70412b,ebony=0x39251a,blue=0x304c73,gold=0xcba864,cream=0xf6ecd5;
  B(0,0,0,w-.08,d-.05,.145,ebony);
  B(0,0,.145,w,d,.78,wood);
  B(0,0,.925,w+.075,d+.042,.083,ebony);
  B(0,-.25,1.008,w,.07,1.913,0x312320);
  for(let i=-1;i<=1;i++){
    const x=i*.764;
    B(x,.36,.202,.718,.044,.65,ebony);
    B(x,.383,.241,.64,.023,.572,0x895434);
    B(x+.244,.41,.583,.042,.05,.049,gold);
  }
  for(const i of [-3,-1,1,3]) B(i*.382,-.043,1.008,.076,.489,1.913,wood);
  B(0,-.04,2.921,w,.55,.092,wood);
  B(0,-.04,3.013,w+.093,.63,.056,ebony);
  B(0,-.04,3.069,w+.14,.66,.067,wood);
  for(let j=0;j<4;j++){
    const y=1.008+j*.47;
    use(61);
    if(j) B(0,-.036,y-.043,w,.51,.043,wood);
    use(0);
    for(let i=-1;i<=1;i++){
      const x=i*.764;
      if(j===1 || j===3){
        // Upright chargers on the rear ledge, with a cobalt border and gilt well.
        const r=i===0?.208:.183;
        const at=(a,k,z)=>p(x+r*k*Math.cos(a),z,y+r+r*k*Math.sin(a));
        for(let n=0;n<16;n++){
          const a=n*Math.PI/8,b=a+Math.PI/8;
          const band=(u,v,z,t,c)=>quad(at(a,u,z),at(a,v,t),at(b,v,t),at(b,u,z),c);
          band(.94,1,-.07,-.074,gold);
          band(.73,.94,-.089,-.07,n%2?blue:0x537297);
          band(.65,.73,-.12,-.089,cream);
          tri(at(a,0,-.12),at(a,.65,-.12),at(b,.65,-.12),cream);
        }
        B(x,-.045,y,.42,.043,.031,wood);
      } else if(j===2 || i===0){
        R(x,0,y,.089,.04,.113,blue);
        R(x,0,y+.04,.113,.134,.205,cream);
        R(x,0,y+.174,.205,.03,.209,blue);
        R(x,0,y+.204,.209,.081,.073,cream);
        R(x,0,y+.285,.031,.048,.048,gold,8);
        for(const k of [-1,1]) B(x+k*.214,0,y+.166,.083,.063,.028,gold);
      } else for(const k of [-1,1])for(let n=0;n<(k===i?6:4);n++)
        R(x+k*.164,.032,y+.032*n,.104,.032,.141,n%3===0?blue:cream,10);
    }
  }
}

// A carving board and covered dishes on the pantry side. The opposite
// buffet carries the wine tray, spare glasses and two silver candlesticks.
function buffet({B,R,use},w,wine) {
  const silver=0xc8c5b7,brass=0xb8995e;
  B(0,0,.95,w+.054,.823,.036,0xd4c5aa);
  use(69);
  for(const i of [-1,1]){
    const x=i*w*.342;
    if(wine){
      R(x,0,.986,.12,.042,.064,silver);
      R(x,0,1.028,.064,.207,.027,silver);
      R(x,0,1.235,.027,.063,.086,brass);
      R(x,0,1.298,.023,i<0?.174:.214,.021,0xffedcb,8);
    } else {
      use(61);
      B(x,0,.986,.803,.562,.039,0x9c6338);
      use(69);
      R(x,0,1.025,.226,.035,.264,silver,16);
      R(x,0,1.06,.24,.137,.19,0xa5aba6,16);
      R(x,0,1.197,.19,.074,.054,silver,16);
      R(x,0,1.271,.027,.048,.049,brass,8);
    }
  }
  if(!wine){
    use(0);
    for(let j=0;j<4;j++)B(.525,.03,.986+j*.036,.302,.405,.036,j%2?0xe8ddc6:0xfff6df);
    B(.53,.03,1.13,.025,.407,.003,0x9e4c42);
    use(69);
    for(let j=0;j<5;j++)R(-.537,.03,.986+j*.026,.128,.026,.169,0xf6eada,12);
  }
}

function familyDining(kit) {
  const {place,detail,rug,lights}=kit;
  const oak=0x70422d,green=0x40665a;
  familyTable(kit,-5.25,43.5);
  rug(-5.25,43.5,7.36,4.52,0x536958,false,'wilton');
  diningJoinery(kit);
  lights.push([-5.25,43.5]);
  detail(-5.25,43.5,'S',lustre);
  for(const s of [41.25,45.75])detail(-10.68,s,'E',f=>curtains(f,green));
  place(-10.87,43.5,'E',1.27,.07,'picture','palace');
  place(-.23,40.38,'W',1.04,.98,'stove',0xe3dcc0);
  place(-2.96,39.57,'S',2.85,.78,'chest',oak);
  detail(-2.96,39.57,'S',f=>{buffet(f,2.85,true);decanters(f,.986);});
  place(-2.96,39.14,'S',2.04,.08,'mirror');
  place(-8.74,39.56,'S',2.38,.71,familyChina);
  place(-5.36,47.43,'N',3.29,.78,'chest',oak);
  place(-5.36,47.86,'N',2.62,.08,'picture',0x587260);
  detail(-5.36,47.43,'N',f=>{buffet(f,3.29,false);posy(f,.986);});
  place(-8.84,47.36,'N',1.91,.8,'sofa',green,'damask');
}

export function furnish(rooms,level) {
  const kit=suite(level===1,s=>s);
  const apartment=level===1?suite(true,s=>s,8):null;
  if(level<2)stairHall(kit,level===1);
  const {place,lamp,rug,furniture}=kit;
  for(const [l,t,r,b,k,name] of rooms) {
    const e=(t+b)/2-11,s=(l+r)/2,w=r-l,d=b-t,a=t-11;
    const colour=k==='B'?0x35594b:k==='F'?0x536976:0x843e38;
    if(k==='J'||name==='Great saloon'||k==='T'||!name)continue;
    if(level===0&&(['Family parlour','Card room','Family dining room','Pantry','Breakfast room','Court tea room','Lake tea room'].includes(name)))continue;
    if(name==='Upper hall'||(level<2&&name==='Serving pantry'))continue;
    if(level===1&&['Great dining room','Anteroom','South lobby','Service lobby','Return lobby','Servery','China'].includes(name))continue;
    if(name==='Garden hall') {
      for(const i of [-1,1]) {
        rug(-6.28,i*5.43,5.2,5.35,0x774539,true);
        rug(-6.88,i*14.25,4.65,4.17,0x35594b,false,'wilton');
      }
      continue;
    }
    if(name==='Entrance hall') {
      rug(e,s,d*.55,w*.39,0x774539,true);
      continue;
    }
    if(name==='Family archive'){archiveRoom(kit);continue;}
    if(name==='Librarian’s room'){librarianRoom(kit);continue;}
    if(level<2&&name!=='Library'&&name!=='Map room')lamp(e,s,k==='S');
    if(level===1&&readingRooms(kit,name))continue;
    if(level===2&&upperReadingRooms(kit,name))continue;
    if(Math.min(w,d)>4&&k!=='W'&&k!=='R')rug(e,s,d*.55,w*.65,colour,w>7);
    if(/bedroom|Cousin |Guest |Visitors|^Cousins$|Companion|Valet|maid|Footmen|Maids|Attendant|Spare beds|Tutor/.test(name)) {
      const bedWidth=w<4.5?1:1.51;
      place(a+1.56,l+.35+bedWidth/2,'E',bedWidth,2.14,'bed');
      if(w>5)place(b-11.51,r-1.25,'W',1.49,.59,'press');
      if(w>6)place(a+2,r-.56,'N',1.3,.64,'wash');
      if(/Footmen|Maids|Valets|Spare beds/.test(name))place(a+1.56,r-1.14,'E',1.15,2.14,'bed');
    } else if(/dining|Breakfast|Card room|Family parlour|drawing room|Tea|Music|Retiring/.test(name)) {
      const dinner=/dining|Breakfast/.test(name);
      if(/drawing room|parlour/.test(name))kit.detail(e,s,'W',peonies);
      const span=dinner?Math.min(w*.58,10.8):1.62;
      place(e,s,'W',span,1.25,'table');
      for(const side of [-1,1]){
        const n=dinner?Math.floor(span/.92):2;
        for(let j=0;j<n;j++)place(e+side*1.28,s+(j-(n-1)/2)*span/n,side>0?'W':'E',.58,.56,'chair',colour);
      }
      if(!dinner&&w>6)place(e,l+.95,'S',2.24,.88,'sofa',colour);
      place(a+1.68,r-.61,'N',1.86,.62,display,name==='Music room'?'piano':'china');
    } else if(k==='B'||/study|archive|office|Clerk|Secretary|Steward|School|Books/.test(name)) {
      if(d>=6)for(const y of [a+1.6,b-12.6])place(y,l+.49,'S',2.26,.56,'books');
      if(w>=5) {
        place(e-.8,s,'E',1.86,.84,writingDesk,0x31534c);
        kit.detail(e-.8,s,'E',ledger);
        place(e+.14,s,'W',.58,.57,'chair',colour);
        if(d>6)place(a+1.77,r-.53,'N',1.88,.6,k==='F'?bookcase:display,k==='F'?0x684536:'archive');
      }
    } else if(k==='S') {
      for(const side of [-1,1]) {
        const face=side>0?'N':'S',x=s+side*(w/2-.66);
        for(const y of [a+1.98,b-12.98]) {
          place(y,x,face,1.76,.69,'sofa',colour);
          place(y,x+side*.47,face,1.67,.06,'picture',colour);
        }
      }
    } else if(name==='Closets')place(a+1.2,l+.78,'S',.67,.79,waterCloset);
    else if(name==='Bath'){
      place(a+1.48,l+1.28,'E',1.02,1.96,bath);
      place(b-12.44,r-.59,'N',1.33,.65,'wash');
    } else if(/Dressing|Wash/.test(name)){
      place(a+1.12,l+.58,'S',1.23,.61,'wash');
      if(w>3.6)place(b-12.14,r-.52,'N',1.2,.58,'chest');
    } else {
      if(w>3.5&&d>3.5)place(a+1.24,l+.5,'S',1.42,.6,/China|pantry|Plate/.test(name)?display:'press',/China|pantry|Plate/.test(name)?'china':0x71492d);
      if(w>4&&d>5)place(b-12.33,r-.64,'N',1.64,.77,'table');
    }
  }
  // The inherited casework starts 72 mm above the boards. Fit a recessed
  // plinth under the new buffets, presses and china shelves.
  const diningKit={...kit,place(e,s,face,w,d,kind,...args){
    place(e,s,face,w,d,kind,...args);
    if(kind==='chest'||kind==='press'||kind==='shelf')
      kit.detail(e,s,face,({B})=>B(0,0,0,w-.08,d-.06,.072,0x462d24));
  }};
  if(level<2)stateService(diningKit,level);
  if(level===0){
    morningRooms(diningKit);
    familyParlour(diningKit);
    cardRoom(diningKit);
    familyDining(diningKit);
    familyPantry(diningKit);
    furniture.push(...residenceHallFurniture);
  }
  if(level===1 || level===2) {
    // North vestibule between the reading rooms and the loggia.
    rug(-3.95,-50,1.48,3.62,0x754035);
    place(-8.8,-50,'E',2.12,.78,'sofa',0x385147);
    place(-8.8,-48.56,'E',.62,.62,J.table);
    kit.detail(-8.8,-48.56,'E',J.oilLamp);
  }
  if(level===1) {
    stateDining(diningKit);
    stateApproach(kit);
    for(const [a,b,c,d] of upperHallFurniture)furniture.push([a+18.55,b,c+18.55,d]);
    // Bound small turned fittings independently of the state rooms,
    // retaining one static batch path for the whole apartment.
    privateSuite(apartment);
    saloon(apartment);
    chambers(apartment);
    gallery(apartment);
    furniture.push(...apartment.furniture);
    kit.lights.push(...apartment.lights);
    kit.presses.push(...apartment.presses);
    // High cistern on the blind partition. Carry the branch through the
    // service side, leaving the bedroom threshold and its architrave clear.
    place(-4.5,62.58,'E',.65,.75,waterCloset);
    lamp(-3.73,62.58);
    kit.detail(-5.63,0,'S',stateCeiling);
    furniture.push(...greatSaloonFurniture,...longFurniture);
  }
  return {furniture,lights:kit.lights,presses:kit.presses,build(){
    if(level===2)relocate(([x,y,z])=>[x,y+atticRise,z],kit.build);
    else kit.build();
    apartment?.build();
    if(level===0)hallGroups();
    if(level===1){
      relocate(([x,y,z])=>[x,y,z-18.55],buildUpperHall);
      buildGreatSaloon();
      relocate(([x,y,z])=>[x,y+storey,z],()=>buildLongRoom(relocate));
    }
  }};
}

