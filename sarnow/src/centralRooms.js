import {verdure} from './palaceTextiles.js';
// Plate XXXII, 3 and 33. The dining-room anteroom has doors in all
// four walls. The turn behind the short partition in 33 is only .685 m.
import {northKit} from './northKit.js';
import {wingLighting} from './southWing.js';
import {quad,tri,tint} from './mesh.js';
import {posy} from './salons.js';

const room=northKit(true);
const {place,detail,lamp,build,furniture}=room;
export {build as buildCentralRooms,furniture as centralFurniture};
const walnut=0x683a28,gold=0x987b53,ivory=0xffefd7,claret=0x6e4745;
const silver=0xc0bfb3,green=0x436657,pair=[-1,1];

// A silver tray with stopped decanters, a row of small stemmed glasses
// and a folded damask cloth over the end of the sideboard.
function drinks({R,B,use}) {
  use(0);
  B(-.55,0,.8,.39,.69,.012,ivory);
  B(-.55,.343,.552,.39,.015,.252,ivory);
  for(const y of [.581,.599]) B(-.55,.352,y,.39,.004,.009,claret);
  use(69);
  B(.213,0,.8,.98,.464,.025,silver);
  for(const i of pair) {
    B(.213,.232*i,.825,.985,.012,.016,0xe1ded2);
    B(.213+.49*i,0,.825,.012,.47,.016,0xe1ded2);
    B(.213+.516*i,0,.819,.058,.144,.019,silver);
    const x=.213+i*.19;
    R(x,-.078,.825,.081,.029,.105,silver,12);
    R(x,-.078,.854,.105,.134,.097,i<0?0x642e38:0x74898a,12);
    R(x,-.078,.988,.097,.063,.035,0xb0c8c6,12);
    R(x,-.078,1.051,.035,.074,.03,0xc1d4cd);
    R(x,-.078,1.125,.043,.018,.043,gold);
    R(x,-.078,1.143,.023,.044,.054,ivory,8);
    R(x,-.078,1.187,.054,.03,.022,0xa8c2bb,8);
  }
  for(let j=-2;j<=2;j++) {
    const x=.213+.167*j;
    R(x,.132,.825,.045,.016,.009,silver,8);
    R(x,.132,.841,.009,.071,.007,ivory,6);
    R(x,.132,.912,.015,.078,.051,0x9eb4b7,8);
    R(x,.132,.99,.051,.005,.051,ivory,8);
  }
}

// A standing palm on a turned mahogany pedestal at the head of the runner.
function jardinere({p,R,use}) {
  R(0,0,0,.236,.067,.205,walnut,16);
  R(0,0,.067,.187,.155,.075,walnut);
  R(0,0,.222,.075,.464,.061,walnut);
  R(0,0,.686,.061,.159,.216,walnut);
  use(69);
  R(0,0,.845,.242,.039,.242,gold,16);
  R(0,0,.884,.169,.297,.244,green,16);
  R(0,0,1.181,.251,.038,.251,gold,16);
  R(0,0,1.219,.223,.003,.223,0x37251e,16);
  use(0);
  for(let i=0;i<15;i++) {
    const a=i*2.4,c=Math.cos(a),s=Math.sin(a),r=.465-i*.021;
    const leaf=(k,v)=>p(c*r*k-s*v,s*r*k+c*v,1.22+k*(.13+.052*i)+2.4*r*k*(1-k));
    const col=tint(green,.82+.16*(i%4));
    for(let j=0;j<5;j++) {
      const t=j/5,u=(j+1)/5;
      quad(leaf(t,-.008),leaf(t,.008),leaf(u,.008),leaf(u,-.008),col);
      for(const side of pair) {
        tri(leaf(t,0),leaf(u,0),leaf(u+.09,side*.12*Math.sin(u*2.82)),tint(col,side>0?1.22:.9));
      }
    }
  }
}

// Gilt fillets return at the corners of each field of painted plaster.
function panel({B,use},w) {
  use(0);
  for(const i of pair) {
    B(i*w/2,.016,1.34,.034,.033,3.38,ivory);
    B(i*(w/2-.043),.021,1.39,.017,.026,3.28,gold);
    B(0,.016,3.01+i*1.67,w,.033,.04,ivory);
    B(0,.021,3.02+i*1.63,w-.085,.026,.017,gold);
  }
}

detail(5.4,7.96,'S',6.36,1.72,'rug',0x4c605a);
lamp(5.58,7.96,true);
place(3.43,6.57,'S',2.19,.765,'sofa',claret);
place(7.961,6.57,'S',1.56,.765,'sofa',claret);
place(2.144,9.201,'N',.98,.99,'stove',0xc1cebc);
place(3.594,9.32,'N',.798,.764,'armchair',claret);
place(7.728,9.426,'N',2.019,.652,'chest',walnut);
detail(7.728,9.426,'N',0,0,drinks);
place(9.009,8.57,'W',.5,.5,jardinere);
for(const [e,s,face,w,print] of [[3.43,6.1,'S',2.8,'palace'],[7.961,6.1,'S',1.94,0x7c7850],
  [7.728,9.83,'N',2.41,'verdure']]) {
  detail(e,s,face,w,0,panel);
  if(print==='verdure') detail(e,s,face,2.18,1.76,verdure);
  else detail(e,s,face,w-.34,1.29,'picture',print);
}
place(2.052,6.593,'S',.46,.51,'table',walnut);
detail(2.052,6.593,'S',0,0,f=>posy(f,.8));

// 33. The basin and ewer stand in front of the screen. Only the
// bottom lights of the court window are veiled for privacy.
lamp(11.06,7.173);
place(11.17,6.47,'S',1.34,.541,'washstand',walnut);
detail(10.944,6.16,'S',.924,.075,'mirror');
detail(10.821,7.845,'N',.863,0,'towel',green);
detail(12.29,8,'W',0,0,({B,p,use})=>{
  use(69);
  B(0,.204,2.16,1.84,.025,.025,gold);
  use(0);
  const pleat=(k,h)=>p((k-12)*.07,.201+.035*(k%2),h);
  for(let j=0;j<24;j++)
    quad(pleat(j,1.13),pleat(j+1,1.13),pleat(j+1,2.16),pleat(j,2.16),j%2?0xe0d5be:ivory);
});
place(10.238,8.65,'E',.696,.775,'wc',walnut);
detail(9.809,8.65,'E',0,0,({B,R,use})=>{
  use(0);
  B(0,.145,2.09,.647,.284,.352,green);
  B(0,.145,2.425,.69,.3,.041,walnut);
  use(69);
  R(0,.079,1.065,.033,1.025,.033,gold);
  B(.337,.16,2.293,.345,.025,.025,gold);
  R(.491,.16,1.294,.008,1.011,.008,gold,6);
  R(.491,.16,1.172,.032,.122,.022,ivory);
});

export const centralLighting=wingLighting('upper && pos.x>5.93 && pos.x<9.9 && pos.z< -12.33',[],[room]);
