// The head of the bed stands 1.35 m from the plaster in bed coordinates.
// The half-tester hangs from that wall, leaving the bedside accessible.
import {quad} from './mesh.js';
import {drop,textile} from './looms.js';
import {cover,squab} from './upholstery.js';
import * as J from './jozefEffects.js';

const oak=0x673e27,shadow=0x432921,brass=0xb5985b,green=0x305649,linen=0xe9ddc2;
const sides=[-1,1];

function tester({B,p,use}){
  for(const [y,w,d,h,c] of [[3.14,1.83,1.34,.046,shadow],[3.186,1.79,1.32,.082,oak],
    [3.268,1.84,1.36,.017,brass],[3.285,1.89,1.38,.055,shadow]])
    B(0,d/2-1.35,y,w,d,h,c);
  for(const side of sides){
    drop(p,use,side,-1.194,[[.12,.60,.50,.071],[1.62,.689,.24,.04],
      [2.37,.642,.463,.07],[3.16,.49,.825,.105]],green,'damask',brass,12);
    use(69);
    B(side*.689,-1.143,1.598,.25,.028,.038,brass);
  }
  // Scalloped fall and the narrow band stitched to its lower edge.
  textile(use,p,'damask');
  const edge=(j,k)=>{
    const u=j/30,h=2.92-.11*Math.abs(Math.sin(3*Math.PI*u));
    return p(1.792*(u-.5),-.033+.026*Math.cos(j*Math.PI),k===2?3.152:h+k*.026);
  };
  for(let j=0;j<30;j++)for(let k=0;k<2;k++)
    quad(edge(j,k),edge(j+1,k),edge(j+1,k+1),edge(j,k+1),k?green:brass);
}

function kneeler(f){
  const {B,p,use}=f;
  for(const side of sides){
    B(.326*side,0,0,.063,.69,.075,shadow);
    B(.326*side,-.225,.075,.056,.061,.774,oak);
    B(.326*side,-.225,.74,.074,.079,.043,shadow);
  }
  B(0,-.225,.2,.648,.05,.085,oak);
  B(0,.113,.074,.715,.425,.066,oak);
  B(0,-.225,.849,.776,.282,.049,oak);
  B(0,-.225,.898,.74,.26,.013,shadow);
  use(cover('velvet',p));
  squab(p,0,.113,.14,.70,.42,.085,green);
  J.bound(f,.068,-.22,.911,.146,.202,.039,0x552e2a);
  // Wall cross, centred over the book rest.
  use(61);
  B(0,-.386,1.29,.059,.05,.592,shadow);
  B(0,-.386,1.695,.356,.05,.054,shadow);
  use(69);
  B(0,-.352,1.43,.021,.024,.307,brass);
  B(0,-.352,1.701,.275,.025,.024,brass);
  B(0,-.351,1.766,.076,.023,.038,brass);
}

function horse({B,p,use},w,d){
  for(const i of sides){
    B(i*(w/2-.04),0,0,.06,d,.05,shadow);
    B(i*(w/2-.04),0,.05,.04,.04,1.14,oak);
    B(i*(w/2-.04),0,1.19,.05,.05,.025,brass);
  }
  for(const y of [.21,.64,1.12])B(0,0,y,w-.08,.034,.034,oak);
  use(cover('linen',p));
  B(0,0,1.154,.47,.064,.007,linen);
  for(const i of sides){
    B(0,.029*i,.713,.47,.008,.444,linen);
    B(0,.034*i,.743,.47,.003,.007,0x88554b);
  }
}

function mending({B,R,use}){
  // A clothes brush, reels of linen thread, and a folded collar.
  use(0);
  B(.216,0,.80,.26,.238,.043,linen);
  B(.216,.06,.843,.22,.042,.039,0xf9eed7);
  for(const i of sides){
    const x=-.269+i*.055;
    for(const y of [.8,.901])R(x,-.103,y,.038,.012,.038,oak,8);
    R(x,-.103,.812,.031,.089,.031,i>0?linen:0x454856,8);
  }
  for(let i=0;i<7;i++)B(-.188+i*.038,.091,.8,.035,.062,.028,shadow);
  use(61);
  B(-.074,.091,.828,.277,.075,.022,oak);
  B(-.074,.091,.85,.146,.036,.023,shadow);
}

export function chambers({detail,place}){
  detail(-6.44,62.43,'W',tester);
  detail(-6.39,61.006,'W',J.oilLamp);
  place(-8.35,65.50,'N',.776,.69,kneeler);
  for(const s of [60.75,64.25])detail(-12.83,s,'E',({B,p,use})=>{
    textile(use,p,'damask');
    B(0,.336,4.755,2.46,.15,.249,green);
    B(0,.414,4.77,2.46,.009,.023,brass);
  });

  detail(-.63,65.49,'N',J.brushes);
  place(-.71,64.74,'S',.526,.435,'stool',green,'velvet');
  place(-2.13,65.52,'N',.958,.353,horse);
  // Recessed timber plinths below the linen presses.
  function plinth(e,s,face,w,d){
    detail(e,s,face,({B})=>B(0,0,0,w-.053,d-.05,.072,shadow));
  }
  plinth(-.07,63,'W',1.20,.607);

  // Maciek works on the side opposite his bed. Keep a clear path
  // between the service passage and the dressing room.
  place(-3.68,59.74,'E',.94,2.08,'bed',0x646558);
  place(-4.47,61.19,'E',1.04,.615,'wash');
  place(-4.877,61.19,'E',.535,.058,'mirror');
  // Rail above the foot of the bed. A folded waistcoat hangs from
  // the middle peg and a pair of boots is tucked beneath the frame.
  detail(-2.04,59.10,'S',({B,R,p,use})=>{
    B(0,.028,1.69,1.02,.06,.102,oak);
    for(const x of [-.36,0,.36]){
      B(x,.097,1.73,.028,.105,.028,shadow);
      B(x,.147,1.745,.031,.027,.042,brass);
    }
    use(cover('wool',p));
    for(const i of sides){
      B(i*.091,.104,1.07,.174,.062,.514,0x454b50);
      B(i*.121,.104,1.584,.115,.062,.083,0x454b50);
      B(i*.064,.104,1.667,.1,.061,.052,0x454b50);
      B(i*.093,.138,1.21,.118,.01,.018,shadow);
    }
    use(69);
    for(let j=0;j<5;j++)B(.013,.14,1.14+j*.082,.013,.012,.013,brass);
    use(107);
    for(const x of [-1.67,-1.49]){
      B(x,.89,0,.127,.275,.029,shadow);
      R(x,.96,.029,.063,.059,.057,0x3d2b20,7);
      R(x,.823,.029,.073,.126,.068,0x3d2b20,7);
    }
  });
  detail(-4.888,59.74,'E',({B})=>{
    B(0,0,1.7,.032,.046,.34,oak);
    B(0,0,1.925,.189,.046,.032,oak);
  });
  place(-3.62,61.497,'N',.896,.556,J.table);
  detail(-3.62,61.497,'N',mending);
  place(-3.62,60.817,'S',.49,.463,'chair',0x685446);
  place(-.51,59.454,'S',1.095,.512,'press',0x775539);
  plinth(-.51,59.454,'S',1.095,.512);
}
