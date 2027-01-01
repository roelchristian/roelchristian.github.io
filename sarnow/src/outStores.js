// The cross passage serves the court doors. Keep it free even at harvest.
import {register} from './exteriorDetail.js';
import {quad,tri,ring,surface,tint,TAU,randomStream} from './mesh.js';

export function furnishStore({block,p,W,D,h,i,use,solid}) {
  const rand=randomStream(953+i*301+W),sides=[-1,1];
  const oak=0x634630,deal=0xa57a4e,iron=0x393634,straw=i===4||i===5?0xb7a665:0xd4ab5e;
  const span=W/2-4, back=D/2-.65, flip=i%2?1:-1;
  const loft=use==='loft',byre=use==='byre';
  const tie=loft?4.13:h-.53;
  surface(25);
  // Paired posts and knee braces on either side of the threshing floor.
  for(const side of sides) for(const x of [side*3,side*(3+span)/2,side*span]){
    block(x,tie,0,.26,.29,D-.54,oak);
    for(const s of sides){
      const z=s*back;
      block(x,0,z,.23,tie,.24,oak);
      solid(x,z,.23,.24);
      for(const t of sides) {
        const a=x+t*.09;
        quad(p(a,tie-1,z),p(a,tie-.77,z),p(a,tie,z-s*.86),p(a,tie,z-s*1.12),deal);
      }
    }
  }
  // Store loft, with its trap immediately under the hoist.
  if(loft){
    block(0,tie+.29,0,W-.54,.14,D-.54,0x916a46);
    block(0,tie+.24,2,2.35,.05,2.2,oak);
    for(const s of sides) block(s*.81,tie+.19,2,.12,.05,2.19,iron);
  }
  surface(0);
  function sack(x,z){
    const c=tint(0xc7af86,.83+rand()*.25);
    ring(...p(x,0,z),.29,.56,.34,c,7);
    ring(...p(x,.56,z),.34,.26,.07,c,7);
    register(p(x,.82,z),.2,()=>ring(...p(x,.82,z),.06,.09,.13,0x98805f,6));
  }
  function manger(x,z,length,s){
    // One continuous feed trough. Sloping bars separate the paired stands.
    solid(x,z-s*.95,length+.12,2.8);
    block(x,0,z-s*1.22,length,.065,2.1,tint(straw,.83));
    block(x,0,z,length,.53,.68,oak);
    block(x,.53,z,length,.035,.61,straw);
    register(p(x,.47,z),length/2+.45,()=>{
      for(const q of sides)block(x,.41,z+q*.33,length,.26,.075,deal);
    });
    const n=Math.round(length/2.7);
    block(x,1.71,z-s*.43,length,.14,.13,oak);
    for(let j=0;j<=n;j++){
      const a=x-length/2+length*j/n;
      block(a,.065,z-s*.43,.12,1.65,.13,deal);
      block(a,.065,z-s*2.2,.1,.94,.11,oak);
      quad(p(a,.88,z-s*2.2),p(a,1.03,z-s*2.2),p(a,1.48,z-s*.43),p(a,1.33,z-s*.43),deal);
    }
  }
  if(byre){
    for(const s of sides) manger(s*(span+3)/2,back-1.12,span-3,1);
    manger(flip*(span+4)/2,1.12-back,span-5,-1);
    // A copper milk pail and a low three-legged stool.
    const x=-flip*4,z=2-back;
    solid(x-flip*.4,z,1.43,.65);
    ring(...p(x,0,z),.19,.42,.25,0x956248,9);
    register(p(x,.42,z),.31,()=>ring(...p(x,.42,z),.22,.01,.22,0x40362c,9));
    ring(...p(x-flip*.8,.38,z),.23,.06,.23,deal,8);
    for(let j=0;j<3;j++) block(x-flip*.8+.14*Math.cos(j*TAU/3),0,z+.14*Math.sin(j*TAU/3),.055,.38,.055,oak);
    return;
  }
  if(loft){
    for(const s of sides){
      const x=s*(span+4)/2,L=span-4,z=back-1.7;
      solid(x,-z,L+.1,2.35);
      surface(25);
      for(const t of sides) block(x,0,-z+t*1.1,L,1.35,.12,deal);
      for(let j=0;j<=5;j++){
        const a=x+L*(j/5-.5);
        block(a,0,-z,.1,1.48,2.32,oak);
        if(j<5) block(a+L/10,0,-z,L/5-.1,.27+rand()*.98,2.05,tint(straw,.75+rand()*.43));
      }
      surface(0);
      // Sacks by the door, leaving the centre clear for lowering loads.
      const n=4+Math.floor(rand()*4);
      solid(s*(4+(n-1)*.4),z,n*.8,.84);
      for(let j=0;j<n;j++) sack(s*(4+j*.8),z+rand()*.13);
    }
    return;
  }
  // Farm cart laid up on its axle, iron tyres with timber felloes.
  const cx=flip*7,cz=back-2;
  solid(cx+flip*.84,cz,5.1,2.25);
  block(cx,.68,cz,3.24,.16,1.46,oak);
  block(cx,.55,cz,.16,.15,2.2,iron);
  for(const s of sides){
    block(cx+flip*2.43,.7,cz+s*.57,1.95,.1,.09,deal);
    block(cx,.84,cz+s*.71,3.25,.475,.085,deal);
    register(p(cx,1,cz+s*.71),1.75,()=>{
      for(let j=1;j<3;j++)block(cx,.815+j*.17,cz+s*.71,3.25,.018,.096,oak);
    });
    for(const t of sides) block(cx+t*1.47,.72,cz+s*.77,.095,.7,.08,oak);
    const wheel=(a,r,d)=>p(cx+Math.cos(a)*r,.63+Math.sin(a)*r,cz+s*d);
    for(let j=0;j<12;j++){
      const a=j*TAU/12,b=(j+1)*TAU/12;
      quad(wheel(a,.63,.88),wheel(b,.63,.88),wheel(b,.63,1),wheel(a,.63,1),iron);
      quad(wheel(a,.63,1),wheel(b,.63,1),wheel(b,.55,1),wheel(a,.55,1),oak);
      tri(wheel(a-.05,.62,1),wheel(a+.05,.62,1),wheel(a,0,.95),deal);
    }
  }
  for(const s of sides){
    const x=s*(span+4)/2,z=1.97-back,L=span-4;
    solid(x,z,L,2.75);
    if(use==='shed'){
      for(const t of [-1,0,1]) block(x+t*L*.4,0,z,.32,.22,2.74,oak);
      // Stack the deal in lifts. The intervening stickers stay visible
      // in Basic, with the saw cuts reserved for close inspection.
      for(let j=0;j<4;j++){
        const length=L-.5*rand(),y=.22+j*.45;
        block(x,y,z,length,.41,2.32,tint(deal,.8+.34*rand()));
        if(j<3)for(const t of sides)block(x+t*L*.36,y+.41,z,.08,.04,2.4,oak);
        register(p(x,y,z),L/2+1,()=>{
          for(const t of sides)for(const k of [1,2])
            block(x,y+.133*k,z+t*1.16,length,.013,.018,oak);
        });
      }
    } else {
      // Loose mow with ragged skirts and a varying cut face.
      for(let j=0;j<5;j++){
        const u=x+L*((j+.5)/5-.5),w=L/10,H=1.33+rand()*2.22;
        const corner=(a,b,t)=>p(u+a*w*(1-.26*t),t*H,z+b*(1.35-.54*t));
        const c=tint(straw,.78+rand()*.3);
        for(const t of sides){
          quad(corner(t,-1,0),corner(t,1,0),corner(t,1,1),corner(t,-1,1),tint(c,.84));
          quad(corner(-1,t,0),corner(1,t,0),corner(1,t,1),corner(-1,t,1),c);
        }
        quad(corner(-1,-1,1),corner(1,-1,1),corner(1,1,1),corner(-1,1,1),tint(c,1.13));
        for(let k=0;k<24;k++){
          const a=u+(rand()-.5)*w*1.32,b=rand()*.85;
          const tip=p(a,b*H,z+1.344-.54*b);
          tri(tip,p(a+.09,b*H,z+1.344-.54*b),p(a+.27,b*H+.31,z+1.344-.54*b),tint(c,.73+rand()*.62));
        }
      }
    }
  }
  // Carpenter's bench and a bow saw.
  const x=-flip*5,z=back-1.9;
  solid(x,z,3,.96);
  for(const s of sides) for(const t of sides) block(x+s*1.25,0,z+t*.36,.13,.82,.12,oak);
  block(x,.82,z,3,.14,.96,deal);
  for(const s of sides) block(x+s*.55,.96,z,.07,.48,.055,oak);
  block(x,1.18,z,1.1,.065,.055,deal);
  block(x,.97,z,1.1,.07,.02,iron);
  block(x,1.39,z,1.1,.014,.014,oak);
}
