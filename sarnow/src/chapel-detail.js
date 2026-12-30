// Plates XLV–XLVI. The three facets of the sanctuary continue the nave.
// All heights measured from the gravel at the west end.
import {lantern as lightAt} from './illumination.js';
import {box,quad,ring,surface,tri,TAU} from './mesh.js';
import {terrain} from './estate.js';
import {chapel,porch,sacristy} from './chapelPlan.js';
import {palette as C} from './palacePalette.js';
import {carveShield} from './sarnRelief.js';

const {ivory,stone,plinth,iron,oak}=C;
const lime=0xebe0c3, lead=0x424e50, zinc=0x4c595f, copper=0x558278, brass=0xb98b48;
const shadow=0x877b66, deep=0x332b25;
const west=chapel[0][1], x0=(chapel[0][0]+chapel[5][0])/2;
const level=terrain(x0,west);
const signs=[-1,1], pi=Math.PI;

// Local axes across the opening, up the wall and out towards the viewer.
function front(x,z,ux=1,uz=0) {
  const p=(u,v,w)=>[x+u*ux-w*uz,level+v,z+u*uz+w*ux];
  const block=(u,v,w,b,h,d,c)=>box(...p(u,v,w),b,h,d,c,Math.atan2(uz,ux));
  function flat(l,b,r,t,d,col) {
    quad(p(l,b,d),p(r,b,d),p(r,t,d),p(l,t,d),col);
  }
  // Follow the arch and both jambs with a continuous moulding. For an
  // oculus the same section turns through a full circle.
  function arch(y,s,r,d,R,D,col,n=20,full=false) {
    const end=full?TAU:pi;
    const pt=(i,a,h)=>p(a*Math.cos(i*end/n),s+a*Math.sin(i*end/n),h);
    for(let i=0;i<n;i++) quad(pt(i,r,d),pt(i,R,D),pt(i+1,R,D),pt(i+1,r,d),col);
    if(!full) for(const k of signs)
      quad(p(k*r,y,d),p(k*R,y,D),p(k*R,s,D),p(k*r,s,d),col);
  }
  function disc(s,r,d,col,n=20,full=false) {
    const pt=i=>p(r*Math.cos(i*(full?TAU:pi)/n),s+r*Math.sin(i*(full?TAU:pi)/n),d);
    for(let i=0;i<n;i++) tri(p(0,s,d),pt(i),pt(i+1),col);
  }
  function stripe(a,b,c,d,t,w,col) {
    const f=t/(2*Math.hypot(c-a,d-b)), m=(b-d)*f, n=(c-a)*f;
    quad(p(a-m,b-n,w),p(a+m,b+n,w),p(c+m,d+n,w),p(c-m,d-n,w),col);
  }
  function head(y,s,r,layers,n=20,full=false) {
    for(let i=1;i<layers.length;i++) {
      const [a,d]=layers[i-1], [b,D,c]=layers[i];
      arch(y,s,r+a,d,r+b,D,c,n,full);
    }
  }
  // Omit the masonry inside the opening. The glass and woodwork can
  // then sit well back in the thickness of the wall.
  function opening(y,s,r,top,n=20) {
    surface(30);
    flat(-r,-.22,r,y,0,lime);
    for(let i=0;i<n;i++) {
      const a=i*pi/n, b=(i+1)*pi/n, l=r*Math.cos(a), h=r*Math.cos(b);
      quad(p(l,s+r*Math.sin(a),0),p(l,top,0),p(h,top,0),p(h,s+r*Math.sin(b),0),lime);
    }
  }
  return {p,block,flat,arch,disc,stripe,head,opening};
}

// A narrow ruby and amber margin surrounds the greenish crown glass.
// Saddle bars divide the tall lights, with radial cames above the springing.
function light(f,y,r,s,altar=false) {
  const {disc,flat,head,block,stripe,p}=f;
  f.opening(y,s,r+.072,6.24);
  const glass=altar?0x384d67:0x506769;
  surface(31);
  flat(-r,y,r,s,-.257,glass);
  disc(s,r,-.257,glass);
  head(y,s,r,[[0,-.25],[-.068,-.25,0x823e38],[-.096,-.25,0xc69e56]]);
  flat(-r,y,r,y+.073,-.249,0x823e38);
  flat(-r+.068,y+.073,r-.068,y+.099,-.249,0xc69e56);
  surface(0);
  head(y,s,r,[[-.105,-.237],[-.084,-.237,iron],[-.084,-.255,iron]]);
  // Small leaded lozenges are clipped to the coloured border. The
  // intermediate crossings have a few bullions in honey-coloured glass.
  const cols=altar?3:5, rows=9, dx=(r-.092)*2/cols, dy=(s-y-.1)/rows;
  for(let i=0;i<cols;i++) for(let j=0;j<rows;j++) {
    const x=(i-cols/2+.5)*dx, t=y+.1+(j+.5)*dy;
    for(const k of signs) {
      stripe(x-dx*.5,t,x,t+k*dy*.5,.012,-.238,iron);
      stripe(x+dx*.5,t,x,t+k*dy*.5,.012,-.238,iron);
    }
    if(!((i+j)%3)) {
      const diamond=(a,d,col)=>quad(p(x-a,t,d),p(x,t-a*1.42,d),p(x+a,t,d),p(x,t+a*1.42,d),col);
      diamond(.047,-.234,iron);
      diamond(.034,-.23,(i+j)%2?0x975146:0xc29451);
    }
  }
  for(let i=0;i<=4;i++) {
    const v=y+.11+(s-y-.11)*i/4;
    block(0,v-.016,-.212,r*2,.032,.04,iron);
  }
  for(let i=1;i<4;i++) {
    const a=i*pi/4;
    stripe(0,s,r*Math.cos(a),s+r*Math.sin(a),.025,-.22,iron);
  }
  for(let i=-1;i<=1;i++) {
    if(i && altar) continue;
    block(i*r*.5,y,-.216,i?.026:.05,s-y,.048,lead);
  }
  disc(s,r*.28,-.206,iron);
  surface(31);
  disc(s,r*.23,-.203,0xb07e3a);
  surface(16);
  head(y,s,r,[[0,-.26],[0,-.216,deep],[.035,-.204,shadow],[.085,.04,plinth],
    [.115,.058,stone],[.123,.093,ivory],[.152,.095,ivory],[.16,.048,stone],
    [.21,.048,stone],[.22,.082,ivory],[.244,.082,ivory],[.244,0,plinth]]);

  block(0,y-.155,.01,2*r+.61,.107,.56,stone);
  block(0,y-.059,-.012,2*r+.66,.062,.57,ivory);
  block(0,y-.197,.081,2*r+.49,.042,.25,plinth);
  for(const k of signs) {
    block(k*(r+.156),s-.054,.003,.269,.087,.232,ivory);
    block(k*(r-.015),y-.32,.086,.134,.13,.169,stone);
  }
  const h=s+r;
  quad(p(-.078,h+.074,.118),p(.078,h+.074,.118),p(.128,h+.304,.152),p(-.128,h+.304,.152),ivory);
  for(const k of signs)
    quad(p(k*.078,h+.074,.118),p(k*.128,h+.304,.152),p(k*.128,h+.304,0),p(k*.078,h+.074,0),plinth);
  block(0,h+.3,.078,.286,.04,.167,stone);
}

function pier({block},u) {
  surface(16);
  for(const [v,h,w,d,c] of [[.47,.16,.59,.202,stone],[.63,.09,.54,.178,ivory],
    [.72,.07,.473,.154,stone],[.79,4.76,.413,.123,ivory],[5.55,.068,.464,.145,stone],
    [5.618,.071,.515,.188,ivory],[5.689,.107,.54,.203,stone],[5.796,.077,.62,.269,ivory]])
    block(u,v,d*.5-.005,w,h,d,c);
  block(u,.97,.118,.27,4.44,.012,0xe5dac0);
  for(const k of signs) block(u+.147*k,.944,.126,.028,4.49,.025,ivory);
  for(const v of [.941,5.402]) block(u,v,.128,.312,.03,.027,ivory);
}

function roundel(f) {
  const {disc,head,stripe}=f;
  const y=5.289;
  surface(31);
  disc(y,.34,.024,0x436274,32,true);
  surface(16);
  head(y,y,.34,[[0,.02],[0,.084,shadow],[.022,.113,stone],[.054,.142,ivory],
    [.068,.092,stone],[.105,.092,stone],[.132,.138,ivory],[.14,.132,ivory],[.14,0,plinth]],32,true);
  surface(0);
  for(let i=0;i<8;i++) {
    const a=i*pi/4;
    stripe(0,y,.343*Math.cos(a),y+.343*Math.sin(a),.025,.059,iron);
  }
  head(y,y,.254,[[0,.042],[.053,.042,0xc5a15c],[.069,.042,lead]],32,true);
  disc(y,.114,.065,iron,16,true);
  disc(y,.096,.069,0xb77945,16,true);
}

function lantern(f,u,y) {
  const {block,p}=f;
  surface(0);
  block(u,y-.18,.045,.098,.44,.09,iron);
  block(u,y+.202,.174,.044,.05,.328,iron);
  const section=(a,r,h,t,c)=>ring(...p(u,y+a,.308),r,h,t,c,6);
  section(-.353,.031,.084,.125,iron);
  section(-.269,.138,.032,.121,iron);
  surface(15,lightAt(p(u,y-.094,.308),.15));
  section(-.237,.111,.286,.146,0xb89862);
  surface(0);
  for(let i=0;i<6;i++) {
    const a=i*TAU/6;
    const rod=(v,r,b)=>p(u+r*Math.cos(a)+b,v+y,.308+r*Math.sin(a));
    quad(rod(-.237,.116,-.011),rod(-.237,.116,.011),rod(.049,.151,.011),rod(.049,.151,-.011),iron);
  }
  section(.049,.179,.025,.179,iron);
  section(.074,.179,.108,.039,iron);
  section(.182,.042,.091,.012,brass);
}

// The paired leaves have fielded panels, a weatherboard, and an arched
// fanlight. The smaller door at the east of the sacristy has a single leaf.
function doorway(f,service=false) {
  const {p,block,flat,head,disc,stripe}=f;
  const y=service?.145:.26, r=service?.536:.846, s=service?2.037:2.154;
  f.opening(y,s,r,service?3.38:3.32,24);
  surface(16);
  head(y,s,r,[[0,-.165],[0,.035,plinth],[.052,.081,stone],[.064,.117,ivory],
    [.112,.117,ivory],[.124,.081,plinth],[.193,.081,stone],[.206,.139,ivory],
    [.241,.148,ivory],[.257,.13,stone],[.257,0,plinth]],24);
  for(const k of signs) {
    const u=k*(r+.134);
    block(u,y,.044,.312,.268,.259,stone);
    block(u,y+.259,.061,.328,.069,.272,ivory);
    block(u,s-.096,.041,.302,.079,.206,stone);
    block(u,s-.017,.056,.339,.06,.27,ivory);
  }
  surface(15);
  disc(s,r,-.153,0x395055,24);
  surface(17);
  head(y,s,r,[[0,-.154],[-.072,-.13,oak],[-.088,-.108,0x815a3a],[-.095,-.148,deep]],24);
  block(0,s-.071,-.107,r*2,.072,.104,oak);
  block(0,s-.009,-.096,r*2,.031,.107,0x785137);
  for(let i=1;i<8;i++) {
    const a=i*pi/8;
    stripe(0,s,(r-.077)*Math.cos(a),s+(r-.077)*Math.sin(a),.031,-.121,iron);
  }
  const fan=i=>[Math.cos(i*pi/16),Math.sin(i*pi/16)];
  for(let i=0;i<16;i++) {
    const [x,v]=fan(i),[X,V]=fan(i+1);
    stripe(x*r*.382,s+v*r*.382,X*r*.382,s+V*r*.382,.024,-.117,iron);
  }
  disc(s,.146,-.08,oak);
  disc(s,.116,-.077,0xa77a41);
  flat(-r,y,r,s-.022,-.17,deep);
  const leaves=service?[0]:signs, b=service?2*r-.154:r-.085;
  for(const k of leaves) {
    const centre=k*(r-.074)/2;
    surface(17);
    block(centre,y,-.16,b,s-y-.071,.094,oak);
    for(const [base,h] of [[y+.123,.461],[y+.697,s-y-.92]]) {
      const w=b/2-.084;
      const corner=(i,j,a,d)=>p(centre+i*(w-a),base+h/2+j*(h/2-a),d);
      const bevel=(a,d,A,D,c)=>{
        for(const i of signs) {
          quad(corner(i,-1,a,d),corner(i,1,a,d),corner(i,1,A,D),corner(i,-1,A,D),c);
          quad(corner(-1,i,a,d),corner(1,i,a,d),corner(1,i,A,D),corner(-1,i,A,D),c);
        }
      };
      bevel(0,-.109,.025,-.063,0x442c1d);
      bevel(.025,-.063,.049,-.056,0x93643e);
      bevel(.049,-.056,.063,-.097,0x422819);
      bevel(.063,-.097,.116,-.076,0x785336);
      flat(centre-w+.116,base+.116,centre+w-.116,base+h-.116,-.076,0x724c30);
    }
    block(centre,y+.018,-.083,b,.067,.086,0x573923);
    const handle=service?.312:k*.092;
    surface(18);
    block(handle,y+.784,-.059,.082,.222,.035,0x91652e);
    block(handle,y+.771,-.061,.054,.244,.031,brass);
    block(handle,y+.921,-.016,.045,.049,.085,brass);
    block(handle,y+.815,.022,.034,.139,.035,0xd09a49);
    for(const h of [.821,.917]) block(handle,y+h,.022,.045,.018,.043,0xeacc8d);
    block(handle,y+.812,-.016,.045,.042,.085,brass);
    surface(0);
    block(handle,y+.799,-.037,.013,.029,.018,iron);
  }
  surface(16);
  block(0,y-.14,-.015,2*r+.09,.14,.431,stone);
  if(service) block(0,-.175,.21,1.72,.317,.66,stone);
  else {
    block(0,-.08,.271,3.42,.211,.63,stone);
    block(0,.131,.117,3.36,.126,.323,ivory);
    block(0,.084,.306,3.464,.042,.595,ivory);
    block(0,.214,.169,3.389,.041,.262,stone);
  }
}

// Cap the folded sheet metal over the hips, the ridge and the two verges.
function roll(a,b,r,col,n=6) {
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  const l=Math.hypot(dx,dz), m=Math.hypot(l,dy);
  const radial=(p,i)=>{
    const c=r*Math.cos(i*TAU/n), s=r*Math.sin(i*TAU/n)/m;
    return [p[0]+(dz*c-dx*dy*s)/l,p[1]+l*s,p[2]-(dx*c+dz*dy*s)/l];
  };
  for(let i=0;i<n;i++) quad(radial(a,i),radial(a,i+1),radial(b,i+1),radial(b,i),col);
}

function crossAt(x,z,v,h,r) {
  const w=r*2;
  surface(0);
  box(x,level+v,z,w,h,w,iron);
  box(x,level+v+h*.66-r,z,h*.645,w,w,iron);
  surface(18);
  for(const [u,t] of [[0,1],[-.322,.66],[.322,.66],[0,.66]]) {
    const a=x+h*u,b=level+v+h*t;
    ring(a,b-r*1.54,z,r*.92,r*1.54,r*1.61,brass,8);
    ring(a,b,z,r*1.61,r*1.54,r*.78,brass,8);
  }
}

function porchFront() {
  const z=porch[0][1], w=(porch[2][0]-porch[0][0])*.5;
  const frontWall=front(x0,z);
  const {p,flat,block}=frontWall;
  doorway(frontWall);
  for(const k of signs) {
    surface(30);
    flat(k*.846,-.22,k*w,3.354,0,lime);
    quad(p(k*w,-.22,0),p(k*w,3.354,0),p(k*w,3.354,west-z),p(k*w,-.22,west-z),lime);
    surface(16);
    for(const [u,h,b,d,col] of [[-.19,.543,.0,.074,plinth],[.353,.101,.0,.103,stone],[.454,.053,.0,.086,ivory],
       [.507,2.485,w-.279,.079,ivory],[2.992,.083,w-.333,.103,stone],[3.075,.076,w-.365,.124,ivory]]) {
      const inner=b||1.1;
      block(k*(w+inner+d)*.5,u,d*.5-.01,w-inner+d,h,d+.021,col);
      if(!b) block(k*(w+d*.5),u,-1,d,h,2,col);
    }
    lantern(frontWall,k*1.276,1.994);
  }
  surface(16);
  for(const [u,h,d,col] of [[3.151,.061,.12,plinth],[3.212,.133,.145,stone],
    [3.345,.067,.173,ivory],[3.412,.044,.185,shadow],[3.456,.056,.211,ivory]])
    block(0,u,-1+d*.5,2*w+2*d,h,2+d,col);
  tri(p(-1.78,3.51,.069),p(1.78,3.51,.069),p(0,4.343,.069),0xcdbd9d);
  // The end board returns to the wall under each raking cornice.
  for(const k of signs) {
    quad(p(0,4.33,.069),p(k*w,3.499,.069),p(k*w,3.499,west-z),p(0,4.33,west-z),stone);
    for(const [d,h,D,H,col] of [[.056,4.217,.124,4.217,plinth],[.124,4.217,.161,4.271,stone],
       [.161,4.271,.217,4.28,shadow],[.217,4.28,.217,4.336,ivory],[.217,4.336,.263,4.39,stone]])
      quad(p(0,h,d),p(1.947*k,h-.906,d),p(1.947*k,H-.906,D),p(0,H,D),col);
    surface(11);
    const out=1.986*k;
    quad(p(0,4.397,.274),p(out,3.47,.274),p(out,3.47,-2.016),p(0,4.397,-2.016),zinc);
    quad(p(0,4.397,.274),p(out,3.47,.274),p(out,3.418,.274),p(0,4.345,.274),lead);
    quad(p(out,3.47,.274),p(out,3.418,.274),p(out,3.418,-2.016),p(out,3.47,-2.016),lead);
    surface(16);
  }
  carveShield((u,v,d)=>p(u*.000365,3.778+v*.000365,.067+d*.00038));
  surface(11);
  roll(p(0,4.398,.276),p(0,4.398,-2.014),.035,lead);
}

// Each leader has a tapered hopper under the gutter, three wall straps
// and a short shoe throwing rainwater clear of the plinth.
function leader({p,block},u) {
  surface(11);
  for(const [h,r,rise,R] of [[.316,.057,5.197,.057],[5.513,.07,.05,.07],
    [5.563,.07,.135,.146],[5.698,.146,.123,.146],[5.821,.16,.036,.16]])
    ring(...p(u,h,.18),r,rise,R,lead,10);
  roll(p(u,.355,.18),p(u,.13,.422),.062,lead,10);
  for(const h of [.68,2.519,4.5]) {
    surface(0);
    block(u,h,.05,.211,.048,.114,iron);
    block(u,h,.117,.066,.048,.083,iron);
    ring(...p(u,h-.009,.18),.069,.068,.069,iron,10);
    surface(18);
    for(const k of signs) block(u+k*.081,h+.009,.109,.017,.017,.01,brass);
  }
}

function sygnaturka() {
  const z=west-3.2;
  const cap=(v,r,h,R,col=copper,n=8)=>ring(x0,level+v,z,r,h,R,col,n);
  surface(32);
  cap(9.67,.778,.674,.734);
  cap(10.344,.734,.176,.672);
  cap(10.52,.672,.323,.672);
  cap(10.843,.672,.071,.745);
  cap(10.914,.745,.096,.82);
  cap(11.01,.82,.05,.82,lead);
  cap(11.06,.82,.057,.705);
  // Eight separate piers leave the bronze bell, yoke and clapper visible.
  for(let i=0;i<8;i++) {
    const a=i*pi/4, x=x0+.624*Math.cos(a), b=z+.624*Math.sin(a);
    for(const [v,r,h,R] of [[11.117,.099,.092,.092],[11.209,.092,.045,.067],
      [11.254,.067,.61,.067],[11.864,.067,.053,.093],[11.917,.093,.105,.117]])
      ring(x,level+v,b,r,h,R,copper,6);
  }
  surface(17);
  box(x0,level+11.922,z,1.211,.106,.144,oak);
  surface(0);
  cap(11.18,.034,.048,.067,iron);
  cap(11.228,.067,.048,.038,iron);
  cap(11.276,.026,.137,.026,iron);
  surface(18);
  const bronze=0x946a3c;
  cap(11.336,.361,.044,.368,bronze,16);
  cap(11.38,.368,.04,.298,brass,16);
  cap(11.42,.298,.038,.271,bronze,16);
  cap(11.458,.271,.169,.218,bronze,16);
  cap(11.627,.218,.156,.205,bronze,16);
  cap(11.783,.205,.022,.213,brass,16);
  cap(11.805,.213,.046,.165,bronze,16);
  cap(11.851,.165,.048,.083,bronze,16);
  cap(11.899,.083,.047,.071,iron);
  surface(32);
  cap(12.01,.741,.072,.84,lead);
  cap(12.082,.84,.063,.84);
  cap(12.145,.84,.077,.727);
  cap(12.222,.727,.178,.719);
  cap(12.4,.719,.162,.632);
  cap(12.562,.632,.18,.432);
  cap(12.742,.432,.161,.24);
  cap(12.903,.24,.225,.133);
  cap(13.128,.133,.292,.058);
  surface(18);
  cap(13.42,.061,.061,.123,brass,12);
  cap(13.481,.123,.073,.124,brass,12);
  cap(13.554,.124,.091,.051,brass,12);
  crossAt(x0,z,13.645,.943,.033);
}

// The outer edge of every moulding follows the actual canted walls.
function cornice(plan,section,ridge) {
  const outline=plan.map(([x,z],i)=>{
    const normal=k=>{
      const [X,Z]=plan[(i+k+plan.length)%plan.length];
      const len=Math.hypot(X-x,Z-z);
      return [k*(Z-z)/len,k*(x-X)/len];
    };
    const [a,b]=normal(1), [c,d]=normal(-1), m=1+a*c+b*d;
    return (y,r)=>[x+(a+c)*r/m,level+y,z+(b+d)*r/m];
  });
  // A mitre meets the adjacent face at the same setback on each side.
  for(let i=0;i<outline.length;i++) {
    const j=(i+1)%outline.length, a=outline[i],b=outline[j];
    for(let n=1;n<section.length;n++) {
      const [h,r]=section[n-1], [v,R,col,mat=16]=section[n];
      surface(mat);
      quad(a(h,r),b(h,r),b(v,R),a(v,R),col);
    }
    if(ridge) {
      const [h,r]=section.at(-1), p=a(h,r), q=b(h,r);
      surface(11);
      tri(p,q,ridge[j],zinc);
      if(ridge[i]!==ridge[j]) tri(p,ridge[j],ridge[i],zinc);
      roll(p,ridge[i],.047,lead);
      roll(p,q,.042,lead);
    }
  }
}

function vestry() {
  const [a,b]=sacristy[0], [c,d]=sacristy[2];
  const centre=(a+c)/2, z=(b+d)/2;
  const door=front(centre,d,-1,0), north=front(a,z,0,1);
  doorway(door,true);
  lantern(door,-.99,1.876);
  surface(30);
  for(const k of signs) {
    door.flat(k*.536,-.22,k*(c-a)/2,3.36,0,lime);
    north.flat(k*.72,-.22,k*(b-d)/2,3.36,0,lime);
  }
  front(centre,b).flat((a-c)/2,-.22,(c-a)/2,3.36,0,lime);
  north.flat(-.72,-.22,.72,.99,0,lime);
  north.flat(-.72,2.63,.72,3.36,0,lime);
  const {block,flat}=north;
  surface(15);
  flat(-.72,.99,.72,2.63,-.185,C.glass);
  surface(16);
  for(const k of signs) {
    block(k*.786,.99,-.049,.133,1.69,.296,stone);
    block(k*.828,.99,.084,.059,1.69,.096,ivory);
  }
  block(0,.882,-.011,1.836,.112,.453,ivory);
  block(0,2.63,-.043,1.727,.133,.329,stone);
  block(0,2.763,.029,1.859,.076,.251,ivory);
  surface(17);
  for(const i of [-1,0,1]) block(i*.687,.99,-.149,.066,1.64,.087,C.frame);
  for(let i=0;i<5;i++) block(0,1.014+i*.396,-.146,1.44,i%3?.032:.057,.064,C.frame);
  const p=[centre,level+4.98,z+1], q=[centre,level+4.98,z-1];
  // Stop the base where it meets the nave, leaving the threshold clear.
  for(const k of signs) {
    const w=(c-a)*.5-.87;
    surface(16);
    door.block(k*(.87+w*.5),-.185,.032,w,.501,.091,plinth);
    door.block(k*(.87+w*.5),.316,.035,w,.096,.127,stone);
  }
  for(const [h,H,r,col] of [[-.185,.501,.077,plinth],[.316,.096,.098,stone]]) {
    block(0,h,r*.5,b-d+r*2,H,r,col);
    box(centre,level+h,b+r*.5,c-a,H,r,col);
  }
  cornice(sacristy,[[3.241,0],[3.241,.081,shadow],[3.277,.134,stone],
    [3.401,.134,ivory],[3.477,.211,stone],[3.522,.246,ivory],[3.599,.267,lead,11]],[p,q,q,p]);
  roll(p,q,.056,lead);
}

export function buildChapel() {
  const north=chapel[0][0], south=chapel[5][0], east=chapel[2][1];
  const frontWall=front(x0,west);
  surface(30);
  frontWall.flat(north-x0,-.22,south-x0,6.26,0,lime);
  roundel(frontWall);
  for(const k of signs) {
    const x=k<0?north:south;
    const wall=front(x,west,0,-k);
    pier(frontWall,3.663*k);
    leader(frontWall,3.046*k);
    const centres=k<0?[2.30,5]:[2.30,5,7.65];
    let edge=0;
    for(const dist of centres) {
      surface(30);
      wall.flat(edge*k,-.22,k*(dist-.732),6.26,0,lime);
      light(front(x,west-dist,0,-k),1.528,.66,4.56);
      edge=dist+.732;
    }
    surface(30);
    wall.flat(edge*k,-.22,11*k,6.26,0,lime);
    for(const dist of (k<0?[.374,3.642]:[.374,3.642,6.324,10.617])) pier(wall,k*dist);
    const altar=front(x0,east,-1,0);
    surface(30);
    altar.flat(0,-.22,k*.743,6.26,0,lime);
    altar.flat(k*1.697,-.22,k*2,6.26,0,lime);
    quad([x,level-.22,east+3],[x,level+6.26,east+3],
         [x0+2*k,level+6.26,east],[x0+2*k,level-.22,east],lime);
    light(front(x0+k*1.22,east,-1,0),1.822,.405,4.591,true);
    const cant=front(x0+k*3,east+1.5,-2/Math.sqrt(13),-3*k/Math.sqrt(13));
    for(const u of signs) pier(cant,u*1.422);
  }
  cornice(chapel,[[-.224,.119],[.108,.119,plinth],[.164,.094,stone],
    [.473,.094,0xb8ab93],[.473,.144,shadow],[.543,.144,stone],[.596,.057,ivory],[.596,0,plinth]]);
  const p=[x0,level+10.85,west-3], q=[x0,level+10.85,east+3];
  cornice(chapel,[[5.756,0],[5.756,.115,shadow],[5.827,.148,stone],[5.875,.194,ivory],
    [6.027,.194,stone],[6.059,.231,ivory],[6.088,.231,shadow],[6.177,.313,stone],
    [6.254,.329,ivory],[6.28,.368,lead,11],[6.38,.368,zinc,11]],[p,q,q,q,q,p]);
  roll(p,q,.064,lead);
  crossAt(x0,east+3,10.871,.58,.021);
  porchFront();
  vestry();
  sygnaturka();
  surface(0);
}
