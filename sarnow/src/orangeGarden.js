// The two open breaks in the hornbeam align with the forcing gate and
// palm-house transept. Dimensions are shared by the plan and collision test.
import {box,ring,quad,surface,randomStream,tint} from './mesh.js';
import {register} from './exteriorDetail.js';
import {gardenSurface} from './gardenYear.js';
export const quarters=[],screens=[];
for(const side of [-1,1]){
  for(const [x,w] of [[-227.5,35],[-255.5,6]])quarters.push({x,z:-24+22.5*side,w,d:26});
  for(const [x,w] of [[-225.5,43],[-261.5,21]])screens.push({x,z:-24+41*side,w,d:1.15,h:1.9});
  screens.push({x:-204.6,z:-24+22*side,w:1.15,d:37,h:1.16});
}
export const basin={x:-230.5,z:-24,w:21,d:8};
const solids=[basin,...quarters,...screens];
for(const x of [-277,-273.6])for(const z of [46.5,53.5])solids.push({x,z,w:.18,d:.18});
export function orangeBlocked(x,z){
  if(x< -279||x> -203||z< -67||z>55)return false;
  for(const b of solids)if(Math.abs(x-b.x)<b.w*.5+.22&&Math.abs(z-b.z)<b.d*.5+.22)return true;
  return false;
}
export function orangeGarden(terrain){
  const y=terrain(basin.x,basin.z),rng=randomStream(1878);
  for(const {x,z,w,d,h} of screens){
    surface(3);
    box(x,y-.12,z,w,h,d,0x456438);
    box(x,y+h-.12,z,w-.18,.16,d-.18,0x6b824b);
    const n=Math.round(Math.max(w,d)/4);
    for(let i=0;i<=n;i++){
      const t=i/n-.5;
      ring(x+(w>d?w*t:0),y-.13,z+(d>w?d*t:0),.64,h+.39,.56,0x395833,7);
    }
  }
  for(const {x,z,w,d} of quarters){
    surface(36);box(x,y-.03,z,w,.13,d,0x675442);
    surface(3);box(x,y+.09,z,w-2.9,.045,d-2.9,0x8ca652);
    for(const k of [-1,1]){
      box(x+k*(w-.55)/2,y+.1,z,.55,.32,d,0x49693d);
      box(x,y+.1,z+k*(d-.55)/2,w-.96,.32,.55,0x49693d);
      for(const j of [-1,1]){
        const a=x+k*(w/2-1.27),b=z+j*(d/2-1.27);
        ring(a,y+.09,b,.56,1.04,.39,0x405c37,8);ring(a,y+1.13,b,.39,.38,.08,0x537341,8);
      }
    }
    for(const [u,v,n] of [[1,0,w],[0,1,d]])for(const k of [-1,1]){
      for(let i=2;i<n-2;i+=1.25){
        const a=x+(u?i-w/2:k*(w/2-1)),b=z+(v?i-d/2:k*(d/2-1));
        surface(3);ring(a,y+.1,b,.45,.24,.54,0x608347,6);
        gardenSurface(3,'summer');ring(a,y+.33,b,.33,.11,.42,tint(k<0?0xe8c693:0xbd746a,.85+.25*rng()),6);
      }
    }
  }
  const {x,z,w,d}=basin;
  surface(16);box(x,y-.16,z,w,.43,d,0xa9997d);
  for(const k of [-1,1]){
    box(x+k*(w-.4)/2,y+.27,z,.48,.14,d+.08,0xe0d4ba);
    box(x,y+.27,z+k*(d-.4)/2,w-.8,.14,.48,0xe0d4ba);
  }
  surface(0);box(x,y+.27,z,w-.8,.05,d-.8,0x729b92);
  ring(x,y+.32,z,.54,.22,.36,0xb8ac96,16);
  ring(x,y+.54,z,.15,.12,.09,0x536655,10);
  gardenSurface(0,'summer');ring(x,y+.65,z,.045,.99,.02,0xcce1db,6);
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5;
    const p=(t,u)=>[x+t*Math.cos(a)+u,y+1.63-1.31*t*t,z+t*Math.sin(a)+u*.45];
    for(let j=0;j<5;j++)quad(p(j/5,0),p(j/5,.023),p((j+1)/5,.023),p((j+1)/5,0),0xd3e7e6);
  }
  register([x,y,z],12,()=>{
    surface(16);
    for(let i=0;i<15;i++)for(const k of [-1,1])box(x-9.8+1.4*i,y+.409,z+k*3.8,.021,.006,.48,0x948972);
    surface(0);
    for(let i=0;i<76;i++)box(x-9.4+18.8*rng(),y+.319,z-3.3+6.6*rng(),.016,.005,.2+rng()*.4,0x99b6ac);
  });
  // Sheltered set-down on the north end of the cool compartment.
  surface(16);box(-275,y-.12,50,5.9,.19,8,0xc9bba2);
  surface(0);
  for(const a of [-277,-273.6])for(const b of [46.5,53.5]){
    ring(a,y+.07,b,.21,.36,.18,0x847c69,8);
    ring(a,y+.43,b,.09,3.26,.065,0x26463b,8);
    ring(a,y+3.69,b,.09,.24,.26,0x396251,8);
  }
  for(const k of [-1,1]){
    box(-275,y+3.9,50+3.5*k,6,.2,.16,0x2c4e42);
    const pt=(a,t)=>[-275+a,y+4.63-.14*t,50+k*t];
    quad(pt(-3,0),pt(3,0),pt(3,4),pt(-3,4),0x415f56);
  }
  surface(0);
}
