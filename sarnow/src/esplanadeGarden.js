// Low beds between the two transverse walks. The inner pair pick up
// the ramp's bend. The longer beds parallel the glasshouse galleries.
import {surface,quad,tri,tint,TAU,randomStream} from './mesh.js';
import {boxSprig,flowers} from './botany.js';

export const gardenBeds=[];
for(const side of [-1,1]) for(const outer of [false,true]) {
  const x=outer?-45.2:-44.15,z=50.25+side*(outer?19.7:8.33);
  const a=outer?2.45:4.38,b=outer?6.64:2.55;
  function point(t,k=1) {
    const r=k*(1+.094*Math.cos(4*t));
    const u=a*Math.cos(t)*r;
    return [x+u,z+b*Math.sin(t)*r+(outer?0:u*.14)];
  }
  const outline=Array.from({length:49},(_,i)=>point(TAU*i/48));
  gardenBeds.push({x,z,outer,point,outline});
}

export function gardenBedBlocked(x,z) {
  if(x< -49.6||x> -38.8||z<22||z>78) return false;
  for(const b of gardenBeds) {
    if(Math.abs(b.z-z)>(b.outer?7.7:3.3)||Math.abs(b.x-x)>(b.outer?3:5.1)) continue;
    const u=x-b.x,v=z-b.z-(b.outer?0:u*.14);
    const p=u/(b.outer?2.45:4.38),q=v/(b.outer?6.64:2.55);
    if(Math.hypot(p,q)<1.07+.094*Math.cos(4*Math.atan2(q,p))) return true;
  }
  return false;
}

function rose(x,y,z,size,rand,colour) {
  const pos=(i,r,h)=>[x+size*r*Math.cos(i),y+h*size,z+size*r*Math.sin(i)];
  surface(3);
  const lobes=size<.6?5:8;
  for(let i=0;i<lobes;i++) {
    const t=i*TAU/lobes,h=.51+rand()*.24,r=.41+rand()*.19;
    const top=pos(t,r*.63,h);
    const col=tint(0x465e36,.83+rand()*.29);
    quad(pos(t-.42,.17,0),pos(t+.42,.17,0),pos(t+.36,r,h*.58),pos(t-.36,r,h*.58),col);
    tri(pos(t-.36,r,h*.58),pos(t+.36,r,h*.58),top,tint(col,1.14));
    tri(top,pos(t+.43,r*.64,h*.84),pos(0,0,.69),tint(col,1.21));
    if(i%2 || (size<.6 && i>2)) continue;
    surface(92);
    const bud=(a,d,l)=>[top[0]+Math.cos(a)*d*size,top[1]+l*size,top[2]+Math.sin(a)*d*size];
    for(let j=0;j<5;j++) {
      const a=t+j*TAU/5;
      tri(top,bud(a-.79,.095,.07),bud(a+.79,.095,.07),tint(colour,.79+.16*rand()));
      tri(bud(a-.79,.095,.07),bud(a,.115,.094),bud(a+.79,.095,.07),colour);
    }
    surface(3);
  }
}

export function buildGardenBeds(terrain) {
  const rand=randomStream(77182);
  for(const {x,z,outer,point} of gardenBeds) {
    const at=(t,r,h)=>{
      const [u,v]=point(t,r);
      return [u,terrain(u,v)+h,v];
    };
    const centre=[x,terrain(x,z)+.053,z];
    for(let i=0;i<48;i++) {
      const t=i*TAU/48,u=(i+1)*TAU/48;
      surface(36);
      tri(centre,at(t,1,.052),at(u,1,.052),tint(0x67513a,.95+.1*rand()));
      quad(at(t,1,-.045),at(u,1,-.045),at(u,1,.052),at(t,1,.052),0x473823);
      // Bevel the evergreen edging. The soil and box remain through winter.
      surface(34);
      const h=outer?.29:.22;
      for(const [r,R,H,B,c] of [[1,.985,.045,h,0x354830],[.985,.96,h,h+.035,0x647643],
        [.96,.908,h+.035,h+.03,0x586e39],[.908,.895,h+.03,.041,0x33482c]])
        quad(at(t,r,H),at(u,r,H),at(u,R,B),at(t,R,B),tint(c,.95+rand()*.09));
      boxSprig(...at(t,.95,h),.6);
      const [a,b,c]=at(t,.79,.05);
      flowers(a,b,c,.69,0);
      rose(a,b,c,.43+.09*rand(),rand,i%6<3?0xf1ebd6:0xb4a5c1);
    }
    for(let i=0;i<(outer?23:15);i++) {
      const n=outer?23:15,a=i*2.39996;
      const [u,y,v]=at(a,.57*Math.sqrt(i/n),.05);
      rose(u,y,v,.91+.31*rand(),rand,i%7<4?0xe9d8cc:0xb96870);
    }
  }
  surface(0);
}
