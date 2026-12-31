import {register} from './exteriorDetail.js';
import {carveBasRelief} from './sarnRelief.js';
import {bridgePoint} from './hillPlan.js';
import {bridgeLevel} from './hillWalk.js';
import {quad,ring,box,tint} from './mesh.js';

// The coping and the two rails follow the walking plane, including
// the slight crossfall. The ironwork repeats a pointed arch.
export function buildHahaBridge(terrain) {
  const iron=0x303937,stone=0xb7aa92;
  const p=(t,w,h)=>{
    const [x,z]=bridgePoint(t,w);
    return [x,bridgeLevel(t,w,terrain)+h,z];
  };
  const [x,z]=bridgePoint(1),[a,b]=bridgePoint(0),yaw=Math.atan2(z-b,x-a);
  function beam(t,u,w,d,h,k,size,colour) {
    const ends=(t,h)=>[p(t,w-d/2,h),p(t,w+d/2,h),p(t,w+d/2,h+size),p(t,w-d/2,h+size)];
    const A=ends(t,h),B=ends(u,k);
    for(let j=0;j<4;j++)quad(A[j],A[(j+1)%4],B[(j+1)%4],B[j],colour);
    quad(...A,colour);quad(...B,colour);
  }
  for(let i=0;i<32;i++) {
    const t=-1+i*6.5/32;
    beam(t,t+.201,0,2.78,-.124,-.124,.124,tint(0x947957,.93+(i*7%11)*.012));
  }
  for(const t of [-.74,5.24]) {
    const [x,y,z]=p(t,0,0);
    box(x,y-1.5,z,.52,1.36,3.12,stone,yaw);
    for(const w of [-1.28,1.28]){
      const [x,y,z]=p(t,w,0);
      box(x,y-.19,z,.45,1.14,.45,stone,yaw);
      box(x,y+.95,z,.51,.09,.51,0xcfc2aa,yaw);
      ring(x,y+1.04,z,.19,.09,.085,stone,8);
      box(x,y+.01,z,.49,.17,.49,0x988b77,yaw);
      box(x,y+.18,z,.47,.045,.47,0xb8a88f,yaw);
      box(x,y+.89,z,.475,.055,.475,0xa39882,yaw);
      // The two piers facing the park carry the family arms in low relief.
      if(t<0) register([x,y+.56,z],.56,()=>{
        carveBasRelief((u,v,d)=>p(t-.227-d*.00017,w+u*.000255,.57+v*.000255),0xc3b49b);
      });

    }
  }
  for(const w of [-1.28,1.28]) {
    for(const [h,d,s] of [[-.34,.18,.22],[.04,.13,.09],[.24,.04,.04],[.87,.04,.04],[.96,.08,.056]])
      beam(-.74,5.24,w,d,h,h,s,iron);
    // A worn oak cap returns into the stone piers. Flat straps hold it
    // down at the heavier standards between bays.
    beam(-.52,5.02,w,.105,1.016,1.016,.044,0x70523a);
    for(let i=1;i<26;i++){
      const t=-.74+i*.23,[x,y,z]=p(t,w,0);
      ring(x,y+.12,z,.019,.85,.019,iron,6);
      ring(x,y+.52,z,.044,.065,.044,iron,6);
      if(i%5===3) {
        box(x,y+.125,z,.055,.83,.055,iron,yaw);
        ring(x,y+.16,z,.062,.08,.042,iron,8);
        ring(x,y+.84,z,.042,.09,.064,iron,8);
        box(x,y+1.012,z,.048,.055,.113,iron,yaw);
      }
      if(i<25) {
        beam(t,t+.115,w,.025,.56,.81,.033,iron);
        beam(t+.115,t+.23,w,.025,.81,.56,.033,iron);
      }
    }
  }
}
