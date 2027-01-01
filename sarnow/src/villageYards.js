import {frame} from './buildings.js';
import {terrain} from './estate.js';
import {dependencies} from './villageYardsPlan.js';
import {register} from './exteriorDetail.js';
import {ring,quad,surface,tint,TAU} from './mesh.js';

const oak=0x60432c,pine=0x997044,iron=0x43403c,straw=0xb49451;
function wheel(p,u,h,v,r){
  const edge=(i,r)=>p(u+r*Math.sin(i*TAU/16),h+r*Math.cos(i*TAU/16),v);
  for(let j=0;j<16;j++){
    quad(edge(j,r),edge(j+1,r),edge(j+1,r-.075),edge(j,r-.075),pine);
    if(j%2===0)quad(edge(j-.15,r),edge(j+.15,r),edge(j+.68,.056),edge(j-.68,.056),oak);
  }
}
function outbuilding({roof:[x,z,w,d,a],kind,id,parts}){
  const m=w/2,n=d/2,hay=kind==='hay',byre=kind==='byre';
  const y=terrain(x,z),h=hay?3.92:kind==='cart'?3.16:2.73+(id%6)*.086;
  const {p,block,roof}=frame(x,y,z,a);
  const planks=tint(id%2?0x77583a:0x8b755a,.9+.035*(id%6));
  surface(52);
  for(const {type,u,v,b,t} of parts){
    if(type==='bin'){
      block(u,-.57,v,b,1.36,t,oak);
      register(p(u,.79,v),Math.hypot(b,t)/2,()=>block(u,.79,v,b-.09,.07,t-.07,hay||byre?straw:pine));
    }else if(type==='load'){
      const top=t*.5;
      if(kind==='cart'){
        block(u,.52,0,b-.33,.15,t-.18,pine);
        for(const k of [-1,1]){
          block(u+k*.5,-.34,0,.15,.89,.19,oak);
          block(u+k*(b/2-.22),.66,0,.11,.51,t-.14,planks);
        }
      }else if(kind==='wash'||kind==='cask'){
        for(const k of [-1,1]){
          const r=kind==='wash'?.42:.51;
          ring(...p(u,-.45,k*top*.55),r*.89,kind==='wash'?1.1:1.65,r,planks,8);
        }
      }else if(byre){
        block(u,-.53,0,b,1.14,t,planks);
        block(u,.61,0,b-.15,.12,t-.14,straw);
        for(const k of [-1,1])block(u,0,k*top,.15,2.18,.15,oak);
      }else{
        block(u,-.58,0,b,kind==='rim'?1.08:hay?3.09:1.82,t,hay?straw:planks);
      }
    }else{
      const post=type==='post';
      const half=type==='flank'&&(hay||kind==='wash'||kind==='cart');
      block(u,-.72,v,b,(half?1:h)+.72,t,post?oak:byre?0xc4b79d:planks);
      if(half)block(u,.28,n-.12,.18,h-.28,.19,oak);
    }
  }
  // Roof and posts conceal the top and end grain of the lintel.
  const beam=(u,v,y)=>p(u*m,h-.38+y,n-.12+v*.1);
  for(const v of [-1,1])quad(beam(-1,v,0),beam(1,v,0),beam(1,v,.24),beam(-1,v,.24),oak);
  quad(beam(-1,-1,0),beam(1,-1,0),beam(1,1,0),beam(-1,1,0),oak);
  roof(0,h,0,w+1.1,d+1.24,d*(hay?.51:.35),w-(hay?2:.44),.15,
    hay?0x907441:id%3?0x625145:0x6b5f50,false,hay?54:42);
  register(p(0,h/2,0),m+2,()=>{
    surface(52);
    for(let i=.25;i<w;i+=.31)block(i-m,0,.21-n,.019,h-.18,.018,oak);
    for(let i=.3;i<d;i+=.79)block(0,h-.3,i-n,w,.14,.11,planks);
    const {u,b,t}=parts.find(q=>q.type==='load'),edge=t/2;
    if(kind==='cart'||kind==='rim'){
      for(const k of [-1,1]){
        wheel(p,u,.61,k*edge,.56);
        block(u,.56,k*edge,.18,.14,.22,iron);
      }
      if(kind==='cart')for(const k of [-1,1])block(u+.54*k,.67,0,.085,.18,t+.21,oak);
    }else if(kind==='wash'||kind==='cask'){
      for(const k of [-1,1])for(const y of kind==='wash'?[.12,.53]:[.19,.54,1.03]){
        const r=(kind==='wash'?.42:.51)*(.945+y*.066);
        ring(...p(u,y,k*edge*.55),r,.046,r,iron,10,1,false);
      }
    }else if(kind==='fruit'||kind==='grain'){
      for(let j=0;j<5;j++)block(u,j*.255,0,b+.07,.043,t+.04,oak);
      for(let j=0;j<4;j++)for(let i=-1;i<=1;i++)
        ring(...p(u+i*b*.296,1.24,j*.41-.62),.164,.19,.143,kind==='grain'?0xb39973:i?0x819044:0x955336,6);
    }else if(kind==='linen'){
      for(let k=0;k<5;k++)block(u,1.25+k*.084,0,b-.11,.08,t-.18,k%2?0xe5d9b8:0xb5af9c);
    }else if(kind==='wood'){
      for(let j=0;j<7;j++)for(let i=0;i<6;i++)
        block(u+b*((i+.5)/6-.5),.16*j,edge+.012,b*.15,.144,.09,((j+i)%3)?pine:0xc3a06b);
    }else if(byre){
      for(let j=-3;j<=3;j++)block(u+.22,.68,t*j/8,.069,1.36,.08,pine);
      block(u+.22,2.02,0,.11,.1,t,oak);
    }else for(let j=0;j<7;j++)block(u,j*.34,edge+.02,b,.024,.05,0x89713e);
    surface(0);
  });
  surface(0);
}
export function buildVillageYards(){dependencies.forEach(outbuilding);}
