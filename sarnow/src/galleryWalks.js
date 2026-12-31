// The east gallery and the foot of the palace flight share one datum.
// The through course owns the full junction. The shorter runs butt up
// against it, with no second pavement or raised lip at the crossing.
import {quad,randomStream,surface,tint} from './mesh.js';

export function buildGalleryWalks(terrain) {
  const rng=randomStream(8175);
  function flags(x,z,length,width,across,service=false) {
    const half=width/2,kerb=service?.135:.17;
    const pt=(d,u,h=0)=>{
      const a=x+(across?d:u),b=z+(across?u:d);
      return [a,terrain(a,b)+.055+h,b];
    };
    const slab=(a,b,l,r,c,dy=0)=>{
      const p=pt(a,l,dy),q=pt(a,r,dy),s=pt(b,r,dy),t=pt(b,l,dy);
      if(across) quad(p,q,s,t,c); else quad(p,t,s,q,c);
    };
    const n=Math.max(2,Math.round(length/(service?.56:.71)));
    const stone=service?0xbfb39f:0xd8cfba,edge=service?0x968775:0xb9ab91;
    for(let i=0;i<n;i++) {
      const a=length*i/n,b=length*(i+1)/n;
      surface(16);
      slab(a,b,-half,half,0x8d816e,-.009);
      const inner=half-kerb;
      const joints=i%2===0?[-inner,0,inner]:[-inner,-inner*.5,inner*.5,inner];
      for(let k=1;k<joints.length;k++)
        slab(a+.005,b-.005,joints[k-1]+.005,joints[k]-.005,tint(stone,.954+rng()*.084));
      for(const side of [-1,1]) {
        const u=half*side,v=inner*side;
        slab(a+.004,b-.004,Math.min(u,v),Math.max(u,v),tint(edge,.96+.08*rng()));
        quad(pt(a,u),pt(b,u),pt(b,u,-.098),pt(a,u,-.098),0x988a78);
      }
    }
    for(const d of [0,length]) quad(pt(d,-half),pt(d,half),pt(d,half,-.095),pt(d,-half,-.095),edge);
  }
  // Stouter, warmer flags beyond the winter gallery towards the
  // gardener. Three broad pieces mark the axis of the gallery doors.
  flags(-86.94,12,20.84,2,true,true);
  flags(-66.1,12,2.2,2,true);
  flags(-63.9,12,24.5,2,true);
  flags(-86.1,13,5.66,1.68,false,true);
  flags(-65,13,4.96,2.2,false);
  flags(-55.4,13,6,2.1,false);
  flags(-40.4,13,7.5,2,false);
  flags(-65,84.04,2.2,2.2,false);
  // A barrow leaving the boiler room can turn on the square corner.
  flags(-62.5,3.5,3.3,1.6,true,true);
  flags(-60,4.3,6.7,1.6,false,true);
  surface(0);
}
