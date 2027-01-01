// Both churches were timber buildings by 1801. The upper, listed as a
// chapel in 1885, still has its inscribed west doorway and detached NW
// tower (decerkva.org.ua/nahuevychi.html). For the lost lower church see
// Slobodian, p.165 and the Nahujevychi reserve's account of the Franko
// gifts (ZAXID.NET, 13 Feb 2026). The furnishings, dimensions and gates
// are interpretations. The paintings reuse Sarnów's icon repertory.
import {box,quad,ring,surface,hip,tri,TAU} from './mesh.js';
import {register} from './exteriorDetail.js';
import {panel,cross,candle,rosette,chandelier,gold,bronze,red,ivory,green} from './fittings.js';

const signs=[-1,1],wood=0x805636,oak=0x533628,shingle=0x514539,iron=0x382e26;
export const parishFences=[[-18,-16,21,-16],[21,-16,21,16],[21,16,1.7,16],[-1.7,16,-18,16],
              [-18,-16,-18,-2],[-18,2,-18,16]];
let churches=[];
export function setParishes(lots){
  churches=lots.filter(p=>p[4]==='church'||p[4]==='chapel');
}

// First visits from the regional directory may never have passed a
// church which requested the shared paintings and feasts.
export function nearNahujChurch(x,z){
  if(x<2900||z<2100)return false;
  return churches.some(([a,b])=>Math.abs(a-x)<90&&Math.abs(b-z)<90);
}

// The approach stays open from the road on the north or the west gate.
// Within a precinct only the church supersedes its old solid footprint.
export function parishBlocked(x,z,mounted=false){
  for(const [a,b,w,d,kind] of churches){
    const u=x-a,v=z-b,t=Math.abs(u),e=d/2;
    if(u< -19||u>22||Math.abs(v)>17)continue;
    for(const [l,n,r,f] of parishFences)
      if(u>Math.min(l,r)-.4&&u<Math.max(l,r)+.4&&v>Math.min(n,f)-.4&&v<Math.max(n,f)+.4)return true;
    if(t>w/2+.4||v< -e-.4||v>e+.4)continue;
    const upper=kind==='chapel',west=w*(upper?.375:.5);
    if((v< -d*.2-.4&&t>w*.375+.4)||(v>d*.2+.4&&t>west+.4))return false;
    if(mounted)return true;
    if(v>e-.55)return t>.76;
    if(v< -d*.2+1)return true;                         // solea and screen
    if(v<d*.2+.4&&t>w/2-.59||v>d*.2-.4&&t>west-.59)return true;
    if(t<1&&Math.abs(v)<.82)return true;               // tetrapod
    return t>w/2-1.05&&Math.abs(v)<2.48;              // wall benches
  }
  return null;
}

function enclosure(x,z,height){
  surface(25);
  for(const [a,b,c,d] of parishFences){
    const n=Math.ceil(Math.hypot(c-a,d-b)/3.3),dx=(c-a)/n,dz=(d-b)/n;
    let last;
    for(let i=0;i<=n;i++){
      const X=x+a+i*dx,Z=z+b+i*dz,Y=height(X,Z);
      const point=h=>[X,Y+h,Z];
      if(last)for(const h of [.35,.83])quad(last(h),point(h),point(h+.14),last(h+.14),wood);
      if(i!==n||d===-2){
        for(const [u,v] of [[.078,0],[0,.078]])
          quad([X-u,Y-.25,Z-v],[X+u,Y-.25,Z+v],[X+u,Y+1.17,Z+v],[X-u,Y+1.17,Z-v],oak);
      }
      last=point;
    }
  }
  const y=height(x,z+16);
  for(const s of signs)box(x+s*1.7,y-.25,z+16,.24,2.79,.24,oak);
  hip(x,y+2.54,z+16,4.36,1.55,.79,3.86,.05,shingle);
  box(x,y+3.32,z+16,.065,.83,.065,iron);
  box(x,y+3.83,z+16,.48,.065,.065,iron);
}

function furnishings(x,y,z,w,d,upper){
  const f={p:(u,k,v)=>[x+v,y+k,z-u],
    block:(u,k,v,l,h,b,c)=>box(x+v,y+k,z-u,b,h,l,c)};
  const {block}=f,r=d*.2-.33;
  surface(25);
  block(r,.07,0,.95,.18,w-.46,wood);
  block(r,.25,0,.39,5.56,w-.38,upper?0x694327:0x57422b);
  block(r-.19,.26,0,.09,3.49,w-.7,upper?red:green);
  for(const s of signs){
    for(const [v,index] of [[1.27,s<0?1:2],[3.2,s<0?0:3]])
      panel(f,r-.32,1.03,v*s,.94,1.61,index);
    block(r-.27,.26,2.24*s,.12,2.26,.73,red);
    cross(f,r-.35,1,2.24*s,.75);
    block(r-.27,.26,.32*s,.12,2.4,.595,red);
    cross(f,r-.35,1.22,.32*s,.77);
    for(const v of [.687,1.811,2.66,3.752])block(r-.32,.26,v*s,.14,2.62,.095,gold);
    block(.1,.47,(w/2-.5)*s,4.14,.1,.54,oak);
    for(const u of [-1.68,1.68])block(u,.06,(w/2-.5)*s,.15,.41,.45,wood);
  }
  for(const k of [.28,2.82,3.8])block(r-.26,k,0,.31,.105,w-.64,gold);
  panel(f,r-.34,3,0,1,.71,6);
  cross(f,r-.27,4,0,1.27);
  // An embroidered cover and metal-bound Gospel, with a silver binding
  // at the church in which Ivan Franko was baptised.
  for(const s of signs)for(const q of signs)block(.31*s,.07,.46*q,.1,.85,.1,oak);
  block(0,.92,0,.89,.09,1.17,oak);
  block(0,1.01,0,.9,.03,1.19,ivory);
  block(-.449,.59,0,.03,.45,1.19,ivory);
  for(const k of [.64,.71])block(-.47,k,0,.02,.035,1.18,red);
  const binding=upper?bronze:0xc1beb1;
  block(0,1.04,0,.46,.09,.33,binding);
  block(0,1.132,0,.32,.014,.035,red);
  block(.06,1.134,0,.036,.014,.18,red);
  register([x,y+3,z],8,()=>{
    for(const s of signs){
      for(let i=0;i<6;i++)panel(f,r-.31,3.06,s*(.86+i*.536),.435,.56,s<0?17-i:18+i);
      for(const v of [1.27,3.2])rosette(f,r-.34,.67,v*s,.19);
      for(const v of [.32,2.24])rosette(f,r-.35,.74,v*s,.165,8);
      for(const v of [.687,1.811,2.66,3.752])
        for(const k of [.36,2.63])block(r-.32,k,v*s,.21,.16,.19,bronze);
      const h=.38;
      candle(f,.16,1.04,.43*s,h);
      // A single fan meets at the wick flame's tip. A zero-radius
      // upper ring would leave a second, collapsed face on each side.
      const [cx,cy,cz]=f.p(.16,1.04+h,.43*s);
      const rim=i=>[cx+h*.034*Math.cos(i*TAU/7),cy,cz+h*.034*Math.sin(i*TAU/7)];
      const tip=[cx,cy+h*.133,cz];
      surface(62);
      for(let i=0;i<7;i++)tri(rim(i),rim(i+1),tip,0xffd57a);
      surface(0);
    }
    chandelier(f,-1.85,5.83,3.24,.58,upper?6:8);
  },()=>{
    for(const s of signs)for(let i=0;i<5;i++)
      rosette(f,r-.355,1.02+i*.33,s*(.32+.14*(i%2?1:-1)),.078,8);
  });
}

export function parishChurch(lot,y,foot,height,lowerChurchRoof,crown){
  const [x,z,w,d,kind]=lot,upper=kind==='chapel',west=z+d/2;
  enclosure(x,z,height);
  for(const j of [-1,0,1]){
    const full=!j||!upper&&j===1,Z=z+j*d*.35,W=full?w:w*.75,D=d*(j?.3:.4),h=full?5.91:4.81;
    surface(16);
    box(x,foot,Z,W+.11,y+.068-foot,D,0x8f7c66);
    surface(25);
    box(x,y+.06,Z,W,.015,D,0xad8051);
    box(x,y+h-.12,Z,W,.12,D,oak);
    for(const s of signs){
      const X=x+s*(W/2-.12);
      box(X,y+.07,Z,.24,h-.07,D,upper?0x785034:wood);
      for(const off of j?[0]:[-1.51,1.51]){
        const a=Z+off;
        box(X,y+3.17,a,.31,1.39,1.08,0x425453);
        surface(41);
        box(X-s*.161,y+3.19,a,.022,1.35,1.03,ivory);
        surface(25);
        box(X,y+3.17,a,.39,1.4,.069,oak);
        box(X,y+3.96,a,.39,.08,1.09,oak);
      }
      // The shingle skirt must remain open underneath inside the church.
      const e=y+2.5,u=X+s*1.17,v=X+s*.12;
      quad([u,e,Z-D/2],[u,e,Z+D/2],[v,e+.58,Z+D/2],[v,e+.58,Z-D/2],shingle);
    }
    if(j===-1){
      box(x,y+.07,z-d/2+.12,W,h-.07,.24,wood);
      box(x,y+.07,z-d*.2,w,5.84,.18,wood);
      const east=z-d/2;
      quad([x-W/2-1.05,y+2.5,east-1.05],[x+W/2+1.05,y+2.5,east-1.05],
        [x+W/2,y+3.08,east],[x-W/2,y+3.08,east],shingle);
      hip(x,y+h,Z,W+1.31,D+.98,W*.42,.13,D*.69,shingle);
    }
    if(j===1){
      for(const s of signs){
        box(x+s*(W/4+.57),y+.07,west-.12,W/2-1.14,2.49,.24,wood);
        box(x+s*1.13,y+.07,west-.11,.18,2.49,.42,oak);
        // Heavy leaves held open flat against the wall.
        box(x+s*1.66,y+.1,west+.063,1.04,2.36,.096,oak);
        for(const k of [.45,2.1])box(x+s*1.59,y+k,west+.124,.88,.085,.04,iron);
        if(upper)box(x+s*(W+w)/4,y+.07,z+d*.2,(w-W)/2,5.84,.21,wood);
      }
      box(x,y+2.56,west-.12,W,h-2.56,.24,wood);
      box(x,y+2.47,west,2.58,.21,.43,oak);
      quad([x-W/2-1.05,y+2.5,west+1.05],[x+W/2+1.05,y+2.5,west+1.05],
        [x+W/2,y+3.08,west],[x-W/2,y+3.08,west],shingle);
      if(upper){
        box(x,y+h-.02,z+d*.2,w,5.93-h,.17,wood);
        hip(x,y+h,Z,W+1.31,D+.98,W*.42,.13,D*.69,shingle);
      }else lowerChurchRoof(x,y,z,w,d);
    }else if(!j&&upper){
      const r=W*.39;
      hip(x,y+h,Z,W+1.31,D+.98,1.35,1.97*r,1.97*r,shingle);
      crown(x,y+h+1.3,Z,r,5);
    }
    register([x,y+3,Z],8,()=>{
      surface(25);
      for(const s of signs){
        const a=x+s*W/2;
        for(const q of signs){
          const b=Z+q*(D/2-.14);
          box(a,y+.09,b,.19,2.41,.26,oak);
          box(a+s*.37,y+2.42,b,.92,.18,.22,oak);
        }
        for(let row=1;row<h/.24;row++){
          const k=y+.24*row;
          for(const u of [a+s*.01,a-s*.25])
            quad([u,k,Z-D/2],[u,k,Z+D/2],[u,k+.018,Z+D/2],[u,k+.018,Z-D/2],oak);
        }
        for(const q of j?[0]:[-1.51,1.51])
          for(const k of [3.07,4.56])box(a-s*.12,y+k,Z+q,.5,.11,1.27,oak);
      }
      if(j===1){
        for(const s of signs){
          for(let i=1;i<=4;i++)box(x+s*(1.13+i*.21),y+.1,west+.117,.016,2.36,.014,iron);
          for(const k of [.45,2.1])for(const q of signs){
            const a=x+s*1.95,b=y+k,t=west+.148;
            quad([a,b-.032,t],[a+s*.17,b+q*.14-.032,t],
              [a+s*.17,b+q*.14+.032,t],[a,b+.032,t],iron);
          }
        }
        for(const k of [2.51,2.63])box(x,y+k,west+.221,2.5,.018,.016,0xbe905c);
        box(x,y+2.51,west+.233,.021,.13,.023,0xbe905c);
        box(x,y+2.59,west+.233,.107,.023,.024,0xbe905c);
      }
      for(let k=1;k<D/1.45;k++)box(x,y+h-.32,Z-D/2+k*1.45,W,.2,.17,oak);
      for(let k=1;k<W/.32;k++)box(x-W/2+.32*k,y+.075,Z,.009,.004,D,oak);
    });
  }
  furnishings(x,y,z,w,d,upper);
}

// Wind braces between the posts of the open bell chamber, bell ropes,
// a carved lintel and bronze bosses on the forged straps.
export function bellDetail(x,y,z,w){
  register([x,y+5,z],7,()=>{
    const top=y+.38+3.44+.74+2.59+.74,r=w*.78*.78;
    surface(25);
    for(const s of signs){
      for(const q of signs)for(const turn of [true,false]){
        const p=(a,b)=>turn?[x+s*r*.47,top+b,z+q*a]:[x+q*a,top+b,z+s*r*.47];
        quad(p(r*.47,1.25),p(r*.47,1.47),p(.78,2.4),p(.61,2.4),oak);
      }
      ring(x+s*r*.22,y+3,z,.023,top-y-1.5,.023,0xa18a60,5);
      for(const k of [.71,2.1])box(x-.22+s*.31,y+k,z+w/2+.155,.059,.056,.043,bronze);
    }
    box(x,y+2.52,z+w/2+.1,1.71,.16,.32,oak);
  });
}
