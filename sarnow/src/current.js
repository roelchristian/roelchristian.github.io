import {tri,surface,randomStream,TAU} from './mesh.js';
import {wheel,floatRadius} from './millPlan.js';

// Ordinary flow, m/s. Grade sets the reach speed. Locally, continuity
// accelerates the water across a shallow gravel bar and slows it in a
// wide pool. Dampen the area ratio because each row gives the maximum
// depth, not an integrated discharge. Flat backwaters still drain.
export function currentSpeed(grade,depth,width,normalWidth) {
  const run=.22+.36*Math.sqrt(Math.max(0,grade)/.006);
  const section=.115*normalWidth*normalWidth/(width*depth);
  return Math.min(1.52,Math.max(.16,run*Math.pow(section,.45)));
}

// Both renderers advance .83 texture metres per second. Integrate the
// travel time at build time, keeping the existing 16-bit vertex layout.
// The mill retains its own 1.78 m/s coordinates and wheel synchronisation.
export function ribbon(race=false,normalWidth=7) {
  let last,distance=0,prevX=0,prevZ=0;
  return (left,right,depth,width)=>{
    const x=(left[0]+right[0])/2,z=(left[2]+right[2])/2,y=(left[1]+right[1])/2;
    if(last) {
      const len=Math.hypot(x-last.x,z-last.z);
      if(!len) return;
      if(race || depth===undefined || last.depth===undefined) distance+=len;
      else {
        const speed=currentSpeed((last.y-y)/len,(last.depth+depth)/2,
          (last.width+width)/2,normalWidth);
        // Bend losses depend on the turn per channel width. Use the
        // centreline, since regional cross-sections stay parallel even
        // where the river meanders. Store the delay in the shared UV.
        const ux=(x-last.x)/len,uz=(z-last.z)/len;
        const turn=Math.abs(ux*prevZ-uz*prevX);
        const bend=Math.min(1,turn*(width+last.width)*.5/len);
        distance+=len*.83/speed*(1+.22*bend);
        prevX=ux;prevZ=uz;
      }
      // Rebase BOTH ends of the next face before the packed value wraps.
      // 2048 is a shared period of the CPU and GPU noise samples.
      if(distance>=4095) {
        distance-=2048;
        last.code-=2048*16*256;
      }
    }
    const code=Math.round(distance*16)*256+(race?128:0);
    const row={left,right,x,y,z,depth,width,code};
    if(last) {
      surface(7);
      // Only the short race needs a grid for the lifting water at the
      // wheel. Elsewhere each span still costs just two triangles.
      const n=race?Math.ceil((code-last.code)/(256*6)):1,w=race?8:1;
      const section=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
      let prev;
      for(let j=0;j<=n;j++) {
        const t=j/n,L=section(last.left,left,t),R=section(last.right,right,t);
        const tag=last.code+256*Math.round((code-last.code)*t/256);
        const next=Array.from({length:w+1},(_,k)=>({
          pos:section(L,R,k/w),uv:tag+Math.round(k*127/w)
        }));
        if(prev) for(let k=0;k<w;k++) {
          const a=prev[k],b=prev[k+1],c=next[k+1],d=next[k];
          tri(a.pos,b.pos,c.pos,a.uv,b.uv,c.uv);
          tri(a.pos,c.pos,d.pos,a.uv,c.uv,d.uv);
        }
        prev=next;
      }
    }
    last=row;
  };
}

// Floats enter the headwater on the positive x side, travelling towards
// negative x at the bottom of the wheel. Each fan leaves on a ballistic arc.
export const strokes=.31*24/TAU;
export function spray() {
  const [x,y,z]=wheel,r=floatRadius;
  const rand=randomStream(1931);
  surface(250);
  for(const side of [-1,1]) {
    const water=side>0?y:-3.1,dx=Math.sqrt(r*r-(y-water)**2);
    const contact=Math.atan2(water-y,side*dx)*24/TAU;
    for(let i=0;i<64;i++) {
      const phase=contact-rand()*.29;
      const seed=(Math.floor((phase-Math.floor(phase))*256)<<16) |
        (Math.floor(rand()*255)<<8) | Math.floor(rand()*255);
      const u=x+side*(dx-.4*rand()),v=z+(rand()-.5)*2.04,s=.009+.021*rand();
      tri([u-s,water,v],[u+s,water,v],[u,water+2.1*s,v+s],seed);
      tri([u,water,v-s],[u,water,v+s],[u-s,water+2.1*s,v],seed);
    }
  }
  surface(0);
}

// In the software renderer retain the affine map from the xz plane to
// water coordinates, so only the visible pixels need to sample a current.
export function currentMap(xyz,bytes,i) {
  const k=i*5,x=xyz[k],z=xyz[k+2],a=xyz[k+5]-x,b=xyz[k+7]-z,
    c=xyz[k+10]-x,d=xyz[k+12]-z,det=a*d-b*c;
  const coord=(j)=>bytes[j+16]*16+bytes[j+17]/16;
  const h=i*20,S=coord(h),T=bytes[h+18]&127;
  const u=coord(h+20)-S,v=coord(h+40)-S,m=(bytes[h+38]&127)-T,n=(bytes[h+58]&127)-T;
  return {x,z,S,T,race:bytes[h+18]>=128,sx:(d*u-b*v)/det,sz:(a*v-c*u)/det,
    tx:(d*m-b*n)/det,tz:(a*n-c*m)/det};
}

// Small, repeating, bilinearly filtered field for the CPU renderer. The
// sky shares the water texture. No geometry changes between frames.
const field=new Float32Array(128*128),rng=randomStream(177);
for(let i=0;i<field.length;i++) field[i]=rng()-.5;
function sample(u,v) {
  const x=Math.floor(u),y=Math.floor(v),a=u-x,b=v-y;
  const i=x&127,j=(x+1)&127,k=(y&127)*128,l=((y+1)&127)*128;
  return (field[k+i]*(1-a)+field[k+j]*a)*(1-b)+(field[l+i]*(1-a)+field[l+j]*a)*b;
}

export function currentLight(map,x,z,seconds) {
  const u=x-map.x,v=z-map.z;
  const s=map.S+map.sx*u+map.sz*v-(map.race?1.78:.83)*seconds;
  const t=(map.T+map.tx*u+map.tz*v-63.5)*(map.race?.0315:.063);
  const wave=sample(s*(map.race?1.1:1.125),t*2.5),q=t+.16*wave;
  const ripple=sample(s*4.5,q*2.8),strand=sample(s*(map.race?1.38:1.375),q*11);
  const light=24*wave+43*ripple+21*strand;
  if(!map.race) return light;
  const d=wheel[0]-x,contact=Math.abs(d<0?d+3:d-1.2);
  const splash=Math.max(0,1-contact*1.54);
  const tail=d<.7?0:Math.max(0,1-(d-.7)/10)*(.54+.17*Math.cos(TAU*(seconds*strokes-d/1.52)));
  const gate=Math.max(0,1-Math.abs(x+436.1)*.25);
  const foam=.41*strand+.18*ripple+.22*wave+.45*(tail+gate+splash)-.175;
  return light+Math.min(121,Math.max(0,foam*318));
}

export function skyTexture(x,z) {
  return .66*sample(x,z)+.24*sample(x*2.42,z*2.42)+.1*sample(x*7,z*7);
}

export function pondLight(x,z,seconds,breeze,travel,rain=0) {
  let spill=0;
  if(x< -328 && x> -486 && z>246 && z<361) {
    const outlet=x< -470,lower=x< -400;
    const u=x+(outlet?479:lower?439.58:334.705),v=z-(outlet?249:lower?254.545:353.285);
    const a=outlet?-.546:lower?-1:-.9165,b=outlet?.838:lower?0:-.4;
    const s=u*a+v*b,t=v*a-u*b;
    if(s>.55 && Math.abs(t)<(outlet?2:3.4))
      spill=126*Math.max(0,1-(s-.55)/(outlet?3:5))*(sample(s*3-seconds*4.2,t*10)+.5);
  }
  if(breeze) {
    const a=sample((x-.048*travel[0])*.7,(z-.048*travel[1])*3.8);
    const b=sample((x-.026*travel[0])*5.2,(z-.026*travel[1])*1.4);
    const ripples=rain>0?rain*31*sample(x*9+seconds*2,z*13):0;
    return spill+ripples+76*breeze[2]*((.32+.68*Math.abs(breeze[1]))*a+(.32+.68*Math.abs(breeze[0]))*b);
  }
  return spill+34*sample(x*.7+seconds*.23,z*3.8+seconds*.61)+
    14*sample(x*1.4-seconds*.16,z*8.2-seconds*.58);
}
