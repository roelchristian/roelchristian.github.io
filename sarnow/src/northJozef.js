// Plate XXXII, rooms 15–19 and the linen lobby. The desk faces the light from the west.
import {northKit} from './northKit.js';
import {books} from './library.js';
import {randomStream,tri,tint} from './mesh.js';

export const jozef=northKit(true);
const {place,detail,lamp}=jozef;
const walnut=0x633925, gilt=0xc7a15b, paper=0xf1e4c3, green=0x31534c;
const slate=0x3e5263, wine=0x732e32, ink=0x231e21;

// Blue-grey silk, a tea tray on the table and the current volume.
detail(-3.72,-11.91,'E',2.88,3.98,'rug',slate);
place(-3.13,-13.01,'S',1.92,.83,'sofa',slate);
place(-4.19,-10.66,'N',.78,.81,'armchair',slate);
place(-3.14,-12.05,'W',.94,.66,'table',walnut);
detail(-3.14,-12.05,'W',0,0,({B,R,use})=>{
  use(69);
  B(-.19,0,.80,.428,.34,.016,0xacab9d);
  R(-.22,0,.816,.099,.013,.104,paper);
  R(-.22,0,.829,.043,.082,.071,0xfff8de);
  R(-.22,0,.911,.062,.002,.062,0x683220);
  R(-.22,0,.906,.072,.006,.072,gilt);
  B(-.136,0,.853,.017,.017,.045,paper);
  for(const y of [.853,.891]) B(-.153,0,y,.044,.014,.01,paper);
  B(.21,.053,.80,.215,.296,.05,wine);
  B(.21,.057,.808,.217,.294,.031,paper);
  B(.21,.053,.851,.165,.245,.002,gilt);
  B(.21,.053,.853,.157,.237,.002,wine);
});
place(-7.67,-13.007,'S',.88,.81,'stove',0xbec9c4);
place(-7.67,-10.85,'E',.684,.706,'armchair',wine);
detail(-3.07,-13.54,'S',1.72,1.11,'picture',0x4f625c);
detail(-8.29,-11.95,'E',1.48,0,'drapes',slate);
lamp(-4.82,-11.81,true);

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
place(-3.42,-16.749,'S',3.15,.48,bookpress);
place(-7.32,-15.39,'E',1.914,.889,'desk',green);
place(-6.46,-15.37,'W',.633,.657,'chair',wine);
detail(-7.44,-14.74,'E',0,0,'lamp');
detail(-7.32,-15.39,'E',0,0,({B,p,R,use})=>{
  // A folded bifolium, one leaf lifted from the blotter.
  const leaf=(x,z)=>p(x,z,.813+Math.abs(x)*.095);
  for(const i of [-1,1]) {
    const a=leaf(0,-.16),b=leaf(i*.23,-.16),c=leaf(i*.23,.181),d=leaf(0,.181);
    B(i*.115,.01,.80,.23,.35,.012,0x982c22);
    use(105);
    tri(a,b,c,0x800000,i<0?0:0xff0000,i<0?0x00ff00:0xffff00);
    tri(a,c,d,0x800000,i<0?0x00ff00:0xffff00,0x80ff00);
  }
  use(69);
  B(-.48,-.138,.80,.159,.156,.018,gilt);
  R(-.48,-.138,.818,.063,.071,.046,ink,8);
  R(-.48,-.138,.889,.048,.023,.049,gilt,8);
  B(-.353,.117,.80,.012,.224,.012,ink);
  B(-.353,.24,.8,.01,.022,.01,gilt);
  for(let i=0;i<5;i++) B(-.657,.091,.8+.014*i,.307,.189,.014,tint(paper,1-.033*i));
  R(-.654,.091,.87,.025,.007,.026,wine);
});
detail(-8.29,-15.42,'E',1.48,0,'drapes',green);
detail(-4.9,-15.44,'E',2.5,4.78,'rug',green);
place(-2.68,-14.274,'N',1.18,.614,'chest',walnut);
detail(-2.68,-14.274,'N',0,0,'lamp');
lamp(-4.96,-15.43);

// Bedchamber and the narrow dressing room beside it.
place(-7.287,-22.92,'S',1.393,2.235,'bed',0x59736d);
place(-6.133,-23.63,'S',.714,.652,'table',walnut);
detail(-6.133,-23.63,'S',0,0,'lamp');
detail(-7.287,-24.182,'S',0,0,({B,use})=>{
  B(0,0,1.94,.06,.076,.56,walnut);
  B(0,0,2.295,.344,.08,.055,walnut);
  use(69);
  B(0,.044,2.104,.034,.025,.20,gilt);
  B(0,.044,2.295,.267,.025,.018,gilt);
  B(0,.044,2.321,.044,.028,.049,gilt);
});
place(-4.317,-22.78,'W',1.676,.679,'press',walnut);
place(-4.51,-17.87,'W',.88,.86,'stove',0xe1d8bc);
place(-7.595,-18.145,'E',.807,.826,'armchair',green);
detail(-6.025,-20.204,'S',2.673,4.664,'rug',green);
for(const s of [-19,-22.58]) detail(-8.29,s,'E',1.48,0,'drapes',green);
lamp(-6.02,-20.53);
place(-3.144,-22.804,'E',1.29,.59,'washstand');
detail(-3.526,-22.804,'E',.819,.057,'mirror');
place(-1.827,-20.947,'W',1.494,.607,'press');
place(-2.557,-17.83,'N',1.388,.635,'chest');
detail(-2.477,-17.866,'N',0,0,({B,R,use})=>{
  use(0);
  for(let i=0;i<3;i++) B(-.34,0,.8+i*.064,.448,.38,.063,i===1?0xe4d7c5:paper);
  // Ivory-backed clothes brush with short dark bristles.
  B(.226,.081,.8,.211,.076,.031,ink);
  B(.226,.081,.831,.226,.082,.026,0xfff6d7);
  B(.399,.081,.834,.137,.04,.017,0xfff6d7);
  R(.141,-.118,.8,.05,.13,.043,green,8);
  R(.141,-.118,.93,.027,.04,.028,gilt,8);
});
lamp(-2.53,-20.744);

// Maciek’s chamber and the separate linen lobby.
place(-7.415,-26.175,'S',1.009,2.109,'bed',0x715545);
place(-6.367,-27.197,'S',.8,.605,'washstand');
place(-5.798,-24.887,'N',1.25,.565,'chest');
detail(-5.798,-24.887,'N',0,0,'lamp');
place(-3.895,-25.13,'E',.91,.482,'shelf');
detail(-3.895,-25.13,'E',0,0,({B,use})=>{
  use(0);
  for(let j=0;j<4;j++) for(let i=0;i<=j;i++)
    B(0,.014,.20+j*.44+i*.079,.611+.02*i,.399,.076,i%2?0xd2c8ab:paper);
});
lamp(-6.399,-26.203);
lamp(-3.12,-26.167);
