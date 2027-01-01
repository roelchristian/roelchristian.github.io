// Two pendants to the parterre. Draw one quarter from the crossing and
// reflect it about both gravel walks, then across the palm-house axis.
import {surface,quad,tri,tint,TAU,randomStream} from './mesh.js';
import {boxSprig,flowers} from './botany.js';

const crossing=-63,centre=17.8,walk=1.05,reach=10.5,span=12.7,mitre=1.5;
// Parallel inset lines shorten the mitres at the same rate on each side.
function polygon(inset=0) {
  const l=walk+inset,r=reach-inset,t=span-inset,d=mitre-(2-Math.SQRT2)*inset;
  return [[l+d,l],[r-d,l],[r,l+d],[r,t-d],[r-d,t],[l+d,t],[l,t-d],[l,l+d],[l+d,l]];
}

// The paired volutes spring from the crossing. Each uncoils into a
// long bowed stem before turning inwards at the edge of the garden.
const stations=[[2.18,2.83],[3.99,2.64],[5.91,3.36],[6.96,5.07],[7.03,7.47],
  [6.3,9.67],[4.61,10.54],[3.02,9.91],[2.72,8.48],[3.2,7.38],[4.33,7.33],
  [4.82,8.09],[4.34,8.74],[3.86,8.56]];
for(const p of stations)p[0]*=reach/9;
const spine=[];
for(let i=0;i<stations.length-1;i++) {
  const a=stations[Math.max(0,i-1)],b=stations[i],c=stations[i+1],d=stations[Math.min(i+2,stations.length-1)];
  const n=i<8?3:2;
  for(let j=0;j<n;j++) {
    const t=j/n;
    spine.push(b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k])))));
  }
}
spine.push(stations.at(-1));
const sections=spine.map(([u,v],i)=>{
  const [a,b]=spine[Math.max(0,i-1)],[c,d]=spine[Math.min(i+1,spine.length-1)];
  const width=.12+.15*Math.sin(Math.PI*i/(spine.length-1));
  const scale=width/Math.hypot(c-a,d-b);
  return [-1,1].map(s=>[u-s*(d-b)*scale,v+s*(c-a)*scale]);
});
const volute=[...sections.map(r=>r[0]),...sections.map(r=>r[1]).reverse(),sections[0][0]];
export const gardenBeds=[];
for(const side of [-1,1]) for(const dx of [-1,1]) for(const dz of [-1,1]) {
  const project=([u,v])=>[crossing+dx*u,60+side*(centre+dz*v)];
  const a=(reach-walk)/2,b=(span-walk)/2;
  const [x,z]=project([walk+a,walk+b]);
  gardenBeds.push({x,z,a,b,side,outer:dz>0,project,outline:polygon().map(project),scrolls:[volute.map(project)]});
}

export function gardenBedBlocked(x,z) {
  // A shoulder clears the hedge by 24 cm, including on the mitres.
  const u=Math.abs(x-crossing),v=Math.abs(Math.abs(z-60)-centre);
  const a=Math.min(u-walk,reach-u),b=Math.min(v-walk,span-v);
  return a>-.24 && b>-.24 && a+b>mitre-.24*Math.SQRT2;
}

const mix=([a,b],[u,v],t)=>[a+(u-a)*t,b+(v-b)*t];
// Overlapping cushions of foliage carry the colour in summer. Use the
// parterre's seasonal petal material so winter exposes the clipped box.
// The hot colours are nearest the glass, the silver and violet groups
// nearest the box parterre. Match the east and west outlines, but vary
// each collection by leaf colour, height and flower head.
const pelargonium=0xfff5da,heliotrope=0x9070ae,verbena=0xe8a59c;
const collections=[
  [0xad3548,0xf5bfb2,0x537246], // scarlet pelargonium
  [0xeaac50,0xb3432b,0x53602d], // calceolaria
  [0xbbcabb,heliotrope,0x8e9d85], // silver foliage around heliotrope
  [verbena,0x895aaf,0x56733d]
];
function cushion(x,y,z,r,colour,rand,leaf=0x56733d) {
  const point=(a,d,h)=>[x+r*Math.cos(a)*d,y+h,z+r*Math.sin(a)*d];
  const white=colour===pelargonium,n=white&&Math.cos(x+z)>0?4:3;
  const high=colour===verbena?.299:colour===heliotrope?.356:colour===0xbbcabb?.252:.345;
  const wide=white?.151:colour===heliotrope?.136:colour===0xad3548?.165:.119;
  const top=[x,y+high-.055+rand()*.04,z],phase=rand()*TAU;
  // Lift the tender foliage with the flowers. The edging and scroll
  // remain evergreen on the turf when the bedding is taken up.
  // White ribbons are set out before the tender heliotrope.
  surface(92,-1-(white?0:colour===heliotrope?11:5)-Math.floor(Math.abs(x*3+z)%5));
  for(let i=0;i<5;i++) {
    const a=phase+i*TAU/5,b=a+TAU/5;
    const shoulder=t=>point(t,.87+.072*Math.sin(3*t+phase),.165+.022*Math.cos(2*t-phase));
    const A=shoulder(a),B=shoulder(b);
    quad(point(a,1,0),point(b,1,0),B,A,tint(leaf,.64+.29*rand()));
    tri(A,B,top,tint(leaf,.85+.26*rand()));
    // Short, leaning trusses. The stem rises from inside the mound
    // and meets the head where the small florets part at the crown.
    const off=.43+.13*Math.sin(3*a);
    const head=point(a,off,high+.025*rand()-.008*Math.cos(2*a));
    tri(point(a-.09,.34,.169),point(a+.09,.34,.169),head,0x506239);
    const p=j=>[head[0]+wide*Math.cos(a+j*TAU/n),head[1]-(white?.088:.065),head[2]+wide*Math.sin(a+j*TAU/n)];
    for(let j=0;j<n;j++) {
      const petal=tint(colour,.89+.17*rand());
      tri(head,p(j),p(j+1),tint(petal,1.07),tint(petal,.79),petal);
    }
  }
}

export function buildGardenBeds(terrain) {
  const rand=randomStream(77182);
  for(const {x,z,outline,project,outer} of gardenBeds) {
    const [edge,heart,leaf]=collections[(x<crossing?0:2)+(outer?1:0)];
    // Sample every arris on the ramp, including the inner edges of the box.
    function onGrade([u,v],h) {
      const clip=h>.3?.012*Math.sin(1.38*u+2.5*v)+.007*Math.cos(4*u-v):0;
      return [u,terrain(u,v)+h+clip,v];
    }
    function strip(a,b,h,k,col) {
      for(let i=1;i<a.length;i++) {
        quad(onGrade(a[i-1],h),onGrade(a[i],h),onGrade(b[i],k),onGrade(b[i-1],k),tint(col,.96+.08*rand()));
      }
    }
    surface(38);
    const middle=onGrade([x,z],.105);
    for(let i=1;i<outline.length;i++) tri(middle,onGrade(outline[i-1],.105),onGrade(outline[i],.105),0x7d904e);
    surface(16);
    const rim=polygon(.145).map(project);
    strip(outline,outline,.024,.124,0xa3977c);
    strip(outline,rim,.124,.126,0xd8c5a1);
    surface(34);
    const crown=polygon(.204).map(project),root=polygon(.566).map(project);
    strip(rim,rim,.105,.344,0x2b422d);
    strip(rim,crown,.344,.411,0x516a42);
    strip(crown,root,.411,.397,0x567342);
    strip(root,root,.397,.099,0x384e30);
    for(let i=1;i<crown.length;i++) {
      const a=crown[i-1],b=crown[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.08);
      for(let j=0;j<n;j++) boxSprig(...onGrade(mix(a,b,(j+.5)/n),.399),.94);
    }
    const left=sections.map(r=>project(r[0])),right=sections.map(r=>project(r[1]));
    strip(left,left,.098,.372,0x314e33);
    strip(left,right,.372,.366,0x607c46);
    strip(right,right,.366,.097,0x385934);
    for(const j of [0,left.length-1])
      quad(onGrade(left[j],.098),onGrade(left[j],.372),onGrade(right[j],.366),onGrade(right[j],.098),0x385934);

    // A white ribbon links all eight compartments.
    for(let j=2;j<=24;j++) {
      const [a,b]=sections[j],p=project(mix(a,b,-.45/Math.hypot(a[0]-b[0],a[1]-b[1])));
      cushion(...onGrade(p,.096),.402+.048*rand(),pelargonium,rand);
      if(j%2===0) flowers(...onGrade(p,.11),.53+.11*Math.sin(j),0);
    }
    for(let j=0;j<26;j++) {
      const t=2.4*j,r=Math.sqrt(j/26);
      const p=project([4.92+r*1.76*Math.cos(t),5.12+r*1.23*Math.sin(t)]);
      cushion(...onGrade(p,.095),.437+.06*rand(),j<9?heart:edge,rand,leaf);
      if(j%5===0) flowers(...onGrade(p,.11),.65,1);
    }
  }
  surface(0);
}
