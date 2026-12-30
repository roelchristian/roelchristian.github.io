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
  // The joists return into the masonry piers between case bays.
  paint(0);
  for(const s of [-14.18,-16.45,-17.75,-19.24]) {
    rod([-1.96,s,H-1.07],[east[0]+.06,s,H-.37],.04,iron);
    rod([-1.96,s,H-.37],[east[0]+.05,s,H-.37],.049,iron);
  }
  for(const e of [-7.35,-5.18,-4.11,-3.05]) {
    rod([e,-20.04,H-1.07],[e,-18.9,H-.37],.04,iron);
    rod([e,-20.04,H-.37],[e,-18.9,H-.37],.049,iron);
  }
  paint(61);
  block(-5.93,-18.77,H+.217,.635,.074,.599,walnut);
  paint(0);
  carveShield((a,b,d)=>point(-5.93+a*.000476,-18.743+d*.00049,H+.52+b*.000476),
    paintedArms);
  stair();

  paint(0);
}
