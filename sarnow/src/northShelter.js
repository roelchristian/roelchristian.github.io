import {benchBoards} from './benchBoards.js';
// Leśna altana. The long side faces the western clearing (+z).
// Keep this independent of estate.js. The ground, weather, map and route
// graph all need the same plan before the exterior is built.
import {box,ring,quad,tri,surface,tint,cross,unit} from './mesh.js';
import {register} from './exteriorDetail.js';
import {gardenSurface} from './gardenYear.js';

export const northShelter={x:-582,z:678,w:7,d:4.5};
const {x:X,z:Z,w,d}=northShelter;
export const northShelterView={label:'Forester’s shelter',slug:'foresters-shelter',
  x:X,z:Z+7,yaw:0,pitch:.055,aliases:'Leśna altana Waldlaube Försterhütte picnic beech glade'};
const timber=0x614331,oak=0x997046,cut=0xc29a64,iron=0x423b33,
  stone=0xb6aa91,pine=0x6b5942,linen=0xf1e4c9,signs=[-1,1],posts=[-3.33,-1.21,1.21,3.33];
const deck=g=>g(X,Z+d/2)+.125;
export function northDeck(x,z,g){
  return Math.abs(x-X)<=w/2&&Math.abs(z-Z)<=d/2?deck(g):null;
}
export function underNorthShelter(x,z){
  return Math.abs(x-X)<3.78&&Math.abs(z-Z)<2.56;
}

const fitting=(kind,x,z,angle,width,depth)=>({kind,x,z,angle,c:Math.cos(angle),s:Math.sin(angle),width,depth});
export const northFittings=[
  fitting('seat',-541,733,-1.36,2.3,.65),fitting('seat',-450,-181,1.22,2.7,.65),
  fitting('seat',-397,98,2.23,1.95,.65),fitting('seat',-116,-278,-.34,2.1,.65),
  fitting('mount',-551,645,.724,1.28,.75),fitting('mount',-440,-293,-.52,1.28,.75),
  fitting('ladder',-202,-326,.32,1.14,1.54)
];
export function northShelterBlocked(x,z,mounted=false){
  if(x> -114||x< -587||z< -328||z>735)return false;
  const a=Math.abs(x-X),v=z-Z,p=mounted?.58:.25;
  if(a<w/2+p&&Math.abs(v)<d/2+p){
    // Continuous back bench, gable seats, trestles and the three open bays.
    if(mounted||a>2.76-p||v< -1.49+p)return true;
    if(a<1.72+p&&Math.abs(v+.91)<.46+p)return true;
    if(Math.abs(v-2.09)<.135+p&&Math.abs(a-1.21)<.135+p)return true;
  }
  for(const f of northFittings){
    const u=x-f.x,b=z-f.z;
    if(Math.abs(u)>2.1||Math.abs(b)>2.1)continue;
    if(Math.abs(f.c*u+f.s*b)<f.width/2+p&&Math.abs(f.c*b-f.s*u)<f.depth/2+p)return true;
  }
  return false;
}

// A square section in the plane of the gable or the eaves.
function brace(a,b,width,col){
  const axis=b.map((t,i)=>t-a[i]),u=unit(cross(axis,[0,1,0])),v=unit(cross(axis,u));
  const end=(p,i,j)=>p.map((t,k)=>t+width*.5*(i*u[k]+j*v[k]));
  for(const s of signs){
    quad(end(a,s,1),end(a,s,-1),end(b,s,-1),end(b,s,1),col);
    quad(end(a,1,s),end(a,-1,s),end(b,-1,s),end(b,1,s),col);
  }
}

function altana(g){
  const y=deck(g),p=(u,h,v)=>[X+u,y+h,Z+v];
  const b=(u,h,v,...rest)=>box(...p(u,h,v),...rest);
  // The back of the clearing falls away. The long joists bear on
  // individual stone pads and the uphill sill is one step off the path.
  surface(16);
  for(const u of posts)for(const s of signs){
    const v=2.09*s,low=g(X+u,Z+v)-y-.24;
    b(u,low,v,.44,-low-.17,.42,stone);
  }
  // Worn paving marks the central bay, flush with the rising approach.
  for(let i=0;i<8;i++){
    const v=2.25+i*.46;
    for(let j=-1;j<2;j++){
      const u=.53*j+.054*Math.sin(i*4+j);
      const at=(a,b)=>[X+a,g(X+a,Z+b)+.041,Z+b];
      const r=.254-.007*((i+j+1)%3);
      quad(at(u-r,v),at(u+r,v+.018),at(u+r-.017,v+.44),at(u-r+.03,v+.436),
        tint(stone,.87+.051*((i+j+1)%4)));
    }
  }
  surface(24);
  b(0,-.155,0,w,.155,d,oak);
  for(const s of signs){
    const v=2.09*s;
    b(0,-.24,v,6.94,.12,.205,timber);
    b(0,2.38,v,7.53,.19,.21,timber);
    for(const u of posts){
      b(u,0,v,.185,2.4,.185,timber);
      if(s>0)brace(p(u,1.89,v),p(u-Math.sign(u)*.58,2.42,v),.104,oak);
    }
    b(s*3.33,0,0,.108,.97,4.18,timber);
    b(s*3.33,.97,0,.206,.09,4.25,oak);
    b(s*3.33,2.34,0,.166,.2,4.48,timber);
    tri(p(s*3.33,2.5,-2.12),p(s*3.33,2.5,2.12),p(s*3.33,4.05,0),oak);
  }
  b(0,0,-2.144,6.68,2.44,.085,0x7e583e);
  // Two continuous roof faces, undersides, barge boards and ridge.
  const slope=t=>4.23-.77*t;
  for(const s of signs){
    const face=(u,t,dy=0)=>p(u,slope(t)+dy,s*t);
    for(const h of [0,-.104])quad(face(-3.94,0,h),face(3.94,0,h),
      face(3.94,2.75,h),face(-3.94,2.75,h),h?0x855d3c:0x534b40);
    b(0,slope(2.75)-.139,s*2.75,7.95,.146,.079,timber);
    for(const u of [-3.94,3.94])brace(face(u,0,-.06),face(u,2.78,-.06),.134,timber);
  }
  b(0,4.18,0,8.04,.138,.208,pine);
  // Back bench, two returns and a pegged table leave an open front aisle.
  b(0,.41,-1.771,6.47,.072,.52,oak);
  b(0,.81,-1.954,6.46,.164,.072,cut);
  for(const u of posts)b(u*.9,0,-1.76,.119,.416,.45,timber);
  for(const s of signs){
    b(s*3.04,.41,.18,.51,.072,3.36,oak);
    for(const v of [-1.17,.28,1.61])b(s*3.04,0,v,.414,.415,.096,timber);
    b(s*1.19,0,-.91,.156,.104,.859,timber);
    b(s*1.19,.098,-.91,.173,.59,.179,timber);
    b(s*1.19,.66,-.91,.145,.088,.83,timber);
  }
  b(0,.245,-.91,2.79,.095,.074,oak);
  b(0,.727,-.91,3.44,.077,.92,cut);
  register(p(0,1.91,0),5.8,()=>{
    surface(24);
    for(let i=-15;i<=15;i++)b(i*.21,.005,-2.085,.033,2.38,.043,timber);
    for(let i=-12;i<=12;i++)b(0,.002,i*.18,6.98,.002,.009,0x624635);
    for(const u of posts){
      b(u,2.38,0,.13,.14,4.3,timber);
      b(u,2.52,0,.129,1.59,.129,oak);
      for(const s of signs){
        brace(p(u,2.51,s*1.44),p(u,3.53,0),.108,timber);
        b(u,.025,2.09*s,.232,.221,.232,oak);
        b(u,.213,2.09*s,.238,.047,.237,iron);
        b(u,2.295,2.09*s,.268,.088,.265,oak);
      }
    }
    for(const s of signs){
      for(let i=1;i<13;i++){
        const t=2.75*i/13;
        b(0,slope(t)-.009,t*s,7.84,.039,.047,tint(pine,.75+i%3*.09));
      }
      for(let i=-5;i<=5;i++)brace(p(.65*i,4.09,0),p(.65*i,slope(2.69)-.142,2.69*s),.081,oak);
      for(const v of [-1.72,-.91,0,.91,1.72]){
        b(s*3.26,.047,v,.067,.916,.08,oak);
        b(s*3.185,.826,v,.107,.05,.05,iron);
      }
      b(s*1.33,.224,-.91,.046,.156,.12,timber);
      b(s*3.33,2.51,0,.205,1.62,.204,timber);
    }
    for(const v of [-1.142,-.91,-.678])b(0,.804,v,3.4,.002,.008,timber);
    // Luncheon linen and a hamper are only set out on dry garden days.
    gardenSurface(24,'reading');
    b(.65,.807,-.91,1.71,.011,.88,linen);
    for(const u of [.027,1.274])b(u,.819,-.91,.029,.002,.879,0x944635);
    for(const u of [.26,.69,1.105]){
      ring(...p(u,.82,-1.03),.113,.023,.135,linen,12);
      ring(...p(u,.844,-1.03),.098,.003,.105,0x446378,12);
      ring(...p(u,.848,-1.03),.093,.002,.093,linen,12);
      ring(...p(u,.82,-.691),.041,.088,.049,0xc0cfc8,9);
    }
    b(-1.072,.807,-.94,.6,.306,.397,0xb98748);
    b(-1.072,1.113,-.94,.615,.047,.422,cut);
    for(const u of [-1.26,-.874])b(u,.807,-.94,.047,.356,.431,timber);
    for(const v of [-1.08,-.8])b(-1.072,1.16,v,.031,.112,.04,oak);
    b(-1.072,1.27,-.94,.038,.031,.317,oak);
  },()=>{
    surface(24);
    // Staggered splits in the exposed ends of the shingle courses.
    for(const s of signs)for(let i=1;i<=13;i++){
      const t=2.75*i/13;
      const q=(u,v)=>p(u,slope(v)+.009,s*v);
      for(let j=-11;j<=11;j++){
        const u=j*.334+(i%2)*.167;
        quad(q(u,t-.17),q(u+.012,t-.17),q(u+.012,t),q(u,t),0x37332c);
      }
    }
    for(const u of posts)for(const h of [2.02,2.464])b(u,h,2.195,.033,.032,.053,cut);
  });
}

function verge(f,g){
  const {x,z,c,s,angle,kind,width}=f,y=g(x,z);
  const p=(u,h,v)=>[x+u*c-v*s,y+h,z+u*s+v*c];
  const b=(u,h,v,w,r,d,col)=>box(...p(u,h,v),w,r,d,col,angle);
  const foot=(u,v)=>{const [a,,t]=p(u,0,v);return g(a,t)-y-.18;};
  if(kind==='mount'){
    surface(16);
    for(let i=-1;i<=1;i++){
      const u=i*.41,top=.176*(i+2),base=foot(u,0)-.14;
      b(u,base,0,.414,top-base,.694,stone);
      b(u,top-.035,0,.429,.041,.741,0xd1c7b2);
    }
    return;
  }
  surface(24);
  if(kind==='ladder'){
    // Free-standing orchard tripod with a single folding rear leg.
    for(const a of signs)brace(p(a*.518,foot(a*.518,-.65),-.65),p(a*.143,3.04,.14),.072,oak);
    brace(p(0,foot(0,.71),.71),p(0,2.93,.14),.079,timber);
    b(0,2.93,.122,.435,.051,.096,iron);
    for(let i=1;i<11;i++)b(0,i*.27,-.65+i*.07,1.048-i*.065,.048,.091,cut);
    register(p(0,.32,0),1.3,()=>{
      gardenSurface(24,'harvestTray');
      b(.211,.018,-.024,.518,.218,.384,oak);
      for(const v of [-.224,.174])b(.211,.189,v,.552,.061,.034,cut);
      for(let i=0;i<4;i++)for(let j=0;j<3;j++)
        ring(...p(.03+.115*i,.225,-.137+.109*j),.053,.067,.037,(i+j)%3?0x9d4331:0xabb253,6);
    });
    return;
  }
  const span=width/2-.17;
  for(const u of [-span,span]){
    for(const v of [-.19,.19]){
      const low=foot(u,v);b(u,low,v,.086,(v>0?.98:.409)-low,.081,timber);
    }
    b(u,.34,0,.097,.069,.527,timber);
  }
  const board=benchBoards(p,span,iron);
  for(const i of [-1,0,1])board(.462,i*.15,width,.144,.053,tint(oak,1+i*.05));
  board(.844,.108,width,.172,.052,oak,-1);
  register(p(0,.51,0),1.66,()=>{
    surface(24);
    b(0,.93,.182,width+.055,.075,.077,timber);
    b(0,.173,.188,width-.24,.065,.058,timber);
    for(const u of [-span,span]){
      b(u,.462,-.19,.056,.213,.057,timber);
      b(u,.669,0,.078,.042,.463,oak);
    }
  });
}

// A light fall of branches and the cuts of the last thinning lie low
// against the leaf mould, well away from the carriage and walking lines.
function thinning(g){
  for(const [x,z,angle] of [[-603,654,.3],[-551,783,1.23],[-644,824,-.8],[-518,910,-.4]]){
    const c=Math.cos(angle),s=Math.sin(angle);
    const local=(u,v,h)=>{
      const a=x+u*c-v*s,b=z+u*s+v*c;
      return [a,g(a,b)+h,b];
    };
    register(local(0,0,0),4.3,()=>{
      surface(24);
      const [a,y,b]=local(-2.3,-1,0);
      ring(a,y-.24,b,.36,.43,.235,0x5a503b,9);
      ring(a,y+.19,b,.207,.006,.197,0xb79864,9);
      ring(a,y+.196,b,.126,.004,.118,oak,8);
      brace(local(-3,0,.035),local(.23,.14,.063),.15,0x5f5242);
      brace(local(.16,.14,.058),local(3.21,-.32,.036),.109,0x716146);
      for(const j of [-1,1]){
        brace(local(.18,.14,.056),local(1.46,j*1.4,.029),.068,pine);
        brace(local(1.46,j*1.4,.029),local(2.13,j*1.52,.018),.036,timber);
      }
    });
  }
}

function hay(g){
  // Stagger the cuts in the field above the turn. Neither the swaths nor
  // the temporary loose hay are permanent obstructions in the meadow.
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const x=-402+9*j+i*1.11,z=-276+i*4.24+.61*Math.sin(j*2+i);
    gardenSurface(24,'swath'+i);
    for(let side=-1;side<=1;side+=2){
      const p=(dx,dz,h)=>[x+dx,g(x+dx,z+dz)+h,z+dz];
      quad(p(-3.4,0,.31),p(3.4,0,.26),p(3.4,side*.65,.028),p(-3.4,side*.68,.036),0xc2ae62);
    }
    const y=g(x,z);
    gardenSurface(24,'cock'+i);
    ring(x,y-.21,z,.93,.67,.85,0x9e8449,7,1.12,false);
    ring(x,y+.46,z,.85,.86,.13,0xc1a85c,7,1.12);
  }
}

export function buildNorthShelter(terrain){
  altana(terrain);
  for(const f of northFittings)verge(f,terrain);
  hay(terrain);
  thinning(terrain);
  surface(0);
}
