// Józef’s enlarged north-west suite. The former Lake Saloon is the private reception room.
import {northKit} from './northKit.js';
import {books} from './library.js';
import {randomStream} from './mesh.js';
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
place(-6.65,-32.04,'S',.81,.81,'armchair',slate);
place(-5.35,-33.32,'S',1.03,.91,personal.stove,0xc7d1c8);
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
detail(-5.19,-28.86,'N',0,0,personal.fern);
detail(-4.15,-28.84,'N',0,0,personal.oilLamp);
detail(-7.65,-28.275,'N',2.22,1.41,personal.lakeStudy);
detail(-8.65,-33.86,'S',1.68,1.04,'picture',0x556152);
detail(-4.7,-28.275,'N',1.16,.82,'picture',0x505f57);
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
      books(p,a,w*.5-.14-(i===1 && j===3?.20:0),y+.036,.296,random,false);
    }
  }
  B(0,0,3.008,w+.04,d+.055,.098,walnut);
  B(0,0,3.106,w+.072,d+.08,.019,gilt);
  B(0,0,3.125,w+.098,d+.12,.06,walnut);
}
// The former sitting room is a private study, reached only from the lobby.
// The desk receives the northern light; the bookpress faces the writing table.
place(4.35,-39.55,'W',3.15,.48,bookpress);
place(2.78,-40.60,'S',1.914,.889,personal.table,true);
place(2.78,-39.53,'N',.633,.657,'chair',wine);
detail(3.42,-40.72,'S',0,0,personal.oilLamp);
detail(2.78,-40.60,'S',0,0,personal.fieldDesk);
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
detail(-1.26,-39.85,'W',0,0,personal.slippers);
place(-.70,-40.925,'W',.714,.652,personal.table);
detail(-.70,-41.00,'W',0,0,personal.oilLamp);
detail(-.70,-40.925,'W',0,0,personal.bedside);
detail(-.70,-40.925,'W',0,0,personal.waterSet);
detail(-2.75,-39.95,'S',2.9,2.35,'rug',green);
place(-5.3,-38.53,'N',1.45,.57,'chest',walnut);
place(-7.589,-34.8,'W',.88,.86,personal.stove,0xe1d8bc);
place(-9.9,-36.1,'E',.807,.826,personal.fauteuil,green);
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
place(-6.423,-35.58,'E',.732,.309,personal.coatStand);
place(-3.85,-35.15,'W',1.34,.607,'press',walnut);
detail(-3.85,-35.15,'W',0,0,personal.travellingCase);
place(-5.54,-34.72,'N',1.388,.635,personal.commode);
detail(-5.54,-34.72,'N',0,0,personal.brushes);
lamp(-4.91,-36);
// The small valet's stand fits in the blind north-west angle; the
// remaining lobby is unobstructed, including every door's sweep.
place(-2.95,-37.61,'E',.46,.36,'table',walnut);
detail(-2.95,-37.61,'E',0,0,({B,R,use})=>{
  use(69);
  R(0,0,.800,.084,.010,.102,0xaba196,12);
  B(.018,.008,.810,.126,.080,.004,0xfff0d4);
  B(.018,.008,.815,.067,.003,.001,0x635b52);
});
lamp(-1.76,-37.1);
