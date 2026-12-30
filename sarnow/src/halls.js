// Plate XXXI, rooms 1–3. The garden lustres hang over the two parquet
// stars. Keep the court-to-terrace axis and the approach to stair A clear.
import {box,quad,tri,ring,surface,tint,TAU} from './mesh.js';
import {carveShield} from './sarnRelief.js';

const point=(e,s,y)=>[s,22+y,-11-e], use=id=>surface(id,3);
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
  fittings.push([1.91,3.29*i,1.98,.61,'E',glass],
    [8.57,5.31*i,2.03,.63,i>0?'N':'S',seat],
    [-2.06,5.43*i,2.98,.95,'W',seat],
    [-2.26,8.5*i,1.19,1.16,'W',stove],
    [-10.36,6*i,.85,.85,'E',palm],
    [-10.53,4*i,1.63,.58,'E',seat],
    [-2.23,3.23*i,.77,.77,'W',table]);
}
export const hallFurniture=fittings.map(([e,s,w,d,face])=>{
  if(face==='E'||face==='W') [w,d]=[d,w];
  return [e-w/2,s-d/2,e+w/2,s+d/2];
});
function fit([e,s,w,d,face,make]) {
  const [a,b]=({E:[0,1],W:[0,-1],S:[1,0],N:[-1,0]})[face];
  const p=(x,z,y)=>point(e+x*a+z*b,s+z*a-x*b,y);
  const B=(x,z,y,l,t,h,c)=>box(...p(x,z,y),a?t:l,h,a?l:t,c);
  const T=(x,z,y,r,h,t,c,n=8)=>ring(...p(x,z,y),r,h,t,c,n);
  use(61);
  make({B,T,p,w,d,e,s});
}

function seat({B,w,d,e}) {
  const upholstered=e<0, sofa=d>.8;
  const wood=upholstered?0xb89353:walnut, cloth=sofa?green:upholstered?0x718e7c:red;
  const l=w/2-.067,r=d/2-.055;
  for(const i of sides) {
    for(const j of sides) {
      B(i*l,j*r,0,.068,.068,.42,wood);
      B(i*l,j*r,.022,.081,.081,.042,bronze);
    }
    B(i*l,0,.42,.075,d,.255,wood);
    B(i*l,0,.675,.134,d,.062,cloth);
    B(i*l,-r,.44,.084,.085,.59,wood);
  }
  B(0,0,.314,w-.05,d-.07,.105,wood);
  use(0);
  B(0,0,.419,w-.15,d-.038,.098,cloth);
  B(0,-r,.887,w,.107,.123,wood);
  if(sofa) {
    B(0,-r+.059,.515,w-.16,.156,.461,cloth);
    for(let i=-5;i<=5;i++) B(i*.224,-r+.141,.817,.025,.019,.025,gold);
    B(0,.053,.523,.012,d-.21,.005,0x254a42);
  } else {
    for(let i=-4;i<=4;i++) B(i*w/11,-r,.505,.046,.047,.39,wood);
  }
}

// A red marble shelf and a gilded pier glass. Broken bands of pale
// silver suggest the light of the opposite casements in the mercury.
function glass({B,T,p,w,d}) {
  const r=d/2,l=w/2-.105;
  for(const i of sides) for(const j of sides) {
    T(i*l,j*(r-.077),0,.046,.59,.068,walnut);
    T(i*l,j*(r-.077),.59,.078,.113,.042,gold);
  }
  B(0,0,.703,w-.09,d-.065,.149,chestnut);
  B(0,r-.032,.743,w-.096,.016,.018,gold);
  use(0);
  B(0,0,.852,w,d,.062,0x814b39);
  B(0,0,.914,w+.05,d+.025,.043,stone);
  for(const [z,h,trim,c] of [[.05,1.21,.06,bronze],[.09,1.257,.16,gold],[.108,1.31,.266,ebony],[.12,1.327,.30,0xa2b5b2]]) {
    B(0,z-r,h,w-trim,.042,4.69-2*h,c);
  }
  for(const x of [-.24,.12]) {
    const stripe=(u,v)=>p((x+u)*w+.057*v,.145-r,2.345+v);
    quad(stripe(0,-.978),stripe(.095,-.978),stripe(.095,.978),stripe(0,.978),0xc0ccc5);
  }
  for(const i of sides) B(i*(w/2-.081),.133-r,1.21,.043,.038,2.26,gold);
  B(0,.094-r,3.47,w+.075,.177,.067,gold);
  if(w>1.6) {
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

function table({T,B}) {
  T(0,0,0,.312,.075,.27,walnut,12);
  T(0,0,.075,.14,.222,.067,chestnut);
  T(0,0,.297,.067,.25,.109,walnut);
  T(0,0,.547,.109,.099,.193,gold);
  T(0,0,.646,.355,.091,.355,walnut,18);
  T(0,0,.737,.385,.032,.385,chestnut,18);
  for(let i=0;i<2;i++) {
    const x=.04*i, y=.769+i*.064, c=i?red:green;
    B(x,0,y,.248,.327,.064,c);
    B(x,.008,y+.009,.231,.321,.046,stone);
  }
}

// Earthenware stoves in the two inner corners of the garden hall.
function stove({B,w,d}) {
  use(0);
  const glaze=0xa7b9a2;
  B(0,0,0,w,d,.17,stone);
  B(0,0,.17,w-.12,d-.09,.64,green);
  B(0,.54,.23,.51,.047,.427,ebony);
  B(0,.566,.293,.408,.021,.314,bronze);
  B(.155,.59,.47,.138,.053,.038,gold);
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
      B(x,l/2,base+h/2-.066,.138,.018,.132,ivory);
    }
  }
  for(const x of [-.43,0,.43]) {
    B(x,0,3.527,.115,.12,.144,glaze);
    B(x,0,3.671,.145,.154,.063,ivory);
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

function cloakRail({B,T,w,p}) {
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
  T(0,0,.01,.22,.054,.22,ebony);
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
function clock({B,p}) {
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
  use(0);
  block(-10.79,s,4.39,.152,2.56,.081,bronze);
  for(const i of sides) {
    const fold=(k,y,w,x)=>point(-10.775+.065*(k%2),s+i*(x+w*k/10),y);
    const profile=[[.085,.51,.709],[1.53,.209,.943],[3.35,.48,.671],[4.398,.71,.439]];
    for(let k=0;k<10;k++) {
      for(let j=0;j<3;j++) {
        const a=profile[j],b=profile[j+1];
        quad(fold(k,...a),fold(k+1,...a),fold(k+1,...b),fold(k,...b),k%2?green:0x70917b);
      }
    }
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
    shade(.405,2.758,.004,.164,.046,ivory);
    shade(.405,2.922,.046,.098,.01,stone);
  }
}

export function buildHalls() {
  fittings.forEach(fit);
  for(const i of sides) {
    for(const s of [4,8]) silk(i*s);
    pendant(-6.23,i*5.43,8);
  }
  pendant(6.97,0,10);
  pendant(5.56,7.99,0);
  use(0);
  // The family arms over the screen facing the entrance.
  carveShield((u,v,d)=>point(1.55+d*.00044,u*.00046,4.305+v*.00046),
    {rim:gold,fillet:bronze,field:0x752822,antler:gold,cross:ivory});
  // Oriental carpet over the diamond paving, matching the library runner.
  const rug=(u,v)=>point(6.97+u*3.27,v*1.851,.011);
  use(101);
  tri(rug(-1,-1),rug(-1,1),rug(1,1),0,0xff0000,0xffff00);
  tri(rug(-1,-1),rug(1,1),rug(1,-1),0,0xffff00,0x00ff00);
  surface(0);
}
