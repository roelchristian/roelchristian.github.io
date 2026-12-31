// Plate I fixes the five settlements and marks a church at each.
// Individual holdings, the form of the timber churches and the extent of
// cultivation are interpretations. Use one plan for the map and the walk.
import {districtRoutes,districtSites} from './districtPlan.js';
import {valleyRoads} from './valleyPlan.js';
import {box,hip,quad,randomStream,ring,surface,tint,treeWind,leafQuad,winterBoughs} from './mesh.js';
import {drying,sheaves} from './harvestSeason.js';

export const districtViews=[],districtBuildings=[];
const villages=[],signs=[-1,1];
const oak=0x593d2b,stone=0x867962,cream=0xe5d8b9;
// Slug, common name in all three editions, search forms, reach of the
// frontages, interval between holdings, local roof palette and church type.
const profiles=[
  ['niedzwiedza','Niedźwiedza','Niedzwiedza Medvezha Медвежа',127,26,0x826748,0],
  ['uniatycze','Uniatycze','Uniatychi Унятичі',174,23,0x92805b,1],
  ['nahujowice','Nahujowice','Nahuievychi Nagujowice Нагуєвичі',180,21,0x84694c,2],
  ['jasienica','Jasienica Solna','Yasenytsia Silna Ясениця-Сільна',142,28,0x695340,1],
  ['bronica','Bronica','Bronytsia Брониця',163,25,0x988057,0]
];
for(const [slug,label,aliases,reach,spacing,roof,style] of profiles){
  const [x,z]=districtSites[slug],rng=randomStream(1885+x*13+z);
  const lots=[],trees=[],stooks=[],roads=[],points=[];
  villages.push({x,z,lots,trees,stooks,roof,style});
  // Sample all arms of each fork. Avoid placing even the backs of
  // outbuildings across a second road or the upper farm approach.
  for(const [line,width] of [...districtRoutes,...valleyRoads]){
    let next=spacing*rng();
    for(let i=1;i<line.length;i++){
      const [u,v]=line[i-1],[a,b]=line[i],dx=a-u,dz=b-v;
      if(Math.min(u,a)>x+260||Math.max(u,a)<x-260||Math.min(v,b)>z+260||Math.max(v,b)<z-260)continue;
      const length=Math.hypot(dx,dz);
      if(!length)continue;
      roads.push([u,v,dx,dz,length*length,width/2]);
      for(;next<length;next+=spacing*(.82+.42*rng())){
        const X=u+next*dx/length,Z=v+next*dz/length,r=Math.hypot(X-x,Z-z);
        if(r<reach)points.push([X,Z,-dz/length,dx/length,r]);
      }
      next-=length;
    }
  }
  function clear(X,Z,w,d){
    const radius=Math.hypot(w,d)*.5+3.5;
    for(const [u,v,dx,dz,l,h] of roads){
      const t=Math.max(0,Math.min(1,((X-u)*dx+(Z-v)*dz)/l));
      if((X-u-t*dx)**2+(Z-v-t*dz)**2<(h+radius)**2)return false;
    }
    return !lots.some(([a,b,c,e])=>Math.abs(X-a)<(w+c)/2+3.2&&Math.abs(Z-b)<(d+e)/2+3.2);
  }
  function place(X,Z,w,d,type){
    if(!clear(X,Z,w,d))return false;
    lots.push([X,Z,w,d,type,rng()]);
    districtBuildings.push([X,Z,w,d]);
    return true;
  }
  points.sort((a,b)=>a[4]-b[4]);
  let church;
  for(const [a,b,u,v] of points){
    for(const side of signs){
      const dx=side*u,dz=side*v;
      if(!church){
        const p=a+dx*32,q=b+dz*32;
        if(place(p,q,9.4,20,'church'))church=[p,q];
        continue;
      }
      if(rng()<.18)continue;
      const setback=14+rng()*14,X=a+dx*setback,Z=b+dz*setback;
      const narrow=5.9+rng()*1.8,long=10.8+rng()*4.6;
      const across=(Math.abs(dx)>.707)!=(rng()<.21);
      if(!place(X,Z,across?narrow:long,across?long:narrow,'house'))continue;
      const offset=17+8*rng();
      if(rng()<.6)place(X+offset*dx,Z+offset*dz,across?12:7,across?7:12,'barn');
    }
  }
  districtViews.push({label,slug,aliases,x,z,yaw:church?Math.atan2(church[0]-x,z-church[1]):0,pitch:.09});
  for(const [X,Z,,,kind] of lots){
    for(let j=0;j<(kind==='church'?7:2);j++){
      const a=6.28*rng(),r=11+9*rng(),p=X+Math.cos(a)*r,q=Z+Math.sin(a)*r;
      if(!clear(p,q,2,2)||trees.some(([u,v])=>(u-p)**2+(v-q)**2<21))continue;
      if(kind==='barn'&&j===0)stooks.push([p,q]);
      else trees.push([p,q,kind==='church'?11+6*rng():4.5+3*rng(),rng()]);
    }
  }
}

export function districtBlocked(x,z){
  for(const village of villages){
    if(Math.abs(x-village.x)>245||Math.abs(z-village.z)>245)continue;
    for(const [a,b,w,d] of village.lots)
      if(Math.abs(x-a)<w*.5+.4&&Math.abs(z-b)<d*.5+.4)return true;
    for(const [a,b,h] of village.trees)
      if(Math.abs(x-a)<.36+h*.026&&Math.abs(z-b)<.36+h*.026)return true;
  }
  return false;
}

function church(x,y,z,style,foot){
  const boards=[0x76503b,0x705440,0x855f42][style],shingle=0x4d4940;
  surface(16);
  box(x,foot,z,9.4,y+.56-foot,20,stone);
  for(const i of [-1,0,1]){
    const Z=z+i*6.7,w=i?7.1:9.4,h=i?4.7:6;
    surface(25);
    box(x,y+.55,Z,w,h-.55,6.66,boards);
    hip(x,y+2.62,Z,w+1.9,7.1,.64,w,6.6,shingle);
    hip(x,y+h,Z,w+1.36,7.55,2.7,3.3,3.3,shingle);
    for(const s of signs){
      box(x+s*w*.5,y+3.34,Z,.16,1.12,.91,0x364246);
      box(x+s*w*.5,y+3.34,Z,.21,1.12,.085,cream);
      box(x+s*w*.5,y+4,Z,.21,.075,.91,cream);
    }
    const base=y+h+2.7,H=i?1.45:2.58,r=i?1.5:2.1;
    ring(x,base,Z,r,H,r,boards,8);
    const top=base+H;
    if(style===1||i&&style===0)ring(x,top,Z,r*1.3,2*r,.14,shingle,8);
    else{
      ring(x,top,Z,r*1.12,r*.66,1.29*r,shingle,8);
      ring(x,top+.66*r,Z,1.29*r,1.34*r,.16,shingle,8);
    }
    box(x,top+2*r,Z,.1,1.68,.09,0xb79556);
    box(x,top+2*r+1.04,Z,.85,.1,.09,0xb79556);
  }
  box(x,y+.54,z+10.07,2.01,2.34,.15,0x38291e);
  box(x,y+.53,z+10.16,.08,2.37,.1,boards);
}

function dwelling(x,y,z,w,d,barn,variation,roof,foot){
  const h=barn?3.6:2.68+variation*.42,across=d>w,L=Math.max(w,d),B=Math.min(w,d);
  const dark=barn||variation<.18;
  surface(16);
  box(x,foot,z,w,y+.34-foot,d,stone);
  surface(dark?25:30);
  box(x,y+.32,z,w,h-.32,d,tint(dark?0x71523c:cream,.85+.18*variation));
  surface(25);
  hip(x,y+h,z,w+1.42,d+1.42,B*.47,across?.26:L-4,across?L-4:.26,tint(roof,.78+.33*variation));
  // Flat panels carry the small-paned lights and their painted bars.
  for(const s of signs){
    const panel=(u,v,a,b,c,step)=> {
      const t=s*(B/2+step);
      const p=(l,k)=>across?[x+t,y+k,z+l]:[x+l,y+k,z+t];
      quad(p(u-a/2,v),p(u+a/2,v),p(u+a/2,v+b),p(u-a/2,v+b),c);
    };
    panel(0,.31,barn?3.9:1.29,barn?3.1:2.08,oak,.04);
    panel(0,.33,.075,barn?3.03:2.06,0x352a20,.065);
    if(barn)continue;
    for(const u of [-L*.33,-L*.18,L*.26]){
      panel(u,1,1.05,1.16,0x425459,.04);
      panel(u,1,.069,1.16,cream,.07);
      panel(u,1.64,1.05,.07,cream,.07);
      panel(u,.92,1.31,.12,oak,.08);
    }
  }
  if(!barn){
    surface(16);
    box(x,y+h+1.76,z,.54,2.53,.62,0xb29176);
    box(x,y+h+4.26,z,.68,.14,.77,0x94593f);
  }
}

export function buildDistrictVillages(_m,height){
  for(const {lots,trees,stooks,style,roof} of villages){
    for(const [x,z,w,d,kind,f] of lots){
      // On the Bar slope carry the masonry sill high enough to keep
      // the uphill lights above ground, with a deeper downhill plinth.
      let y=height(x,z),foot=y-1;
      for(const a of signs)for(const b of signs){
        const h=height(x+a*w/2,z+b*d/2);
        y=Math.max(y,h-.64);
        foot=Math.min(foot,h-.95);
      }
      if(kind==='church')church(x,y,z,style,foot);
      else dwelling(x,y,z,w,d,kind==='barn',f,roof,foot);
    }
    for(const [x,z,h,f] of trees){
      const y=height(x,z),r=h*.33;
      treeWind(h>10?'lime':f<.5?'apple':'pear',y,h,()=>{
        surface(39);
        ring(x,y-.55,z,.026*h,h*.99,.038,oak,5);
        const kind=winterBoughs(x,y,z,h,r);
        for(let i=0;i<4;i++){
          const a=i*2.4+f,u=r*Math.cos(a),v=r*Math.sin(a);
          leafQuad([x-u,y+.34*h,z-v],[x+u,y+.34*h,z+v],[x+u,y+h,z+v],[x-u,y+h,z-v],
            tint(0x758741,.8+.32*f),4,kind,i&1);
        }
      });
    }
    for(const [x,z] of stooks)for(let i=-1;i<=1;i++){
      const p=x+i*1.62,y=height(p,z);
      surface(i?sheaves:drying);
      ring(p,y-.24,z,.81,1.31,.45,0xb09858,6);
      ring(p,y+1.07,z,.46,.52,0,0xccac64,6);
    }
  }
  surface(0);
}
