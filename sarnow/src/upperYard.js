import {terrain} from './estate.js';
import {frame} from './buildings.js';
import {quad,tri,ring,surface,tint,TAU,randomStream} from './mesh.js';
import {bush,flowers,sward} from './botany.js';
import {register} from './exteriorDetail.js';
import {shop,posts,billets,poles,stools,edges} from './upperPlan.js';

const oak=0x73513a,split=0xd4ab75,bark=0x534031,iron=0x393636;

// Cut rods and knees, in the vertical plane of their ends.
function stick(a,b,r,col,end=col) {
  const dx=b[0]-a[0],dz=b[2]-a[2],angle=Math.atan2(dz,dx);
  const slope=Math.atan2(b[1]-a[1],Math.hypot(dx,dz));
  const corners=([x,y,z])=>[-1,1].flatMap(s=>[-s,s].map(t=>{
    const u=r*t*Math.sin(slope);
    return [x+u*Math.cos(angle)-s*r*Math.sin(angle),y-t*r*Math.cos(slope),
      z+u*Math.sin(angle)+s*r*Math.cos(angle)];
  }));
  const l=corners(a),h=corners(b);
  for(let i=0;i<4;i++) {
    const j=(i+1)%4;
    quad(l[i],l[j],h[j],h[i],col);
  }
  quad(...l,end);quad(...h,end);
}

function workshop(x,z) {
  const {p,block,roof}=frame(x,terrain(x,z),z);
  surface(52);
  for(const s of [-1,1]) {
    block(0,3.24,s*3,12.6,.2,.22,bark);
    block(6*s,.73,0,.15,1.52,6,oak);
    block(6*s,1.53,0,.23,.11,6,split);
    for(const u of posts) {
      block(u,1.53,s*3,.22,3.34,.22,bark);
      for(const t of [-1,1]) if(Math.abs(u+t)<6)
        stick(p(u,2.3,s*3),p(u+t,3.18,s*3),.068,oak);
    }
  }
  for(const u of posts) block(u,3.08,0,.18,.2,6.4,oak);
  block(0,1.52,3,12,3.16,.16,0x956e4c);
  roof(0,3.58,0,13.5,7.6,2.5,10,.16,0x655347,false,42);

  // Shaving horse with splayed legs, treadle and clamping head.
  surface(52);
  block(-2.6,.54,-.45,1.95,.13,.38,oak);
  for(const s of [-1,1]) {
    for(const u of [-3.32,-1.88])
      stick(p(u,.55,-.45+.13*s),p(u,-.04,-.45+.27*s),.043,bark);
    stick(p(-2.09,.99,-.45+.216*s),p(-2.47,.14,-.45+.216*s),.034,oak);
  }
  block(-2.47,.15,-.45,.08,.07,.61,split);
  block(-2.09,.96,-.45,.12,.09,.53,bark);
  block(-2.12,.735,-.45,.2,.3,.2,oak);
  stick(p(-2.71,.61,-.45),p(-1.98,.88,-.45),.056,split);

  // End grain on the chopping block and four shorter rounds.
  for(const [i,[u,v]] of billets.entries()) {
    const h=i===4?.68:.49;
    ring(...p(u,-.04,v),.415,h,.38,bark,10);
    ring(...p(u,h-.04,v),.36,.012,.36,split,10);
  }
  surface(0);
  block(3.56,.676,-1.55,.37,.095,.024,iron);
  block(3.72,.91,-1.55,.048,.42,.048,oak);
  // Air gaps between courses of dressed shingles on two sleepers.
  surface(52);
  for(const u of [3.1,4.9]) block(u,.065,1.8,.19,.2,1.44,bark);
  for(let i=0;i<9;i++) {
    for(const u of [3,3.66,4.32,4.98])
      block(u,.22+i*.128,1.8,.62,.107,1.31,tint(split,.76+.11*Math.cos(i+u)));
    for(const v of [1.23,2.37]) block(4,.284+i*.128,v,2.65,.022,.055,oak);
  }
  surface(0);
  register(p(0,1,0),8,()=>{
    surface(52);
    for(let i=0;i<48;i++) block(i*.25-5.88,1.49,2.91,.028,3.08,.031,oak);
    const random=randomStream(549);
    for(let i=0;i<72;i++) {
      const u=3.55+random()*2-1,v=-1.5+random()*2-1;
      tri(p(u,.024,v),p(u+.04,.022,v+.03),p(u+.14,.033,v+.16*random()),tint(split,.77+random()*.37));
    }
    surface(0);
  });
}

export function build() {
  workshop(...shop);
  const rand=randomStream(571);
  for(const [x,z] of poles) {
    const y=terrain(x,z),{p,block}=frame(x,y,z);
    for(const u of [-1,1]) block(u,.025,0,.18,.4,1.2,oak);
    for(let i=0;i<4;i++) for(let j=0;j<6-i;j++) {
      const v=(j-2.5+i*.5)*.185,h=.31+i*.167;
      stick(p(-1.59+rand()*.14,h,v),p(1.6-rand()*.1,h,v),.083,tint(bark,.85+rand()*.48),split);
    }
    register(p(0,.5,0),2,()=>{
      for(const u of [-.94,.94]) for(const s of [-1,1]) {
        stick(p(u,.22,.56*s),p(u,.9,.275*s),.019,oak);
        stick(p(u,.9,.275*s),p(u,.9,0),.019,oak);
      }
    });
  }
  for(const [x,z] of stools) {
    const y=terrain(x,z);
    ring(x,y-.2,z,.41,.48,.27,bark,8);
    for(let i=0;i<7;i++) {
      const a=i*TAU/7,h=rand()<.55?.36+rand()*.22:1.3+rand();
      const at=(r,t)=>[x+r*Math.sin(a),y+t,z+r*Math.cos(a)];
      stick(at(.13,.15),at(.22+h*.26,h),.047,bark,split);
      if(h>1) bush(...at(.22+h*.26,h-.36),.79);
    }
  }
  for(const line of edges) for(let i=1;i<line.length;i++) {
    const [a,b]=line[i-1],[u,v]=line[i],n=Math.ceil(Math.hypot(u-a,v-b)*3);
    for(let j=0;j<n;j++) {
      const x=a+(u-a)*j/n+rand()-.5,z=b+(v-b)*j/n+rand()-.5,y=terrain(x,z);
      if(rand()<.09) bush(x,y,z,.65+rand()*.71);
      else if(rand()<.24) flowers(x,y,z,.21+rand()*.13,i%3);
      else sward(x,y,z,.27+rand()*.15);
    }
  }
}
