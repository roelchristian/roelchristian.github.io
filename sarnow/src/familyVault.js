// The village vault. All dimensions are relative to the centre of the
// ledger in the chapel pavement. The palace crypt is a separate building.
import {box,quad,surface,tint,ring} from './mesh.js';
import {bronze,candle,gold} from './fittings.js';
import {inscription} from './funeraryChapel.js';
import {carveShield} from './sarnRelief.js';

export const vaultDepth=3.42;
const sides=[-1,1], half=2.52, end=4;
export const vaultStair=[-.6,-1.23,.6,1.23];
export const vaultWalls=[
  [-3,-4.5,3,-end],[-3,-end,-half,end],[half,-end,3,end],[-3,end,3,4.5]
];
// The family dossier gives the years, but no grave numbers. The wall
// tablets beyond the stair commemorate kin without implying interment.
export const tombs=[
  ['Władysław Franciszek','Sarnowski','1763–1833'],
  ['Aleksander Ksawery','Sarnowski','1797–1866']
];
export const tablets=[
  ['Franciszek Ksawery','Sarnowski','1724–1798'],
  ['Aniela','Sarnowska','1806–1881']
];
export const vaultFurniture=[
  vaultStair,[-1.1,-4,1.1,-3.26],[-.87,3.84,.87,4],
  ...sides.flatMap(s=>[[s*2.2-.32,-3.24,s*2.2+.32,-.66],
    [s*2.43-.09,.78,s*2.43+.09,3.12],[s*1.88-.21,2.74,s*1.88+.21,3.16]])
];
export function canWalkVault(x,z) {
  const r=.24;
  return Math.abs(x)<half-r && Math.abs(z)<end-r &&
    !vaultFurniture.some(([a,b,c,d])=>x>a-r && x<c+r && z>b-r && z<d+r);
}

const stone=0xb3a594,marble=0xe7dfcc,slate=0x354043,iron=0x272a29,oak=0x694831;
function masonry({b,p}) {
  surface(16);
  b(0,-.11,0,5.1,.1,8.1,0x625a50);
  for(let i=0;i<8;i++) for(let j=0;j<12;j++) {
    const x=(i-3.5)*.63,z=(j-5.5)*2/3;
    b(x,-.012,z,.623,.012,.66,tint(0xb2a795,.78+((i*11+j*7)%9)*.019-.035*Math.abs(x)));
  }
  for(const [x,z,u,v] of vaultWalls) b((x+u)/2,0,(z+v)/2,u-x,u-x>5?3.12:2.18,v-z,stone);
  // Bare limestone ribs and limewashed webs with a central stair opening.
  const crown=x=>3.04-.142*x*x;
  const edge=(x,z,d=0)=>p(x,crown(x)-d,z);
  for(let i=-12;i<12;i++) {
    const a=i*.21,c=(i+1)*.21;
    surface(30);
    for(const [z,v] of Math.abs(a+.105)<.63?[[-4,-1.23],[1.23,4]]:[[-4,4]])
      quad(edge(a,z),edge(c,z),edge(c,v),edge(a,v),tint(0xe1d8c5,.96-.012*Math.abs(i+.5)));
    surface(16);
    for(const z of [-3.83,-.4,.4,3.83]) {
      if(Math.abs(z)<1 && Math.abs(a+.105)<.63) continue;
      const u=z-.103,v=z+.103;
      quad(edge(a,u,.104),edge(c,u,.104),edge(c,v,.104),edge(a,v,.104),i%2?stone:0xc5b69d);
      for(const k of [u,v]) quad(edge(a,k),edge(c,k),edge(c,k,.104),edge(a,k,.104),0x918576);
    }
  }
  for(const s of sides) {
    b(s*2.46,0,0,.12,.17,8,slate);
    b(s*2.46,2.01,0,.16,.108,8,marble);
    for(const z of [-3.83,-.4,.4,3.83]) {
      b(s*2.43,0,z,.18,2.07,.206,stone);
      b(s*2.395,1.9,z,.25,.11,.33,marble);
      b(s*2.395,.17,z,.25,.088,.33,marble);
    }
    b(s*.68,2.87,0,.1,.55,2.46,stone);
    b(0,3.02,s*1.28,1.26,.4,.1,stone);
  }
  b(0,vaultDepth,0,1.3,.04,2.52,slate);
}

function memorial({p},s,z,lines,tablet) {
  // As viewed from the aisle, right runs towards +z on the south wall.
  const pt=(d,y,u)=>p(s*(half-d),y,z+s*u);
  const slab=(d,y,w,h,c)=>box(...pt(d/2,y,0),d,h,w,c);
  const top=tablet?.13:.534,ink=tablet?marble:iron;
  const text=(word,y,size,col=ink)=>inscription(word.toUpperCase(),
    (u,v)=>pt(top+.006,y+size*v/9,u*size/10),col);
  surface(67);
  if(tablet) {
    slab(.075,.54,2.29,1.32,slate);
    slab(.092,.59,2.19,1.22,stone);
    slab(top,.617,2.13,1.166,slate);
    text('PAMIĘCI',1.552,.075,0xd4b882);
  } else {
    slab(.625,0,2.55,.18,slate);
    slab(.59,.18,2.48,.125,stone);
    slab(.517,.305,2.39,1.45,slate);
    slab(.604,1.755,2.52,.082,marble);
    slab(.64,1.837,2.58,.068,stone);
    slab(top,.361,2.293,1.337,marble);
    for(const k of sides) {
      box(...pt(top+.003,.42,k*1.083),.007,1.22,.012,bronze);
      box(...pt(top+.003,1.026+k*.608,0),.007,.012,2.17,bronze);
    }
    box(...pt(top+.007,1.32,0),.016,.237,.024,slate);
    box(...pt(top+.008,1.47,0),.017,.024,.157,slate);
  }
  surface(0);
  const y=tablet?1.272:1.087;
  text(lines[0],y,.108);
  text(lines[1],y-.216,.141);
  text(lines[2],y-.437,.116);
  surface(18);
  for(const k of sides) for(const j of sides)
    box(...pt(top+.008,(tablet?1.19:1.03)+j*.503,k*.964),.018,.037,.037,bronze);
}

function fittings({b,p}) {
  surface(67);
  for(const s of sides) b(.78*s,0,-3.65,.24,.92,.43,stone);
  b(0,.83,-3.65,1.85,.11,.49,slate);
  b(0,.94,-3.63,2.2,.095,.73,marble);
  b(0,.58,3.95,1.72,1.83,.1,stone);
  b(0,.643,3.89,1.59,1.71,.04,slate);
  carveShield((u,v,d)=>p(-u*.00083,1.59+v*.00083,3.865-d*.00083));
  surface(0);
  inscription('PAX',(x,y)=>p(-x*.017,.82+y*.016,3.858),marble);
  surface(61);
  b(0,1.035,-3.77,.122,1.396,.104,oak);
  b(0,1.924,-3.77,.88,.121,.103,oak);
  surface(18);
  b(0,1.107,-3.715,.033,1.261,.012,gold);
  b(0,1.968,-3.715,.792,.033,.014,gold);
  for(const s of sides) {
    candle({p},s*.72,1.035,-3.46,.42,true);
    const x=1.88*s,z=2.95;
    surface(18);
    ring(...p(x,0,z),.205,.12,.084,iron,8);
    ring(...p(x,.12,z),.047,.88,.028,bronze,8);
    ring(...p(x,1,z),.044,.092,.146,bronze,10);
    candle({p},x,1.092,z,.45,true);
  }
}

function stair({b,p}) {
  // The stair projects only as far as the stone above. The player uses
  // the same two landings as in the older chapel.
  surface(61);
  const at=(x,t,d=0)=>p(x,t*vaultDepth,-1.13+2.26*t+d);
  for(const s of sides) {
    const a=.45*s,c=.536*s;
    for(const x of [a,c]) quad(at(x,0,-.09),at(x,1,-.09),at(x,1,.09),at(x,0,.09),oak);
    for(const d of [-.09,.09]) quad(at(a,0,d),at(c,0,d),at(c,1,d),at(a,1,d),0x795335);
  }
  for(let i=1;i<15;i++) {
    box(...at(0,i/15),.94,.067,.246,oak);
    box(...at(0,i/15,-.12),.94,.062,.02,0xaa8058);
  }
  surface(18);
  for(const s of sides) {
    for(const t of [.035,.37,.68]) box(...at(s*.49,t),.029,.81,.029,iron);
    const rail=(x,t,d)=>p(x,t*vaultDepth+.81+d,-1.13+2.26*t);
    for(const x of [.47*s,.51*s]) quad(rail(x,.015,-.047),rail(x,.015,.047),rail(x,.71,.047),rail(x,.71,-.047),bronze);
    for(const d of [-.047,.047]) quad(rail(.47*s,.015,d),rail(.51*s,.015,d),rail(.51*s,.71,d),rail(.47*s,.71,d),bronze);
  }
}
export function buildFamilyVault(site) {
  const p=(x,y,z)=>[site.x+x,site.y-vaultDepth+y,site.z+z];
  const frame={p,b:(x,y,z,...args)=>box(...p(x,y,z),...args)};
  masonry(frame);
  for(const [i,s] of sides.entries()) {
    memorial(frame,s,-1.95,tombs[i],false);
    memorial(frame,s,1.95,tablets[i],true);
  }
  fittings(frame);
  stair(frame);
  surface(0);
}
