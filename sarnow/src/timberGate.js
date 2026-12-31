// Roadside end of the central timber yard. The leaves fold back into the
// yard, leaving the full width of the wagon approach free of fittings.
import {box,ring,quad,surface,tint,randomStream} from './mesh.js';
import {terrain} from './estate.js';
import {inscription} from './lettering.js';

import {gate,post,sides,deskX,deskZ} from './timberPlan.js';

const oak=0x58402e, pine=0x99724c, tar=0x3e322b, iron=0x403c36, chalk=0xe6d9b6;
export function timberGate(x,z,detail=false){
  const rng=randomStream(52761), ground=(u,v)=>terrain(x+u,z+v);
  const block=(u,h,v,w,b,d,c,a)=>box(x+u,h,z+v,w,b,d,c,a);
  // A sloping timber in the vertical plane along x, including cut ends.
  function plank(u,y,a,h,v,d,t,c){
    const end=(p,q)=>[[x+p,q,z+v-d/2],[x+p,q+t,z+v-d/2],
      [x+p,q+t,z+v+d/2],[x+p,q,z+v+d/2]];
    const A=end(u,y),B=end(a,h);
    for(let i=0;i<4;i++)quad(A[i],A[(i+1)%4],B[(i+1)%4],B[i],c);
    quad(...A,c); quad(...B,c);
  }
  surface(25);
  for(const s of sides){
    const v=post*s,y=ground(gate,v);
    if(!detail){
      block(gate,y-.21,v,.39,2.93,.39,oak);
      block(gate,y+2.71,v,.49,.09,.49,pine);
      block(gate,y+2.8,v,.41,.075,.41,tar);
      // Open gate, the brace rises from the heel of the hinge stile.
      for(const a of [.37,2.38,4.56])block(gate+a,y+.21,v,.14,1.67,.13,oak);
      for(const h of [.28,.73,1.21,1.68])block(gate+2.46,y+h,v-s*.09,4.32,.14,.065,pine);
      plank(gate+.43,y+.29,gate+4.5,y+1.65,v,.096,.15,oak);
      for(const h of [.31,1.67])block(gate+.57,y+h,v-s*.139,1.13,.092,.04,iron);
      for(let i=0;i<=6;i++){
        const b=s*(4.86+2.64*i),h=ground(gate,b);
        block(gate,h-.14,b,.15,1.89,.16,oak);
        if(i===6)break;
        for(const m of [.33,1.24])block(gate-.109,h+m,b+s*1.32,.078,.13,2.67,oak);
        for(let k=0;k<12;k++){
          const q=b+s*(k+.5)*.22;
          block(gate-.18,ground(gate,q)-.04,q,.066,1.52+.12*rng(),.186+.023*rng(),tint(pine,.67+.34*rng()));
        }
      }
    }else{
      for(const h of [.31,1.67]){
        ring(x+gate+.235,y+h-.09,z+v-s*.14,.042,.27,.042,iron,7);
        for(const a of [.38,.66,1.06])block(gate+a,y+h+.02,v-s*.165,.042,.042,.019,0x807565);
      }
      for(let k=0;k<72;k++){
        const q=s*(4.86+(k+.5)*.22),h=ground(gate,q);
        block(gate-.216,h-.05,q,.012,.12+rng()*.25,.18,tint(tar,1.05+rng()*.35));
        for(const m of [.37,1.29])block(gate-.218,h+m,q,.014,.022,.022,iron);
      }
    }
  }
  // Painted board on two uprights above the roadside palings.
  const base=ground(gate,7.5);
  if(!detail){
    for(const v of [5.26,9.74])block(gate,base,v,.15,2.52,.15,oak);
    block(gate-.18,base+1.65,7.5,.12,.82,5.11,0x304940);
    for(const h of [1.67,2.41])block(gate-.25,base+h,7.5,.04,.033,5.04,0xb99b6c);
    surface(0);
    inscription('SKŁAD DREWNA',(u,v)=>[x+gate-.248,base+1.85+v*.045,z+7.5+u*.054],chalk,84,true);
  }
  // The tally shelter is open towards the drive. A low sill follows the
  // uneven ground and the writing counter stands on the packed earth.
  const y=ground(deskX,deskZ);
  const beam=(u,h,v,w,b,d,c,a)=>block(deskX+u,y+h,deskZ+v,w,b,d,c,a);
  surface(25);
  if(!detail){
    for(const s of sides){
      for(const k of sides){
        beam(s*2.5,-.13,k*1.8,.18,2.94,.18,oak);
        plank(deskX+s*2.45,y+1.92,deskX+s*1.66,y+2.61,deskZ+k*1.8,.12,.14,pine);
      }
      beam(0,2.64,1.8*s,5.4,.19,.21,oak);
      beam(s*2.5,-.11,0,.115,1.25,3.6,pine);
      beam(s*2.5,1.14,0,.22,.11,3.65,oak);
      beam(s*2.5,2.64,0,.2,.18,3.6,oak);
    }
    beam(0,-.11,1.8,4.96,2.8,.13,0x845f3f);
    for(const h of [.15,1.19,2.48])beam(0,h,1.72,5,.125,.12,oak);
    surface(18);
    for(const s of sides)plank(deskX+s*3.01,y+2.53,deskX,y+3.88,deskZ,4.55,.128,tar);
    beam(0,3.94,0,.19,.14,4.58,oak);
    surface(25);
    for(const s of sides){
      for(const t of sides){
        beam(-.65+s*1.06,-.09,-.95+t*.26,.095,1.04,.095,oak);
        beam(-.89+s*.146,-.08,-.12+t*.146,.058,.6,.058,oak);
      }
      beam(-.65,.78,-.95+s*.26,2.22,.135,.08,oak);
      beam(.4+s*1.74,-.08,1.46,.1,2.06,.49,oak);
    }
    beam(-.65,.94,-.95,2.36,.092,.71,0xb58a5c);
    beam(-.89,.51,-.12,.43,.06,.43,pine);
    for(const h of [.22,.74,1.2,1.9])beam(.4,h,1.46,3.54,.067,.53,pine);
    // Open daybook, inkwell, binding and a bundle of tally sticks.
    surface(0);
    beam(-.74,1.032,-.9,.56,.034,.36,0x6c3025);
    for(const s of sides)beam(-.74+s*.132,1.066,-.9,.254,.024,.336,chalk);
    ring(x+deskX-.18,y+1.032,z+deskZ-.91,.054,.09,.036,0x262829,8);
    for(let i=0;i<7;i++)beam(-1.4,1.033,-1.15+i*.043,.42,.028,.036,tint(pine,1.08+.25*rng()),.03);
  }else{
    for(let i=-11;i<=11;i++)beam(i*.21,0,1.727,.034,2.6,.035,tint(oak,.95+.32*rng()));
    for(const s of sides){
      for(let i=-8;i<=8;i++)beam(s*2.5,-.1,i*.19,.142,1.23,.17,tint(pine,.76+.3*rng()));
      for(let i=-3;i<=3;i++)plank(deskX+s*2.95,y+2.445,deskX,y+3.77,deskZ+i*.66,.095,.12,oak);
      for(let i=0;i<10;i++){
        const f=i*.3;
        plank(deskX+s*(3.02-f),y+2.682+f*.449,deskX+s*(2.695-f),y+2.8+f*.449,deskZ,4.56,.028,tint(tar,1.1+.3*rng()));
      }
    }
    for(let i=0;i<12;i++){
      const u=-1+i*.147,h=1.267;
      beam(u,h,1.47,.128,.41+.086*rng(),.35,tint(i%3?0x554438:0x434535,.9+.4*rng()));
      beam(u,h+.24,1.29,.081,.1,.015,chalk);
    }
    surface(0);
    for(const s of sides)for(let i=0;i<8;i++)
      beam(-.74+s*.132,1.092,-1.03+i*.036,.15+.06*rng(),.002,.005,0x75695b);
    beam(-.38,1.033,-.84,.21,.013,.013,0x4c3931,.9);
  }
  // Hitching rail, hollow plank trough, hooped water butt.
  const h=ground(-23,-8);
  if(!detail){
    surface(25);
    for(const s of sides){
      block(-23+s*2.03,h-.18,-7.5,.22,1.54,.22,oak);
      block(-23,h+.23,-8.12+s*.345,2.86,.52,.078,pine);
      block(-23+s*1.39,h+.23,-8.12,.08,.52,.66,oak);
      block(-23+s*1.03,h-.1,-8.12,.21,.39,.8,oak);
    }
    block(-23,h+1.11,-7.5,4.33,.17,.23,oak);
    block(-23,h+.235,-8.12,2.79,.085,.64,tar);
    ring(x-20.41,h-.05,z-8.3,.31,.53,.39,oak,12);
    ring(x-20.41,h+.48,z-8.3,.39,.47,.326,pine,12);
    surface(0);
    block(-23,h+.592,-8.12,2.7,.013,.621,0x59645a);
    ring(x-20.41,h+.95,z-8.3,.292,.012,.292,0x48524b,12);
    for(const [b,r] of [[.09,.345],[.44,.398],[.84,.349]])
      ring(x-20.41,h+b,z-8.3,r,.05,r,iron,12);
  }
  surface(0);
}
