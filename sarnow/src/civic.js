import {marketCarts} from './market.js';
import {school,schoolBays,office,doctor,forge,shop,site} from './villageRoomsPlan.js';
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
export const civicLots=[inn,school,forge,office,cottage,shop,doctor,well,pump,...yard,yardCart];
for(const side of [-1,1]) {
  civicLots.push(offset(gate,side*3.69,0,2.15,7.5));
  civicLots.push(offset(inn,side*8.6,6.4,4,.6));
}
for(let j=0;j<=9;j++) civicLots.push(offset(inn,j*2.96-13.32,7.08,.29,.29));
civicLots.push(offset(inn,8.73,10.27,4.66,.25),offset(inn,-8.42,9.74,3.46,.77));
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
  [1.7,[surgeryFork,[736,632],[744,636],[749,637],[752,637],[754,635]]],
  [1.7,[surgeryFork,[731,624],[734,620],[737,618],[739,618],[742,619]]]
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
const lines=[
  [[529,373],[497,370],[465,312]],[[469,294],[507,254],[577,252],[598,313],[564,362],[554,365]],
  [[551,509],[595,440],[679,492],[637,559],[634,556]],
  [[736,585],[736,546],[822,546],[822,606],[786,606]],[[770,606],[736,606],[736,585]]
];
export const civicFences=lines.flatMap(points=>points.slice(1).map((q,i)=>[...village(...points[i]),...village(...q)]));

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
    inscription(text,(i,y)=>p(u+i*Math.min(.029,(width-.21)/(text.length*9)),h+.088+y*.022,v+.244),0xf2e2b8);
  }
  function house(lot,terrain,plaster,cover,h,n,style='window') {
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
    if(n>1) for(const k of (w>21?[-1,1]:[1])) {
      const u=k*w*.28;
      surface(55);
      block(u,h+rise-1.5,-.3,.82,2.17,.77,tile);
      surface(0);
      block(u,h+rise+.62,-.3,1,.16,.93,lime);
    }
    for(const s of [-1,1]) {
      for(let j=0;j<(lot===school?schoolBays.length:n);j++) {
        if(lot===school && s<0 && (j===1 || j===2))continue;
        const u=lot===school?schoolBays[j]:((j+.5)/n-.5)*w,door=lot===school?j===4:j===Math.floor(n/2);
        const wide=style==='barn' || lot===forge;
        if(door) {
          bay(u,.24,s*d/2,wide?3.35:1.56,wide?2.61:2.42,s,wide?'barn':'door');
          block(u,-.25,s*(d/2+.4),wide?3.7:2.15,.48,.74,stone);
        } else bay(u,1.01,s*d/2,lot===shop?2.4:1.35,lot===school&&j<4?2.15:1.61,s,lot===school&&j>4?'shutter':style);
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

  function drawWell(lot,terrain,r) {
    const [x,z]=lot,y=terrain(x,z);
    ring(x,y-.3,z,r,.93,r,stone,20);
    ring(x,y+.63,z,r+.04,.17,r+.04,0xe5d7b9,20);
    ring(x,y+.81,z,r-.24,.015,r-.24,0x263937,20);
    for(const s of [-1,1]) box(x,y+.7,z+s*(r-.1),.18,1.88,.18,timber);
    box(x,y+2.52,z,.22,.21,r*2+.53,oak);
    box(x,y+.8,z,.036,1.8,.036,0xbaa475);
    ring(x+.25,y+.82,z+r-.25,.15,.33,.21,oak,9);
    ring(x+.25,y+1.14,z+r-.25,.211,.04,.211,0x372e26,9);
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
    if(index%3===0) for(let j=0;j<4;j++)
      ring(...p((j%2-.5)*.64,.8,j<2?-.5:.35),.34,.63,.26,0xceb98b,7,1.27);
    if(index%3===1) for(let j=0;j<2;j++)
      ring(...p(0,.8,j-.54),.42,.82,.42,timber,10);
  }

  function grounds(tree,terrain) {
    const rng=randomStream(563);
    for(const [i,[x,z,u,v]] of civicFences.entries()) {
      const wall=i>=11, length=Math.hypot(u-x,v-z), n=Math.ceil(length/2.45);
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
  side.bay(0,.23,9.5,1.31,2.31,1,'door');
  side.block(0,-.26,9.88,1.77,.48,.72,stone);
  house(doctor,terrain,0xf6e1b9,slate,3.9,5,'shutter');
  // Entrance at the west end, between the two surgery windows.
  const [dx,dz,,,da]=doctor;
  const entry=frame(dx,terrain(dx,dz),dz,da+Math.PI/2);
  entry.bay(0,.23,8.5,1.32,2.33,1,'door');
  entry.block(0,-.26,8.88,1.88,.48,.73,stone);
  board(entry,0,8.5,2.88,'DR HALPERN',2.47);
  board(house(shop,terrain,0xe9c68f,shingle,3.62,3,'shutter'),0,4,2.743,'SKLEP',1.84);
  house(cottage,terrain,0xded2aa,shingle,3.22,5);
  const officeFrame=house(office,terrain,0xe9d6b1,shingle,3.47,5);
  board(officeFrame,0,3.8,2.733,'GMINA',1.74);
  bench(officeFrame,-5,4.56,3.5);
  const smith=house(forge,terrain,0xb49472,0x554b43,3.39,3);
  smith.block(-4.3,2.91,-.51,1.57,4.05,1.38,0x804630);
  smith.block(-4.3,6.85,-.51,1.78,.25,1.6,stone);
  hearth(smith.p(-4.3,7.10,-.51),'forge');
  smith.block(3.2,.13,4.4,.62,.56,.58,timber);
  smith.block(3.2,.67,4.4,1.03,.29,.41,0x373933);
  for(const lot of yard.slice(1)) house(lot,terrain,oak,shingle,3.23,1,'barn');
  drawWell(well,terrain,1.65);
  drawWell(pump,terrain,.95);
  cart(yardCart,terrain,21);
  marketCarts.forEach((lot,i)=>{
    surface(0,-1-i);
    cart(lot,terrain,i);
  });
  surface(0);
  grounds(tree,terrain);
}
