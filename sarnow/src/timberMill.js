// The open cross-bay separates the saw carriage from the engine end.
// Local coordinates follow the yard lane, with the ridge along z.
import {box,ring,surface,quad,tri,randomStream,tint} from './mesh.js';
import {strap} from './carriageView.js';
import {inscription} from './lettering.js';

const posts=0x5d422f,oak=0x77583e,grey=0x83705a,iron=0x403e38,stone=0x988574,
  slate=0x554a40,brick=0x984f36,edges=[-1,1];
export function millShell(x,y,z,detail){
  const at=(u,v,t)=>[x+u,y+v,z+t];
  const block=(u,v,t,w,h,d,c)=>box(...at(u,v,t),w,h,d,c);
  const beam=(u,v,t,a,b,f,r,c)=>strap(at(u,v,t),at(a,b,f),r,c);
  const rng=randomStream(89701885);
  if(!detail){
    surface(16);
    block(0,-.54,0,17,.55,38,stone);
    // A tapering brick stack with battered base and oversailing courses.
    ring(...at(4,0,13),1.5,2.4,1.5,brick,16);
    ring(...at(4,2.4,13),1.47,25.7,.83,brick,16);
    for(const [h,r,c] of [[2.3,1.56,0x734332],[27.8,.95,brick],[28,1.02,brick],[28.24,1.09,0x693e30]])
      ring(...at(4,h,13),r,.25,r,c,16);
    ring(...at(4,28.49,13),.79,.012,.79,0x282320,16);
    surface(25);
    block(0,.01,0,16.6,.03,37.5,0x967453);
    for(const s of edges){
      surface(42);
      quad(at(0,9.55,-19.9),at(s*9.39,6.09,-19.9),at(s*9.39,6.09,19.9),at(0,9.55,19.9),slate);
      surface(25);
      block(9.34*s,5.91,0,.16,.22,39.85,posts);
      block(8.3*s,5.85,0,.35,.43,38.4,posts);
      block(8.3*s,4.85,0,.32,.24,38,oak);
      block(0,0,s*18.85,16.8,6.26,.3,grey);
      tri(at(-8.6,6.23,s*18.85),at(0,9.51,s*18.85),at(8.6,6.23,s*18.85),oak);
      for(const k of edges){
        surface(16);
        block(s*8.3,0,k*11,.42,.52,16,stone);
        surface(25);
        block(s*8.3,.52,k*11,.25,1.01,16,grey);
        block(s*8.3,1.45,k*11,.41,.14,16,posts);
        block(s*8.3,4.15,k*11,.24,.74,16,grey);
        // Open lights between structural posts. Shutters folded onto the jambs.
        for(const b of [3.1,8.35,13.6,18.85]){
          block(s*8.29,0,k*b,.36,6.17,.34,posts);
          for(const f of edges)if(b+f*2.5>3&&b+f*2.5<19)
            beam(s*8.29,3.82,k*b,s*8.29,5.9,k*(b+f*1.81),.21,oak);
        }
        for(const b of [5.725,10.975,16.225]){
          for(const f of [-1,0,1])block(s*8.29,1.57,k*b+f*1.28,.14,2.61,.115,oak);
          block(s*8.29,3.42,k*b,.15,.1,5.2,oak);
        }
        block(s*8.61,.12,k*4.56,.17,4.52,2.96,0x795941);
        beam(s*8.72,.32,k*3.24,s*8.72,4.44,k*5.87,.18,posts);
        for(const h of [.34,2.3,4.37])block(s*8.715,h,k*4.56,.07,.125,2.89,posts);
        for(const u of [1.7,5.3]){
          block(s*u,0,k*18.65,.26,6.3,.25,posts);
          beam(s*u,1,k*18.61,s*(u+2.83),4.54,k*18.61,.18,posts);
        }
      }
      for(let j=0;j<6;j++)block(0,6.53+j*.24,19.03*s,4.5-j*.27,.135,.3,posts);
      for(const f of edges)beam(0,9.48,s*19.86,9.37*f,6.03,s*19.86,.24,grey);
    }
    for(const t of [-18.7,-13.6,-8.35,-3.1,3.1,8.35,15.1,18.7]){
      block(0,5.84,t,17,.32,.29,posts);
      block(0,5.76,t,.28,3.62,.29,oak);
      for(const s of edges){
        beam(0,9.38,t,s*9.29,5.97,t,.31,oak);
        beam(0,6.08,t,s*4.32,7.67,t,.2,oak);
        beam(s*8.24,4.19,t,s*6.32,5.98,t,.27,posts);
      }
    }
    // Hanger rail beneath the king-post ties carries all five shaft bearings.
    block(.5,6.12,-1.5,.26,.21,21,posts);
    for(const s of edges)block(8.3*s,1.53,15.1,.33,4.49,.32,posts);
    block(0,9.47,0,.26,.16,40,posts);
    block(-8.57,4.92,0,.2,1,6.44,0x483729);
    inscription('TARTAK',(u,v)=>at(-8.68,5.08+v*.1,u*.09),0xe1c799,48,true);
  }else{
    surface(25);
    // Board joints, batten ends, patches of replacement shingles and wrought hardware.
    for(let i=-23;i<=23;i++)block(i*.35,.04,0,.012,.004,37.4,posts);
    for(const s of edges){
      for(let j=-40;j<=40;j++){
        const u=j*.204;
        block(u,.04,s*19.017,.038,6.17,.05,tint(posts,.81+rng()*.48));
      }
      for(const k of edges){
        for(let j=0;j<57;j++){
          const t=k*(3.22+j*.277);
          block(s*8.447,.54,t,.046,.89,.036,posts);
          block(s*8.447,4.15,t,.046,.7,.036,posts);
          if(j<10)block(s*8.704,.13,k*(3.23+j*.29),.025,4.49,.033,posts);
        }
        for(const h of [.36,4.39]){
          block(s*8.774,h,k*3.95,.055,.09,1.54,iron);
          for(const t of [3.32,3.74,4.5])block(s*8.81,h+.024,k*t,.032,.038,.038,0x92856b);
        }
      }
      for(let j=1;j<=4;j++)block(s*j*1.82,9.13-j*.67,0,.18,.22,39.7,oak);
      surface(42);
      for(let j=1;j<21;j++){
        const u=j*.445,h=9.55-u*.3685;
        block(s*u,h-.015,0,.064,.044,39.78,tint(slate,.69+rng()*.53));
        for(let a=0;a<3;a++){
          const t=-19+rng()*38;
          quad(at(s*u,h+.025,t),at(s*(u+.43),h-.134,t),at(s*(u+.43),h-.134,t+.51),at(s*u,h+.025,t+.51),tint(slate,.84+rng()*.55));
        }
      }
      surface(25);
    }
    surface(16);
    for(const h of [4,9,14,19,24,27]){
      const r=1.5-(h-2.4)*.025;
      ring(...at(4,h,13),r,.11,r,iron,16);
    }
  }
  surface(0);
}
