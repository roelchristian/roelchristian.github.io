import {terrain,treeWithin} from './estate.js';
import {hillDistance} from './hillPlan.js';
import {register} from './exteriorDetail.js';
import {box,quad,tri,tint,surface,randomStream} from './mesh.js';

// Former approach beside the ride and shaded hollow off the woodland walk.
export const gateSite=[853,-72],springSite=[595.1,-218.02],middleBlocks=[];
const ashlar=0xb9aa8f,rubble=0x988975,iron=0x453e34;

function frame([x,z],yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw),y=terrain(x,z);
  const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
  const level=(u,v)=>terrain(...at(u,v))-y;
  const p=(u,h,v)=>[x+c*u-s*v,y+h,z+s*u+c*v];
  const b=(u,h,v,w,l,d,col)=>box(...p(u,h,v),w,l,d,col,yaw);
  const stop=(u,v,w,d)=>middleBlocks.push([...at(u,v),w,d,yaw]);
  function wedge(h,r,R,a,e,front,back,col){
    const end=v=>[[a,r],[e,r],[e,R],[a,R]].map(([t,k])=>p(k*Math.cos(t),h+k*Math.sin(t),v));
    const A=end(front),B=end(back);
    quad(...A,col);quad(...B,col);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(A[i],A[j],B[j],B[i],tint(col,i===0?.68:i===2?1.08:.87));
    }
  }
  function fern(u,v){
    const h=level(u,v)-.035;
    for(let i=0;i<9;i++){
      const t=i*2.4,l=.36+i*.028,dx=l*Math.cos(t),dz=l*Math.sin(t);
      const q=(k,f,j)=>p(u+dx*k-dz*j,h+l*f,v+dz*k+dx*j);
      const root=q(0,0,0),mid=q(.43,.72,0),tip=q(.94,.49,0);
      for(const j of [-.105,.105]){
        const edge=q(.48,.63,j),col=tint(0x52632f,(j<0?.79:1.05)+i*.017);
        tri(root,edge,mid,col);tri(mid,edge,tip,col);
      }
    }
  }
  return {at,p,b,stop,wedge,level,fern};
}

function gate(tree){
  const {at,p,b,stop,wedge,level,fern}=frame(gateSite,-.76);
  const rng=randomStream(1463);
  surface(16);
  const foot=level(1.94,0);
  stop(1.94,0,1.1,1.45);
  for(let i=0;i<9;i++)
    b(1.94,foot+i*.305-(i?0:.45),0,1.04+.04*rng(),i?.302:.755,1.35+.05*rng(),tint(ashlar,.78+.23*rng()));
  const head=foot+2.73;
  b(1.94,head,0,1.19,.16,1.49,ashlar);
  for(let i=0;i<3;i++)wedge(head+.16,1.4,1.94,i*.174,(i+1)*.174-.004,-.701,.706,tint(ashlar,.91+.1*rng()));
  for(let i=0;i<5;i++){
    const u=2.9+i*.89,v=-i*.16,h=level(u,v);
    stop(u,v,.91,1.22);
    b(u,h-.84,v,.91,2.81-i*.41,1.22,tint(rubble,.91+rng()*.13));
    b(u-.12,h+1.96-i*.41,v,.62,.14+.15*rng(),1.13,ashlar);
  }
  const low=level(-1.94,0);
  stop(-1.94,0,1.06,1.4);
  b(-1.94,low-.43,0,1.06,.74,1.4,rubble);
  b(-1.78,low+.31,-.14,.71,.17,1.08,ashlar);
  for(let i=-4;i<=4;i++){
    const u=i*.31;
    b(u,level(u,0)-.19,0,.304,.21+.012*Math.abs(i),.71,ashlar);
  }
  surface(0);
  for(const [u,v] of [[2.6,-3.1],[4.4,-3.2],[3.9,3.6]]){
    const [x,z]=at(u,v);
    if(tree&&hillDistance(x,z)>3.3&&!treeWithin(x,z,3.3)){tree(x,z,17,false,0x647738,'lime');break;}
  }
  register(p(2,1,0),6,()=>{
    surface(17);
    for(const h of [.48,1.97]){
      b(1.4,foot+h,-.07,.22,.064,.13,iron);
      b(1.32,foot+h,-.07,.055,.17,.055,iron);
    }
    b(1.95,foot+1.71,0,1.15,.067,1.47,iron);
    b(-1.68,low+.48,0,.19,.008,.19,iron);
    b(-1.68,low+.488,0,.092,.009,.092,0x24201a);
    surface(16);
    const r=randomStream(1556);
    for(let i=0;i<30;i++){
      const k=i%5,a=2.9+.89*k,v=-.16*k+.61,u=a+(r()-.5)*.63;
      const h=level(a,v-.61)+r()*(1.73-.41*k);
      b(u,h,v,.21+r()*.28,.12+.11*r(),.14,tint(ashlar,.67+r()*.36));
    }
    surface(0);
    for(const [u,v] of [[-1.98,.89],[2.2,.91],[3.6,.66],[5.8,.33],[6.74,-.6]])fern(u,v);
  });
}

function spring(){
  const {p,b,stop,wedge,level,fern}=frame(springSite,1.63);
  surface(16);
  stop(0,.29,2.39,2.14);
  b(0,-.37,-.51,2.27,1.58,.47,0x796f59);
  for(const sign of [-1,1]){
    for(let j=0;j<5;j++)b(sign*.97,-.3+j*.28,0,.45,.278,1.42,tint(rubble,.92+.045*j));
    b(sign*.96,1.09,0,.49,.12,1.47,ashlar);
  }
  for(let j=0;j<11;j++){
    const a=Math.PI/11;
    wedge(1.21,.75,1.13,j*a,(j+1)*a-.003,j===3||j===4?-.01:.72,-.71,tint(rubble,1+.05*(j%3)));
    const inside=t=>p(.76*Math.cos(t),1.21+.76*Math.sin(t),-.29);
    tri(p(0,1.21,-.29),inside(j*a),inside((j+1)*a),0x716850);
  }
  // Repaired trough, with a paler replacement coping on the outer lip.
  // Sink the front below the lower corner of the bank. The coping stays level.
  const bed=Math.min(-.38,level(-.76,1.35)-.16,level(.76,1.35)-.16);
  b(0,bed,.53,1.51,.37-bed,1.62,0x837a60);
  b(-.67,.36,.53,.17,.16,1.62,rubble);
  b(.67,.36,.31,.17,.16,1.18,rubble);
  b(.67,.36,1.18,.17,.16,.32,rubble);
  b(.67,.36,.96,.17,.09,.12,rubble);
  b(0,.36,1.26,1.18,.16,.16,0xcfc3a8);
  b(0,.36,-.18,1.18,.16,.18,rubble);
  b(0,.445,.54,1.17,.015,1.27,0x557776);
  surface(17);
  b(0,.92,-.025,.082,.083,.58,iron);
  b(0,.85,.24,.082,.102,.079,iron);
  surface(0);
  b(0,.46,.24,.024,.395,.023,0x9eb9b2);
  // A cut in the east rim spills onto the lower side of the bank.
  const lip=(u,h,k)=>p(u,h,.96+k);
  for(const [u,h,v,g] of [[.55,.462,.77,.462],[.77,.462,.84,.4],[.84,.4,.87,level(.87,.96)-.06]])
    quad(lip(u,h,-.043),lip(u,h,.043),lip(v,g,.043),lip(v,g,-.043),0x80a49e);
  const h=level(-2.79,.42);
  stop(-2.79,.42,1.86,.46);
  surface(17);
  for(const u of [-3.45,-2.13])b(u,h-.32,.42,.17,.74,.36,0x604735);
  b(-2.79,h+.42,.42,1.86,.076,.46,0x896a48);
  surface(0);
  register(p(0,.7,0),4.7,()=>{
    for(const [u,v] of [[-1.21,.94],[-1.52,.47],[1.42,.62],[1.48,-.63],[1.04,1.2],[-3.64,.01]])fern(u,v);
    for(let j=0;j<3;j++){
      const r=.045+.053*j;
      for(let i=0;i<8;i++){
        const q=(k,w)=>p(w*Math.cos(k*.7854),.466,.24+w*Math.sin(k*.7854));
        quad(q(i,r),q(i+1,r),q(i+1,r+.009),q(i,r+.009),0x91aba0);
      }
    }
  });
}

export function buildMiddle(tree){
  middleBlocks.length=0;
  gate(tree);
  spring();
}
