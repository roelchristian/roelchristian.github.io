// The park lies to the left of each run. Only the pasture side is
// excavated. The coping stays almost flush with the uncut turf.
import {quad,randomStream,surface,tint} from './mesh.js';

const width=4.5, depth=1.36;
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const key=(x,z)=>Math.floor(x/16)*65536+Math.floor(z/16);
let plan,cells,west,east,north,south;

// Terrain is also sampled outside the park, including on the regional
// roads. Reject those queries before looking up any local segments.
function index(segments) {
  plan=segments;
  cells=new Map();
  west=north=Infinity; east=south=-Infinity;
  for(const {kind,a:[x,z],b:[X,Z],start,end} of segments) {
    if(kind!=='haha') continue;
    const length=Math.hypot(X-x,Z-z);
    if(!length) continue;
    const s={x,z,u:(X-x)/length,v:(Z-z)/length,length,start,end};
    // Include the radius of a 7 m terrain tile for adaptive meshing.
    const pad=width+5;
    const l=Math.min(x,X)-pad,r=Math.max(x,X)+pad,t=Math.min(z,Z)-pad,b=Math.max(z,Z)+pad;
    west=Math.min(west,l); east=Math.max(east,r);
    north=Math.min(north,t); south=Math.max(south,b);
    for(let i=Math.floor(l/16);i<=Math.floor(r/16);i++)
      for(let j=Math.floor(t/16);j<=Math.floor(b/16);j++) {
        const k=i*65536+j;
        if(!cells.has(k)) cells.set(k,[]);
        cells.get(k).push(s);
      }
  }
}
function section(x,z,segments,radius) {
  if(segments!==plan) index(segments);
  if(x<west||x>east||z<north||z>south) return 0;
  const list=cells.get(key(x,z));
  if(!list) return 0;
  let drop=0,best=width;
  for(const s of list) {
    const dx=x-s.x,dz=z-s.z,t=dx*s.u+dz*s.v;
    let d=dz*s.u-dx*s.v;
    if(radius) {
      if(t>=-radius&&t<=s.length+radius&&d>=-.4-radius&&d<=width+radius) return 1;
      continue;
    }
    if(Math.abs(d)>=best) continue;
    // Continue the hollow round the outside of a bend. At a gap the
    // trench runs out under its own turf, short of the path verge.
    if(t<0||t>s.length) {
      if(t<0?s.start:s.end) continue;
      const excess=t<0?-t:t-s.length;
      if(excess>width) continue;
      d=(d<0?-1:1)*Math.hypot(d,excess);
    }
    if(Math.abs(d)>=best) continue;
    best=Math.abs(d);
    const fade=(s.start?smooth(t/3):1)*(s.end?smooth((s.length-t)/3):1);
    drop=depth*fade*smooth((d+.36)/.72)*smooth((width-d)/3.45);
  }
  return drop;
}
export const bankDepth=(x,z,segments)=>section(x,z,segments,0);
export const nearBank=(x,z,r,segments)=>!!section(x,z,segments,r);

function retainingWall(a,b,terrain,segments,rand) {
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const u=dx/length,v=dz/length;
  // Both runs use the same bisector at a bend so the coping meets
  // without overlap, including when the surrounding meadow slopes.
  function mitre(x,z,first) {
    for(const s of segments) {
      if(s.kind!=='haha') continue;
      const point=first?s.b:s.a;
      if(point[0]!==x||point[1]!==z) continue;
      const X=s.b[0]-s.a[0],Z=s.b[1]-s.a[1];
      const tan=(u*Z-v*X)/Math.max(.001,Math.hypot(X,Z)+u*X+v*Z);
      return Math.max(-1,Math.min(1,first?tan:-tan));
    }
    return 0;
  }
  function station(t,point,skew=0) {
    const [x,z]=point||[a[0]+t*u,a[1]+t*v];
    const y=terrain(x,z)+bankDepth(x,z,segments);
    return (d,h)=>[x+d*(skew*u-v),y+h,z+d*(skew*v+u)];
  }
  const n=Math.ceil(length/1.8);
  let p=station(0,a,mitre(...a,true));
  for(let i=1;i<=n;i++) {
    const q=i===n?station(length,b,mitre(...b,false)):station(i*length/n);
    // A slight batter and damp lower course, with an oversailing cap.
    // Only the exposed faces are batched, never whole buried blocks.
    const stone=tint(0x998970,.88+.18*rand());
    quad(p(.48,-1.66),q(.48,-1.66),q(.34,-.68),p(.34,-.68),tint(stone,.73));
    quad(p(.34,-.68),q(.34,-.68),q(.29,-.105),p(.29,-.105),stone);
    quad(p(.29,-.105),q(.29,-.105),q(.29,.054),p(.29,.054),tint(stone,1.1));
    quad(p(-.42,.028),q(-.42,.028),q(.29,.054),p(.29,.054),tint(stone,1.19));
    quad(p(-.42,-.65),q(-.42,-.65),q(-.42,.028),p(-.42,.028),stone);
    p=q;
  }
}

function hurdle(a,b,start,terrain,rand) {
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const u=dx/length,v=dz/length;
  const n=Math.ceil(length/3.2);
  let last;
  for(let i=0;i<=n;i++) {
    const x=a[0]+dx*i/n,z=a[1]+dz*i/n,y=terrain(x,z);
    const post=(d,h)=>[x-v*d,y+h,z+u*d];
    if(i||start) {
      const thick=.122+.024*rand();
      // Leave the buried end open. Square oak posts retain their head grain.
      const top=1.10+.09*rand(),col=tint(0x75614a,.81+.25*rand()),r=thick/2;
      const corners=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([a,b])=>[x+u*a-v*b,y+top,z+v*a+u*b]);
      quad(...corners,col);
      for(const [j,p] of corners.entries()){
        const q=corners[(j+1)%4];
        quad([p[0],y-.28,p[2]],[q[0],y-.28,q[2]],q,p,col);
      }
    }
    if(i) for(const h of [.39,.91]) {
      // Split oak rails between the posts follow the local grade.
      const col=tint(0x897458,.85+.24*rand());
      for(const d of [-.034,.034]) quad(last(d,h),post(d,h),post(d,h+.106),last(d,h+.106),col);
      const k=h+.106;
      quad(last(-.034,k),post(-.034,k),post(.034,k),last(.034,k),tint(col,1.12));
    }
    last=post;
  }
}

export function buildBanks(segments,terrain) {
  const rand=randomStream(1861);
  surface(0);
  for(const {a,b,kind,start} of segments) {
    if(a[0]===b[0]&&a[1]===b[1]) continue;
    if(kind==='haha') {surface(51);retainingWall(a,b,terrain,segments,rand);surface(0);}
    if(kind==='wood') hurdle(a,b,start,terrain,rand);
  }
}
