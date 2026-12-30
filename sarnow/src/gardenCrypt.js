// Older family vault beneath the sanctuary. The stone is lifted from
// the chapel side. The stair and its well belong to the lower mesh.
import {box,quad,ring,surface,tint,TAU} from './mesh.js';
import {bronze,candle,gold} from './fittings.js';
import {carveShield} from './sarnRelief.js';

export const cryptFloor=18.7;
export const cryptWalls=[
  [78.25,24.85,78.6,30.35],[83.4,24.85,83.75,30.35],
  [78.6,24.85,83.4,25.2],[78.6,30,83.4,30.35]
];
export const cryptFurniture=[
  [78.6,25.36,78.93,29.84], [83.07,25.36,83.4,27.52], // ledger stones
  [80,25.2,82,25.82], [82.49,27.68,83.4,28.72] // candle shelf and stair
];
export function canWalkCrypt(x,z) {
  const r=.22;
  return x>=78.6+r && x<=83.4-r && z>=25.2+r && z<=30-r &&
    !cryptFurniture.some(([a,b,c,d])=>x>a-r && x<c+r && z>b-r && z<d+r);
}

const slate=0x414444, iron=0x342f2b, stone=0xb29775, bone=0xe7d4b1;
const p=(x,y,z)=>[x,cryptFloor+y,z];
const b=(x,y,z,w,h,d,c)=>box(...p(x,y,z),w,h,d,c);
const signs=[-1,1];

// Short lapidary inscriptions. No personal names or dates are assumed.
const capitals={
  D:[[0,0,0,10,4,10,7,7,7,3,4,0,0,0]],
  O:[[2,0,0,2,0,8,2,10,5,10,7,8,7,2,5,0,2,0]],
  M:[[0,0,0,10,3.5,4,7,10,7,0]],
  P:[[0,0,0,10,5,10,7,8,7,6,5,4,0,4]],
  A:[[0,0,3.5,10,7,0],[1,3,6,3]],
  X:[[0,0,7,10],[7,0,0,10]],
  V:[[0,10,3.5,0,7,10]],
  I:[[3.5,0,3.5,10],[1,0,6,0],[1,10,6,10]],
  R:[[0,0,0,10,5,10,7,8,7,6,5,4,0,4],[3,4,7,0]]
};
function inscription(word,height,at,col) {
  const scale=height/10;
  [...word].forEach((letter,i)=>{
    const pt=(x,y)=>at((x-3.5+12*(i-(word.length-1)/2))*scale,y*scale);
    for(const path of capitals[letter]) for(let j=0;j<path.length-2;j+=2) {
      const [x,y,u,v]=path.slice(j,j+4),f=.6/Math.hypot(u-x,v-y),a=f*(v-y),d=f*(x-u);
      quad(pt(x+a,y+d),pt(x-a,y-d),pt(u-a,v-d),pt(u+a,v+d),col);
    }
  });
}

export function buildChapelMemorials() {
  // The empty north bay beside the sacristy and its counterpart on
  // the sanctuary side of the rail, clear of the south window.
  for(const [side,z,word] of [[-1,30.35,'DOM'],[1,28.15,'RIP']]) {
    const pt=(d,y,u)=>[81+side*(3.45-d),22+y,z+side*u];
    const slab=(d,y,w,h,c)=>box(...pt(d/2,y,0),d,h,w,c);
    surface(67);
    slab(.067,1.01,1.04,1.46,slate);
    slab(.085,1.08,.9,1.32,bone);
    slab(.096,1.115,.83,1.25,side<0?0x394945:0x673d35);
    for(const y of [.93,2.47]) slab(.151,y,1.14,.08,stone);
    for(const k of signs) {
      box(...pt(.074,.74,k*.335),.147,.19,.127,bone);
      box(...pt(.102,1.17,k*.345),.024,1.14,.015,bronze);
    }
    surface(18);
    box(...pt(.109,1.78,0),.024,.43,.041,gold);
    box(...pt(.111,2.047,0),.027,.039,.28,gold);
    inscription(word,.129,(u,y)=>pt(.101,1.47+y,u),bone);
    box(...pt(.103,1.331,0),.016,.016,.369,bronze);
  }
  // Two recessed bronze lifting rings in the otherwise flush stone.
  surface(67);
  box(83.3,22.14,28.2,1.52,.004,1.01,slate);
  box(83.3,22.144,28.2,1.47,.004,.96,0xc3b397);
  surface(18);
  box(83.3,22.148,28.2,.038,.002,.54,bronze);
  box(83.3,22.148,28.1,.33,.003,.037,bronze);
  for(const k of signs) {
    const x=83.3+k*.52;
    ring(x,22.148,28.2,.104,.002,.104,slate,16);
    const at=(i,r)=>[x+r*Math.cos(i*TAU/16),22.153,28.2+r*Math.sin(i*TAU/16)];
    for(let i=0;i<16;i++) quad(at(i,.058),at(i,.079),at(i+1,.079),at(i+1,.058),gold);
    box(x,22.151,28.13,.04,.017,.071,bronze);
  }
  surface(0);
}

function shell() {
  surface(16);
  b(81,-.09,27.6,4.84,.084,4.84,0x554e43);
  for(let i=0;i<8;i++) for(let j=0;j<8;j++) {
    const x=78.9+i*.6,z=25.5+j*.6;
    const value=.74+.032*((17*i+13*j)%5)+.29/Math.hypot(81-x,25-z);
    b(x,-.009,z,.591,.009,.591,tint(0xa28d76,value));
  }
  surface(37);
  for(const [x,z,X,Z] of cryptWalls)
    b((x+X)/2,0,(z+Z)/2,X-x,X-x>Z-z?2.99:2.04,Z-z,0x91684e);
  // Shallow segmental barrel, pierced on the south by the stair well.
  const crown=x=>2.94-.16*(x-81)**2;
  const edge=(x,z,h=0)=>p(x,crown(x)+h,z);
  surface(30);
  for(let i=0;i<24;i++) {
    const a=78.6+i*.2,d=a+.2;
    const colour=tint(0xbca685,.70+.29*Math.sin((i+.5)*Math.PI/24));
    for(const [z,Z] of i<20?[[25.2,30]]:[[25.2,27.68],[28.72,30]])
      quad(edge(a,z),edge(d,z),edge(d,Z),edge(a,Z),colour);
    for(const z of [25.42,27.5,29.78]) {
      const u=z-.102,v=z+.102;
      quad(edge(a,u,-.09),edge(d,u,-.09),edge(d,v,-.09),edge(a,v,-.09),
        i%2?stone:0xa98c6c);
      for(const t of [u,v]) quad(edge(a,t),edge(d,t),edge(d,t,-.09),edge(a,t,-.09),0x705844);
    }
  }
  surface(16);
  for(const x of [78.66,83.34]) for(const z of [25.42,27.5,29.78]) {
    b(x,0,z,.12,2.03,.2,stone);
    b(x,1.85,z,.24,.084,.31,bone);
  }
}

// Long wall tombs with a dark joint behind each sealed slab.
function loculi(side,z,numbers) {
  const pt=(d,y,v)=>p(81+side*(2.4-d),y,z+side*v);
  const slab=(d,y,h,w,c)=>box(...pt(d/2,y,0),d,h,w,c);
  surface(16);
  slab(.31,0,.17,2.06,stone);
  slab(.24,.17,1.435,1.966,iron);
  slab(.33,1.605,.112,2.05,stone);
  for(const [i,y] of [.2,.915].entries()) {
    surface(67);
    slab(.278,y,.659,1.902,y>.5?0xb4a187:0x9d9181);
    slab(.284,y+.059,.541,1.785,slate);
    slab(.29,y+.077,.505,1.749,y>.5?0xdbc7a6:0xc9b698);
    for(const k of signs) {
      box(...pt(.296,y+.225,k*.59),.019,.21,.022,iron);
      box(...pt(.297,y+.358,k*.59),.02,.023,.131,iron);
    }
    inscription('RIP',.103,(u,h)=>pt(.294,y+.319+h,u),iron);
    inscription(numbers[i],.071,(u,h)=>pt(.294,y+.193+h,u),0x72482b);
    for(const k of signs) for(const j of signs)
      box(...pt(.297,y+.317+k*.189,j*.811),.017,.029,.029,bronze);
  }
}

function devotion() {
  surface(16);
  for(const k of signs) b(81+k*.69,0,25.47,.213,.834,.442,stone);
  b(81,.834,25.48,1.9,.132,.56,stone);
  b(81,.966,25.51,2,.057,.62,bone);
  b(81,.75,25.48,1.79,.084,.485,0x866b53);
  surface(61);
  b(81,1.023,25.35,.121,1.283,.122,0x56321d);
  b(81,1.813,25.35,.854,.122,.12,0x56321d);
  surface(18);
  b(81,1.084,25.416,.043,1.158,.019,gold);
  b(81,1.854,25.416,.754,.043,.019,gold);
  for(const k of signs) candle({p},81+k*.65,1.023,25.62,.4,true);
  surface(16);
  b(81,.78,29.95,1.37,1.68,.11,stone);
  b(81,.834,29.894,1.26,1.572,.034,slate);
  carveShield((u,v,d)=>p(81-u*.00076,1.808+v*.00076,29.877-d*.00076));
  inscription('PAX',.147,(u,h)=>p(81-u,1.014+h,29.87),bone);
}

function stair() {
  surface(37);
  for(const z of [27.625,28.775]) b(83,1.96,z,.8,1.416,.11,0x82573f);
  b(82.55,2.515,28.2,.1,.861,1.04,0x82573f);
  b(83.457,1.98,28.2,.12,1.396,1.04,0x82573f);
  surface(16);
  b(83,3.376,28.2,.81,.06,1.06,0x726252);
  // A short, steep timber stair confined by the lifting aperture.
  surface(61);
  const at=(t,z,offset=0)=>p(82.59+.735*t+offset,t*3.376,z);
  for(const z of [27.803,28.597]) {
    for(const d of [-.068,.068])
      quad(at(0,z+d,-.087),at(1,z+d,-.087),at(1,z+d,.074),at(0,z+d,.074),0x674933);
    for(const h of [-.087,.074])
      quad(at(0,z-.068,h),at(1,z-.068,h),at(1,z+.068,h),at(0,z+.068,h),0x795437);
  }
  for(let i=1;i<13;i++) box(...at(i/13,28.2),.181,.055,.745,0x916744);
  surface(18);
  b(83.21,1.924,27.49,.392,.038,.044,iron);
  for(const [y,h,r,R] of [[1.557,.047,.079,.124],[1.827,.09,.131,.053]])
    ring(...p(83.1,y,27.49),r,h,R,bronze,6);
  surface(62);
  ring(...p(83.1,1.604,27.49),.102,.223,.109,0xffbf61,6);
  surface(0);
  for(const k of signs) b(83.1,1.601,27.49+.098*k,.022,.23,.023,iron);
}

export function buildCrypt() {
  shell();
  loculi(-1,26.46,['II','I']);
  loculi(-1,28.64,['IV','III']);
  loculi(1,26.46,['VI','V']);
  devotion();
  stair();
  surface(0);
}
