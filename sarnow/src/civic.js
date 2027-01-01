import {openShell} from './serviceLeaves.js';
import {register} from './exteriorDetail.js';
import {cartPlaces} from './market.js';
import {school,schoolBays,office,doctor,forge,shop,site,post,gendarmerie,fireDepot} from './villageRoomsPlan.js';
import {inscription} from './lettering.js';
import {hearth} from './hearths.js';
// Village street, Plates IV, V and VII–VIII. Local u runs along the
// frontage from left to right. Positive v points out towards the road.
import {inn,wing,world} from './innPlan.js';
import {innFront} from './inn.js';
import {village,surgeryFork} from './villagePlan.js';
import {box,ring,quad,tri,tint,TAU,randomStream,surface} from './mesh.js';

const stone=0xaba08a, lime=0xf4e5be, oak=0x906340, timber=0x603f2b,
  slate=0x505956, tile=0x924d35, shingle=0x745944;
const gate=site(629,545,9.6,7.4,.591);
const cottage=site(280,356,17,10);
const yard=[
  wing,site(584,477,16,5.7,-.98),
  site(618,462,23.8,7.1,.591),site(513,269,7,4.1)
];
const well=site(445.5,496,3.3,3.3), pump=site(599,480,1.9,1.9);
const yardCart=site(626,510,1.8,3.8,-.98);
const offset=([x,z,,,a],u,v,w,d)=>[x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a),w,d,a];
export const civicLots=[inn,school,forge,office,cottage,shop,doctor,well,pump,...yard,yardCart,post];
civicLots.push(offset(post,4.55,-4.56,2.14,.62));
for(const side of [-1,1]) {
  civicLots.push(offset(gate,side*3.69,0,2.15,7.5));
  civicLots.push(offset(inn,side*8.6,6.4,4,.6));
}
for(let j=0;j<=9;j++) civicLots.push(offset(inn,j*2.96-13.32,7.08,.29,.29));
civicLots.push(offset(inn,8.73,10.27,4.66,.25),offset(inn,-8.42,9.74,3.46,.77));
for(const s of [-1,1]) civicLots.push(offset(forge,s*5.4,5.8,.2,.2));
civicLots.push(offset(forge,3.2,4.4,.76,.64),offset(forge,-3.1,3.67,1.3,.22));
export const civicPaths=[
  // The broad gravel standing on both verges of the high road (V).
  [17,[[368,480],[397,488],[434,502]]],
  [15,[[370,494],[410,506],[456,520],[504,536]]],
  // The worn strip follows the two shop steps and turns into the school lane.
  [2.25,[[455,506],[471,504],[484,509],[503,515],[515,520],[534,529]]],
  [9.5,[[598,491],[618,493],[646,504]]],
  [2.5,[[298,468],[301,445]]],[2,[[155,429],[155,418]]],
  [2.3,[[442,308],[457,307],[470,304],[490,307],[497,322],[525,322]]],
  [1.47,[[525,322],[544,322],[544,306]]], [1.54,[[678,560],[680,548],[684,537]]],
  [2.1,[[431,503],[440,497]]],[2.5,[[567,558],[583,539]]],
  [2.3,[[645,614],[659,592]]],[1.6,[[597,487],[606,488],[627,495]]],
  // Follow the front round to the house steps, with a separate branch to the surgery.
  // Both walks meet the outer step, 68 cm short of the wall.
  [1.7,[surgeryFork,[736,632],[744,636],[749,637],[752,637],[753.12,636.64]]],
  [1.7,[surgeryFork,[731,624],[734,620],[737,618],[739,618],[740.81,618.12]]]
].map(([width,p])=>[p.map(q=>village(...q)),width]);
// Wear under the verandah, and the cart track followed by the maid
// through the open gateway to the kitchen yard.
for(const [w,...points] of [
  [2.9,[-.37,10.78],[0,7.11],[0,6.2]],
  [2.57,[-13.12,7.83],[.18,7.98],[12.83,7.84]],
  [3.44,[17.09,24.87],[19.36,12.9],[19.79,2.6],[19.79,-4.42],[18.52,-8.04],[14.7,-12.36],[12.56,-17.86]],
  [1.8,[17.78,-8.34],[12,-7.95],[5.84,-8.48],[1.29,-9.74]],
  [1.46,[3,-6.32],[3,-9.09]]
]) civicPaths.push([points.map(pair=>world(...pair)),w]);
// Recess for a mail cart and the postmaster's back path.
civicPaths.push([[world(-25,26),world(-20,29.7),world(-12,29.7),world(-8,25)],3.6],
  [[world(-15.5,29.7),world(-15.5,34.45)],2],
  [[world(-15.5,43.65),world(-15.5,45.6),world(-23.8,45.6)],1.36]);
// A narrow, fenced yard behind the leased post. Retain the two older
// fruit trees behind the quarters, and lead the horse round the west end.
const geo=(u,v)=>offset(gendarmerie,u,v,0,0).slice(0,2);
const stable=offset(gendarmerie,-7.1,-17,8.6,5.6);
// The stable is open to the yard. Only the stock walls and mangers
// obstruct movement, leaving the two standing bays accessible.
const stock=[[0,-2.68,8.6,.24],[-4.18,0,.24,5.6],[4.18,0,.24,5.6],
  [0,-.25,.18,4.82],[-2.08,-2.14,3.57,.71],[2.08,-2.14,3.57,.71]];
civicLots.push(gendarmerie,fireDepot,offset(stable,0,2.64,.21,.21),...stock.map(r=>offset(stable,...r)),offset(gendarmerie,6.18,-6,.57,.57),
  offset(office,-5,4.56,3.5,.52));
civicPaths.push([[[-555,-406.7],geo(0,10),geo(0,5.56)],2.31],
  [[geo(-12,15.4),geo(-11,7.3),geo(-10.6,-6.4),geo(-8,-11.4),geo(-9.18,-13.74)],2.68],
  [[geo(0,-5.5),geo(0,-8),geo(-5,-9.72),geo(-8,-11.4)],1.52],
  [[[0,4.18],[0,10.92],[0,17.37]].map(([u,v])=>offset(fireDepot,u,v,0,0).slice(0,2)),3.87]);
const lines=[
  [[529,373],[497,370],[465,312]],[[469,294],[507,254],[577,252],[598,313],[564,362],[554,365]],
  [[551,509],[595,440],[679,492],[637,559],[634,556]],
  [[736,585],[736,546],[822,546],[822,606],[786,606]],[[770,606],[736,606],[736,585]]
];
export const civicFences=lines.flatMap(points=>points.slice(1).map((q,i)=>[...village(...points[i]),...village(...q)]));

const postalRail=civicFences.length;
const postalYard=[[-23,42],[-24.6,42],[-24.6,44.7],null,[-24.6,46.5],[-24.6,48],[-14,48],[-10,45.4],[-10,43.25]];
for(let i=1;i<postalYard.length;i++){
  const a=postalYard[i-1],b=postalYard[i];
  if(a&&b)civicFences.push([...world(...a),...world(...b)]);
}

for(const chain of [[[-13.5,8],[-13.5,-21.7],[10,-21.7],[10,8],[1.6,8]],
  [[-8.54,8],[-1.64,8]]]) {
  for(let i=1;i<chain.length;i++) civicFences.push([...geo(...chain[i-1]),...geo(...chain[i])]);
}

export function buildCivic(tree,terrain,frame) {
  function local([x,z,,,a],terrain) {
    return frame(x,terrain(x,z),z,a);
  }
  function bench({block},u,v,w) {
    for(const s of [-1,1]) block(u+s*w*.38,.01,v,.18,.44,.48,timber);
    block(u,.45,v,w,.1,.52,oak);
  }
  function board({p,block},u,v,h,text,width) {
    surface(61);
    block(u,h,v+.171,width,.382,.09,timber);
    surface(0);
    block(u,h+.026,v+.224,width-.055,.329,.025,0x345044);
    inscription(text,(i,y)=>p(u+i*Math.min(.029,(width-.21)/(text.length*9)),h+.088+y*.022,v+.244),0xf2e2b8,undefined,text.length>12);
  }
  function house(lot,...args) {
    const id=lot===school?'school':lot===doctor?'halpern':lot===forge?'smith':
      lot===gendarmerie?'gendarmerie':lot===fireDepot?'village-fire':lot===post?'post-office':lot===office?'office':lot===shop?'shop':null;
    return id?openShell(id,terrain,()=>front(lot,...args)):front(lot,...args);
  }
  function front(lot,terrain,plaster,cover,h,n,style='window') {
    const f=local(lot,terrain),{block,bay,roof}=f,[,,w,d]=lot;
    const rise=Math.min(4.46,d*.408),eaves=.7;
    surface(51);
    block(0,-1.15,0,w+.17,1.48,d+.17,stone);
    if(style==='barn') surface(52);
    else surface(50,Math.round((terrain(lot[0],lot[1])+.32+12)*2));
    block(0,.32,0,w,h-.32,d,plaster);
    surface(0);
    block(0,h-.32,0,w+.32,.28,d+.3,tint(plaster,.86));
    roof(0,h,(eaves-.7)/2,w+1.25,d+eaves+.7,rise,w*.7,.12,cover,false,cover===shingle?42:54);
    if(n>1 && lot!==fireDepot) for(const k of (w>21?[-1,1]:[1])) {
      const u=k*w*.28;
      surface(55);
      block(u,h+rise-1.5,-.3,.82,2.17,.77,tile);
      surface(0);
      block(u,h+rise+.62,-.3,1,.16,.93,lime);
    }
    for(const s of [-1,1]) {
      for(let j=0;j<(lot===school?schoolBays.length:n);j++) {
        if(lot===post && s<0 && j===1)continue; // sorting case against the blank rear bay
        if(lot===school && s<0 && (j===1 || j===2))continue;
        const u=lot===school?schoolBays[j]:((j+.5)/n-.5)*w,door=lot===school?j===4:j===Math.floor(n/2);
        const wide=style==='barn' || lot===forge;
        if(door) {
          bay(u,.24,s*d/2,wide?3.35:1.56,wide?2.61:2.42,s,wide?'barn':'door');
          block(u,-.25,s*(d/2+.4),wide?3.7:2.15,.48,.74,stone);
        } else bay(u,1.01,s*d/2,lot===shop?2.4:1.35,lot===school&&j<4?2.15:1.61,s,lot===school&&j>4?'shutter':lot===fireDepot?'window':style);
      }
      const side=frame(lot[0],terrain(lot[0],lot[1]),lot[1],lot[4]+Math.PI/2);
      if(n>1) for(const t of [-1,1]) side.bay(t*d*.23,.99,s*w/2,1.21,1.63,s,'window');
    }
    return f;
  }

  function publicHouse(terrain) {
    innFront(terrain,frame);
    // The leaves are drawn back against the sides of the cart passage.
    const g=local(gate,terrain);
    g.roof(0,3.96,0,10,8.2,2.93,6.6,.1,shingle);
    for(const s of [-1,1]) {
      g.block(s*3.69,-.35,0,2.15,4.26,7.5,oak);
      for(let j=0;j<13;j++) g.block(s*2.57,.12,3.24-j*.29,.09,3.42,.263,tint(timber,.9+.07*(j%4)));
      for(const h of [.45,3.24]) g.block(s*2.49,h,1.51,.1,.16,3.8,0x41382a);
      for(const k of [-1,1]) g.block(s*2.52,-.41,k*3.68,.29,4.33,.32,timber);
    }
    g.block(0,3.54,0,9.5,.31,7.6,timber);
  }

  const iron=0x403e37;
  function drawWell(lot,terrain,r) {
    const {p,block,roof}=local(lot,terrain),covered=lot===well;
    // Leave the shaft open inside the coping. Stagger the joints and
    // darken the buried courses towards the standing water.
    const inner=r-.29,N=covered?18:12;
    const point=(i,h,R)=>p(R*Math.cos(i*TAU/N),h,R*Math.sin(i*TAU/N));
    surface(51);
    for(let j=0;j<5;j++) for(let i=0;i<N;i++) {
      const a=i+.5*(j%2),b=a+1,y=j*.2-.19,R=j===4?r:r-.055;
      const c=tint(j===4?0xcabfa7:stone,.83+.035*((7*i+3*j)%6));
      quad(point(a,y,R),point(b,y,R),point(b,y+.2,R),point(a,y+.2,R),c);
      quad(point(a,y,inner),point(b,y,inner),point(b,y+.2,inner),point(a,y+.2,inner),tint(c,.28+j*.09));
      if(j===4) quad(point(a,.81,R),point(b,.81,R),point(b,.81,inner),point(a,.81,inner),c);
    }
    surface(0);
    ring(...p(0,.045,0),inner+.01,.01,inner+.01,0x1e2c29,N);
    const span=r-.17;
    surface(52);
    for(const s of [-1,1]) {
      block(s*span,.8,0,.17,covered?1.76:1.02,.19,timber);
      block(s*span,1.46,0,.19,.24,.25,oak);
      if(covered) block(s*span,2.4,0,.16,.15,2.94,oak);
    }
    if(covered) {
      block(0,2.47,0,3.42,.14,.16,timber);
      roof(0,2.55,0,3.84,3.28,1.09,3.78,.06,shingle,false,42);
      for(const s of [-1,1]) tri(p(s*1.8,2.55,-1.51),p(s*1.8,2.55,1.51),p(s*1.8,3.6,0),timber);
    }
    const axle=(u,t,R)=>p(u,1.59+Math.sin(t)*R,Math.cos(t)*R);
    for(let i=0;i<12;i++) {
      const a=i*TAU/12,b=a+TAU/12;
      const band=(u,v,R,c)=>quad(axle(u,a,R),axle(v,a,R),axle(v,b,R),axle(u,b,R),c);
      band(-span,span,.117,tint(oak,.76+.06*(i%4)));
      band(-.17,.17,.136,0xb39a72);
    }
    surface(0);
    register(p(0,1.4,0),1.3,()=>{
      surface(0);
      for(let j=-5;j<=5;j++) for(let i=0;i<12;i++) {
        const winding=(k,d)=>axle((j+k/12)*.031+d,k*TAU/12,.141);
        quad(winding(i,0),winding(i,.023),winding(i+1,.023),winding(i+1,0),0xd3b784);
      }
      const bail=t=>p(-.32+.18*Math.cos(t),1.19+.24*Math.sin(t),.53);
      for(let i=0;i<10;i++) {
        const a=bail(i*Math.PI/10),b=bail((i+1)*Math.PI/10);
        quad(a,b,[b[0],b[1],b[2]+.017],[a[0],a[1],a[2]+.017],iron);
      }
    });
    block(0,.09,.13,.027,1.5,.027,0xb39a72);
    block(span+.13,1.55,0,.28,.08,.08,iron);
    block(span+.25,1.24,0,.055,.38,.061,iron);
    block(span+.36,1.24,0,.24,.059,.062,oak);
    // A pair of removable boards for setting down a full pail.
    for(const v of [.43,.63]) block(0,.81,v,2*r-.34,.064,.19,timber);
    ring(...p(-.32,.875,.53),.135,.34,.188,oak,11);
    for(const [h,R] of [[.917,.15],[1.15,.187],[1.216,.163]])
      ring(...p(-.32,h,.53),R,.021,R,iron,11);
  }

  function smithBay({p,block}) {
    // Align the shelter with the existing double doors. The ground
    // drops over half a metre between the two footings.
    surface(52);
    for(const s of [-1,1]) {
      block(s*5.4,-.65,5.8,.2,3.26,.2,timber);
      block(s*5.4,2.48,4.53,.18,.15,2.87,oak);
      const x=s*5.4;
      quad(p(x,1.81,5.72),p(x,2.48,4.94),p(x,2.48,5.15),p(x,2,5.72),timber);
    }
    block(0,2.57,5.8,11.4,.19,.22,timber);
    surface(42);
    for(let i=0;i<7;i++) {
      const a=3.26+i*.42,b=a+.46,h=3.24-i*.072;
      quad(p(-5.86,h,a),p(5.86,h,a),p(5.86,h-.062,b),p(-5.86,h-.062,b),tint(shingle,.87+.04*(i%3)));
    }
    surface(52);
    block(0,2.67,6.22,11.74,.09,.1,oak);
    // Hung by the toes on pegs beside the doors.
    block(2.44,1.65,3.37,1.24,.15,.12,timber);
    register(p(2.44,1.55,3.5),1,()=>{
      surface(0);
      for(let j=0;j<4;j++) {
        const x=2.02+j*.28;
        block(x,1.68,3.48,.026,.026,.16,iron);
        const shoe=(t,R)=>p(x+R*Math.sin(t),1.61+R*1.27*Math.cos(t),3.49);
        for(let i=-5;i<5;i++) {
          const a=i*.46,b=a+.46;
          quad(shoe(a,.091),shoe(a,.064),shoe(b,.064),shoe(b,.091),0x363433);
        }
      }
    });
    // Stump, stepped anvil and tapered horn, with an iron tyre
    // awaiting fitting against the opposite jamb.
    ring(...p(3.2,-.45,4.4),.34,1,.28,timber,11);
    surface(0);
    block(3.2,.55,4.4,.55,.095,.36,iron);
    block(3.2,.64,4.4,.27,.18,.23,iron);
    block(3.2,.81,4.4,.64,.085,.23,0x575854);
    for(const s of [-1,1]) tri(p(2.88,.89,4.4+s*.11),p(2.88,.79,4.4+s*.11),p(2.58,.89,4.4),iron);
    tri(p(2.88,.895,4.29),p(2.88,.895,4.51),p(2.58,.89,4.4),0x73736b);
    const rim=(a,t)=>p(-3.1+.64*Math.cos(a),.84+.64*Math.sin(a),3.65-.12*Math.sin(a)+t);
    for(let i=0;i<24;i++) {
      const a=i*TAU/24,b=a+TAU/24;
      quad(rim(a,0),rim(b,0),rim(b,.085),rim(a,.085),iron);
    }
  }

  // Light carts on the two verges, with open spoked wheels and long shafts.
  function cart(lot,terrain,index) {
    const {p,block}=local(lot,terrain), wood=tint(oak,.75+.11*(index%5));
    block(0,.65,0,1.43,.14,2.68,wood);
    block(0,.58,0,2.01,.12,.19,timber);
    for(const s of [-1,1]) {
      block(s*.43,.68,-2.15,.09,.09,2.4,wood);
      for(let i=0;i<3;i++) block(s*.71,.8+i*.19,0,.1,.16,2.64,wood);
      for(const k of [-1,1]) block(s*.72,.74,k*1.17,.14,.67,.14,timber);
      const point=(t,r,w)=>p(s*w,.63+r*Math.cos(t),r*Math.sin(t));
      for(let j=0;j<12;j++) {
        const a=j*TAU/12,b=(j+1)*TAU/12;
        quad(point(a,.63,.86),point(b,.63,.86),point(b,.63,1),point(a,.63,1),0x403929);
        quad(point(a,.63,1),point(b,.63,1),point(b,.55,1),point(a,.55,1),wood);
        tri(point(a,.58,.94),point(a+.109,.58,.94),point(a,0,.94),timber);
      }
      block(s*.96,.52,0,.23,.21,.21,timber);
    }
    // Retain the cart material tag on every load so that goods leave
    // the square with their owner when the market mask changes.
    if(index%5===0) for(let j=0;j<4;j++) {
      const u=(j%2-.5)*.64,v=j<2?-.55:.42;
      ring(...p(u,.79,v),.27,.54,.32,0xbca57e,7,1.23);
      ring(...p(u,1.33,v),.32,.17,.058,0xd0b98c,7,1.23);
      ring(...p(u,1.5,v),.051,.073,.094,0xa18356,7);
    }
    if(index%5===1) for(const v of [-.54,.54]) {
      ring(...p(0,.79,v),.35,.41,.423,wood,10);
      ring(...p(0,1.2,v),.423,.4,.35,wood,10);
      for(const h of [.88,1.47]) ring(...p(0,h,v),.38,.045,.38,iron,10);
    }
    if(index%5===2) for(let j=0;j<9;j++) {
      const u=(j%3-1)*.37,h=.79+Math.floor(j/3)*.147;
      block(u,h,(j%4)*.05, .34,.147,2.27-j*.036,tint(oak,1.14+.055*(j%4)));
    }
    if(index%5===3) for(const v of [-.74,0,.74]) {
      ring(...p(0,.79,v),.34,.52,.54,0xb8955a,10,.62);
      ring(...p(0,1.31,v),.55,.05,.55,0x886134,10,.62);
      ring(...p(0,1.361,v),.49,.01,.49,0x533c28,10,.62);
    }
  }

  function grounds(tree,terrain) {
    const rng=randomStream(563);
    for(const [i,[x,z,u,v]] of civicFences.entries()) {
      const wall=i>=11&&i<postalRail, length=Math.hypot(u-x,v-z), n=Math.ceil(length/2.45);
      const a=Math.atan2(v-z,u-x);
      for(let j=0;j<n;j++) {
        const t=(j+.5)/n,X=x+(u-x)*t,Z=z+(v-z)*t,y=terrain(X,Z);
        if(wall) {
          box(X,y-.32,Z,length/n+.04,2.61,.37,0xbf956c,a);
          box(X,y+2.26,Z,length/n+.07,.13,.49,tile,a);
        } else {
          box(X,y-.28,Z,.14,1.5,.14,timber,a);
          for(const h of [.34,.97]) box(X,y+h,Z,length/n+.04,.12,.09,oak,a);
        }
      }
    }
    for(const [u,v] of [[562,342],[483,286],[562,506],[733,596],[793,623],[693,505]])
      tree(...village(u,v),6+3*rng(),false,0x657534);
    // Leave the path from the surgery's garden door to the wicket open.
    // One side has long rows of roots, the other shorter beds near the fruit wall.
    // The schoolmaster's narrower strips follow the splay of the fence.
    for(const [U,V,length,width,rows,turn] of [
      [753,566,12.2,5.1,5,.028],[756,585,14,4.6,4,-.018],
      [749,598,8.8,2.5,3,.033],[798,565,9.4,4.3,4,-.026],
      [801,580,12.5,5.3,5,.012],[793,596,8.7,3.6,3,-.04],
      [550,273,2.7,8.5,2,.09],[560,280,3.2,10.2,3,.12],[570,282,2.3,8.1,2,.14]
    ]) {
      const [x,z]=village(U,V),bed=frame(x,terrain(x,z),z,turn);
      const pieces=Math.ceil(width/2.2);
      for(let i=0;i<pieces;i++) {
        const u=width*((i+.5)/pieces-.5),[a,,b]=bed.p(u,0,0);
        const y=terrain(a,b)-terrain(x,z);
        bed.block(u,y-.28,0,width/pieces+.01,.39,length,0x805e38);
        surface(90);
        for(let j=0;j<rows;j++) {
          const v=length*((j+.5)/rows-.5),colour=rows>3?0x6f803b:0x4f6b34;
          if(rng()<.08) continue;
          bed.block(u,y+.1,v,width/pieces-.1,.14+rng()*.19,length/rows*(.51+.24*rng()),tint(colour,.86+rng()*.3));
        }
        surface(0);
      }
    }
    for(const [u,v,h] of [[768,599,4.8],[814,596,6.2],[580,302,5.3],[506,348,7.8],
      [315,406,6.4],[330,422,5.2],[286,396,6],[481,472,5.3],[509,481,6.7]])
      tree(...village(u,v),h,false,0x667939);
    // Peaches trained flat against the warm face of the leased garden wall.
    for(let j=0;j<7;j++) {
      const [x,z]=village(738+12.65*j,548),y=terrain(x,z);
      box(x,y-.22,z,.14,1.78,.13,timber);
      for(const s of [-1,1]) for(let i=0;i<4;i++) {
        const h=.9+i*.34,v=z+s*(.3+i*.31);
        surface(90);
        ring(x,y+h-.3,v,.22,.52,.24,tint(0x5a782b,.85+rng()*.35),6,2.4);
        surface(105);
        ring(x+.24,y+h-.13,v+.14,.078,.14,.07,0xe8a14e,6);
        surface(0);
      }
    }
  }

  publicHouse(terrain);
  const schoolFront=house(school,terrain,0xead7ad,slate,4.24,5);
  board(schoolFront,2.31,6,2.872,'SZKOŁA',1.91);
  const side=frame(school[0],terrain(...school.slice(0,2)),school[1],school[4]-Math.PI/2);
  // The side jambs and doors are part of the school shell.
  side.block(0,-.26,9.88,1.77,.48,.72,stone);
  house(doctor,terrain,0xf6e1b9,slate,3.9,5,'shutter');
  // Entrance at the west end, between the two surgery windows.
  const [dx,dz,,,da]=doctor;
  const entry=frame(dx,terrain(dx,dz),dz,da+Math.PI/2);
  // The surgery door swings independently of its name-board.
  entry.block(0,-.26,8.88,1.88,.48,.73,stone);
  board(entry,0,8.5,2.88,'DR HALPERN',2.47);
  const shopFront=house(shop,terrain,0xe9c68f,shingle,3.62,3,'shutter');
  board(shopFront,0,4,2.743,'SKLEP',1.84);
  board(shopFront,-2.16,4,1.92,'TRAFIKA',1.86);

  const watch=house(gendarmerie,terrain,0xe3d8ba,tile,3.75,5,'shutter');
  board(watch,0,5,2.91,'C. K. POSTERUNEK ŻANDARMERYI',5.57);
  const stall=local(stable,terrain);
  stall.roof(0,3.06,0,9.82,6.92,2.08,6.36,.12,shingle,false,42);
  surface(52);
  stock.forEach(([u,v,w,d],i)=>{
    stall.block(u,-.69,v,w,i<3?3.7:i===3?2.14:1.57,d,i<4?timber:oak);
    if(i>3)stall.block(u,.88,v,w-.12,.08,d-.12,0xb09356);
  });
  for(const x of [-4.17,0,4.17])stall.block(x,-.51,2.64,.21,3.51,.21,oak);
  stall.block(0,2.71,2.64,8.62,.23,.29,timber);
  surface(0);
  register(stall.p(0,1,-1.98),5,()=>{
    for(const x of [-2.08,2.08]){
      stall.block(x,1.31,-2.36,2.41,.86,.27,0xa5854c);
      for(let j=-4;j<=4;j++)stall.block(x+j*.285,1.29,-2.18,.065,.91,.083,oak);
      for(const h of [1.25,2.18])stall.block(x,h,-2.14,2.51,.096,.092,timber);
    }
  });
  const tub=local(offset(gendarmerie,6.18,-6,.57,.57),terrain);
  ring(...tub.p(0,-.1,0),.25,.78,.286,oak,10);
  ring(...tub.p(0,.68,0),.28,.04,.28,0x343735,10);
  // Window bars on the rear corner, and the monarchy's double eagle.
  register(watch.p(0,1.9,0),10,()=>{
    surface(0);
    const black=0x27231d;
    for(let i=-3;i<=3;i++) {
      watch.block(6.4+i*.186,1.01,-5.19,.031,1.62,.032,black);
      watch.block(8.19,1.01,-2.3+i*.158,.031,1.62,.032,black);
    }
    watch.block(-1.67,1.3,5.08,.95,1.1,.125,0xd2a441);
    watch.block(-1.67,1.55,5.15,.154,.48,.014,black);
    for(const k of [-1,1]){
      const pt=(x,y)=>watch.p(-1.67+k*x,1.68+y,5.162);
      tri(pt(.028,.23),pt(.416,.39),pt(.286,-.14),black);
      tri(pt(.018,.29),pt(.086,.56),pt(.144,.56),black);
      tri(pt(.086,.5),pt(.095,.584),pt(.229,.491),black);
      for(let j=0;j<3;j++)tri(pt(.08+j*.078,.16),pt(.23+j*.067,.19),pt(.1+j*.102,-.18),black);
    }
    watch.block(-1.67,1.69,5.174,.14,.2,.018,0xa34b33);
    watch.block(-1.67,1.763,5.187,.139,.051,.01,lime);
  });
  const depot=house(fireDepot,terrain,0x886143,shingle,3.77,3,'barn');
  board(depot,0,3.5,2.971,'SIKAWKA',2.42);
  for(const x of [-5.85,-2.01,2.01,5.85])depot.block(x,.27,3.59,.182,3.22,.207,timber);
  // A pull bell hung from the gable end of the porch.
  register(depot.p(2.02,2.55,3.84),1.6,()=>{
    surface(0);
    depot.block(2.01,3.06,3.93,.11,.106,.79,timber);
    const at=(h)=>depot.p(2.01,h,4.21);
    ring(...at(2.73),.188,.103,.116,0xba9459,12);
    ring(...at(2.833),.116,.23,.078,0x987240,12);
    ring(...at(2.64),.043,.097,.031,0x362e25,7);
    depot.block(2.01,1.33,4.21,.018,1.32,.018,0xc3a275);
  });
  house(cottage,terrain,0xded2aa,shingle,3.22,5);
  {
    const counter=house(post,terrain,0xeee2c7,shingle,3.61,5);
    const {block,p}=counter;
    board(counter,0,4.25,2.943,'C. K. URZĄD POCZTOWY',4.35);
    // Split wood under the kitchen eaves. Keep the sill above the cover,
    // and the rear step and wicket to the left completely clear.
    surface(61);
    block(4.55,-.18,-4.56,2.14,.89,.59,0x76543a);
    register(p(4.55,.36,-4.59),1.6,()=>{
      surface(61);
      for(const side of [-1,1])block(4.55+side*1.03,-.14,-4.89,.081,.914,.096,timber);
      block(4.55,.71,-4.64,2.28,.063,.77,0x604832);
      const rand=randomStream(7593);
      for(let j=0;j<4;j++)for(let i=0;i<12;i++){
        const x=3.66+i*.161+(j%2)*.025,h=.01+j*.17;
        block(x,h,-4.884,.144,.139+.025*rand(),.082,tint(0xc29869,.72+rand()*.36));
      }
      surface(0);
    });
    // Place name and the box brackets under the eaves.
    register(p(3,2.9,4.45),1.8,()=>{
      board(counter,3,4.25,2.86,'SARNÓW',1.58);
      for(const x of [1.33,1.91])block(x,.94,4.33,.036,.152,.28,0x43392c);
    });
    // Brass-edged letter slot and locked collection door.
    surface(0);
    block(1.63,1,4.45,.61,.88,.38,0xb57b24);
    block(1.63,1.88,4.45,.68,.07,.44,0x43392c);
    const paint=(x,y,z,w,h,col)=>quad(p(x-w/2,y,z),p(x+w/2,y,z),p(x+w/2,y+h,z),p(x-w/2,y+h,z),col);
    paint(1.63,1.66,4.65,.48,.096,0x272422);
    paint(1.63,1.76,4.734,.53,.035,0xd8b05b);
    paint(1.63,1.14,4.65,.48,.4,0x87511f);
    paint(1.63,1.47,4.67,.068,.068,0xedcc79);
    paint(-1.62,1.18,4.39,1.07,1.25,timber);
    paint(-1.62,1.26,4.4,.94,1.09,0xe9d7ab);
    paint(-1.62,2.08,4.411,.61,.024,0x675440);
    for(let j=0;j<6;j++)paint(-1.62,1.426+j*.097,4.411,j%2?.64:.5,.012,0x795e42);
    register(p(0,1.8,4.43),2.5,()=>{
      surface(0);
      block(1.63,1.76,4.68,.53,.035,.106,0xd8b05b);
      // Fixed strap hinges, rivets, keyhole and the lift to the slot.
      for(const h of [1.2,1.44]){
        block(1.41,h,4.666,.074,.032,.022,0x41372b);
        block(1.389,h-.014,4.673,.021,.052,.024,0x272422);
      }
      block(1.63,1.486,4.685,.013,.03,.01,0x30241b);
      for(const sign of [-1,1])for(const h of [1.32,2.26])
        block(-1.62+sign*.419,h,4.42,.018,.018,.027,0x4a4035);
      // Two-headed eagle stencilled on the collection door.
      paint(1.63,1.22,4.662,.057,.15,0x29221c);
      for(const sign of [-1,1]){
        const point=(x,y)=>p(1.63+sign*x,1.26+y,4.663);
        tri(point(.018,.04),point(.17,.13),point(.11,-.048),0x29221c);
        tri(point(0,.067),point(.041,.17),point(.066,.17),0x29221c);
        tri(point(.035,.14),point(.046,.184),point(.108,.146),0x29221c);
      }
      inscription('SARNÓW',(x,y)=>p(-1.62+x*.016,2.08+y*.017,4.43),0x352921);
      block(-1.62,1.18,4.316,1.07,1.25,.142,timber);
    },()=>{
      surface(0);
      for(let j=0;j<6;j++)for(let i=0;i<5;i++)
        paint(-1.87+i*.125,1.391+j*.097,4.44,i%2?.069:.094,.006,0x7e6644);
      for(const x of [-1.85,-1.62,-1.39])paint(x,1.36,4.439,.007,.63,0xb09769);
    });
    // A little work at the threshold and water staining under the stone sills.
    register(p(0,1.4,4.5),8,()=>{
      surface(0);
      for(const x of [-6,-3,3,6]){
        for(const k of [-1,1]){
          const u=x+k*.71;
          tri(p(u-.049,.91,4.257),p(u+.048,.91,4.257),p(u,.59,4.257),0xcfc5ae);
        }
      }
      for(const x of [-.72,.72])block(x,.232,4.62,.014,.006,.713,0x736b5e);
      for(const x of [-.92,.92]){
        block(x,.234,4.6,.036,.145,.036,0x37342d);
        block(x,.356,4.6,.036,.03,.32,0x37342d);
      }
    });
  }
  const officeFrame=house(office,terrain,0xe9d6b1,shingle,3.47,5);
  board(officeFrame,0,3.8,2.733,'URZĄD GMINNY',2.92);
  // Pinned sheets beside the council door, clear of the first window.
  {
    const {p,block}=officeFrame;
    surface(52);
    block(-1.93,1.17,3.87,1.31,.95,.11,timber);
    block(-1.93,2.1,3.94,1.46,.083,.3,oak);
    surface(0);
    for(let i=0;i<3;i++) {
      const x=-2.32+i*.39,h=1.39+.052*(i%2);
      block(x,h,3.935,.34,.51,.013,[0xd7c392,0xede0bd,0xcabc99][i]);
      register(p(x,h+.25,3.96),.4,()=>{
        surface(0);
        for(let k=0;k<10;k++) {
          const y=h+.453-k*.04,w=k===0?.087:k===9?.053:.123+.015*Math.sin(k+i);
          quad(p(x-w,y,3.946),p(x+w,y,3.946),p(x+w,y+.009,3.946),p(x-w,y+.009,3.946),0x74654d);
        }
        ring(...p(x+.086,h+.065,3.95),.019,.025,.019,0x904439,7);
      });
    }
  }
  bench(officeFrame,-5,4.56,3.5);
  const smith=house(forge,terrain,0xb49472,0x554b43,3.39,3);
  smith.block(-4.3,2.91,-.51,1.57,4.05,1.38,0x804630);
  smith.block(-4.3,6.85,-.51,1.78,.25,1.6,stone);
  hearth(smith.p(-4.3,7.10,-.51),'forge');
  smithBay(smith);
  for(const lot of yard.slice(1)) house(lot,terrain,oak,shingle,3.23,1,'barn');
  drawWell(well,terrain,1.65);
  drawWell(pump,terrain,.95);
  cart(yardCart,terrain,21);
  cartPlaces.forEach((lot,i)=>{
    surface(0,-1-i);
    cart(lot,terrain,i);
  });
  surface(0);
  grounds(tree,terrain);
}
