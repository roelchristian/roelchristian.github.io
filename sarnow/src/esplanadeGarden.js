// Two pendants to the parterre. Draw one quarter from the crossing and
// reflect it about both gravel walks, then across the palm-house axis.
import {surface,quad,tri,tint,TAU,randomStream} from './mesh.js';
import {boxSprig,flowers} from './botany.js';

const crossing=-40.4,centre=17.8,walk=1.05,reach=9,span=12.7,mitre=1.5;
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
  const project=([u,v])=>[crossing+dx*u,51+side*(centre+dz*v)];
  const a=(reach-walk)/2,b=(span-walk)/2;
  const [x,z]=project([walk+a,walk+b]);
  gardenBeds.push({x,z,a,b,side,outer:dz>0,project,outline:polygon().map(project),scrolls:[volute.map(project)]});
}

export function gardenBedBlocked(x,z) {
  // A shoulder clears the hedge by 24 cm, including on the mitres.
  const u=Math.abs(x-crossing),v=Math.abs(Math.abs(z-51)-centre);
  const a=Math.min(u-walk,reach-u),b=Math.min(v-walk,span-v);
  return a>-.24 && b>-.24 && a+b>mitre-.24*Math.SQRT2;
}

const mix=([a,b],[u,v],t)=>[a+(u-a)*t,b+(v-b)*t];
// Overlapping cushions of foliage carry the colour in summer. Use the
// parterre's seasonal petal material so winter exposes the clipped box.
function cushion(x,y,z,r,colour,rand) {
  const point=(a,d,h)=>[x+r*Math.cos(a)*d,y+h,z+r*Math.sin(a)*d];
  const top=[x,y+.29+rand()*.088,z],phase=rand()*TAU;
  for(let i=0;i<6;i++) {
    const a=phase+i*TAU/6,b=a+TAU/6;
    surface(3);
    const A=point(a,.87,.172),B=point(b,.87,.172);
    quad(point(a,1,0),point(b,1,0),B,A,tint(0x425d37,.78+.28*rand()));
    tri(A,B,top,tint(0x56733d,.85+.26*rand()));
    surface(92);
    const head=point(a,.54,.284+rand()*.064);
    const p=j=>[head[0]+.115*Math.cos(a+j*TAU/4),head[1]-.052,head[2]+.115*Math.sin(a+j*TAU/4)];
    for(let j=0;j<4;j++) tri(head,p(j),p(j+1),tint(colour,.84+.22*rand()));
  }
}

export function buildGardenBeds(terrain) {
  const rand=randomStream(77182);
  for(const {x,z,outline,project} of gardenBeds) {
    // Sample every arris on the ramp, including the inner edges of the box.
    function onGrade([u,v],h) {return [u,terrain(u,v)+h,v];}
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
    const crown=polygon(.204).map(project),root=polygon(.525).map(project);
    strip(rim,rim,.105,.317,0x324c31);
    strip(rim,crown,.317,.366,0x516a42);
    strip(crown,root,.366,.352,0x567342);
    strip(root,root,.352,.099,0x384e30);
    for(let i=1;i<crown.length;i++) {
      const a=crown[i-1],b=crown[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.08);
      for(let j=0;j<n;j++) boxSprig(...onGrade(mix(a,b,(j+.5)/n),.355),.82);
    }
    const left=sections.map(r=>project(r[0])),right=sections.map(r=>project(r[1]));
    strip(left,left,.098,.345,0x314e33);
    strip(left,right,.345,.338,0x607c46);
    strip(right,right,.338,.097,0x385934);
    for(const j of [0,left.length-1])
      quad(onGrade(left[j],.098),onGrade(left[j],.345),onGrade(right[j],.338),onGrade(right[j],.098),0x385934);

    // A narrow white drift follows the outer turn. The blush and mauve
    // mass at its foot repeats in each reflection about the crossing.
    for(let j=2;j<=24;j++) {
      const [a,b]=sections[j],p=project(mix(a,b,-.45/Math.hypot(a[0]-b[0],a[1]-b[1])));
      cushion(...onGrade(p,.096),.38+.046*rand(),0xf3ebd3,rand);
      if(j%2===0) flowers(...onGrade(p,.11),.64,0);
    }
    for(let j=0;j<18;j++) {
      const t=2.4*j,r=Math.sqrt(j/18);
      const p=project([4.1+r*1.31*Math.cos(t),5.12+r*1.18*Math.sin(t)]);
      cushion(...onGrade(p,.095),.45+.055*rand(),j<6?0xe1b7b2:0xb5a6c5,rand);
      if(j%3===0) flowers(...onGrade(p,.11),.65,1);
    }
  }
  surface(0);
}
