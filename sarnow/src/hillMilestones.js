import {quad,tri,tint,randomStream,surface} from './mesh.js';
import {inscription} from './lettering.js';
import {register} from './exteriorDetail.js';
import {milestones} from './hillWalk.js';

// The arrow and distance are on the downhill face. The oldest sandstone
// posts have settled out of plumb and lost one corner of the crown.
function milestone({x,z,c,s,ride,at,metres,style},terrain) {
  const old=style==='old',fork=style==='fork',rand=randomStream(1829+at);
  const y=terrain(x,z);
  const h=(ride?1.32:1.12)+(fork?.13:old?-.13:0)+.07*rand();
  const lean=(rand()-.5)*(old?.16:.025),w=fork?.305:.248,d=.16;
  const stone=tint(old?0xa89b81:0xc8b99b,.94+.12*rand());
  const p=(u,k,v)=>[x-(u+lean*k)*s-v*c,y+k,z+(u+lean*k)*c-v*s];
  const cut=old?.06:.028;
  const corners=[[-w+cut,d],[w-cut,d],[w,d-cut],[w,-d+cut],
    [w-cut,-d],[-w+cut,-d],[-w,-d+cut],[-w,d-cut]];
  const chip=rand()<.5?1:-1;
  const row=(height,scale,wear)=>corners.map(([u,v])=>{
    const loss=wear && old ? .04*rand()+(chip*u>0 && v>0?.074:0) : 0;
    return p(u*scale,height-loss,v*scale);
  });
  let base=row(-.55,1.08);
  for(const [height,scale,shade] of [[.18,1,old?.63:.78],[h-.1,1,1],[h,old?.68:.82,1.09]]) {
    const top=row(height,scale,height>.18);
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      quad(base[i],base[j],top[j],top[i],tint(stone,shade*(.94+.08*rand())));
    }
    base=top;
  }
  for(let i=0;i<8;i++)tri(base[i],base[(i+1)%8],p(0,h+.018,0),tint(stone,1.12));
  const face=(u,k)=>p(u,k,d+.004),ink=old?0x514a38:0x38382e;
  const mark=(text,k,size)=>inscription(text,(a,b)=>face(a*size/9,k+b*size/9),ink,68,true);
  mark(fork?'BELWEDER':'B',h-.32,fork?.066:.106);
  tri(face(-.113,h-.47),face(.113,h-.47),face(0,h-.36),ink);
  quad(face(-.026,h-.46),face(.026,h-.46),face(.026,h-.576),face(-.026,h-.576),ink);
  mark(metres+' M',h-.72,.072);
  // Lichen on the damp foot and the broken arris. Keep the lettering
  // clear even where a post has tilted towards the walker.
  if(old) {
    for(let i=0;i<18;i++) {
      const u=chip*(.13-.24*rand()**2),k=.18+.066*rand(),r=.005+.024*rand();
      const colour=tint(i%3?0x777447:0x95946b,.86+.25*rand());
      quad(face(u-r,k-.34*r),face(u-.46*r,k-r),face(u+r,k),face(u+.22*r,k+.76*r),colour);
      tri(face(u-r,k-.34*r),face(u+.22*r,k+.76*r),face(u-.76*r,k+.58*r),tint(colour,1.06));
    }
    register([x,y+h*.5,z],1.1,()=>{
      const detail=randomStream(6723+at);
      surface(16);
      for(let i=0;i<35;i++) {
        const u=chip*(.124+.059*detail()),k=h-.25-.42*detail(),r=.004+.014*detail();
        tri(face(u-r,k),face(u+r,k+.005),face(u,k+r),i%3?0x807b55:0xbab384);
      }
      surface(0);
    });
  }
}
export function buildMilestones(terrain) {
  surface(16);
  for(const m of milestones)milestone(m,terrain);
  surface(0);
}
