// Plate XXXII, rooms 15–19 and the linen lobby. The desk faces the light from the north.
import {northKit} from './northKit.js';
import {books} from './library.js';
import {randomStream} from './mesh.js';
import * as personal from './jozefEffects.js';

export const jozef=northKit(true);
const {place,detail,lamp}=jozef;
const walnut=0x633925, gilt=0xc7a15b, green=0x31534c;
const slate=0x485f6a, wine=0x754b42;

// A lake landscape closes the passage. Just inside the sitting
// room a silver tray for visiting cards stands on a walnut console.
detail(-3.19,-35.11,'E',1.26,.87,'picture',0x505f57);
place(3.57,-36.64,'N',1.39,.44,personal.table);
detail(3.57,-36.64,'N',0,0,({B,R,use})=>{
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
detail(3.57,-36.35,'N',1.16,.82,'picture',0x556152);
detail(3.152,-36.635,'N',0,0,personal.fern);
detail(4.02,-36.64,'N',0,0,personal.oilLamp);

// Coffee by the north window. Keep the way to the study clear.
detail(2.53,-38.87,'S',3.14,3.32,personal.carpet,slate);
place(4.14,-39.39,'W',1.93,.83,personal.fauteuil,slate);
detail(4.14,-39.39,'W',1.93,.83,personal.settee);
place(2.32,-40.73,'S',.78,.81,personal.fauteuil,slate);
place(3.14,-39.39,'W',.94,.66,personal.table);
detail(3.14,-39.39,'W',0,0,personal.coffee);
place(.82,-40.69,'S',.85,.81,personal.stove,0xbec9c4);
place(4.11,-37.65,'N',.69,.74,personal.fauteuil,wine);
detail(4.62,-39.39,'W',1.79,1.135,personal.lakeStudy);
detail(2.79,-41.29,'S',1.47,0,personal.curtains,slate);
lamp(2.3,-38.91,true);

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
place(-4.84,-38.397,'N',3.15,.48,bookpress);
place(-2,-40.63,'S',1.914,.889,personal.table,true);
place(-1.97,-39.76,'N',.633,.657,'chair',wine);
detail(-1.35,-40.75,'S',0,0,personal.oilLamp);
detail(-2,-40.63,'S',0,0,personal.fieldDesk);
place(-3.62,-40.97,'S',1.046,.427,personal.letterPress);
detail(-3.62,-41.249,'S',0,0,personal.mountedPlan);
for(const e of [-5.45,-1.32]) detail(e,-41.29,'S',1.47,0,personal.curtains,green);
detail(-3.31,-39.63,'S',4.85,2.31,personal.carpet,green);
place(-2.3,-38.44,'N',1.18,.57,personal.commode);
detail(-1.97,-38.44,'N',0,0,personal.oilLamp);
detail(-2.546,-38.44,'N',0,0,personal.pigeonholes);
lamp(-3.35,-39.63);

// Facing the northern of the two west windows.
place(-9.585,-39.52,'W',1.393,2.19,personal.bed);
detail(-9.585,-39.52,'W',0,0,personal.slippers);
place(-8.86,-40.67,'W',.714,.652,personal.table);
detail(-8.86,-40.84,'W',0,0,personal.oilLamp);
detail(-8.86,-40.67,'W',0,0,personal.bedside);
detail(-8.86,-40.67,'W',0,0,personal.waterSet);
detail(-7.289,-40.48,'W',0,0,personal.travellingCase);
place(-7.289,-40.48,'W',1.32,.679,'press',walnut);
place(-7.589,-34.8,'W',.88,.86,personal.stove,0xe1d8bc);
place(-10.52,-35.84,'E',.807,.826,personal.fauteuil,green);
place(-9.42,-34.68,'N',.91,.623,personal.table);
detail(-9.42,-34.68,'N',0,0,personal.reading);
detail(-9.71,-34.56,'N',0,0,personal.oilLamp);
detail(-9.42,-34.211,'N',0,0,personal.pull);
place(-9.68,-35.84,'E',.509,.364,personal.footstool);
for(const sign of [-1,1]) detail(-9.24+.36*sign,-34.21,'N',.602,.737,personal.botanical,sign===1);
detail(-9,-37.13,'S',2.67,3.42,personal.carpet,green);
for(const s of [-35,-39.52]) detail(-11.29,s,'E',1.48,0,personal.curtains,green);
detail(-9.56,-41.29,'S',1.47,0,personal.curtains,green);
lamp(-9.1,-37.46);
place(-5.45,-37.47,'S',1.27,.59,personal.washstand);
detail(-5.45,-37.47,'S',1.27,.59,personal.shaving);
place(-6.423,-35.58,'E',.732,.309,personal.coatStand);
place(-3.85,-35.15,'W',1.34,.607,'press');
place(-5.54,-34.72,'N',1.388,.635,personal.commode);
detail(-5.54,-34.72,'N',0,0,personal.brushes);
lamp(-4.91,-36);
place(-.48,-37.11,'W',1.22,.482,'shelf');
detail(-.48,-37.11,'W',1.22,0,({B,use})=>{
  use(0);
  for(let j=0;j<4;j++) for(let i=0;i<=j;i++)
    B(0,.014,.20+j*.44+i*.079,.611+.02*i,.399,.076,i%2?0xd2c8ab:0xf1e4c3);
});
// The shallow sorting table leaves the line to the dressing room clear.
place(-2.09,-37.64,'S',1.62,.407,personal.table);
detail(-2.54,-37.64,'S',0,0,'linen',slate);
detail(-1.74,-37.64,'S',0,0,({B,R,use})=>{
  // A packet of collars tied with tape and a spool for the linen marks.
  use(0);
  B(.06,0,.8,.33,.227,.088,0xf2e4c7);
  B(.06,0,.8,.021,.231,.091,wine);
  B(.06,0,.8,.335,.018,.092,wine);
  for(const h of [.8,.872]) R(-.223,0,h,.046,.012,.046,walnut,8);
  R(-.223,0,.812,.037,.06,.037,wine,8);
});
detail(-2.12,-37.89,'S',.91,0,'towel',slate);
lamp(-1.76,-37.1);
