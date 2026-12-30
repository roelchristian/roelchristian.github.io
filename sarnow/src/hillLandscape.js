import {prospect} from './carpathians.js';
import {sedgeWind} from './herbs.js';
import {estateTree} from './estateTrees.js';
import {BELWEDER,bridleway,hillFootpath,hillDistance} from './hillPlan.js';
import {along,flights,railLines} from './hillWalk.js';
import {terrain,trees,canStand} from './estate.js';
import {box,ring,quad,tri,randomStream,tint,surface,TAU} from './mesh.js';

const {x:X,z:Z,yaw}=BELWEDER;
const c=Math.cos(yaw),s=Math.sin(yaw);

// Leave a fan of high meadow below the parapet. Its edges are staggered,
// with the tallest growth confined to the two flanking spurs.
const south=Math.sin(prospect.yaw),west=-Math.cos(prospect.yaw);
function headroom(x,z) {
  // A second, narrower opening across the bridleway to the Beskids.
  const depth=south*(x-X)+west*(z-Z),side=Math.abs(west*(x-X)-south*(z-Z));
  if(depth>0 && depth<160 && side<7+.32*depth)
    return BELWEDER.y-2-.09*depth-terrain(x,z)+1.6*Math.max(0,side-5-.18*depth);
  const u=c*(x-X)+s*(z-Z),v=s*(x-X)-c*(z-Z);
  if(v<=0 || v>260 || Math.abs(u)>12+.76*v) return Infinity;
  return BELWEDER.y-2-.16*v-terrain(x,z)+Math.max(0,Math.abs(u)-8-.59*v)*.82;
}

// Move existing trees clear of the walks without changing the random
// stream for the rest of the valley.
export function hillTree(x,z,h) {
  if(hillDistance(x,z)<3.3) {
    for(let i=0;i<14;i++) {
      const a=x+5*Math.cos(2.4*i),b=z+5*Math.sin(2.4*i);
      if(hillDistance(a,b)>3.4) { x=a; z=b; break; }
    }
  }
  return [x,z,Math.min(h,Math.max(2,headroom(x,z)))];
}

function handrail([x,z,u,v],i) {
  const y=terrain(x,z),h=terrain(u,v),n=Math.hypot(u-x,v-z);
  const dx=(z-v)*.055/n,dz=(u-x)*.055/n;
  const P=(a,b,k)=>[a+(k?dx:-dx),(a===x?y:h)+.94,b+(k?dz:-dz)];
  const top=[P(x,z,0),P(u,v,0),P(u,v,1),P(x,z,1)];
  quad(...top,0x99734b);
  for(let i=0;i<4;i++) {
    const p=top[i],q=top[(i+1)%4];
    quad(p,q,[q[0],q[1]-.1,q[2]],[p[0],p[1]-.1,p[2]],0x66462e);
  }
  if(!i || railLines[i-1][2]!==x || railLines[i-1][3]!==z) ring(x,y-.3,z,.08,1.15,.064,0x694b34,6);
  ring(u,h-.3,v,.08,1.15,.064,0x694b34,6);
}

// Low, irregular clumps of woodrush and broad leaves on the cut banks.
// Deep roots keep them grounded where the survey triangles meet the slope.
function verge(x,z,rng) {
  for(let j=0;j<3;j++) {
    const a=x+rng()*.61,b=z+rng()*.61,y=terrain(a,b),size=.16+.37*rng();
    sedgeWind(3,y);
    const green=tint(j?0x647731:0x425c29,.88+rng()*.23);
    for(let k=0;k<7;k++) {
      const t=k*2.4+rng()*.42,dx=size*Math.cos(t),dz=size*Math.sin(t);
      const w=.08+.16*rng(),h=size*(.46+.52*rng());
      const l=[a+.5*dx-w*dz,y+h*.83,b+.5*dz+w*dx];
      const r=[a+.5*dx+w*dz,y+h*.65,b+.5*dz-w*dx];
      tri([a,y-.16,b],l,r,green);
      tri(l,r,[a+dx,y+h*(.62+.72*rng()),b+dz],tint(green,1.18));
    }
  }
  surface(0);
}
function stone(x,z,r,h,rng) {
  const y=terrain(x,z),phase=rng()*TAU;
  const p=(i,k)=>[x+Math.cos(phase+i*TAU/5)*r*(1-k*.41),y+(k?h*(.73+.22*Math.sin(i)):-r*.69),
    z+Math.sin(phase+i*TAU/5)*.73*r*(1-k*.33)];
  for(let i=0;i<5;i++) {
    quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),tint(0x968876,.79+rng()*.29));
    tri(p(i,1),p(i+1,1),[x,y+h,z],tint(0xa19477,.9+rng()*.18));
  }
}
function fir(x,z,h) {
  estateTree(x,terrain(x,z),z,h,h*.019,'fir',hillDistance(x,z)<12);
  trees.push([x,z,.4+h*.02]);
}

export function buildHill(tree) {
  const rng=randomStream(4651895);
  const tones=[0x4d6734,0x617939,0x697e3e,0x425d36,0x73843d];
  tree(X-5.6*c-3.1*s,Z-5.6*s+3.1*c,19,true,0x526e34);
  // Reserve the cart tracks and the turning place for the returning rider.
  function plant(x,z) {
    if(x<360 || z< -376 || z>133 || hillDistance(x,z)<3.2 || Math.hypot(x-X,z-Z)<14) return;
    if(z< -331 && (x>810 || x<590)) return;
    if(x>837 && z< -337+.92*(x-920)) return;
    const height=Math.min(10+rng()*14,headroom(x,z));
    if(height<5 || !canStand(x,z) || trees.some(([a,b])=>Math.abs(a-x)<5 && Math.hypot(a-x,b-z)<5)) return;
    if(rng()<.14) fir(x,z,height);
    else tree(x,z,height,rng()<.025,tones[Math.floor(rng()*tones.length)]);
  }
  for(let i=0;i<450;i++) {
    const a=rng()*TAU,r=Math.sqrt(rng());
    plant(711+268*r*Math.cos(a),-135+211*r*Math.sin(a));
  }
  for(const line of [bridleway,hillFootpath]) {
    const length=line.slice(1).reduce((n,[x,z],i)=>n+Math.hypot(x-line[i][0],z-line[i][1]),0);
    const ride=line===bridleway;
    for(let d=14;d<length-13;d+=3.6+rng()*6) {
      const [x,z,dx,dz]=along(line,d),sign=rng()<.5?-1:1;
      const r=sign*(4+rng()*9);
      plant(x-r*dz,z+r*dx);
      if(rng()<.6) {
        const edge=sign*((ride?2.1:1.35)+rng()*.87);
        const a=x-dz*edge,b=z+dx*edge;
        for(let i=0;i<3;i++) stone(a+dx*i*.23,b+dz*i*.23,.08+.26*rng(),.04+.16*rng(),rng);
      }
    }
  }
  for(const {treads} of flights) for(const [x,z,u,v] of treads) {
    const top=terrain(x+.245*u,z+.245*v)+.017;
    box(x,top-.33,z,.56,.33,1.55+rng()*.12,tint(0xb2a38c,.86+.21*rng()),Math.atan2(v,u));
  }
  railLines.forEach(handrail);
  const growth=randomStream(1848);
  for(const [path,offset] of [[hillFootpath,1.25],[bridleway,2.15]]) {
    for(let i=7;i<path.length-5;i++) {
      if(growth()<.38) continue;
      const [x,z]=path[i],[u,v]=path[i-1],d=Math.hypot(x-u,z-v);
      const dx=(x-u)/d,dz=(z-v)/d;
      const side=(growth()<.5?-1:1)*(offset+.88*growth());
      verge(x-dz*side,z+dx*side,growth);
    }
  }
  for(let i=0;i<52;i++) {
    const a=yaw+(growth()-.5)*4.8,r=5+7*growth();
    verge(X+r*Math.sin(a),Z-r*Math.cos(a),growth);
  }
  // A few broken outcrops on the face below the terrace.
  for(let i=0;i<32;i++) {
    const a=yaw+(rng()-.5)*2.4,r=6.8+10*rng();
    stone(X+r*Math.sin(a),Z-r*Math.cos(a),.42+.73*rng(),.19+.57*rng(),rng);
  }
}
