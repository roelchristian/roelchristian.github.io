// Farmyard furniture. Animals use the bounded, animated husbandry stream,
// including in open standings. Never bake an entire herd into the landscape.
import {frame} from './buildings.js';
import {terrain} from './estate.js';
import {quad,ring,surface,TAU,tint} from './mesh.js';
import {register} from './exteriorDetail.js';

const sides=[-1,1],oak=0x7d5a37,iron=0x403c38,straw=0xc19e59;
export function drawCourtStock({x,z,w,d,a,kind,farm}){
  if(!['fold','ricks','clamp','machine','manure'].includes(kind))return;
  const {p,block,roof}=frame(x,terrain(x,z),z,a);
  const W=w/2-.2,D=d/2-.2;
  surface(0);
  if(kind==='fold'){
    // Closed gate on the court side. Keep the trough behind the last rank.
    const h=farm===4?.8:1.34;
    surface(52);
    for(const s of sides){
      for(const y of [.38*h,.86*h]){
        block(0,y,s*D,2*W,.117,.088,oak);
        block(s*W,y,0,.088,.117,2*D,oak);
      }
      const nx=2*Math.ceil(W/3),nz=Math.ceil(2*D/3);
      for(let j=0;j<=nx;j++)block(W*(2*j/nx-1),-.11,s*D,.145,h+.2,.154,oak);
      for(let j=1;j<nz;j++)block(s*W,-.11,D*(2*j/nz-1),.142,h+.19,.141,oak);
    }
    for(const s of sides)block(s*1.7,0,D-.08,.18,h+.16,.18,oak);
    block(0,.61*h,D+.03,3.4,.11,.09,oak);
    block(0,.03,-D+.61,4.7,.45,.85,0x81735c);
    surface(0);
    block(0,.48,-D+.61,4.5,.009,.66,0x778b83);
    register(p(0,.7,D),2,()=>{
      quad(p(-1.6,.3*h,D+.09),p(1.6,.83*h,D+.09),p(1.6,.93*h,D+.09),p(-1.6,.4*h,D+.09),oak);
      for(const t of [.38,.86])block(-1.42,h*t,D+.1,.58,.066,.027,iron);
      block(1.65,.91*h,D+.13,.54,.058,.052,iron);
    });
  }else if(kind==='ricks'){
    // A thatched cap sheds water beyond the shoulder of each stack.
    for(const s of sides)for(const j of [-1,0,1]){
      const u=W*.666*j,v=D*.5*s,r=Math.min(2.94,D*.38,W*.24);
      const h=2.73+.43*Math.sin(j+2*s+farm),c=tint(straw,.9+.07*j);
      surface(53);
      ring(...p(u,-.02,v),r*.86,h,r,c,9,1,false);
      ring(...p(u,h-.03,v),r*1.04,1.76,.12,tint(c,.75),9);
      ring(...p(u,h+1.68,v),.075,.41,.069,oak,5);
      register(p(u,h/2,v),5,()=>{
        surface(53);
        for(let k=0;k<9;k++){
          const b=TAU*k/9,dx=Math.cos(b),dz=Math.sin(b);
          quad(p(u+.13*dx,h+1.75,v+.13*dz),p(u+1.049*r*dx,h-.11,v+1.049*r*dz),
            p(u+1.049*r*dx+.05*dz,h-.11,v+1.049*r*dz-.05*dx),
            p(u+.13*dx+.05*dz,h+1.75,v+.13*dz-.05*dx),oak);
        }
        surface(0);
      });
    }
  }else if(kind==='clamp'){
    for(const j of [-1,0,1]){
      const v=j*D*.66;
      // Earth over straw, with a low vented ridge and open drainage furrow.
      roof(0,-.025,v,2*W, D*.54,1.45,2*W-3,.42,0x755337,false,0,false);
      block(0,.014,v+D*.286,2*W,.014,.18,0x503723);
      for(let k=-2;k<=2;k++)ring(...p(k*W*.34,1.37,v),.148,.41,.197,straw,5);
    }
  }else if(kind==='manure'){
    block(0,-.03,0,w,.17,d,0x766552);
    for(const s of sides)block(s*W,.14,0,.33,.88,2*D,0x816353);
    block(0,.14,-D,2*W,.88,.32,0x816353);
    for(let i=-1;i<=1;i++)roof(i*W*.53,.12,-.52,W*.79,D*1.54,1.24+.23*i,W*.34,2,tint(0x5f4428,1+.12*i),false,0,false);
    block(0,.14,D-.24,2*W-.42,.01,.23,0x372f23);
  }else thresher(p,block);
  surface(0);
}

// Travelling threshing drum. Feeding deck, belt pulley, implement wheels,
// discharge chute and timber carriage share one local longitudinal axis.
function thresher(p,block){
  const paint=0x83462c;
  function wheel(u,y,v,r,n,colour){
    const pt=(i,f,z)=>p(u+r*f*Math.cos(i*TAU/n),y+r*f*Math.sin(i*TAU/n),v+z);
    for(let i=0;i<n;i++){
      quad(pt(i,1,-.07),pt(i+1,1,-.07),pt(i+1,1,.07),pt(i,1,.07),iron);
      for(const q of [-.07,.07])quad(pt(i,1,q),pt(i+1,1,q),pt(i+1,.83,q),pt(i,.83,q),colour);
      if(i%2===0)quad(pt(i,.91,0),pt(i+.39,.91,0),pt(i+.39,0,0),pt(i-.39,.42,0),colour);
    }
    block(u,y-.095,v,.19,.19,.34,iron);
  }
  for(const s of sides){
    const r=s<0?.56:.73;
    block(1.69*s,r-.06,0,.14,.12,2.47,iron);
    for(const t of sides)wheel(1.69*s,r,1.19*t,r,14,paint);
  }
  block(0,.81,0,5,.25,2,oak);
  block(0,1.06,0,4.61,1.63,1.82,paint);
  block(-.74,2.69,0,6.47,.12,2.24,oak);
  block(-1.18,2.81,0,1.14,.02,1.36,iron);
  block(-3.41,.67,0,3.89,.12,.17,oak);
  block(2.43,1.42,0,.28,.76,1.59,iron);
  quad(p(2.53,1.54,-.81),p(2.53,1.54,.81),p(3.83,.86,.81),p(3.83,.86,-.81),oak);
  wheel(-.92,1.97,1.21,.78,18,iron);
  register(p(0,1.78,0),5,()=>{
    for(const s of sides){
      for(let j=-3;j<=3;j++)block(j*.67,1.06,s*.934,.074,1.63,.067,oak);
      for(let j=0;j<3;j++)block(1,1.21+j*.46,s*.986,2.23,.06,.055,iron);
      block(-2.98,2.81,s*.94,1.81,.18,.08,oak);
      block(2.42,0,s*1.17,.24,.17,.29,oak);
    }
    for(let j=0;j<7;j++)block(-1.67+j*.145,2.83,0,.059,.044,1.38,oak);
  });
}
