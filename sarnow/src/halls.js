import {drop,binding} from './looms.js';
import {cover,squab} from './upholstery.js';
import {palaceFloor} from './palaceThresholds.js';
// Plate XXXI, rooms 1–3. The garden lustres hang over the two parquet
// stars. Keep the court-to-terrace axis and the approach to stair A clear.
import {box,quad,tri,ring,surface,tint,TAU,randomStream} from './mesh.js';
import {upholstered} from './palaceTextiles.js';
import {turning} from './stairCraft.js';
import {carveShield} from './sarnRelief.js';

const point=(e,s,y)=>[s,palaceFloor+y,-11-e], use=id=>surface(id,3);
const block=(e,s,y,w,d,h,c)=>box(...point(e,s,y),d,h,w,c);
const turn=(e,s,y,r,h,t,c,n=10)=>ring(...point(e,s,y),r,h,t,c,n);
const walnut=0x583526, chestnut=0x875236, ebony=0x34271e, gold=0xddb463;
const bronze=0x825927, stone=0xe0ccaa, ivory=0xfff1d3, green=0x43675b, red=0x863329;
const sides=[-1,1];

// Width along the wall, depth perpendicular. The local front faces into
// the room. Both the furniture mesh and the plan use these footprints.
const fittings=[
  [3.22,6.47,2.78,.54,'S',cloakRail],
  [3.02,9.41,2.35,.63,'N',seat],
  [7.96,9.43,2.06,.63,'N',press],
  [8.35,6.47,1.33,.53,'S',glass],
  [7.31,6.49,.45,.45,'S',sticks],
  [9.2,-7.97,1.23,.52,'W',clock],
];
for(const i of sides) {
  // Set the chairs just outside the compass roses, close to the sofas.
  fittings.push([-4.12,i*5.43,1.04,1.04,'S',saloonTable],
    [-4.12,i*4.35,.79,.78,i>0?'S':'N',fauteuil],
    [-4.12,i*6.51,.79,.78,i>0?'N':'S',fauteuil],
    [1.91,3.29*i,1.98,.61,'E',glass],
    [8.57,5.31*i,2.03,.63,i>0?'N':'S',seat],
    [-2.06,5.43*i,2.98,.95,'W',seat],
    [-2.26,8.5*i,1.19,1.16,'W',stove],
    [-10.36,6*i,.85,.85,'E',palm],
    [-10.31,4*i,1.63,.58,'E',seat],
    [-2.23,3.23*i,.77,.77,'W',table]);
}
export const hallFurniture=fittings.map(footprint);
function footprint([e,s,w,d,face]) {
  if(face==='E'||face==='W') [w,d]=[d,w];
  return [e-w/2,s-d/2,e+w/2,s+d/2];
}
function fit([e,s,w,d,face,make]) {
  const [a,b]=({E:[0,1],W:[0,-1],S:[1,0],N:[-1,0]})[face];
  const p=(x,z,y)=>point(e+x*a+z*b,s+z*a-x*b,y);
  const B=(x,z,y,l,t,h,c)=>box(...p(x,z,y),a?t:l,h,a?l:t,c);
  const T=(x,z,y,r,h,t,c,n=8)=>ring(...p(x,z,y),r,h,t,c,n);
  use(61);
  make({B,T,p,w,d,e,s});
}

function fauteuil({p,B,T,w,d}) {
  upholstered({p,B,R:T,use,covering:'velvet'},w,d,0x577568);
}

function seat({B,p,w,d,e,T}) {
  const upholstered=e<0, sofa=d>.8;
  if(upholstered && !sofa) return fauteuil({p,B,T,w,d});
  const wood=sofa?0xb89353:walnut, cloth=sofa?green:red;
  const l=w/2-.067,r=d/2-.055;
  for(const i of sides) {
    for(const j of sides) {
      B(i*l,j*r,0,.068,.068,.42,wood);
      B(i*l,j*r,.022,.081,.081,.042,bronze);
    }
    B(i*l,0,.42,.075,d,.255,wood);
    use(cover(sofa?'damask':'wool',p));
    B(i*l,0,.675,.134,d,.062,cloth);
    use(61);
    B(i*l,-r,.44,.084,.085,.59,wood);
  }
  B(0,0,.314,w-.05,d-.07,.105,wood);
  use(cover(sofa?'damask':'wool',p));
  if(sofa) B(0,0,.419,w-.15,d-.038,.098,cloth);
  else squab(p,0,.025,.418,w-.203,d-.109,.111,cloth,2);
  use(61);
  B(0,-r,.887,w,.107,.123,wood);
  if(sofa) {
    use(cover(sofa?'damask':'wool',p));
    B(0,-r+.059,.515,w-.16,.156,.461,cloth);
    for(let i=-5;i<=5;i++) B(i*.224,-r+.141,.817,.025,.019,.025,gold);
    // Three cushions with piped fronts and a pair of bolsters.
    const span=(w-.19)/3;
    for(let j=-1;j<=1;j++) {
      const x=j*span;
      B(x,.076,.513,span-.018,d-.205,.044,tint(cloth,j===0?1.02:1.09));
      B(x,r+.038,.504,span-.036,.015,.01,0xc1a866);
    }
    for(const i of sides) {
      const x=i*(l-.18);
      const O=(j,z,scale)=>p(x+.156*Math.cos(j*TAU/14)*scale,z,.716+.156*Math.sin(j*TAU/14)*scale);
      for(let j=0;j<14;j++) {
        for(const [a,b,ra,rb,c] of [[-.247,.211,1,1,0x86a483],[.211,.224,1,1,gold],
            [.224,.299,1,1,0x749979],[.299,.313,1,.92,gold],[.313,.3,.92,.17,0x84a082]]) {
          quad(O(j,a,ra),O(j+1,a,ra),O(j+1,b,rb),O(j,b,rb),c);
        }
        tri(O(j,.3,.17),O(j+1,.3,.17),O(0,.321,0),gold);
        tri(O(j,-.247,1),O(j+1,-.247,1),O(0,-.258,0),green);
      }
    }
    B(0,r+.029,.385,w-.128,.028,.019,gold);
  } else {
    use(61);
    for(let i=-4;i<=4;i++) {
      const x=i*w/11;
      const P=(a,t,h)=>p(x+a,-r+t,h);
      for(const s of sides){
        const a=P(0,.022,.675),b=P(.06*s,0,.74);
        tri(P(s*.037,0,.488),P(0,0,.488),a,chestnut);
        tri(a,P(s*.037,0,.488),b,wood);
        tri(a,b,P(.026*s,0,.892),chestnut);
        tri(a,P(.026*s,0,.892),P(0,0,.892),wood);
      }
    }
    B(0,r+.019,.361,w-.146,.021,.012,0xb48c55);
    B(0,-r+.055,.913,w-.115,.012,.011,0xb48c55);
  }
}

// A red marble shelf and a gilded pier glass. Broken bands of pale
// silver suggest the light of the opposite casements in the mercury.
function glass({B,T,p,w,d,e}) {
  if(e>19) {
    // Oak battens carry the glass clear of the chair rail.
    for(const i of sides) B(i*.756,-.306,1.228,.093,.089,2.237,walnut);
  }
  const r=d/2,l=w/2-.105;
  for(const i of sides) for(const j of sides) {
    if(w>1.6) {
      const z=j*(r-.077);
      turning(p,i*l,z,0,[[0,.048],[.016,.051,bronze],[.037,.052,gold],
        [.079,.039,bronze],[.127,.046,chestnut],[.49,.061,walnut],[.512,.067,chestnut],
        [.532,.067,bronze],[.548,.058,gold],[.568,.071,chestnut],[.59,.078,walnut]],8);
      B(i*l,z,.589,.147,.147,.115,chestnut);
      B(i*l,z,.68,.153,.153,.023,bronze);
      continue;
    }
    T(i*l,j*(r-.077),0,.046,.59,.068,walnut);
    T(i*l,j*(r-.077),.59,.078,.113,.042,gold);
  }
  B(0,0,.703,w-.09,d-.065,.149,chestnut);
  B(0,r-.032,.743,w-.096,.016,.018,gold);
  use(0);
  B(0,0,.852,w,d,.062,0x814b39);
  B(0,0,.914,w+.05,d+.025,.043,stone);
  for(const [z,h,trim,c] of [[.05,1.21,.06,bronze],[.09,1.257,.16,gold],[.108,1.31,.266,ebony],[.12,1.327,.30,0xa2b5b2]]) {
    if(w>1.6 && z===.12) use(111);
    B(0,z-r,h,w-trim,.042,4.69-2*h,c);
  }
  use(69);
  if(w>1.6) pierCrown(p,B,w);
  else for(const x of [-.24,.12]) {
    const stripe=(u,v)=>p((x+u)*w+.057*v,.145-r,2.345+v);
    quad(stripe(0,-.978),stripe(.095,-.978),stripe(.095,.978),stripe(0,.978),0xc0ccc5);
  }
  for(const i of sides) B(i*(w/2-.081),.133-r,1.21,.043,.038,2.26,gold);
  B(0,.094-r,3.47,w+.075,.177,.067,gold);
  if(w>1.6) {
    // Mitred bevels and a line of water gilding along the sight edge.
    const corner=(i,j,t)=>p(i*(w/2-.15-t),.142-r+t*.25,2.345+j*(1.018-t));
    for(const i of sides) {
      quad(corner(i,-1,0),corner(i,1,0),corner(i,1,.035),corner(i,-1,.035),i>0?0xd2dad0:0x738781);
      quad(corner(-1,i,0),corner(1,i,0),corner(1,i,.035),corner(-1,i,.035),i>0?0x738781:0xc9d2c5);
      B(i*(w/2-.141),.144-r,1.313,.018,.014,2.064,gold);
      B(0,.144-r,2.345+i*1.027-.009,w-.264,.014,.018,gold);
    }
    // A tray and the corner of a visitor's card.
    use(69);
    T(0,.049,.957,.149,.029,.19,bronze,16);
    B(.018,.075,.986,.123,.069,.005,ivory);
    for(const i of sides) {
      T(i*.707,.02,.957,.099,.07,.062,bronze);
      T(i*.707,.02,1.027,.062,.235,.034,gold);
      T(i*.707,.02,1.262,.034,.065,.095,bronze);
      T(i*.707,.02,1.327,.031,.259,.031,ivory);
    }
  }
}

function table({T,B,p,s}) {
  T(0,0,0,.312,.075,.27,walnut,12);
  T(0,0,.075,.14,.222,.067,chestnut);
  T(0,0,.297,.067,.25,.109,walnut);
  T(0,0,.547,.109,.099,.193,gold);
  T(0,0,.646,.355,.091,.355,walnut,18);
  T(0,0,.737,.385,.032,.385,chestnut,18);
  if(s<0) return bouquet(T,p);
  for(let i=0;i<2;i++) {
    const x=.04*i, y=.769+i*.064, c=i?red:green;
    B(x,0,y,.248,.327,.064,c);
    B(x,.008,y+.009,.231,.321,.046,stone);
  }
}

// Earthenware stoves in the two inner corners of the garden hall.
function stove({B,T,p,w,d}) {
  use(0);
  const glaze=0xa7b9a2;
  B(0,0,0,w,d,.17,stone);
  B(0,0,.17,w-.12,d-.09,.64,green);
  B(0,.54,.23,.51,.047,.427,ebony);
  B(0,.566,.293,.408,.021,.314,bronze);
  B(.155,.59,.47,.138,.053,.038,gold);
  // Flue into the internal masonry and pierced draught slide.
  B(0,-.548,2.949,.298,.486,.282,ebony);
  B(0,-.738,2.911,.382,.092,.356,green);
  for(let j=-2;j<=2;j++) B(.059*j,.58,.334,.026,.012,.093,ebony);
  for(const y of [.281,.543]) B(-.223,.577,y,.042,.036,.075,gold);
  for(const y of [.81,2.67,3.36]) {
    B(0,0,y,w,d,.077,green);
    B(0,0,y+.077,w-.041,d-.046,.09,ivory);
  }
  for(let j=0;j<6;j++) {
    const y=.977+j*.338;
    const top=j===5, l=top?.821:1.018;
    const base=top?2.837:y, h=top?.523:.338;
    B(0,0,base,l-.032,l-.032,h,green);
    for(let i=-1;i<=1;i++) {
      const x=i*l/3;
      B(x,0,base+.008,l/3-.014,l,h-.016,glaze);
      for(const sign of sides) B(sign*(l/2-.009),x,base+.008,.021,l/3-.014,h-.016,glaze);
      // Relief quatrefoils in the glazed tile faces.
      const P=(a,r,z)=>p(x+r*Math.cos(a),l/2+z,base+h/2+r*Math.sin(a));
      for(let k=0;k<4;k++) {
        const a=k*TAU/4;
        quad(P(a,0,.011),P(a-.704,.061,.012),P(a,.136,.005),P(a+.704,.061,.012),ivory);
        tri(P(a,0,.027),P(a-.51,.052,.015),P(a+.51,.052,.015),green);
      }
    }
  }
  for(const x of [-.43,0,.43]) {
    B(x,0,3.527,.115,.12,.144,glaze);
    B(x,0,3.671,.145,.154,.063,ivory);
    T(x,0,3.734,.054,.121,.092,green);
    T(x,0,3.855,.092,.135,.013,glaze);
  }
}
function palm({T,p}) {
  use(0);
  T(0,0,0,.267,.074,.294,bronze);
  T(0,0,.074,.283,.53,.392,green,14);
  T(0,0,.604,.417,.065,.417,gold,14);
  T(0,0,.669,.391,.014,.391,ebony,14);
  for(let j=0;j<13;j++) {
    const a=j*2.4, r=.92-j*.042, h=1.32+j*.081;
    const leaf=(u,v)=>p(Math.cos(a)*r*u-Math.sin(a)*v,Math.sin(a)*r*u+Math.cos(a)*v,
      .679+(h-.679)*u+1.96*r*u*(1-u));
    const c=[0x20442e,0x42673b,0x657641][j%3];
    for(let k=0;k<6;k++) {
      const u=k/6,t=(k+1)/6;
      quad(leaf(u,-.013),leaf(t,-.013),leaf(t,.013),leaf(u,.013),0x657641);
      for(const sign of sides) {
        const b=sign*.16*Math.sin(u*3.14),v=.012*sign;
        if(k) tri(leaf(u,v),leaf(t,v),leaf(t+.077,b),tint(c,sign>0?1.28:1));
      }
    }
  }
}

function cloakRail({B,T,w,p,e}) {
  if(e>19)for(const i of sides) B(i*1.229,-.245,.24,.114,.064,1.948,walnut);
  B(0,-.184,.17,w,.094,2.04,walnut);
  B(0,0,2.21,w+.054,.51,.068,chestnut);
  for(let i=-3;i<=3;i++) {
    const x=i*.359;
    B(x,-.118,.233,.297,.046,1.894,chestnut);
    B(x,-.023,1.97,.034,.193,.031,gold);
    T(x,.07,1.942,.027,.105,.039,gold);
    if(i===-1||i===1||i===2) continue;
    use(0);
    const cloth=[0x303138,0x4b3d30,0,0x354049,0,0,0x795340][i+3];
    const hem=.451+i*.056;
    // Draped wool, lighter shoulder cape and two turned lapels.
    use(123);
    const fold=(j,y,r)=>p(x+r*Math.cos(j*TAU/12),.07+(.1+.027*(j%2))*Math.sin(j*TAU/12),y);
    for(let j=0;j<12;j++) {
      const c=tint(cloth,j%2?.83:1.13);
      quad(fold(j,hem,.179),fold(j+1,hem,.179),fold(j+1,1.81,.114),fold(j,1.81,.114),c);
      tri(fold(j,1.81,.114),fold(j+1,1.81,.114),p(x,.07,2.019),c);
    }
    for(const side of sides) tri(p(x,.211,1.44),p(x+.112*side,.171,1.79),p(x,.09,1.978),tint(cloth,1.54));
    use(61);
  }
  for(const x of [-.89,.5]) {
    T(x,0,2.278,.179,.026,.179,ebony,14);
    T(x,0,2.304,.105,.137,.093,ebony,14);
    T(x,0,2.318,.107,.034,.106,walnut,14);
  }
}
function sticks({B,T}) {
  T(0,0,0,.22,.064,.22,ebony);
  T(0,0,.064,.173,.416,.204,bronze,14);
  T(0,0,.48,.213,.042,.213,gold,14);
  for(let i=-1;i<=1;i++) {
    T(i*.105,0,.522,.015,.42+i*.07,.014,walnut);
    B(i*.105,.045,.942+i*.07,.039,.136,.045,gold);
    B(i*.105,.094,.897+i*.07,.035,.036,.045,gold);
  }
}
function press({B,w,d}) {
  B(0,0,0,w,d,.155,ebony);
  B(0,0,.155,w-.065,d-.115,2.443,walnut);
  for(const i of sides) {
    B(i*.49,.253,.188,.953,.054,2.38,chestnut);
    for(const [y,h] of [[.279,.639],[1.006,1.458]]) {
      B(i*.49,.284,y,.788,.044,h,ebony);
      B(i*.49,.314,y+.034,.717,.039,h-.068,walnut);
    }
    B(i*.077,.317,1.012,.056,.054,.189,gold);
  }
  B(0,0,2.598,w,d,.082,ebony);
  B(0,0,2.68,w+.08,d+.09,.087,chestnut);
}
export function clock({B,p}) {
  B(0,0,0,.945,.52,.27,ebony);
  B(0,0,.27,.76,.47,1.81,walnut);
  B(0,.24,.48,.53,.036,1.38,ebony);
  B(0,.267,.76,.022,.018,1.085,gold);
  B(0,0,2.08,1.06,.52,1.19,chestnut);
  B(0,0,3.27,1.23,.609,.116,walnut);
  use(0);
  const face=(a,r,y,z)=>p(Math.sin(a)*r,z,y+Math.cos(a)*r);
  for(const [y,r,z,c] of [[.778,.16,.29,gold],[2.68,.486,.27,bronze],[2.68,.444,.276,ivory]]) {
    for(let i=0;i<36;i++) tri(p(0,z,y),face(i*TAU/36,r,y,z),face((i+1)*TAU/36,r,y,z),c);
  }
  for(let i=0;i<12;i++) {
    const a=i*TAU/12, end=.378;
    quad(face(a-.026,.433,2.68,.284),face(a+.026,.433,2.68,.284),
      face(a+.047,end,2.68,.284),face(a-.047,end,2.68,.284),ebony);
  }
  for(const [a,r] of [[TAU/6,.355],[-1,.257]])
    tri(p(-.035,.29,2.68),p(.035,.29,2.68),face(a,r,2.68,.29),ebony);
}

// Gathered silk curtains at the four tall garden windows. Each pleat
// runs unbroken through the narrow waist of the tie-back to the hem.
function silk(s) {
  use(69);
  block(-10.79,s,4.39,.152,2.56,.081,bronze);
  for(const i of sides) {
    const p=(x,z,y)=>point(-10.775+z,s+x,y);
    drop(p,use,i,.032,[[.085,.964,.51,.043],[.33,.994,.422,.038],[1.53,1.047,.209,.019],
      [3.35,.911,.48,.039],[4.398,.794,.71,.046]],green,'taffeta',0xc9a66b);
    use(69);
    block(-10.74,s+i*1.045,1.51,.137,.237,.058,gold);
    turn(-10.646,s+i*.979,1.233,.055,.278,.012,gold,6);
  }
}

// Moulded ceiling roses, suspended glass and gilt-bronze branches.
function pendant(e,s,count) {
  const T=(y,r,h,t,c)=>turn(e,s,y,r,h,t,c,16);
  use(0);
  T(4.891,.61,.059,.73,stone);
  T(4.84,.392,.052,.47,ivory);
  T(4.777,.189,.063,.262,gold);
  T(3.47,.027,1.31,.027,bronze);
  if(!count) {
    T(3.655,.19,.101,.05,gold);
    use(100);
    T(3.275,.054,.242,.237,ivory);
    T(3.517,.237,.138,.19,ivory);
    return;
  }
  T(3.31,.135,.49,.037,gold);
  T(3.15,.23,.16,.128,bronze);
  T(2.946,.05,.204,.241,gold);
  use(69);
  for(let j=0;j<count;j++) {
    const a=j*TAU/count, x=Math.sin(a),z=Math.cos(a);
    const p=(r,h,v)=>point(e+r*x+v*z,s+r*z-v*x,h);
    for(let k=0;k<6;k++) {
      const bend=(m,v,t)=>p(.112+m*.1,3.169-.196*Math.sin(m*TAU/12)+m*.015+t,v);
      for(const i of sides) {
        const v=i*.022;
        quad(bend(k,v,0),bend(k,v,.042),bend(k+1,v,.042),bend(k+1,v,0),gold);
        const t=i>0?.042:0;
        quad(bend(k,-.022,t),bend(k,.022,t),bend(k+1,.022,t),bend(k+1,-.022,t),bronze);
      }
    }
    const shade=(r,y,b,h,t,c)=>ring(...p(r,y,0),b,h,t,c,8);
    shade(.71,3.213,.054,.11,.125,gold);
    use(100);
    shade(.71,3.323,.104,.152,.133,ivory);
    shade(.71,3.475,.133,.102,.07,ivory);
    use(69);
    if(count!==10){
      shade(.405,2.758,.004,.164,.046,ivory);
      shade(.405,2.922,.046,.098,.01,stone);
      continue;
    }
    // Prisms hung on short brass wires. The facets meet at a sharp drop.
    shade(.405,2.896,.006,.094,.006,bronze);
    const facet=(i,r,h)=>p(.405+r*Math.cos(i*TAU/6),h,r*Math.sin(i*TAU/6));
    for(let i=0;i<6;i++) {
      const a=facet(i,.047,2.846),b=facet(i+1,.047,2.846);
      tri(a,b,p(.405,2.723,0),[0xd9eced,0xa0acac,ivory][i%3]);
      tri(b,a,p(.405,2.905,0),i%2?0xf5efda:0xbfc9c5);
    }
    // A shallow cast scroll bridging the lower sweep and the socket.
    const curl=(k,d)=>{
      const a=k*.415,r=.124-.006*k+d;
      return p(.532+r*Math.sin(a),3.218-r*Math.cos(a),.004);
    };
    for(let k=0;k<14;k++) quad(curl(k,-.012),curl(k,.012),curl(k+1,.012),curl(k+1,-.012),k<6?gold:bronze);
  }
}

export function buildHalls() {
  plasterwork();
  courtDoor();
  for(const side of sides) {
    landscape(side);
    hallBay(side);
    stoneBand(side);
  }
  fittings.forEach(fit);
  for(const i of sides) {
    for(const s of [4,8]) silk(i*s);
    pendant(-6.23,i*5.43,8);
  }
  pendant(6.97,0,10);
  pendant(5.56,7.99,0);
  use(0);
  // The family arms over the screen facing the entrance.
  carveShield((u,v,d)=>point(1.55+d*.00044,u*.00046,4.34+v*.00046),
    {rim:gold,fillet:bronze,field:0x752822,antler:gold,cross:ivory});
  // Oriental carpet over the diamond paving, matching the library runner.
  const rug=(u,v)=>point(6.97+u*3.27,v*1.851,.011);
  binding((x,z,y)=>point(6.97+z,x,y),use,3.702,6.54,0x774539,true,.011);
  use(101);
  tri(rug(-1,-1),rug(-1,1),rug(1,1),0,0xff0000,0xffff00);
  tri(rug(-1,-1),rug(1,1),rug(1,-1),0,0xffff00,0x00ff00);
  surface(0);
}

// Across the court hall the architraves bear on the four columns.
// Flat plasterwork in the garden hall leaves the two lustres in
// separate oval reserves directly over the marquetry stars.
function plasterwork() {
  use(0);
  const ashlar=0xc5ae8a, ochre=0xb79151;
  for(const side of sides) {
    for(const e of [3.34,10.67]) {
      const s=side*4.72;
      columnDress(e,s);
      use(0);
      turn(e,s,.855,.312,.052,.316,ashlar,16);
      turn(e,s,4.26,.269,.045,.266,ochre,16);
      turn(e,s,4.32,.261,.03,.282,ivory,16);
      // A concave channel between narrow lands. Run each flute out
      // into the round neck and foot before the two astragals.
      for(let j=0;j<16;j++) {
        const a=j*TAU/16;
        const rows=[[.905,.314,0],[.992,.314,.017],[2.09,.306,.017],
          [4.194,.269,.013],[4.264,.268,0]];
        const profile=[[-.5,0],[-.39,0],[-.24,.77],[0,1],[.24,.77],[.39,0],[.5,0]];
        const P=(k,i)=>{
          const [h,r,t]=rows[k],[u,v]=profile[i],b=a+u*TAU/16;
          return point(e+(r-t*v)*Math.cos(b),s+(r-t*v)*Math.sin(b),h);
        };
        for(let k=0;k<4;k++) for(let i=0;i<6;i++)
          quad(P(k,i),P(k,i+1),P(k+1,i+1),P(k+1,i),
            [0xf2e5ca,0xdfceb0,0xd7c5a8,0xe1cfb2,0xefe0c4,0xf2e5ca][i]);
      }
      const axis=(x,z,y)=>point(e+x,s+z,y);
      turning(axis,0,0,.646,[[0,.367],[.023,.395,ashlar],[.057,.402,ivory],
        [.087,.379,stone],[.11,.376,ashlar],[.132,.344,stone],[.168,.326,ivory],
        [.184,.339,stone],[.198,.34,ashlar],[.218,.316,ivory]],24);
      turning(axis,0,0,4.277,[[0,.268],[.036,.284,stone],[.051,.284,ivory],
        [.074,.271,ashlar],[.097,.275,stone],[.114,.289,ivory]],24);
    }
    for(const [w,d,c] of [[.52,.173,stone],[.42,.204,ivory],[.37,.227,ashlar]]) {
      block(7.005+3.665*side,0,4.95-d,w,8.54,d,c);
      block(7.005,4.72*side,4.95-d,6.42,w,d,c);
    }
    // Contrasting stone edging turns round the column plinths.
    for(const [k,w,c] of [[0,.098,0x473c34],[.136,.026,0x91603b]]) {
      const x=3.105-k,z=4.15-k;
      block(7.005+side*x,0,.0016,w,z*2-w,.0031,c);
      block(7.005,side*z,.0016,x*2+w,w,.0031,c);
    }
    for(const e of [3.9,10.11]) {
      for(const [r,y,c] of [[.245,.006,0x473c34],[.149,.009,0xb37d4f]]) {
        const at=(u,v)=>point(e+u,side*(4.15+v),y);
        quad(at(-r,0),at(0,-r),at(r,0),at(0,r),c);
      }
    }
    // Gilded laurel sprays flanking the arms on the screen.
    const stem=(k,v,z)=>point(1.586+z,side*(.19+.096*k),4.385-.217*Math.sin(k*TAU/24)+v);
    for(let j=0;j<13;j++) {
      quad(stem(j,-.017,0),stem(j,.017,0),stem(j+1,.017,0),stem(j+1,-.017,0),bronze);
      for(const i of sides) {
        const tip=stem(j+1.25,.119*i,.019),base=stem(j,0,0),mid=stem(j+.62,.054*i,.042);
        tri(base,stem(j+.28,.087*i,.02),mid,ochre);
        tri(tip,stem(j+.28,.087*i,.02),mid,gold);
        tri(base,stem(j+.89,.019*i,.02),mid,gold);
        tri(tip,stem(j+.89,.019*i,.02),mid,ivory);
      }
    }
    // Side frieze stops short of the architraves on both doors.
    block(6.855,5.687*side,4.405,10.58,.053,.032,ochre);
    block(6.855,5.678*side,4.44,10.58,.071,.063,ivory);
    for(let i=0;i<38;i++)
      block(1.69+i*.279,5.663*side,4.503,.13,.102,.134,stone);
  }
  function oval(e,s,w,d,colour) {
    const P=(j,k,y)=>point(e+(w+k)*Math.cos(j*TAU/64),s+(d+k)*Math.sin(j*TAU/64),y);
    for(let j=0;j<64;j++) {
      for(const [a,b,h,t,c] of [[0,.036,4.946,4.899,ashlar],[.036,.104,4.899,4.899,ivory],
          [.104,.123,4.899,4.909,colour],[.123,.166,4.909,4.946,stone]])
        quad(P(j,a,h),P(j+1,a,h),P(j+1,b,t),P(j,b,t),c);
    }
    // Acanthus radiating from the moulded centre of each ceiling rose.
    for(let j=0;j<24;j++) {
      const a=j*TAU/24;
      const leaf=(r,v,y)=>point(e+r*Math.cos(a)-v*Math.sin(a),s+r*Math.sin(a)+v*Math.cos(a),y);
      for(const i of sides) {
        tri(leaf(.542,0,4.897),leaf(.866,.099*i,4.923),leaf(.86,0,4.86),i>0?stone:ivory);
        tri(leaf(1.23,0,4.944),leaf(.866,.099*i,4.923),leaf(.86,0,4.86),i>0?colour:ivory);
      }
    }
  }
  oval(6.97,0,2.83,3.81,ochre);
  for(const side of sides) oval(-6.23,side*5.43,3.93,3.02,0x93a597);
  for(const side of sides) {
    const s=side*5.43;
    // Flat reeded pilasters at either end of the long garden sofas.
    for(const offset of [-1.8,1.8]) {
      const x=s+offset;
      block(-1.513,x,1.14,.089,.352,3.19,ivory);
      for(let j=-2;j<=2;j++) block(-1.56,x+j*.061,1.32,.021,.025,2.899,stone);
      block(-1.534,x,4.33,.132,.41,.064,ochre);
      block(-1.556,x,4.394,.179,.486,.101,ivory);
      block(-1.544,x,1.14,.156,.423,.078,stone);
    }
    block(-1.497,s,4.522,.064,7.31,.052,0x98a589);
    block(-1.514,s,4.579,.093,7.31,.059,ivory);
  }
}

// Narrow gilded frames and paired landscapes in the garden
// hall. Paint the distant roofs, wooded ridge, water and foreground
// trees as successive layers within the sight edge of the frame.
function landscape(side) {
  use(0);
  const s=5.43*side, rng=randomStream(side<0?615:207);
  for(const [d,w,h,c] of [[.023,2.97,2.16,walnut],[.041,2.925,2.115,bronze],
      [.065,2.85,2.04,gold],[.073,2.733,1.923,walnut],[.086,2.68,1.87,gold]]) {
    block(-1.47-d/2,s,2.696-h/2,d,w,h,c);
  }
  const p=(x,y,z)=>point(-1.558-z*.0019,s+2.6*(x-.5),1.8+y*1.79);
  const patch=(x,y,w,h,z,c)=>quad(p(x,y,z),p(x+w,y,z),p(x+w,y+h,z),p(x,y+h,z),c);
  const sky=side>0?0x75949c:0x8c8274, dawn=side>0?0xf0ddad:0xe7b378;
  tri(p(0,0,0),p(1,0,0),p(1,1,0),dawn,dawn,sky);
  tri(p(0,0,0),p(1,1,0),p(0,1,0),dawn,sky,sky);
  function mass(x,y,w,h,z,c) {
    z+=rng()*.56;
    const edge=j=>p(x+w*Math.cos(j*TAU/14)*(.81+rng()*.19),
                     y+h*Math.sin(j*TAU/14)*(.81+rng()*.19),z);
    let start=edge(0), a=start;
    for(let j=1;j<=14;j++) {
      const b=j===14?start:edge(j);
      tri(p(x,y,z),a,b,tint(c,1+.12*Math.sin(j*TAU/14)));
      a=b;
    }
  }
  for(let j=0;j<10;j++) mass(.15+rng()*.7,.68+rng()*.23,.1,.025,1,dawn);
  for(let i=0;i<3;i++) {
    const ridge=x=>.59-i*.11+Math.sin(6*x+i+side)*.058+rng()*.047;
    let y=ridge(0);
    for(let j=0;j<36;j++) {
      const x=j/36, b=(j+1)/36, h=ridge(b);
      quad(p(x,0,i+2),p(x,y,i+2),p(b,h,i+2),p(b,0,i+2),[0x777e78,0x515f51,0x736e3e][i]);
      y=h;
    }
  }
  const v=side>0?.35:.61;
  for(let i=0;i<6;i++) {
    const x=v+i*.033, y=.349+rng()*.024, h=i===2?.106:.039;
    patch(x,y,.032,h,5,0xcab482);
    const z=6+i*.12;
    tri(p(x-.006,y+h,z),p(x+.038,y+h,z),p(x+.016,y+h+(i===2?.082:.026),z),0x714a33);
  }
  patch(0,0,1,.341,7,side>0?0x657d77:0xa37c56);
  for(let i=0;i<34;i++) patch(.035+rng()*.86,.143+rng()*.192,.067,.004,8,0xd0ae77);
  patch(0,0,1,.141,9,0x443c24);
  for(const i of sides) {
    for(let j=0;j<5;j++) {
      const x=.5+i*(.38-rng()*.148), h=.31+rng()*(side===i?.49:.21);
      tri(p(x-.026,.08,10),p(x+.021,.08,10),p(x-.031*i,h,10),0x39261a);
      for(let k=0;k<7;k++)
        mass(x+rng()*.076-.038,h-rng()*.147,.056,.078,11+k,k<4?0x27382b:0x485233);
    }
    for(let j=0;j<9;j++) mass(.5+i*(.39-.26*rng()),.111+rng()*.057,.095,.071,19,0x35351f);
  }
}

// A small bowl of double pinks on one guéridon. Folded leaves and
// staggered whorls keep the heads distinct when seen from the doorway.
function bouquet(T,p) {
  use(0);
  T(0,0,.769,.087,.035,.096,gold,12);
  T(0,0,.804,.07,.112,.149,ivory,12);
  T(0,0,.916,.149,.079,.125,0x456d87,12);
  T(0,0,.995,.125,.063,.074,ivory,12);
  T(0,0,1.058,.074,.026,.086,gold,12);
  for(let j=0;j<9;j++) {
    const a=j*2.4,r=.21-.023*j,h=1.157+.032*j;
    const x=r*Math.cos(a),z=r*Math.sin(a);
    const end=p(x,z,h);
    tri(p(-.01,0,1.08),p(.01,0,1.08),end,green);
    tri(p(.01,0,1.08),end,p(.27*Math.cos(a+.4),.27*Math.sin(a+.4),1.126),0x395035);
    const colour=[0xe17e84,0xb74a56,0xffdab5][j%3];
    for(let k=0;k<18;k++) {
      const u=k*2.4, radius=.072-.0029*k, y=h+k*.0035;
      const petal=(v,l,t)=>p(x+l*Math.cos(u+v),z+l*Math.sin(u+v),y+t);
      quad(petal(-.63,radius*.46,-.036),petal(.63,radius*.46,-.036),
        petal(.63,radius,.014),petal(-.63,radius,.018),tint(colour,.79+.31*Math.sin(k)**2));
    }
  }
}

// Internal face of the entrance. The radial leadwork sits just inside
// the court transom and shares its centre mullion. Keep both sidelights
// on the solid piers between the entrance and the two windows.
function courtDoor() {
  use(0);
  const ray=(a,r)=>point(12.027,r*1.195*Math.cos(a),3.745+r*.534*Math.sin(a));
  for(let j=0;j<12;j++) {
    const a=j*TAU/24,b=(j+1)*TAU/24;
    for(const r of [.38,.92])
      quad(ray(a,r),ray(b,r),ray(b,r+.038),ray(a,r+.038),bronze);
    if(j%2) quad(ray(a-.017,.407),ray(a+.017,.407),ray(a+.01,.927),ray(a-.01,.927),bronze);
  }
  for(const side of sides) {
    const s=side*2.264;
    block(12.116,s,1.304,.084,1.096,2.864,0xcbb18d);
    block(12.072,s,1.345,.031,1.02,2.782,ivory);
    block(12.057,s,1.4,.024,.924,2.672,0xdbcaa8);
    use(69);
    block(12.027,s,2.075,.076,.147,.538,bronze);
    for(const i of sides) {
      const x=s+i*.189;
      block(11.881,s+i*.091,2.19,.313,.037,.039,bronze);
      block(11.871,s+i*.095,2.196,.04,.222,.038,gold);
      turn(11.871,x,2.11,.016,.134,.034,bronze);
      turn(11.871,x,2.244,.037,.102,.115,gold);
      use(100);
      turn(11.871,x,2.346,.097,.147,.127,ivory,12);
      turn(11.871,x,2.493,.127,.099,.071,ivory,12);
      use(69);
      turn(11.871,x,2.592,.086,.018,.086,gold);
    }
    use(0);
  }
}

// Four shallow marble panels on each die. The leaves stand proud of
// the bell, their tips curling out just beneath the square abacus.
function columnDress(e,s) {
  use(16);
  for(let i=0;i<4;i++) {
    const a=i*TAU/4,x=Math.cos(a),z=Math.sin(a);
    const p=(u,r,h)=>point(e+x*r-z*u,s+z*r+x*u,h);
    for(const [r,w,h,c] of [[.372,.325,.157,bronze],[.375,.311,.143,stone],
        [.378,.28,.112,0x8a796a],[.38,.266,.098,0x526257]]) {
      quad(p(-w,r,.355-h),p(w,r,.355-h),p(w,r,.355+h),p(-w,r,.355+h),c);
    }
  }
  use(0);
  for(let i=0;i<16;i++) {
    const a=i*TAU/16;
    const P=(u,r,h)=>point(e+r*Math.cos(a)-u*Math.sin(a),s+r*Math.sin(a)+u*Math.cos(a),h);
    const root=P(0,.273,4.412),spine=P(0,.39,4.58),tip=P(0,.424,4.637);
    for(const j of sides) {
      const edge=P(j*.068,.357,4.59);
      tri(root,edge,spine,j<0?stone:ivory);
      tri(spine,edge,tip,j<0?0xb99e75:stone);
      tri(tip,edge,P(0,.391,4.669),ivory);
    }
  }
}

// Recessed olive scagliola and a raised plaster patera over each bench.
function hallBay(side,e=8.57,wall=5.71) {
  const p=(x,y,d)=>point(e+x,side*(wall-d),y);
  use(16);
  for(const [w,h,d,c] of [[2.82,2.82,.042,0xb6a183],[2.74,2.74,.068,ivory],
      [2.6,2.6,.081,stone],[2.54,2.54,.089,bronze],[2.51,2.51,.093,0x899584]]) {
    block(e,side*(wall-d/2),2.77-h/2,w,d,h,c);
  }
  use(0);
  const P=(a,r,d)=>p(r*Math.cos(a),2.77+r*Math.sin(a),d);
  for(let j=0;j<48;j++) {
    const a=j*TAU/48,b=(j+1)*TAU/48;
    for(const [r,t,d,h,c] of [[.94,.97,.096,.134,stone],[.97,1.01,.134,.134,ivory],
        [1.01,1.04,.134,.096,0xc3aa82],[.82,.836,.098,.098,gold],[.147,.204,.19,.11,stone]]) {
      quad(P(a,r,d),P(a,t,h),P(b,t,h),P(b,r,d),c);
    }
    tri(p(0,2.77,.24),P(a,.147,.19),P(b,.147,.19),gold);
    if(j%2) continue;
    const ridge=P(a,.52,.208);
    for(const k of sides) {
      const wing=P(a+.114*k,.46,.128);
      tri(P(a,.174,.137),wing,ridge,k>0?stone:ivory);
      tri(ridge,wing,P(a,j%4?.624:.787,.098),k>0?0xb5a280:ivory);
    }
  }
}

// Matched walnut centre tables with a narrow satinwood band.
function saloonTable({p,T,B,s}) {
  use(61);
  turning(p,0,0,0,[[0,.29],[.04,.29,ebony],[.068,.27,chestnut],[.095,.148,walnut],
    [.15,.095,chestnut],[.21,.124,walnut],[.312,.094,chestnut],[.416,.061,walnut],
    [.436,.078,bronze],[.46,.078,gold],[.592,.105,walnut],[.657,.234,chestnut],
    [.674,.48,ebony],[.741,.48,walnut],[.754,.52,chestnut],[.776,.52,walnut],
    [.782,.509,chestnut],[.782,.464,walnut],[.782,.448,0xc69b5b],[.782,0,0x835238]],24);
  if(s<0) {
    B(0,0,.782,.617,.617,.024,ebony);
    B(0,0,.806,.592,.592,.004,0xd5b280);
    const at=(i,j)=>p((i-4)*.07,(j-4)*.07,.812);
    for(let i=0;i<8;i++) for(let j=i%2;j<8;j+=2)
      quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),0x53352b);
    for(const [i,j] of [[0,0],[6,0],[1,1],[4,2],[3,3],[7,3],[2,4],[5,5],[1,5],[6,6],[3,7]]) {
      const x=(i-3.5)*.07,z=(j-3.5)*.07,c=j<4?0x341f16:ivory;
      T(x,z,.812,.029,.012,.029,c,10);
      T(x,z,.824,.024,.004,.022,tint(c,.8),10);
    }
    return;
  }
  use(69);
  const blue=0x44647d;
  for(const k of sides) {
    const x=.095*k,z=k*.253;
    turning(p,x,z,.782,[[0,.052],[.015,.094,ivory],[.02,.094,gold],[.009,.045,ivory],
      [.009,.025,ivory],[.053,.052,ivory],[.068,.053,blue],[.074,.053,gold],
      [.074,.048,ivory],[.066,.047,ivory],[.066,0,0x703921]],14);
    porcelainLoop(p,x+k*.064,z,.827,k*.023,.024,.006);
  }
  turning(p,0,0,.782,[[0,.067],[.013,.074,gold],[.066,.117,ivory],[.124,.125,ivory],
    [.166,.112,blue],[.213,.066,ivory],[.221,.079,gold],[.246,.024,ivory],
    [.27,.018,blue],[.277,0,gold]],20);
  porcelainLoop(p,-.132,0,.912,.067,.087,.012);
  const spout=(j,u)=>p(.082+.16*u,.036*(1-.63*u)*Math.cos(j*TAU/10),
    .864+.14*u*u+.042*(1-.66*u)*Math.sin(j*TAU/10));
  for(let i=0;i<10;i++) for(let j=0;j<5;j++)
    quad(spout(i,j/5),spout(i+1,j/5),spout(i+1,(j+1)/5),spout(i,(j+1)/5),j===4?gold:ivory);
}

function porcelainLoop(p,x,z,h,w,r,t) {
  const at=(i,j)=>{
    const a=i*TAU/14,b=j*TAU/5;
    return p(x+(w+t*Math.cos(b))*Math.cos(a),z+t*Math.sin(b),h+(r+t*Math.cos(b))*Math.sin(a));
  };
  for(let i=0;i<14;i++) for(let j=0;j<5;j++)
    quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),ivory);
}

// Match the high glass to its console. A shallow scallop surmounts the
// sight edge. The carved leaves return over the pilaster heads.
function pierCrown(p,B,w) {
  use(69);
  // Lozenge inlay on the drawer front and a suspended ring pull.
  B(0,.281,.771,w-.18,.009,.071,walnut);
  for(let j=-6;j<=6;j++) {
    const x=j*.131;
    if(!j) continue;
    const v=(u,h)=>p(x+u,.288,.806+h);
    for(const sign of sides) quad(v(-.064,0),v(0,.032*sign),v(.064,0),v(0,.02*sign),0xbf9451);
  }
  const loop=(j,r)=>p(r*Math.cos(j*TAU/16),.308,.769+r*Math.sin(j*TAU/16));
  B(0,.292,.788,.032,.041,.031,gold);
  for(let j=0;j<16;j++) quad(loop(j,.033),loop(j,.043),loop(j+1,.043),loop(j+1,.033),j<8?gold:bronze);
  // A serpentine stretcher between the front and rear feet.
  use(61);
  for(const s of sides) {
    B(s*.885,0,.122,.063,.469,.062,walnut);
    const V=(u,v,h)=>p(s*(.885-u),v,h);
    for(let j=0;j<10;j++) {
      const edge=(i,k)=>V(.886*i/10,.191*Math.cos(i*TAU/20)+k,.148);
      const U=(i,k)=>V(.886*i/10,.191*Math.cos(i*TAU/20)+k,.195);
      quad(U(j,-.028),U(j,.028),U(j+1,.028),U(j+1,-.028),chestnut);
      for(const k of [-.028,.028]) quad(edge(j,k),U(j,k),U(j+1,k),edge(j+1,k),walnut);
    }
  }
  use(69);
  const at=(a,t,d)=>p(t*.374*Math.sin(a),-.219+d,3.523+t*(.248*Math.cos(a)+.075));
  for(let j=0;j<18;j++){
    const a=(j-9)*.132,b=a+.132;
    const l=at(a,1,.047),r=at(b,1,.047),c=at((a+b)/2,1.023,.078);
    const root=at(0,0,.095);
    tri(root,l,c,bronze);tri(root,c,r,gold);
    tri(l,r,c,stone);
  }
  for(const s of sides){
    for(const [y,h,t,d,c] of [[1.18,.074,.17,.127,bronze],[1.254,.05,.139,.142,gold],
      [3.364,.051,.133,.154,bronze],[3.415,.055,.169,.166,gold]]){
      B(s*(w/2-.093),-.199,y,t,d,h,c);
    }
    for(let j=0;j<7;j++){
      const v=(k,u,z)=>p(s*(.226+.103*k),-.163+z,3.53+.094*Math.sin(.46*k)+u);
      quad(v(j,-.012,0),v(j+.999,-.012,0),v(j+.999,.007,0),v(j,.007,0),bronze);
      const root=v(j,0,0),tip=v(j+1.28,.057,.008),ridge=v(j+.63,.035,.038);
      for(const i of sides) {
        const edge=v(j+.51,.029+.039*i,.013);
        tri(root,edge,ridge,i>0?gold:bronze);tri(ridge,edge,tip,i>0?stone:gold);
      }
    }
  }
}

// Two tones of stone, cut as a running lozenge border on either side
// of the carpet. The runner itself remains continuous under the lustre.
function stoneBand(side) {
  const at=(j,x,z,y=.0055)=>point(4.255+.5*j+x,side*(3.705+z),y);
  use(0);
  for(const s of sides) block(7.005,side*(3.705+s*.198),.001,6,.028,.004,0x614e40);
  for(let j=0;j<12;j++){
    const P=(a,b)=>at(j,a,b);
    for(const s of sides) {
      quad(P(-.25,0),P(0,.19*s),P(.25,0),P(0,.114*s),s<0?0x6f4433:0x835541);
      tri(P(-.25,0),P(0,.114*s),P(0,0),0xddd0b5);
      tri(P(.25,0),P(0,.114*s),P(0,0),0xddd0b5);
    }
    const v=(x,z)=>at(j,x,z,.0069);
    quad(v(-.082,0),v(0,.067),v(.082,0),v(0,-.067),0x41524a);
  }
}

// The new entrance hall spans the entire 26 m front. The old cloakroom
// partitions have gone. Hang the glasses on the stair wall and keep the two
// lobby doors clear. Both the collision plan and the mesh use these centres.
// The garden hall is 34 m wide. Keep the window walk behind the
// two groups and the cross passage behind the sofas free of furniture.
const residenceFittings=[];
for(const i of sides) {
  const inward=i>0?'N':'S';
  residenceFittings.push(
    [1.22,i*8.5,1.19,1.16,'W',stove],
    [1.60,i*4.75,1.98,.61,'W',glass],
    [-6.88,i*5.43,1.04,1.04,'S',saloonTable],
    [-6.88,i*4.18,.79,.78,i>0?'S':'N',fauteuil],
    [-6.88,i*6.68,.79,.78,inward,fauteuil],
    [-4.98,i*5.43,2.98,.95,'W',seat],
    [-11.92,i*5.67,.85,.85,'E',palm],
    [-11.92,i*13.22,.85,.85,'E',palm],
    [-6.88,i*15.86,2.98,.95,inward,seat],
    [-6.88,i*14.25,.77,.77,inward,table],
    [-5.47,i*14.25,.79,.78,'W',fauteuil],
    [-8.29,i*14.25,.79,.78,'E',fauteuil]);
}
residenceFittings.push(
  [20.45,-8.92,1.23,.61,'E',clock],
  [20.49,8.92,2.06,.72,'E',press],
  [24.57,12.64,2.78,.54,'N',cloakRail],
  [24.57,-12.56,2.35,.63,'S',seat],
  [32.98,2.17,.45,.45,'W',sticks]);
for(const i of sides) {
  residenceFittings.push(
    [20.43,i*3.29,1.98,.61,'E',glass],
    [29.15,i*12.53,2.35,.63,i>0?'N':'S',seat],
    [32.23,i*9.28,.85,.85,'W',palm]);
  for(const e of [22.5,31])
    residenceFittings.push([e,i*5.57,.86,.86,'S',stateColumn]);
}
export const residenceHallFurniture=residenceFittings.map(footprint);

function stateColumn({e,s,p,B}) {
  use(16);
  B(0,0,0,.86,.86,.154,0x847768);
  B(0,0,.154,.74,.74,.4,ivory);
  B(0,0,.554,.806,.806,.097,stone);
  turning(p,0,0,.651,[[0,.394],[.058,.395,ivory],[.086,.36,stone],
    [.128,.329,bronze],[.166,.351,gold],[.207,.307,ivory],
    [1.31,.301,0x647b70],[3.615,.267,0x596e63],[3.658,.29,bronze],
    [3.694,.286,gold],[3.754,.276,ivory],[4.018,.395,stone]],16);
  columnDress(e,s);
  B(0,0,4.669,.852,.852,.084,ivory);
  B(0,0,4.753,.96,.96,.197,stone);
}

function entranceOrder() {
  // The central ceiling follows the four abaci. The flanking lustres
  // occupy independent bays between the columns and the long side walls.
  for(const i of sides) {
    hallBay(i,29.15,12.91);
    for(const [h,w,c] of [[4.79,.62,ivory],[4.755,.51,stone],[4.726,.416,bronze]]) {
      block(26.75+i*4.25,0,h,w,10.29,4.95-h,c);
      block(26.75,i*5.57,h,7.65,w,4.95-h,c);
    }
    for(const [r,w,c] of [[0,.115,0x354c43],[.16,.036,0x906235]]) {
      const a=4.94+r,b=6.26+r;
      block(26.75+i*a,0,.002,w,2*b-w,.003,c);
      block(26.75,i*b,.002,2*a+w,w,.003,c);
    }
    // Gilt fillets on the porphyry jambs frame the vista to the staircase.
    use(16);
    block(20.18,i*1.868,0,.182,.452,3.785,0x764a40);
    block(20.215,i*1.868,0,.25,.538,.305,stone);
    block(20.214,i*1.868,3.621,.247,.55,.164,ivory);
    use(69);
    for(const k of sides)block(20.27,i*1.868+k*.161,.305,.022,.026,3.316,gold);
  }
  use(16);
  block(20.19,0,3.785,.202,4.38,.15,stone);
  block(20.17,0,3.935,.166,4.21,.585,0x516657);
  block(20.205,0,4.52,.236,4.474,.093,ivory);
  use(69);
  for(const h of [3.964,4.472])block(20.257,0,h,.023,4.183,.024,gold);
  carveShield((u,v,d)=>point(20.252+d*.00044,u*.00046,4.231+v*.00046),
    {rim:gold,fillet:bronze,field:0x752822,antler:gold,cross:ivory});
}

export function hallGroups() {
  residenceFittings.forEach(fit);
  entranceOrder();
  for(const i of sides) {
    pendant(-6.88,i*5.43,8);
    pendant(26.75,i*9,8);
  }
  pendant(26.75,0,10);
  use(0);
}
