// Kaplica grobowa Sarnowskich. The sill is the datum. The old garden
// chapel has its own vault. No individual death dates are assumed here.
import {box,quad,tri,ring,surface,TAU,tint} from './mesh.js';
import {carveShield,carveBasRelief,paintedArms} from './sarnRelief.js';
import {candle,rosette,cross,shaft,gold,bronze,walnut,ebony,ivory} from './fittings.js';

const sides=[-1,1], stone=0xe1cfaf, ash=0xb6a892, iron=0x303539, porphyry=0x733d39;
const slate=0x3b4748, vault=0x475c6d, bays=[-2.64,0,2.64];
const half=2.56, end=4.06, spring=4.14;
export const funeralWalls=[
  [-3,-4.5,3,-end],[-3,-end,-half,end],[half,-end,3,end],[-3,end,3,4.5]
];
export const funeralFurniture=[
  [-1.72,-end,1.72,-2.61],                 // two altar steps
  ...sides.map(s=>[1.5*s-.41,-.89,1.5*s+.41,-.1]),
  [1.47,3.47,1.99,3.99]                  // stoup
];
export function canWalkFunerary(x,z,site) {
  x-=site.x;
  z-=site.z;
  const r=.24;
  return Math.abs(x)<half-r && Math.abs(z)<end-r &&
    !funeralFurniture.some(([l,a,h,b])=>x>l-r && x<h+r && z>a-r && z<b+r);
}

function frame(site) {
  const p=(x,y,z)=>[site.x+x,site.y+y,site.z+z];
  const b=(x,y,z,...args)=>box(...p(x,y,z),...args);
  return {p,b};
}

// All the inscriptions are made of the same short, chisel-width strokes,
// so they remain legible in the untextured renderer as well.
const letters={
  A:[[0,0,3,9,6,0],[1,3,5,3]], C:[[6,8,5,9,2,9,0,7,0,2,2,0,5,0,6,1]],
  E:[[6,9,0,9,0,0,6,0],[0,4.5,5,4.5]], I:[[1,9,5,9],[3,9,3,0],[1,0,5,0]],
  N:[[0,0,0,9,6,0,6,9]], O:[[2,0,0,2,0,7,2,9,4,9,6,7,6,2,4,0,2,0]],
  P:[[0,0,0,9,4,9,6,7,6,6,4,4,0,4]], R:[[0,0,0,9,4,9,6,7,6,6,4,4,0,4],[3,4,6,0]],
  S:[[6,8,5,9,2,9,0,7,1,5.5,5,3.5,6,2,4,0,1,0,0,1]], T:[[0,9,6,9],[3,9,3,0]],
  U:[[0,9,0,2,2,0,4,0,6,2,6,9]], W:[[0,9,1.5,0,3,6,4.5,0,6,9]], Y:[[0,9,3,5,6,9],[3,5,3,0]]
};
letters.Q=[...letters.O,[3,2,7,-1]];
Object.assign(letters,{
  D:[[0,0,0,9,3,9,6,6,6,3,3,0,0,0]], F:[[0,0,0,9,6,9],[0,5,5,5]],
  K:[[0,0,0,9],[0,3,6,9],[2,5,6,0]], L:[[0,9,0,0,6,0]],
  X:[[0,0,6,9],[0,9,6,0]], M:[[0,0,0,9,3,3,6,9,6,0]], Z:[[0,9,6,9,0,0,6,0]],
  '–':[[0,4.5,6,4.5]], 0:letters.O, 1:[[1,7,3,9,3,0],[1,0,5,0]],
  2:[[0,7,2,9,4,9,6,7,6,6,0,0,6,0]],
  3:[[0,8,2,9,4,9,6,7,4,5,2,5],[4,5,6,3,6,2,4,0,2,0,0,1]],
  4:[[5,0,5,9,0,3,6,3]], 5:[[6,9,0,9,0,5,4,5,6,3,6,2,4,0,1,0,0,1]],
  6:[[5,9,3,9,0,6,0,2,2,0,4,0,6,2,6,3,4,5,2,5,0,3]], 7:[[0,9,6,9,2,0]],
  8:[[2,5,0,7,2,9,4,9,6,7,4,5,2,5,0,3,0,2,2,0,4,0,6,2,6,3,4,5]],
  9:[[1,0,3,0,6,3,6,7,4,9,2,9,0,7,0,6,2,4,4,4,6,6]]
});
letters.Ł=[...letters.L,[-1,3,4,6]];
letters.Ę=[...letters.E,[5,0,4,-1,5,-2,6,-2]];
export function inscription(text,point,col) {
  [...text].forEach((c,i)=>{
    const left=(i-(text.length-1)/2)*9-3;
    if(c===' ') return;
    for(const path of letters[c]) for(let j=2;j<path.length;j+=2) {
      const x=left+path[j-2], y=path[j-1], X=left+path[j], Y=path[j+1];
      const f=.48/Math.hypot(X-x,Y-y), u=(X-x)*f,v=(Y-y)*f;
      quad(point(x-v,y+u),point(x+v,y-u),point(X+v,Y-u),point(X-v,Y+u),col);
    }
  });
}

// A round head with separate orders, seen from either side of the wall.
function arch(point,y,r,R,col,n=16) {
  const at=(i,a)=>point(a*Math.cos(i*Math.PI/n),y+a*Math.sin(i*Math.PI/n));
  for(let i=0;i<n;i++) {
    if(r) quad(at(i,r),at(i,R),at(i+1,R),at(i+1,r),col);
    else tri(point(0,y),at(i,R),at(i+1,R),col);
  }
}
function light({p,b},s,z,inside) {
  const x=d=>s*(inside?half-d:3+d);
  const pt=d=>(u,y)=>p(x(d),y,z+u);
  const sill=1.63,head=3.16,r=.45;
  surface(16);
  arch(pt(.046),head,r,.62,stone);
  arch(pt(.059),head,.53,.55,ash);
  for(const k of sides) b(x(.043),sill,z+k*.535,.104,head-sill,.17,stone);
  b(x(.083),sill-.12,z,.205,.12,1.36,ash);
  b(x(.111),sill-.048,z,.228,.048,1.38,stone);
  const pane=pt(.035);
  surface(inside?41:31);
  quad(pane(-r,sill),pane(r,sill),pane(r,head),pane(-r,head),0x507078);
  arch(pane,head,0,r,0x678388);
  surface(0);
  const fillet=pt(.057);
  arch(fillet,head,.385,.44,porphyry);
  for(const k of sides) b(x(.059),sill,z+k*.412,.022,head-sill,.058,porphyry);
  b(x(.085),sill,z,.032,head-sill+r,.04,iron);
  for(const h of [sill+.51,sill+1.02,head]) b(x(.081),h,z,.033,.032,.9,iron);
  const glass=pt(.109);
  for(const k of sides) for(let i=0;i<3;i++) {
    const u=k*.2,y=sill+.27+i*.51;
    quad(glass(u-.084,y),glass(u,y+.16),glass(u+.084,y),glass(u,y-.16),
      i===1?0x9a3937:0x45728c);
  }
}

function portal({p,b},inside) {
  const z=d=>inside?end-d:4.5+d;
  const plane=d=>(u,y)=>p(u,y,z(d));
  const jamb=inside?stone:marble, reveal=inside?ash:grey;
  surface(16);
  for(const [r,R,d,col] of [[.81,1.14,.051,jamb],[1.09,1.15,.07,reveal],[.85,.91,.08,reveal],[.814,.85,.09,ivory]]) {
    arch(plane(d),2.35,r,R,col);
  }
  if(!inside) {
    // Radial joints follow the arch. The keystone projects by two centimetres.
    for(let i=0;i<17;i++) {
      const at=(a,r)=>p(r*Math.cos(a),2.35+r*Math.sin(a),z(i===8?.089:.062));
      const a=Math.PI*i/17+.004,b=Math.PI*(i+1)/17-.004;
      quad(at(a,.916),at(a,1.09),at(b,1.09),at(b,.916),i===8?marble:tint(jamb,.92+.025*(i%3)));
    }
    surface(67);
  }
  for(const s of sides) {
    b(.98*s,0,z(.052),.33,2.35,.133,jamb);
    for(const y of [0,2.18]) b(.98*s,y,z(.107),.435,.17,.235,reveal);
    ring(...p(.976*s,.17,z(.135)),.105,2.01,.105,jamb,10);
  }
  surface(inside?41:31);
  arch(plane(.046),2.35,0,.82,0x51636a);
  surface(0);
  const spoke=plane(.063);
  for(let j=1;j<10;j++) {
    const a=j*Math.PI/10;
    tri(spoke(0,2.325),spoke(.82*Math.cos(a-.025),2.35+.82*Math.sin(a-.025)),
      spoke(.82*Math.cos(a+.025),2.35+.82*Math.sin(a+.025)),iron);
  }
  arch(plane(.067),2.35,.49,.524,iron);
  arch(plane(.07),2.35,0,.164,bronze);
  surface(61);
  b(0,0,z(.037),1.64,2.37,.096,ebony);
  b(0,2.32,z(.078),1.7,.084,.13,iron);
  for(const s of sides) {
    for(const [y,h] of [[.13,.62],[.855,1.324]]) {
      b(s*.407,y,z(.083),.685,h,.065,walnut);
      b(s*.407,y+.049,z(.12),.585,h-.098,.037,ebony);
    }
    for(const y of [.24,1.98]) b(s*.566,y,z(.146),.523,.058,.032,iron);
    b(s*.113,.875,z(.151),.082,.257,.057,bronze);
    b(s*.113,1.017,z(.19),.059,.052,.11,inside?gold:bronze);
  }
  surface(0);
}

// Fine-jointed limestone ashlar, with pale marble reserved for the cut work.
// The arrises, bed joints and incised name also read in the software view.
const marble=0xf1ecdf,grey=0xbcb7ab,limestone=0xe1d9c7;
function courses({p},side,flank) {
  const face=(u,y)=>flank?p(side*3.008,y,u):p(u,y,side*4.508);
  const span=flank?4.5:3;
  const block=flank?1.32:1.49;
  surface(16);
  for(let j=0;j<7;j++) {
    const low=.584+j*.47, high=low+.46;
    for(let i=-4;i<4;i++) {
      const u=(i+.5*(j%2))*block;
      const left=Math.max(-span,u+.006),right=Math.min(span,u+block-.006);
      if(right<=left) continue;
      const shade=.971+.022*Math.cos(17*i+8*j+side);
      quad(face(left,low),face(right,low),face(right,high),face(left,high),tint(limestone,shade));
    }
  }
}

export function buildFuneraryExterior(site) {
  const f=frame(site),{p,b}=f;
  surface(13);
  b(0,-1.6,0,6.18,1.6,9.17,0xb6b2a7);
  surface(16);
  for(let i=0;i<3;i++) {
    const reach=Math.min(1.18,(3-i)*.395);
    b(0,-.79,4.5+reach/2-.01,3.11-i*.295,.52+i*.135,reach+.02,0xd8d3c7);
  }
  b(0,0,0,6,4.24,9,0xb5ae9f);
  for(const s of sides) {
    courses(f,s,true);
    courses(f,s,false);
    for(const [h,t,w,c] of [[0,.446,.119,grey],[.446,.044,.135,0x9c988f],[.49,.094,.171,marble],
      [3.87,.063,.114,grey],[3.933,.077,.137,marble],[4.01,.066,.126,0x958f83],
      [4.076,.122,.224,marble],[4.198,.052,.241,limestone]]) {
      b(s*(3+w/2-.002),h,0,w,t,9,c);
      if(h>=3.87 || s===-1) b(0,h,s*(4.5+w/2-.002),6+2*w,t,w,c);
      else for(const k of sides) b(k*2.07,h,4.5+w/2-.002,1.86,t,w,c);
    }
    // A plain order turns each corner, with two narrower piers between windows.
    for(const z of [-4.32,-1.32,1.32,4.32]) {
      const corner=Math.abs(z)>4, width=corner?.476:.318;
      const x=s*(corner?2.869:3.019);
      surface(67);
      b(x,.584,z,corner?.486:.174,3.286,width,marble);
      surface(16);
      for(const [h,t,extra,col] of [[.584,.116,.057,limestone],[.70,.046,.03,grey],
        [3.649,.045,.021,grey],[3.694,.116,.039,limestone],[3.81,.06,.076,marble]])
        b(x,h,z,(corner?.486:.174)+extra*2,t,width+extra*2,col);
    }
    for(const z of bays) light(f,s,z,false);
    surface(16);
    tri(p(-3.2,4.23,s*4.5),p(3.2,4.23,s*4.5),p(0,6.49,s*4.5),0xccc5b5);
    surface(11);
    quad(p(0,6.49,-4.75),p(3.24*s,4.2,-4.75),p(3.24*s,4.2,4.75),p(0,6.49,4.75),slate);
    surface(16);
    for(const k of sides) {
      const at=(t,h,d)=>p(s*t,6.49-.707*t+h,k*(4.5+d));
      for(const [lo,hi,d,col] of [[-.075,0,.255,limestone],[-.186,-.075,.224,marble],[-.23,-.186,.124,grey]]) {
        const t=3.24+lo/.707;
        quad(at(0,hi,d),at(t,hi,d),at(t,lo,d),at(0,lo,d),col);
        quad(at(0,lo,d),at(t,lo,d),at(t,lo,-.005),at(0,lo,-.005),grey);
      }
    }
  }
  surface(67);
  b(0,6.35,4.55,.393,.237,.393,marble);
  b(0,6.58,4.55,.132,1.126,.132,marble);
  b(0,7.28,4.55,.74,.131,.132,marble);
  portal(f,false);
  // The name is cut into the frieze, with no gilding or applied plaque.
  surface(16);
  b(0,3.527,4.557,5.32,.343,.127,marble);
  b(0,3.496,4.563,5.34,.031,.146,grey);
  surface(0);
  inscription('SARNOWSCY',(x,y)=>p(.024*x,3.60+.022*y,4.624),0x4c4943);
  carveBasRelief((u,v,d)=>p(.00088*u,5.15+.00088*v,4.5+.0024*d),marble);
  surface(0);
}

function barrel({p,b}) {
  // Little gilded stars follow the curve of each of the three blue bays.
  const count=24;
  const at=(i,z,d=0)=>p((half-d)*Math.cos(i*Math.PI/count),
    spring+(1.24-d)*Math.sin(i*Math.PI/count),z);
  for(let i=0;i<count;i++) {
    const strip=(z,Z,d,c)=>quad(at(i,z,d),at(i+1,z,d),at(i+1,Z,d),at(i,Z,d),c);
    strip(-end,end,0,tint(vault,.76+.24*Math.sin((i+.5)*Math.PI/count)));
    for(const s of sides) tri(p(0,spring,s*end),at(i,s*end),at(i+1,s*end),stone);
    for(const z of [-3.96,-1.32,1.32,3.96]) {
      strip(z-.095,z+.095,.067,stone);
      strip(z-.017,z+.017,.073,bronze);
      for(const s of sides) {
        const Z=z+s*.095;
        quad(at(i,Z),at(i,Z,.067),at(i+1,Z,.067),at(i+1,Z),ash);
      }
    }
  }
  surface(18);
  for(const z of bays) for(let j=-1;j<=1;j++) {
    const Z=z+.767*j;
    for(let i=2+Math.abs(j);i<count;i+=2) {
      const u=.082/Math.hypot(.33*Math.sin(i*Math.PI/count),.16*Math.cos(i*Math.PI/count));
      for(const s of sides) {
        tri(at(i+s*u,Z,.012),at(i,Z-.017,.012),at(i,Z+.017,.012),gold);
        tri(at(i,Z+s*.096,.012),at(i-u*.19,Z,.012),at(i+u*.19,Z,.012),gold);
      }
    }
  }
  surface(16);
  for(const s of sides) for(const z of [-3.96,-1.32,1.32,3.96]) {
    b(s*2.501,0,z,.133,spring,.194,stone);
    b(s*2.472,3.841,z,.199,.168,.344,ash);
    b(s*2.452,4.009,z,.23,.126,.4,ivory);
  }
  surface(0);
}

function ledger({p,b}) {
  surface(67);
  b(0,0,0,1.38,.005,2.61,iron);
  b(0,.005,0,1.34,.009,2.56,slate);
  surface(18);
  for(const s of sides) {
    b(.606*s,.014,0,.009,.003,2.44,bronze);
    b(0,.014,s*1.215,1.217,.003,.009,bronze);
    for(const t of sides) {
      // Four recessed lifting rings lying flat on the cover.
      const x=s*.475,z=t*1.065;
      ring(...p(x,.014,z),.099,.002,.099,iron,16);
      const at=(i,r)=>p(x+r*Math.cos(TAU*i/16),.021,z+r*Math.sin(TAU*i/16));
      for(let i=0;i<16;i++) quad(at(i,.057),at(i,.073),at(i+1,.073),at(i+1,.057),bronze);
      b(x,.016,z-t*.066,.06,.02,.029,gold);
    }
  }
  b(0,.015,-.53,.043,.006,.852,gold);
  b(0,.015,-.677,.537,.007,.048,gold);
  inscription('REQUIESCANT',(u,v)=>p(u*.0108,.019,.304-v*.012),gold);
  inscription('IN PACE',(u,v)=>p(u*.0108,.019,.532-v*.012),gold);
  surface(0);
}

function prayerDesk({p,b},s) {
  const x=s*1.5;
  surface(61);
  for(const k of sides) {
    b(x+k*.347,0,-.5,.077,.098,.78,ebony);
    b(x+k*.347,.098,-.738,.067,.706,.116,walnut);
  }
  b(x,.088,-.296,.777,.057,.33,walnut);
  b(x,.286,-.739,.666,.437,.065,ebony);
  b(x,.342,-.697,.561,.331,.029,walnut);
  b(x,.804,-.751,.82,.055,.277,walnut);
  surface(0);
  b(x,.145,-.292,.756,.063,.298,porphyry);
  b(x,.859,-.739,.743,.019,.202,porphyry);
  if(s>0) return;
  // A ribbon hangs out of the little book left on the prie-dieu.
  b(x-.08,.878,-.731,.111,.032,.167,iron);
  b(x-.074,.882,-.725,.108,.022,.164,ivory);
  b(x-.08,.909,-.731,.112,.006,.17,iron);
  b(x-.08,.916,-.731,.009,.002,.094,gold);
  b(x-.08,.916,-.75,.052,.002,.009,gold);
  b(x-.053,.894,-.614,.009,.003,.077,porphyry);
  b(x-.053,.741,-.575,.009,.155,.003,porphyry);
}

// The last tile, after the fourteen Stations, is the Resurrection.
export const altarpiece={width:1.472,height:2.02,sill:2.123,left:205,top:168,right:254,bottom:254};
function resurrection(p) {
  const {width,height,sill,left,top,right,bottom}=altarpiece;
  const at=(x,t)=>p((x-.5)*width,sill+(1-t)*height,-3.794);
  const uv=(x,t)=>((x?right:left)<<16)|((t?bottom:top)<<8);
  surface(64);
  tri(at(0,0),at(0,1),at(1,1),uv(0,0),uv(0,1),uv(1,1));
  tri(at(0,0),at(1,1),at(1,0),uv(0,0),uv(1,1),uv(1,0));
  surface(0);
}

function altar({p,b}) {
  const f={p:(u,y,v)=>p(v,y,-u),block:(u,y,v,d,h,w,c)=>b(v,y,-u,w,h,d,c)};
  surface(67);
  b(0,0,-3.335,3.44,.125,1.45,ash);
  b(0,.125,-3.46,3.13,.125,1.2,ivory);
  b(0,.25,-3.606,2.183,.897,.724,porphyry);
  b(0,.318,-3.232,1.946,.739,.052,stone);
  surface(16);
  b(0,.382,-3.192,1.828,.61,.04,slate);
  b(0,1.147,-3.585,2.32,.103,.85,ivory);
  b(0,1.25,-3.829,2.172,.152,.339,ash);
  b(0,1.41,-3.956,1.887,2.86,.213,slate);
  surface(18);
  b(0,2.038,-3.842,1.62,2.19,.054,bronze);
  b(0,2.089,-3.818,1.526,2.092,.037,gold);
  resurrection(p);
  for(const s of sides) {
    shaft(f,3.233,.25,s*1.036,.054,.897,slate);
    shaft(f,3.86,1.4,s*.981,.083,2.859,porphyry);
    candle(f,3.72,1.402,s*.68,.683,true);
    rosette(f,3.167,.687,s*.598,.11,10);
    // Small porcelain vases with white flowers below the gradine.
    surface(67);
    ring(...p(.928*s,1.25,-3.476),.064,.112,.095,ivory);
    ring(...p(.928*s,1.362,-3.476),.095,.123,.051,ivory);
    ring(...p(.928*s,1.485,-3.476),.051,.022,.07,gold);
    surface(0);
    for(let i=0;i<7;i++) {
      const a=i*2.4,u=.928*s+.104*Math.cos(a),z=-3.476+.093*Math.sin(a),h=1.656+i*.023;
      const stem=p(.928*s,1.491,-3.476);
      tri(stem,p(u-.006,h,z),p(u+.006,h,z),0x476140);
      tri(stem,p(u,h-.06,z),p(u+.092*Math.cos(a),h-.036,z+.079*Math.sin(a)),0x587457);
      for(let j=0;j<6;j++) {
        const petal=(a,r,y)=>p(u+r*Math.cos(a),h+y,z+r*Math.sin(a));
        const t=j*TAU/6;
        quad(p(u,h-.022,z),petal(t-.54,.04,.022),petal(t,.056,.038),
          petal(t+.54,.04,.022),j%2?0xf8ebcf:0xfff9ea);
      }
    }
  }
  surface(16);
  b(0,4.252,-3.889,2.245,.103,.327,stone);
  b(0,4.355,-3.865,2.33,.053,.379,bronze);
  tri(p(-1.15,4.408,-3.807),p(1.15,4.408,-3.807),p(0,4.96,-3.807),slate);
  rosette(f,3.806,4.593,0,.158,12);
  surface(18);
  b(0,1.402,-3.548,.34,.086,.202,bronze);
  cross(f,3.548,1.488,0,.561);
  surface(19);
  carveShield((u,v,d)=>p(.00039*u,.69+.00039*v,-3.173+.00027*d),paintedArms);
  surface(0);
}

export function buildFuneraryInterior(site) {
  const f=frame(site),{p,b}=f;
  surface(30);
  for(const [l,a,h,c] of funeralWalls) b((l+h)/2,0,(a+c)/2,h-l,spring,c-a,0xf0debf);
  surface(16);
  b(0,-.073,0,5.18,.067,8.16,ash);
  // Set the border and pavement out from the centre of the vault cover.
  for(let i=-4;i<=4;i++) for(let j=-7;j<=7;j++) {
    const x=i*.57,z=j*.542;
    const at=(u,v)=>p(x+.282*u,0,z+.268*v);
    surface((i+j)%2?67:16);
    quad(at(-1,-1),at(-1,1),at(1,1),at(1,-1),(i+j)%2?0xe9d9bc:0xcbbca7);
    if(i<4 && j<7) {
      surface(16);
      const pt=(u,v)=>p(x+.285+u,.003,z+.271+v);
      quad(pt(-.077,0),pt(0,.077),pt(.077,0),pt(0,-.077),slate);
    }
  }
  for(const s of sides) {
    surface(16);
    for(const [y,t,w,c] of [[0,.19,.087,slate],[.19,.783,.036,ash],[.973,.054,.075,stone],[1.027,.032,.093,slate],
      [3.95,.087,.082,ash],[4.037,.103,.116,ivory]]) {
      b(s*(half-w/2),y,0,w,t,8.12,c);
      for(const k of sides) b(1.882*k,y,s*(end-w/2),1.355,t,w,c);
    }
    b(s*2.194,.003,0,.044,.003,7.282,porphyry);
    b(0,.003,s*3.64,4.429,.003,.044,porphyry);
    for(const z of bays) light(f,s,z,true);
    prayerDesk(f,s);
  }
  surface(67);
  for(const [y,r,h,R] of [[0,.218,.112,.218],[.112,.148,.543,.081],[.655,.078,.177,.26],
    [.832,.26,.064,.26]]) ring(...p(1.73,y,3.73),r,h,R,stone,16);
  ring(...p(1.73,.896,3.73),.211,.004,.211,0x819594,16);
  surface(0);
  barrel(f);
  portal(f,true);
  ledger(f);
  altar(f);
}
