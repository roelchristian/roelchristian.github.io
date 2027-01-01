import {quad,tri,TAU,surface,tint,randomStream} from './mesh.js';
import {register} from './exteriorDetail.js';

// The local origin of a slat is the centre of its exposed face.
// Across runs towards the front of a seat or up the rake of a back.
// Keep the two eased arrises in the base mesh, even in software.
export function benchBoards(p,bolt,metal=0x876b45,square=false) {
  const boards=[];
  const centre=p(0,.5,0);
  const random=randomStream(Math.round(centre[0]*137+centre[2]*317));
  register(centre,1.6,()=>{
    surface(18);
    for(const {at} of boards)for(const u of [-bolt,bolt]){
      const rim=i=>at(u+.011*Math.cos(i*TAU/6),.011*Math.sin(i*TAU/6),.001);
      for(let i=0;i<6;i++)tri(rim(i),rim(i+1),at(u,0,.006),metal);
    }
    surface(0);
  },()=>{
    // Short, tapering fibres and the occasional eye follow the board
    // even where the world-space timber texture runs across the seat.
    surface(24);
    for(const {at,L,W,col,seed} of boards){
      const rnd=randomStream(seed);
      for(let i=0;i<5;i++){
        const u=(rnd()-.5)*L,v=(i-2)*W*.32,d=L*(.16+.3*rnd());
        const q=(a,b)=>at(a,b,.0012);
        quad(q(u-d,v),q(u,v-.0025),q(u+d,v+.003),q(u,v+.002),
          tint(col,i%2?1.14:.84));
      }
      if(rnd()<.52){
        const u=(rnd()-.5)*L*1.38,v=(rnd()-.5)*W;
        const eye=i=>at(u+.024*Math.cos(i*TAU/8),v+.008*Math.sin(i*TAU/8),.0018);
        for(let i=0;i<8;i++)tri(eye(i),eye(i+1),at(u,v,.002),tint(col,i<4?.64:.78));
      }
    }
    surface(0);
  });
  return (height,depth,length,width,thickness,col,back=0,rake=0)=>{
    const L=length/2,W=width/2;
    const at=back?(u,v,n)=>p(u,height+v+rake*n,depth+back*(n-rake*v)):
      (u,v,n)=>p(u,height+n,depth+v);
    const section=[[-W,-thickness],[W,-thickness],[W,-.006],[W-.006,0],[-W+.006,0],[-W,-.006]];
    const end=u=>section.map(([v,n])=>at(u,v,n));
    if(square)section.splice(2,4,[W,0],[-W,0]);
    const shade=square?[.74,.88,1,.88]:[.74,.88,1.17,1,1.09,.88];
    const a=end(-L),b=end(L);
    surface(24);
    for(let i=0;i<section.length;i++){
      const j=(i+1)%section.length;
      quad(a[i],a[j],b[j],b[i],tint(col,shade[i]));
    }
    for(const e of [a,b]){
      if(square){quad(...e,tint(col,.81));continue;}
      quad(e[0],e[1],e[2],e[5],tint(col,.81));
      quad(e[5],e[2],e[3],e[4],tint(col,.96));
    }
    boards.push({at,L,W,col,seed:Math.floor(random()*4294967296)});
  };
}
