import {palaceFloor} from './palaceThresholds.js';
// As elsewhere in the palace, dimensions are metres east and south.
import {box,quad,ring,surface,TAU} from './mesh.js';
import {carveShield,paintedArms} from './sarnRelief.js';

import {storey} from './palaceStairs.js';

export const galleryHeight=storey;
export const spiral={e:-2.65,s:-12.39,r:1,walk:.58,count:32,turns:2};
export const libraryWell=[-8.29,-20.615,-1.42,-10.17];
export const deck=[
  [-8.29,-20.615,-1.42,-18.83],
  [-3.48,-18.83,-1.42,-13.49],
  [-3.65,-13.49,-2.65,-12.39],
  [-3.65,-14.41,-3.48,-13.49]
];
const [north,east,landing,apron]=deck;
const H=galleryHeight, {e:E,s:S,r:R,walk:W,count}=spiral, sweep=TAU*spiral.turns;
export const galleryEdge=[
  [north[0],north[3]],[east[0],north[3]],[east[0],apron[1]],
  [landing[0],apron[1]],[landing[0],S]
];
const centre=E-W;
const route=(a,r=W)=>[E-r*Math.cos(a),S-r*Math.sin(a)];
const point=(e,s,h)=>[s,palaceFloor+h,-11-e];
export function inWell(e,s) {
  const [a,b,c,d]=libraryWell;
  return e>=a && e<=c && s>=b && s<=d;
}
export function libraryLevel(x,z,rise) {
  if(!(rise>0 && rise<=H) || !inWell(-11-z,x)) return '';
  return rise===H?'Library gallery':'Library stair';
}

// The lowest treads run under the top landing. The last few treads
// pass above the approach to the first, with no floor change until S.
export function clearLibraryFoot(x,z) {
  const e=-11-z;
  if(Math.hypot(e-E,x-S)>R+.19) return true;
  return x>=S && Math.abs(e-centre)<=.29;
}
function onDeck(e,s) {
  // Clearances from the spines and the inside of the iron rail.
  if(e<north[0]+.23 || s<north[1]+.72 || s>S) return false;
  if(e>east[2]-.72 && Math.abs(s+15.53)>.61) return false;
  if(s<=north[3]-.2 || (e>=east[0]+.20 && s<=east[3]-.20)) return true;
  return s>=apron[1]+.19 && Math.abs(e-centre)<=.29;
}
export function galleryStep(x,z,rise) {
  if(rise===H) return onDeck(-11-z,x);
  // Only a saved point on the winding line can resume mid-flight.
  const [e,s]=route(sweep*rise/H);
  return Math.hypot(e+11+z,s-x)<.001;
}

// Walking controls the entire turn. Releasing the key stops on the tread,
// backing up reverses it. Keep the visitor's own look offset on the bend.
export function windLibrary(camera,dx,dz,dt) {
  const {x,z,palaceRise:h=0}=camera;
  if(h>H || Math.abs(x-S)>1.4 || Math.abs(z+11+E)>1.4) return false;
  const a=sweep*h/H;
  let advance=-dx*Math.cos(a)-dz*Math.sin(a);
  if(h===0 || h===H) {
    const down=h===H;
    if(down ? x>S || x+dx<S : x<S || x+dx>S) return false;
    if(Math.abs(-11-z-dz-centre)>.29 || (down?dx<=0:dx>=0)) return false;
    advance=S-x-dx;
    if(!advance) return false;
  }
  const limit=dt*1.03;
  const b=Math.min(sweep,Math.max(0,a+Math.max(-limit,Math.min(limit,advance))/W));
  const [e,s]=route(b);
  camera.x=b===sweep || b===0?S:s;
  camera.z=-11-e;
  camera.palaceRise=b===sweep?H:H*b/sweep;
  camera.yaw+=b-a;
  return true;
}

const iron=0x292c29,bronze=0x97662f,gilt=0xe1ba71,oak=0x844b27,walnut=0x47291e;
const paint=id=>surface(id,3);
function block(e,s,h,w,d,r,col) {box(...point(e,s,h),d,r,w,col);}
function turn(e,s,h,r,d,t,col,n=12) {ring(...point(e,s,h),r,d,t,col,n);}

// Solid octagonal rods for the raked handrail and the chandelier's scrolls.
function rod(a,b,r,col,n=6) {
  const [x,y,h]=b.map((v,i)=>v-a[i]);
  const theta=Math.atan2(y,x), elevation=Math.atan2(h,Math.hypot(x,y));
  const u=Math.cos(theta),v=Math.sin(theta),m=Math.sin(elevation),l=Math.cos(elevation);
  function edge(p,i) {
    const c=r*Math.cos(i*TAU/n),s=r*Math.sin(i*TAU/n);
    return point(p[0]-v*c-u*m*s,p[1]+u*c-v*m*s,p[2]+l*s);
  }
  for(let j=0;j<n;j++) quad(edge(a,j),edge(b,j),edge(b,j+1),edge(a,j+1),col);
}
function newel(e,s,h) {
  paint(0);
  turn(e,s,h,.065,.106,.054,iron);
  turn(e,s,h+.103,.038,.862,.032,iron);
  paint(69);
  turn(e,s,h+.939,.052,.064,.045,bronze);
  turn(e,s,h+1,.043,.047,.066,gilt);
  turn(e,s,h+1.047,.066,.061,.009,gilt);
}
function railing(e,s,u,v) {
  const length=Math.hypot(e-u,s-v);
  const at=t=>[e+(u-e)*t,s+(v-s)*t];
  const bar=(h,w,d,c)=>block((e+u)/2,(s+v)/2,h,Math.abs(e-u)+w,Math.abs(s-v)+w,d,c);
  paint(0);
  bar(H+.046,.047,.059,iron);
  bar(H+.872,.049,.043,iron);
  paint(61);
  bar(H+.91,.079,.057,walnut);
  paint(69);bar(H+.899,.056,.013,gilt);
  const panels=Math.ceil(length/1.29);
  for(let j=0;j<=panels;j++) newel(...at(j/panels),H);
  for(let j=0;j<panels;j++) {
    const n=Math.max(2,Math.round(length/panels/.151));
    for(let i=1;i<n;i++) {
      const [x,y]=at((j+i/n)/panels);
      paint(0);
      turn(x,y,H+.1,.014,.78,.014,iron,6);
      paint(69);
      turn(x,y,H+.441,.019,.048,.033,bronze,6);
      turn(x,y,H+.489,.033,.048,.019,gilt,6);
    }
    if(length/panels<.65) continue;
    paint(0);
    for(const sign of [-1,1]) {
      const p=t=>[...at((j+.5+sign*.195*Math.sin(t))/panels),H+.486+.334*Math.cos(t)];
      for(let i=0;i<10;i++) rod(p(i*Math.PI/10),p((i+1)*Math.PI/10),.012,iron,4);
    }
  }
}

function stair() {
  paint(0);
  turn(E,S,0,.155,.106,.122,iron);
  turn(E,S,.106,.088,H+.84,.079,iron,16);
  newel(E,S,H);
  const polar=(a,r,h)=>point(...route(a,r),h);
  for(let j=0;j<count;j++) {
    const a=sweep*j/count,b=sweep*(j+1)/count,y=(j+1)*H/count;
    paint(0);
    turn(E,S,y-.095,.105,.093,.133,iron);
    for(let i=0;i<3;i++) {
      const l=a+(b-a)*i/3,r=l+(b-a)/3;
      const wedge=(h,c)=>quad(polar(l,.084,h),polar(l,R,h),polar(r,R,h),polar(r,.084,h),c);
      paint(61);wedge(y,oak);
      paint(0);wedge(y-.055,iron);
      quad(polar(l,R,y),polar(r,R,y),polar(r,R,y-.065),polar(l,R,y-.065),iron);
      paint(69);
      quad(polar(l,.934,y+.001),polar(l,.95,y+.001),polar(r,.95,y+.001),polar(r,.934,y+.001),bronze);
    }
    for(const angle of [a,b]) {
      paint(0);
      quad(polar(angle,.08,y),polar(angle,1,y),polar(angle,1,y-.06),polar(angle,.08,y-.136),iron);
    }
    paint(69);
    rod([...route(a,.103),y],[...route(a,.989),y],.012,gilt);
    // The western edge of the upper landing continues the spiral rail.
    for(const t of [0,.5]) {
      const alpha=a+(b-a)*t,[e,s]=route(alpha,.978);
      paint(0);
      turn(e,s,y-.032,.018,.989+(t-1)*H/count,.017,iron,7);
      paint(69);turn(e,s,y+.379,.033,.068,.024,bronze,8);
      const edge=f=>[...route(a+(b-a)*f,.978),H*(j+f)/count+.938];
      paint(61);rod(edge(t),edge(t+.5),.039,walnut,8);
    }
  }
  newel(E-.978,S,0);
}

// The joists are let into the gallery floor. Scrolls and small bosses
// fill the angle between each wrought-iron brace and its top plate.
function bracket(e,s,de,ds) {
  const at=(t,h)=>[e+de*t,s+ds*t,H+h];
  paint(0);
  rod(at(0,-1.07),at(1,-.36),.041,iron);
  rod(at(0,-.36),at(1,-.36),.049,iron);
  rod(at(0,-1.13),at(0,-.36),.055,iron);
  const [x,z]=at(0,0);
  block(x,z,H-1.153,de?.055:.145,de?.145:.055,.838,iron);
  const span=Math.hypot(de,ds);
  const curl=t=>{
    const a=t*TAU*1.25,r=.19-.14*t;
    return at(.207+r*Math.sin(a)/span,-.593+r*Math.cos(a));
  };
  for(let j=0;j<16;j++) rod(curl(j/16),curl((j+1)/16),.014,iron,5);
  paint(69);
  for(const [u,h] of [[.013,-1.047],[.921,-.404]]) {
    const [x,z,y]=at(u,h);
    rod([x+.062*ds/span,z-.062*de/span,y],[x-.062*ds/span,z+.062*de/span,y],.037,bronze,8);
  }
}

function soffit(e,s,w,d) {
  // Recessed panels viewed from below, with a narrow bead on the return.
  const rect=(k,h)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>point(e+x*(w/2-k),s+z*(d/2-k),H-h));
  paint(61);
  const a=rect(0,.331),b=rect(.028,.36),c=rect(.046,.36),v=rect(.073,.335);
  for(let j=0;j<4;j++) {
    const k=(j+1)%4;
    quad(a[j],a[k],b[k],b[j],walnut);
    quad(b[j],b[k],c[k],c[j],0x90603e);
    quad(c[j],c[k],v[k],v[j],0x503524);
  }
  quad(...v,0x67402e);
}

export function buildGallery() {
  for(const [e,s,u,v] of deck) {
    paint(61);
    block((e+u)/2,(s+v)/2,H-.33,u-e,v-s,.33,oak);
    const n=Math.ceil((v-s)/.18);
    for(let j=1;j<n;j++) block((e+u)/2,s+(v-s)*j/n,H,u-e,.005,.001,walnut);
  }
  // Return around the open well, stopping before the western casements.
  const edges=galleryEdge.slice(1).map((p,i)=>[...galleryEdge[i],...p]);
  for(const [e,s,u,v] of [...edges,[E,S,E,east[3]],[E,east[3],-1.53,east[3]]]) {
    const band=(y,t,h,c)=>block((e+u)/2,(s+v)/2,y,Math.abs(u-e)+t,Math.abs(v-s)+t,h,c);
    paint(61);
    band(H-.151,.062,.15,walnut);
    band(H-.052,.097,.037,oak);
    paint(69);band(H-.108,.073,.014,gilt);
    railing(e,s,u,v);
  }
  for(let i=0;i<6;i++) soffit(-7.71+i*1.14,-19.72,1.108,1.59);
  for(let i=0;i<5;i++) soffit(-2.45,-18.3+i*1.06,1.83,1.02);
  for(const s of [-14.18,-16.45,-17.75,-19.24]) bracket(-1.51,s,-1.91,0);
  for(const e of [-7.35,-5.18,-4.11,-3.05]) bracket(e,-20.54,0,1.64);
  paint(61);
  block(-5.93,-18.77,H+.217,.635,.074,.599,walnut);
  paint(0);
  carveShield((a,b,d)=>point(-5.93+a*.000476,-18.743+d*.00049,H+.52+b*.000476),
    paintedArms);
  stair();

  paint(0);
}

// Surveyed long room. The two oak flights share a half-landing entirely
// inside the book well. The north flight starts at the reading-room floor.
import {atticRise} from './backStairPlan.js';
export const bookStair=[-8.90,-45.62,-2.50,-42.82];
const [westEnd,northSide,mouth,southSide]=bookStair;
const middle=(northSide+southSide)/2,width=middle-northSide;
// Each landing supplies the eighteenth step. The nosings, plan and
// uninterrupted walking gradient are set out from the same 17 goings.
export const bookGoings=17,bookGoing=.288;
const run=bookGoing*bookGoings,turnEnd=mouth-run,depth=turnEnd-westEnd;
const halfRise=(atticRise-storey)/2;
export const stairLine=[middle-width/2,middle+width/2].flatMap((s,i)=>{
  const line=[[s,-11-mouth-.61],[s,-11-turnEnd+depth/3]];
  return i?line.reverse():line;
});

export function bookStairRise(x,z,previous) {
  const e=-11-z;
  if(previous<storey || e<westEnd-.22 || e>mouth+.22 || x<northSide-.22 || x>southSide+.22)return;
  if(e<westEnd+.30 || x<northSide+.30 || x>southSide-.30)return null;
  if(e<=turnEnd-.30)return storey+halfRise;
  if(Math.abs(x-middle)<.30)return null;
  const rise=halfRise*Math.min(1,Math.max(0,(mouth-e)/run));
  return x<middle?storey+rise:atticRise-rise;
}

export function buildBookStair() {
  const rise=halfRise/(bookGoings+1),land=storey+halfRise;
  const c=0x683d24,highlight=0x99613a,shadow=0x392018,pad=.092;
  const back=westEnd+pad,north=northSide+pad,south=southSide-pad;
  function post(e,s,h) {
    paint(61);
    block(e,s,h,.135,.135,.98,walnut);
    for(const y of [0,.145,.83,.965])block(e,s,h+y,.176,.176,.058,oak);
    for(const sign of [-1,1]) {
      block(e,s+sign*.07,h+.245,.066,.01,.53,c);
      block(e+sign*.07,s,h+.245,.01,.066,.53,c);
    }
    paint(69);
    turn(e,s,h+1.023,.058,.046,.036,bronze,8);
    turn(e,s,h+1.069,.036,.053,.067,gilt,8);
    turn(e,s,h+1.122,.067,.07,.014,bronze,8);
  }
  function guard(a,b,n,length=.96) {
    const low=([e,s,h],d)=>[e,s,h-d];
    paint(61);
    rod(a,b,.048,walnut,8);
    rod(low(a,.045),low(b,.045),.031,highlight);
    paint(0);
    rod(low(a,.846),low(b,.846),.022,iron,4);
    for(let i=1;i<n;i++) {
      const [e,s,h]=a.map((v,k)=>v+(b[k]-v)*i/n);
      paint(0);
      ring(...point(e,s,h-length),.017,length-.04,.017,iron,6,1,false);
      paint(69);
      ring(...point(e,s,h-.523),.02,.055,.036,bronze,4,1,false);
      ring(...point(e,s,h-.468),.036,.055,.02,gilt,4,1,false);
    }
  }

  // Fielded doors and a shallow drawer for unbound numbers. Keep the
  // ironmongery inside the plinth line on all three exposed faces.
  function cupboard(e,s,face,w,h) {
    const panel=(x,z,y,a,b,d,col)=>face===0?
      block(e-z,s+x,storey+y,d,a,b,col):block(e+x,s+face*z,storey+y,a,d,b,col);
    paint(61);
    panel(0,.008,.12,w-.024,h-.12,.02,oak);
    for(const sign of [-1,1]) {
      const x=sign*w/4;
      panel(x,.024,.155,w/2-.027,h-.438,.018,walnut);
      panel(x,.035,.219,w/2-.124,h-.566,.014,c);
      paint(69);
      panel(sign*.042,.055,h*.47,.039,.072,.033,bronze);
      paint(61);
    }
    panel(0,.024,h-.253,w-.072,.212,.014,c);
    paint(69);
    panel(0,.037,h-.19,.138,.066,.018,bronze);
    panel(0,.047,h-.179,.11,.044,.004,0xead2a1);
  }
  paint(61);
  const top=land-.25;
  block(westEnd+depth/2,middle,top,depth,2*width,.195,c);
  block(westEnd+depth/2,middle,land-.055,depth,2*width,.055,oak);
  block(westEnd+depth/2,middle,storey,depth-.16,2*width-.16,top-storey,walnut);
  block(westEnd+depth/2,middle,storey,depth,2*width,.12,c);
  for(let i=-1;i<=1;i++)cupboard(westEnd+.08,middle+i*.86,0,.86,2.62);
  for(const side of [-1,1]) {
    cupboard(westEnd+depth/2,middle+side*(width-.08),side,depth-.18,2.62);
    const s=side<0?north:south;
    post(back,s,land);
    guard([back,s,land+.96],[turnEnd,s,land+.96],10);
  }
  guard([back,north,land+.96],[back,south,land+.96],18);

  // The underside of the rising return is seen through the balusters.
  // Keep it open above the press cornice, with a boarded sloping soffit.
  for(const side of [-1,1]) {
    const centre=middle+side*width/2,base=land+side*halfRise;
    paint(61);
    block(mouth-run/2,centre,storey,run,width,.12,c);
    if(side>0) {
      block(mouth-run/2,centre,storey,run,width-.16,2.64,walnut);
      block(mouth-run/2,centre,storey+2.64,run,width-.05,.057,oak);
      const rake=(j,s,h)=>point(mouth-j*run,s,atticRise-j*halfRise+h);
      const l=middle+.02,r=southSide-.02;
      quad(rake(0,l,-.35),rake(0,r,-.35),rake(1,r,-.35),rake(1,l,-.35),c);
      for(const s of [l,r]) {
        quad(rake(0,s,-.35),rake(1,s,-.35),rake(1,s,-.12),rake(0,s,-.12),walnut);
        rod([mouth-.04,s,atticRise-.312],[turnEnd,s,land-.338],.015,highlight);
      }
    }
    for(let j=0;j<bookGoings;j++) {
      const e=mouth-(j+.5)*bookGoing,h=base-side*rise*(j+1);
      paint(61);
      const foot=side<0?storey:h-rise-.016;
      block(e,centre,foot,bookGoing,width-.16,h-foot-.043,walnut);
      block(e,centre,h-.043,bookGoing,width,.043,oak);
      paint(69);
      block(e-side*(bookGoing/2-.025),centre,h,.013,width-.28,.002,bronze);
    }
    paint(61);
    // The landing and gallery edge each provide the final riser.
    if(side>0)block(mouth-.012,centre,atticRise-rise,.024,width,rise,c);
    const bays=6,span=run/bays;
    for(let j=0;j<bays;j++) {
      const h=side>0?2.61:j*halfRise/bays-.218;
      if(h>.69)cupboard(mouth-(j+.5)*span,middle+side*(width-.08),side,span,h);
    }
    for(const s of [centre-width/2+pad,centre+width/2-pad]) {
      const foot=mouth-pad;
      paint(61);
      const offset=side<0?.072:-.13;
      rod([foot,s,base+offset],[turnEnd,s,land+offset],.078,walnut,8);
      rod([foot,s,base+offset+.062],[turnEnd,s,land+offset+.062],.028,highlight);
      if(side>0)block(foot,s,base-rise,.172,.172,rise,c);
      post(foot,s,base);
      post(turnEnd,s,land);
      guard([foot,s,base+.96],[turnEnd,s,land+.96],bookGoings*2,side>0?1.09:.96);
    }
  }
  paint(0);
}
