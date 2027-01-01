// Wash bars, shingle and marginal fen. Each colony has its own seed so
// changes upstream cannot move the beds of rushes beside another bridge.
import {burns,burnBridges} from './foothillWater.js';
import {terrain} from './estate.js';
import {channels,bridges,channelAt} from './waterways.js';
import {halfChannel,riverX,riverLevel,riverOffset,riverRadius,regionEdges,roadX,regionStream} from './regionPlan.js';
import {tri,surface,randomStream,tint,TAU} from './mesh.js';
import {sedgeWind,reedWind} from './herbs.js';
import {register} from './exteriorDetail.js';

const {cos,sin}=Math;
const rock=[0x948168,0xa6987c,0x857a66,0x656457,0x928674,0x76716b,0xb8aa8f];

// Short, worn sandstone fragments. A dark buried skirt seats each stone
// in the slope. Keep the long axes loosely aligned along the current.
function stone(x,y,z,r,angle,wet,rng) {
  surface(16);
  const a=cos(angle),b=sin(angle),w=.5+.42*rng(),h=.29+.45*rng();
  const c=tint(rock[Math.floor(rng()*rock.length)],wet?.68:.96);
  const point=(u,v,t)=>[x+r*(a*u-b*w*v),y+r*t,z+r*(a*w*v+b*u)];
  const peak=point(.36*rng()-.18,.36*rng()-.18,h),n=r>.15?7:5;
  const foot=tint(c,.47),crest=tint(c,1.14);
  let prev,first;
  for(let j=0;j<=n;j++) {
    const t=(j+rng()*.38)*TAU/n,d=.82+.23*rng(),u=d*cos(t),v=d*sin(t);
    const pair=j===n?first:[point(u,v,r>.095?-.64:-.21),point(u*.79,v*.79,h*(.34+.43*rng()))];
    if(!j) first=pair;
    else {
      const [p,q]=prev,[s,t]=pair;
      if(r>.095) {
        tri(p,q,s,foot,c,foot);
        tri(s,q,t,foot,c,c);
        tri(q,peak,t,c,crest,c);
      } else tri(p,peak,s,foot,crest,foot);
    }
    prev=pair;
  }
}

function tuft(x,y,z,tall,rng) {
  const h=tall?1.03+.91*rng():.25+.52*rng();
  const leaf=tint(tall?0x7e8947:0x69813e,.75+.38*rng());
  const root=[x,y-.11,z],phase=rng()*TAU;
  if(tall) reedWind(3,y); else sedgeWind(3,y);
  for(let i=0;i<6;i++) {
    const a=phase+i*2.4,u=cos(a),v=sin(a),w=.019+.024*rng();
    const r=.13+.31*rng(),rise=h*(.49+.52*rng());
    const bend=[x+.41*r*u,y+.73*rise,z+.41*r*v];
    const tip=[x+r*u,y+rise*(tall?1:.94-.41*rng()),z+r*v];
    const left=[bend[0]-v*w,bend[1],bend[2]+u*w],right=[bend[0]+v*w,bend[1],bend[2]-u*w];
    tri(root,left,right,tint(leaf,.52),leaf,leaf);
    tri(left,tip,right,leaf,tint(leaf,1.27),leaf);
  }
  if(!tall) return;
  // A loose russet panicle follows the wind with the same root as its stem.
  const dx=.16*cos(phase),dz=.16*sin(phase),top=[x+dx,y+h,z+dz];
  tri([x-.013,y-.09,z],[x+.013,y-.09,z],top,leaf);
  tri([x,y-.09,z-.013],[x,y-.09,z+.013],top,leaf);
  for(let k=0;k<4;k++) {
    const a=phase+k*1.62,t=.77+k*.054;
    tri([x+dx*t,y+h*t,z+dz*t],[x+dx+.063*cos(a),y+h*(t+.094),z+dz+.063*sin(a)],
      top,0x765138,0xae885b,0xc7ac7c);
  }
}

// Capture only small arrays of planted positions. The cached builders
// must never retain the terrain grid or the survey's height sampler.
function plant(points,seed,angle,gravel,reed,size,closeOnly) {
  function draw(start,end) {
    const rng=randomStream(seed+start);
    for(let i=start;i<end;i+=4) {
      const x=points[i],y=points[i+1],z=points[i+2],dry=points[i+3];
      if(gravel || dry<-.09) {
        const r=i===0?size:.026+size*.72*rng()**2;
        if(dry>-.62*r) stone(x,y,z,r,angle+1.44*rng()-.72,dry<.07,rng);
      } else tuft(x,y,z,reed && dry<.2 && rng()<.65,rng);
    }
    surface(0);
  }
  // One permanent landmark in a fraction of the patches. Finer groups
  // are built only near the camera, within the existing exterior budget.
  const nearEstate=Math.abs(points[0])<800 && Math.abs(points[2])<900;
  // The Medweżanka already has a continuous bed, coloured flood banks
  // and two crossings at distance. Stream its stones and reeds locally.
  const split=closeOnly?0:nearEstate ? (seed%3===0?12:4) : seed%3===0?4:0;
  if(split) draw(0,4);
  // A drowned patch may contain no exposed stones. Replay the radius
  // draws only up to the first visible stone before reserving a cell.
  const probe=randomStream(seed+split);
  for(let i=split;i<points.length;i+=4) {
    const dry=points[i+3];
    if(!gravel && dry>=-.09 || dry>-.62*(i===0?size:.026+size*.72*probe()**2)) {
      register(points,8,()=>draw(split,points.length));
      break;
    }
  }
}

function open(x,z) {
  if(x< -417 && x> -485 && z>191 && z<259) return false;
  for(const [a,b,u,v,w] of bridges) {
    const dx=x-a,dz=z-b;
    if(Math.abs(dx*u+dz*v)<14 && Math.abs(dx*v-dz*u)<w/2+4.2) return false;
  }
  return true;
}

function colony(seed,x,z,u,v,side,level,grade,bias,ground,closeOnly=false) {
  const rng=randomStream(Math.imul(seed,0x9e3779b1));
  const coarse=Math.min(1,Math.abs(grade)*35+.39*Math.max(0,1+z/6100));
  const gravel=rng()<.19+.56*coarse-.37*bias;
  const reed=!gravel && Math.abs(grade)<.014 && rng()<.67;
  const size=.12+.17*coarse+.104*rng();
  const spread=1.15+2.25*rng();
  const points=[];
  for(let j=0;j<(gravel?21:13);j++) {
    const along=j?(rng()+rng()-1)*spread:0;
    const across=side*((gravel?-.24:-.12)+rng()*(reed?.65:1.12));
    const a=x+along*u-across*v,b=z+along*v+across*u;
    const y=ground(a,b),dry=y-level-along*grade;
    if(dry<-.16 || dry>.46) continue;
    points.push(a,y,b,dry);
  }
  if(points.length>=12) plant(new Float32Array(points),seed,Math.atan2(v,u),gravel,reed,size,closeOnly);
}

export function buildRiverBanks(ground=terrain,rows=regionStream.map(([,z])=>-z)) {
  for(const [id,[line,,widths,,shifts]] of channels.entries()) {
    const rng=randomStream(47987+id);
    let next=3+rng()*7;
    for(let j=1;j<line.length;j++) {
      const [a,b]=line[j-1],[c,d]=line[j],len=Math.hypot(c-a,d-b),u=(c-a)/len,v=(d-b)/len;
      for(;next<len;next+=(id<3?4:id>=8?12:8)*(1+2.1*rng())) {
        const t=next/len,side=rng()<.5?-1:1,r=(widths[j-1]*(1-t)+widths[j]*t)/2;
        const x=a+u*next-v*r*side,z=b+v*next+u*r*side;
        if(!open(x,z)) continue;
        const here=channelAt(x,z),ahead=channelAt(x+u,z+v);
        if(!here || !ahead || Math.abs(here.edge)>.4) continue;
        colony(47987+id*10000+j*7+Math.round(t*5),x,z,u,v,side,here.level,
          ahead.level-here.level,side*shifts[j],z< -2240?terrain:ground,here.med);
      }
      next-=len;
    }
  }
  // Gravel on the steeper inclines, broken rush beds in the flatter
  // reaches. The existing near-camera budget owns the individual tufts.
  for(const [id,[line,width]] of burns.entries()){
    for(let j=1;j<line.length;j+=id<4?4:2){
      const [x,z,y]=line[j],a=line[j-1],dx=x-a[0],dz=z-a[1],len=Math.hypot(dx,dz);
      if(!len||burnBridges.some(([u,v])=>(x-u)**2+(z-v)**2<14**2))continue;
      const side=Math.sin(j*9.2+id)>.1?1:-1,r=side*width*.5;
      colony(42500+j+id*1000,x-dz*r/len,z+dx*r/len,dx/len,dz/len,side,y,
        (y-a[2])/len,Math.sin(.67*j),terrain,true);
    }
  }
  // Interpolate between the actual mesh rows. A long oblique reach may
  // advance by several river widths between neighbouring cross-sections.
  const rng=randomStream(625911);
  let next=0;
  for(let j=1;j<rows.length;j++) {
    const a=-rows[j-1],b=-rows[j],side=rng()<.5?-1:1;
    const p=riverX(a)+side*halfChannel(a),q=riverX(b)+side*halfChannel(b);
    const len=Math.hypot(q-p,b-a),u=(q-p)/len,v=(b-a)/len;
    const lo=riverLevel(-a),hi=riverLevel(-b);
    for(;next<len;next+=9+25*rng()) {
      const t=next/len,x=p+(q-p)*t,z=a+(b-a)*t;
      const [north,south]=regionEdges(z);
      if(x<north-30 || x>south+30 || Math.abs(z+3800)<19 || Math.abs(x-roadX(z))<11) continue;
      const bias=side*riverOffset(z),scale=riverRadius(z)/halfChannel(z);
      const ground=(X,Z)=>{
        const f=(Z-a)/(b-a),edge=side*(X-p-(q-p)*f);
        return lo+(hi-lo)*f+edge*(edge<0?.3:Math.min(.26,scale*.34*(1+bias)));
      };
      colony(625911+j*17+Math.round(t*10),x,z,u,v,side,lo+(hi-lo)*t,
        (hi-lo)/len,bias,ground);
    }
    next-=len;
  }
  surface(0);
}
