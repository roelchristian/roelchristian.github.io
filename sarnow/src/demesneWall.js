// The porter's dressed plinth gives way to old, more roughly coped masonry.
// All pieces go into the ordinary terrain cells. No moving parts or per-frame work.
import {box,quad,tri,tint,surface,randomStream} from './mesh.js';

const wrought=0x293530, edge=0x46544c, dress=0xd3c4a7;

function run({a,b,kind,start,end},terrain,joints,ditchEnds) {
  const dx=b[0]-a[0], dz=b[1]-a[1], len=Math.hypot(dx,dz);
  if(len<.01) return;
  const x=dx/len, z=dz/len, angle=Math.atan2(dz,dx);
  const grade=u=>terrain(a[0]+u*x,a[1]+u*z);
  // Mitre side faces and coping at changes of bearing without moving the
  // centreline. Free ends and changes of material disappear into piers.
  function mitre(point) {
    const links=joints.get(String(point));
    const other=links.find(q=>q!==a && q!==b);
    if(!other || links.length!==2) return 0;
    const dir=point===a?-1:1;
    const X=(other[0]-point[0])*dir,Z=(other[1]-point[1])*dir;
    const shift=(z*X-x*Z)/Math.max(.001,Math.hypot(X,Z)+x*X+z*Z);
    return Math.max(-1.5,Math.min(1.5,shift));
  }
  const left=start?0:mitre(a), right=end?0:mitre(b);
  const p=(u,h,v=0)=>{
    const f=u+v*(u<1e-6?left:len-u<1e-6?right:0);
    return [a[0]+f*x-v*z,h,a[1]+f*z+v*x];
  };
  const block=(u,h,v,w,H,d,c)=>box(...p(u,h,v),w,H,d,c,angle);
  const rand=randomStream(Math.round(a[0]*577+a[1]*1151));
  const iron=kind==='iron', farm=kind==='farm';
  const height=iron?.465:farm?.93:1.1, width=iron?.215:farm?.24:.255;
  const wall=iron?0xd3c5ad:farm?0xb3a68b:0xc4b598;

  function pier(u) {
    const g=grade(u), h=iron?1.84:farm?1.28:1.42;
    surface(13);
    block(u,g-.29,0,.57,h+.29,.57,iron?0xe1d1b4:wall);
    surface(16);
    if(iron) {
      block(u,g-.2,0,.645,.57,.645,0xb2a28a);
      block(u,g+.37,0,.62,.072,.62,dress);
      block(u,g+h-.115,0,.601,.064,.601,dress);
    }
    block(u,g+h,0,.658,.105,.658,iron?0xe3d4b9:0xb2a487);
    if(iron) block(u,g+h+.105,0,.54,.078,.54,dress);
  }

  // A service leaf pinned back against the coping, clear of the cartway.
  function gate(u,dir) {
    const g=Math.max(grade(u)+.145,grade(u+dir*4.58)+.06),v=.353;
    surface(17);
    for(const t of [.17,2.37,4.57]) block(u+dir*t,g,v,.124,.907,.09,0x705039);
    for(const h of [.046,.416,.761]) block(u+dir*2.37,g+h,v,4.4,.11,.069,0x826145);
    const q=(t,h)=>p(u+dir*t,g+h,v+.039);
    for(const t of [.21,2.41])
      quad(q(t,.09),q(t+2.12,.75),q(t+2.12,.855),q(t,.195),0x77563c);
    surface(0);
    for(const h of [.08,.788]) block(u+dir*.265,g+h,v+.052,.53,.046,.019,wrought);
  }

  // Parallel rails are narrow, two-sided strips in cross section. A second
  // plane keeps the pickets visible from the carriage at an oblique angle.
  function grille(l,r,y,Y) {
    surface(0);
    for(const k of [.27,1.095]) {
      const h=y+k,H=Y+k;
      quad(p(l,h),p(r,H),p(r,H+.053),p(l,h+.053),wrought);
      quad(p(l,h+.04,-.032),p(r,H+.04,-.032),p(r,H+.04,.032),p(l,h+.04,.032),edge);
    }
    const count=Math.max(1,Math.round((r-l)/.18));
    for(let i=0;i<count;i++) {
      const t=(i+.5)/count, u=l+(r-l)*t, h=y+(Y-y)*t+.13, top=h+1.096;
      quad(p(u-.018,h),p(u+.018,h),p(u+.018,top),p(u-.018,top),wrought);
      quad(p(u,h,-.018),p(u,h,.018),p(u,top,.018),p(u,top,-.018),edge);
      tri(p(u-.045,top),p(u+.045,top),p(u,top+.105),wrought);
    }
  }

  const n=Math.max(1,Math.ceil(len/(iron?4.1:3.1)));
  let y=grade(0)+height;
  for(let i=0;i<n;i++) {
    const l=len*i/n, r=len*(i+1)/n, Y=grade(r)+height;
    const c=tint(wall,.938+.096*rand()), w=width+.043;
    surface(iron?13:51);
    for(const side of [-1,1]) {
      const v=side*width;
      quad(p(l,y-height-.36,v),p(r,Y-height-.36,v),p(r,Y,v),p(l,y,v),c);
      quad(p(l,y,v),p(r,Y,v),p(r,Y,side*w),p(l,y,side*w),0x807765);
      if(!iron && r-l>.55 && rand()<.24) {
        // A long replacement stone over a small drainage opening.
        const u=(l+r)/2,h=(y+Y)/2-height+.17, f=v+side*.012;
        quad(p(u-.065,h-.135,f),p(u+.065,h-.135,f),p(u+.065,h,f),p(u-.065,h,f),0x463f34);
        quad(p(u-.22,h,f),p(u+.22,h,f),p(u+.22,h+.11,f),p(u-.22,h+.11,f),0xd3c6ac);
      }
    }
    surface(16);
    const cuts=Math.max(1,Math.round((r-l)/(iron?1.15:2.25)));
    for(let j=0;j<cuts;j++) {
      const L=l+(r-l)*j/cuts, R=l+(r-l)*(j+1)/cuts;
      const h=y+(Y-y)*j/cuts, H=y+(Y-y)*(j+1)/cuts;
      const cap=tint(iron?dress:farm?0xa49980:0xb5aa91,.91+.13*rand());
      for(const s of [-w,w]) {
        quad(p(L,h,s),p(R,H,s),p(R,H+.109,s),p(L,h+.109,s),cap);
        quad(p(L,h+.109,s),p(R,H+.109,s),p(R,H+.144),p(L,h+.144),cap);
      }
    }
    if(iron) {
      grille(l,r,y,Y);
      if(i>0) pier(l);
    }
    y=Y;
  }
  if(start) pier(0);
  if(end) pier(len);
  if(farm && len>4.6) {
    if(start && !ditchEnds.has(String(a))) gate(0,1);
    if(end && !ditchEnds.has(String(b))) gate(len,-1);
  }
}

export function buildWalls(segments,terrain) {
  const walls=segments.filter(s=>['stone','farm','iron'].includes(s.kind));
  const joints=new Map(),ditchEnds=new Set();
  for(const {kind,a,b} of segments) if(kind==='haha') {
    ditchEnds.add(String(a));
    ditchEnds.add(String(b));
  }
  for(const {a,b} of walls) {
    for(const [point,other] of [[a,b],[b,a]]) {
      const key=String(point);
      if(!joints.has(key)) joints.set(key,[]);
      joints.get(key).push(other);
    }
  }
  // A single pier belongs to the grander of two adjoining treatments.
  // Do not hang a field gate at a mere change of masonry.
  const terminals=new Set();
  for(const kind of ['iron','stone','farm']) for(const s of walls) {
    if(s.kind!==kind) continue;
    const start=s.start&&!terminals.has(String(s.a)),end=s.end&&!terminals.has(String(s.b));
    if(start) terminals.add(String(s.a));
    if(end) terminals.add(String(s.b));
    run({...s,start,end},terrain,joints,ditchEnds);
  }
  surface(0);
}
