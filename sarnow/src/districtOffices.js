// Reuse the old town's street cells. Large forms and walkable openings
// survive at low detail, file labels and instruments load with the block.
import {box,ring,hip,quad,surface} from './mesh.js';
import {inscription} from './lettering.js';
const walnut=0x66432c,oak=0x896141,ink=0x292824,green=0x344c40,stone=0x918576,
  trim=0xeee1c6,glass=0x415159,gold=0xc6a363,paper=0xf0e6c8,iron=0x383b37;
const coats={court:0xd3b58c,rada:0xbdb5a1,post:0xc8a776,starostwo:0xdcc7a5,
  forest:0xa7ada2,tax:0xe0c69a,magistrat:0xd5bf96,salina:0xd1b58c};
const signs=[-1,1];
export function districtRooms(b,y,detail=false){
  const {x,z,turned,face}=b,{id,A,B,parts,sign}=b.office;
  const hall=id==='magistrat',salt=id==='salina',paint=coats[id];
  const H=hall?4.84:salt?4.72:4.04;
  const p=(u,t,v)=>turned?[x+face*u,y+t,z+face*v]:[x+face*v,y+t,z-face*u];
  const cub=(u,t,v,w,h,d,c)=>box(...p(u,t,v),turned?w:d,h,turned?d:w,c);
  const disc=(u,t,v,r,h,c)=>ring(...p(u,t,v),r,h,r,c,8);
  const panel=(u,t,v,w,h,c)=>quad(p(u-w/2,t,v),p(u+w/2,t,v),p(u+w/2,t+h,v),p(u-w/2,t+h,v),c);
  function plaque(text,u,v,t,width,height,colour){
    if(detail)inscription(text,(i,j)=>p(u+i*height,t+j*height,v+.061),gold,width/height-3,true);
    else cub(u,t-.11,v,width,height*9+.24,.11,colour);
  }
  surface(25);
  if(!detail){
    cub(0,-.61,0,2*A,.72,2*B,hall?stone:oak);
    cub(0,H-.15,0,2*A,.15,2*B,trim);
    if(!hall){
      const h=salt?H:8.12;
      surface(30);
      if(!salt)cub(0,H,0,2*A,h-H,2*B,paint);
      cub(0,h-.24,0,A*2+.09,.24,B*2+.51,trim);
      cub(0,H-.14,0,A*2+.02,.18,B*2+.3,trim);
      surface(42);
      hip(x,y+h,z,b.w+(turned?.01:.69),b.d+(turned?.69:.01),3.32,
          turned?A*2-.05:.16,turned?.16:A*2-.05,salt?0x61574b:id==='tax'?0x874e38:0x494e51);
      surface(16);
      cub(A*.57,h+2.3,0,.83,1.9,.87,0x905743);
      cub(A*.57,h+4.2,0,1.02,.19,1.04,stone);
    }
    for(const s of signs){
      if(hall||s===1){
        cub(0,3.04,s*(B-.2),2.4,H-3.04,.4,paint);
        for(const k of signs){
          cub(k*1.21,.11,s*B,.19,3.05,.45,trim);
          cub(k*1.28,.12,s*(B-.81),.09,2.91,1.04,walnut);
        }
        cub(0,.06,s*(B+.27),2.7,.055,.55,stone);
      }
      for(const i of signs)cub(i*(A-.32),.12,s*(B+.045),.57,H-.26,.16,trim);
    }
  }
  for(const s of signs){
    const n=hall?5:2;
    for(let j=-n;j<=n;j++){
      const u=j*A/(n+.82);
      for(let floor=0;floor<=(hall||salt?0:1);floor++){
        if(!floor&&!j&&(s===1||hall))continue;
        const t=1+floor*H;
        if(detail){
          panel(u,t,s*(B+.108),.065,1.95,trim);
          panel(u,t+1.29,s*(B+.111),1.31,.064,trim);
        }else{
          panel(u,t-.12,s*(B+.012),1.6,2.19,trim);
          panel(u,t,s*(B+.031),1.31,1.95,glass);
          cub(u,t-.14,s*(B+.13),1.71,.14,.23,stone);
        }
      }
    }
  }
  const width=Math.min(2*A-1.6,Math.max(4.6,sign.length*.348));
  plaque(sign,0,B+.11,3.29,width,.038,hall||id==='rada'?0x593932:green);
  // Building trades are visible from the street at both detail levels.
  if(!detail){
    cub(-1.95,1.23,B+.11,1.05,1.24,.14,walnut);
    panel(-1.94,1.33,B+.19,.84,1.03,0xcebc91);
    panel(-2.12,1.71,B+.204,.39,.58,paper);
    panel(-1.72,1.45,B+.212,.34,.66,trim);
    if(id==='post'){
      cub(1.83,.81,B+.22,.69,1.04,.39,0xbe882e);
      panel(1.83,1.57,B+.423,.51,.08,ink);
      cub(1.83,1.85,B+.22,.78,.12,.47,iron);
    }
  }
  for(const {kind,u,v,w,d} of parts){
    if(kind==='wall'||kind==='partition'){
      if(detail)continue;
      const inner=kind==='partition';
      surface(30);
      cub(u,.11,v,w,H-.26,d,inner?0xe3d4b9:paint);
      cub(u,.11,v,w+.04,.24,d+.04,inner?walnut:stone);
      if(inner)cub(u,1.08,v,w+.052,.065,d+.052,oak);
      continue;
    }
    surface(25);
    if(kind==='stove'){
      if(!detail){
        cub(u,.11,v,w,2.12,d,0x50614a);
        cub(u,2.23,v,w+.13,.12,d+.13,0x6c7759);
        disc(u,2.35,v,.136,H-2.5,iron);
        panel(u,.29,v+d/2+.01,.38,.46,iron);
      }else for(let i=1;i<6;i++)panel(u,.11+.35*i,v+d/2+.012,w,.021,0x314130);
    }else if(kind==='press'||kind==='sort'||kind==='safe'){
      const safe=kind==='safe';
      if(!detail){
        cub(u,.11,v,w,2.28,d,safe?iron:walnut);
        cub(u,2.39,v,w+.085,.11,d+.07,safe?ink:oak);
      }else{
        const n=kind==='sort'?6:safe?2:4,rows=safe?1:4;
        for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
          const a=u+w*((i+.5)/n-.5),h=.2+j*2.14/rows;
          panel(a,h,v+d/2+.012,w/n-.06,2.14/rows-.055,safe?0x505049:kind==='sort'?ink:oak);
          panel(a,h+1.05/rows,v+d/2+.021,.18,.085,safe?gold:paper);
        }
      }
    }else if(kind==='rail'){
      if(!detail){
        cub(u,1.09,v,w,.1,d,walnut);
        for(let k=-3;k<=3;k++)cub(u+k*(w-.12)/6,.11,v,.092,.98,.092,oak);
      }
    }else{
      const seat=kind==='bench'||kind==='chair',h=seat?.58:kind==='dais'?1.22:.94;
      if(!detail){
        cub(u,h-.11,v,w,.11,d,walnut);
        if(seat||kind==='table'||kind==='survey'){
          for(const j of signs)for(const k of signs)cub(u+j*(w/2-.087),.11,v+k*(d/2-.087),.115,h-.22,.115,oak);
        }else cub(u,.11,v,w-.14,h-.22,d-.14,oak);
        if(seat){
          if(d>w+.1)cub(u+Math.sign(u)*(w/2-.05),h,v,.08,.49,d,oak);
          else cub(u,h,v-d/2+.05,w,.49,.08,oak);
        }
      }else if(!seat){
        // Bound ledgers, inkstand, folded briefs, maps, or brass weights.
        cub(u-.39,h,v,.67,.059,.43,green);
        cub(u-.39,h+.059,v,.63,.015,.405,paper);
        disc(u-.86,h,v,.075,.11,ink);
        if(kind==='morse'){
          cub(u+.46,h,v,.82,.09,.49,walnut);
          for(const s of signs)disc(u+.4+s*.097,h+.09,v,.085,.17,iron);
          cub(u+.45,h+.26,v,.53,.035,.07,gold);
          disc(u+.66,h+.295,v,.043,.051,ink);
        }else if(kind==='scale'){
          disc(u+.44,h,v,.035,.64,gold);
          cub(u+.44,h+.64,v,.86,.035,.053,gold);
          for(const s of signs){
            const a=u+.44+s*.366;
            disc(a,h+.18,v,.157,.037,gold);
            disc(a,h+.217,v,.012,.423,iron);
          }
        }else if(kind==='survey'){
          cub(u+.57,h,v,.99,.023,.74,0xd2ba89);
          for(let i=0;i<5;i++)cub(u+.28+i*.15,h+.023,v,.031,.012,.62,green);
        }else{
          for(let i=0;i<3;i++)cub(u+.55+i*.027,h+i*.064,v,.49,.064,.36,[walnut,green,0x813b2d][i]);
        }
      }
    }
  }
  surface(0);
}
