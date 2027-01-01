// The east gallery and the foot of the palace flight share one datum.
// The through course owns the full junction. The shorter runs butt up
// against it, with no second pavement or raised lip at the crossing.
import {gardenAxis,palaceFloor} from './palaceThresholds.js';
import {palmWalkWidth,palmWalkX,palmAxis,palmCentre,toHill} from './grounds.js';
import {register} from './exteriorDetail.js';
import {quad,randomStream,surface,tint} from './mesh.js';

export function buildGalleryWalks(terrain) {
  const rng=randomStream(8175);
  function flags(x,z,length,width,across,service=false,front=false) {
    const half=width/2,kerb=service?.135:.17;
    const pt=(d,u,h=0)=>{
      const b=z+(across?u:d);
      // Mitred splays fill the shoulders between the box and the seats.
      // Stagger the courses through the turn.
      const flare=front?Math.max(0,1-Math.abs(Math.abs(b-palmAxis)-10.62)/1.07):0;
      const a=front?palmWalkX(b)+u*(1+1.25*flare):x+(across?d:u);
      return [a,terrain(a,b)+(front?.064:.055)+h,b];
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
  // Three courses of broad flags form each flush threshold. Keep the
  // central run aligned with the gravel all the way to the rose walk.
  surface(16);
  for(const sign of [-1,1]) {
    const x=sign*gardenAxis,z=-2;
    for(let i=0;i<3;i++) for(let j=-1;j<=1;j++){
      const s=x+j, t=z+i*.76;
      const point=(a,b)=>[s+a,palaceFloor+.035+.006*i,t+b];
      quad(point(-.494,.004),point(.494,.004),point(.494,.756),point(-.494,.756),tint(0xd6ccb8,.99+.01*Math.cos(i*3+j)));
    }
  }
  flags(palmCentre-11.3,palmAxis-36,31.3,2,true);
  flags(palmCentre-.5,palmAxis-35,1.96,2.2,false);
  flags(palmCentre-.5,palmAxis+33.04,2.96,2.2,false);

  for(const [a,b] of [[-35,-11.67],[-11.67,-9.57],[-9.57,9.57],[9.57,11.67],[11.67,36]])
    flags(0,palmAxis+a,b-a,palmWalkWidth,false,false,true);
  // Stone landings carry the line of the garden staircase a little
  // beyond the nosings. Keep the lawn and the main garden axis open.
  function paving(project,a,b,c,d,n,m,colour,lift) {
    const at=(u,v,h)=>{
      const [x,z]=project(u,v);
      return [x,terrain(x,z)+h,z];
    };
    const slab=(u,v,r,t,y,col)=>quad(at(u,r,y),at(v,r,y),at(v,t,y),at(u,t,y),col);
    const w=(b-a)/n,l=(d-c)/m;
    surface(16);
    for(let j=0;j<m;j++) {
      const z=c+l*j,s=j%2*.5;
      slab(a,b,z,z+l,lift-.008,0x867b68);
      for(let i=0;i<n+s;i++)
        slab(Math.max(a,a+(i-s)*w)+.005,Math.min(b,a+(i+1-s)*w)-.005,
          z+.005,z+l-.005,lift,tint(colour,.94+.1*rng()));
    }
  }
  const level=(x,z)=>[x,z];
  paving(level,-4.9,4.9,19.32,20.39,11,3,0xd8cbb3,.067);
  paving(toHill,-5.25,5.25,17.39,20.4,12,4,0xdacdb4,.047);
  paving(toHill,27.69,30.1,10.47,15.13,3,6,0xcebea4,.047);
  paving(toHill,-5.25,5.25,-15.1,-12.74,12,3,0xd1c1a5,.049);
  // Flush transverse channels with paired iron gratings, to discharge
  // away from the door. Setts are resolved individually only nearby.
  function standing(project,half,z,depth,base,seed) {
    // Both stands lie wholly on level platforms. Sample each once,
    // including when the detail cell is rebuilt during a drive.
    const grade=terrain(...project(0,z+depth/2))+base;
    const at=(u,v,h)=>{
      const [x,z]=project(u,v);
      return [x,grade+h,z];
    };
    const slab=(a,b,c,d,h,colour)=>quad(at(a,c,h),at(b,c,h),at(b,d,h),at(a,d,h),colour);
    surface(16);
    const n=Math.round(depth/.21);
    for(let i=0;i<n;i++) slab(-half,half,z+i*depth/n,z+(i+1)*depth/n,0,tint(0x90877d,.95+.08*rng()));
    for(const sign of [-1,1]) {
      const centre=sign*(half-.7);
      slab(centre-.26,centre+.26,z+depth,z+depth+.19,.004,0x353a39);
      for(let i=0;i<9;i++) {
        const a=centre-.24+i*.057;
        slab(a,a+.022,z+depth,z+depth+.19,.009,0x61645e);
      }
      const left=sign<0?-half:0,right=sign<0?0:half;
      for(const [a,b] of [[left,centre-.26],[centre+.26,right]]) {
        slab(a,b,z+depth,z+depth+.095,.002,0x988c7b);
        slab(a,b,z+depth+.095,z+depth+.19,.002,0xc3b69f);
      }
    }
    register(at(0,z+depth/2,0),half+1,()=>{
      surface(16);
      const random=randomStream(seed),m=Math.ceil(half*2/.31),w=half*2/m;
      for(let i=0;i<n;i++) for(let j=0;j<m+i%2*.5;j++) {
        const x=(j-i%2*.5)*w-half;
        const worn=Math.abs(Math.abs(depth*((i+.5)/n-.5))-.77)<.22;
        slab(Math.max(-half,x)+.006,Math.min(half,x+w)-.006,z+i*depth/n+.006,
          z+(i+1)*depth/n-.006,worn?.005:.009,tint(worn?0x9c9993:0xaba69d,.88+.23*random()));
      }
      surface(0);
    });
  }
  standing(level,6.6,-32.89,3.93,.065,311);
  standing(toHill,5.75,-21.52,3.4,.046,312);
  surface(0);
}
