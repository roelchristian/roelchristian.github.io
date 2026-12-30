// Plate XXXII, rooms 15–19 and the linen lobby. The desk faces the light from the north.
import {northKit} from './northKit.js';
import {books} from './library.js';
import {randomStream,tri,tint} from './mesh.js';

export const jozef=northKit(true);
const {place,detail,lamp}=jozef;
const walnut=0x633925, gilt=0xc7a15b, paper=0xf1e4c3, green=0x31534c;
const slate=0x3e5263, wine=0x732e32, ink=0x231e21;

// The northern sitting room, with the tea things towards the court.
detail(2.53,-38.87,'S',3.14,3.32,'rug',slate);
place(4.14,-39.39,'W',1.93,.83,'sofa',slate);
place(2.32,-40.73,'S',.78,.81,'armchair',slate);
place(3.14,-39.39,'W',.94,.66,'table',walnut);
detail(3.14,-39.39,'W',0,0,({B,R,use})=>{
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
place(.82,-40.69,'S',.85,.81,'stove',0xbec9c4);
place(.79,-36.94,'E',.64,.69,'armchair',wine);
detail(4.6,-39.39,'W',1.72,1.11,'picture',0x4f625c);
detail(2.79,-41.29,'S',1.47,0,'drapes',slate);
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
place(-2,-40.63,'S',1.914,.889,'desk',green);
place(-1.97,-39.76,'N',.633,.657,'chair',wine);
detail(-1.35,-40.75,'S',0,0,'lamp');
detail(-2,-40.63,'S',0,0,({B,p,R,use})=>{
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
for(const e of [-5.45,-1.32]) detail(e,-41.29,'S',1.47,0,'drapes',green);
detail(-3.31,-39.63,'S',4.85,2.31,'rug',green);
place(-2.3,-38.44,'N',1.18,.57,'chest',walnut);
detail(-2.3,-38.44,'N',0,0,'lamp');
lamp(-3.35,-39.63);

// Facing the northern of the two west windows.
place(-9.585,-39.52,'W',1.393,2.19,'bed',0x59736d);
place(-8.86,-40.67,'W',.714,.652,'table',walnut);
detail(-8.86,-40.67,'W',0,0,'lamp');
detail(-8.41,-39.52,'W',0,0,({B,R,use})=>{
  B(0,0,1.94,.06,.076,.56,walnut);
  B(0,0,2.295,.344,.08,.055,walnut);
  use(69);
  B(0,.044,2.104,.034,.025,.20,gilt);
  B(0,.044,2.295,.267,.025,.018,gilt);
  B(0,.044,2.321,.044,.028,.049,gilt);
});
place(-7.289,-40.48,'W',1.32,.679,'press',walnut);
place(-7.589,-34.8,'W',.88,.86,'stove',0xe1d8bc);
place(-10.52,-35.84,'E',.807,.826,'armchair',green);
detail(-9,-37.13,'S',2.67,3.42,'rug',green);
for(const s of [-35,-39.52]) detail(-11.29,s,'E',1.48,0,'drapes',green);
detail(-9.56,-41.29,'S',1.47,0,'drapes',green);
lamp(-9.1,-37.46);
place(-5.45,-37.47,'S',1.27,.59,'washstand');
detail(-5.45,-37.865,'S',.819,.057,'mirror');
place(-3.85,-36.99,'W',1.34,.607,'press');
place(-5.54,-34.72,'N',1.388,.635,'chest');
detail(-5.54,-34.72,'N',0,0,({B,R,use})=>{
  use(0);
  for(let i=0;i<3;i++) B(-.34,0,.8+i*.064,.448,.38,.063,i===1?0xe4d7c5:paper);
  // Ivory-backed clothes brush with short dark bristles.
  B(.226,.081,.8,.211,.076,.031,ink);
  B(.226,.081,.831,.226,.082,.026,0xfff6d7);
  B(.399,.081,.834,.137,.04,.017,0xfff6d7);
  R(.141,-.118,.8,.05,.13,.043,green,8);
  R(.141,-.118,.93,.027,.04,.028,gilt,8);
});
lamp(-4.91,-36);
place(-2.38,-37.58,'S',1.22,.482,'shelf');
detail(-2.38,-37.58,'S',1.22,0,({B,use})=>{
  use(0);
  for(let j=0;j<4;j++) for(let i=0;i<=j;i++)
    B(0,.014,.20+j*.44+i*.079,.611+.02*i,.399,.076,i%2?0xd2c8ab:paper);
});
lamp(-1.55,-37.1);
