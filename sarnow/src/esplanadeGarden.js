// Four clipped compartments follow the same mitres as the broderies.
import {surface,quad,tri,tint,TAU,randomStream} from './mesh.js';
import {boxSprig,flowers} from './botany.js';

export const gardenBeds=[];
for(const side of [-1,1]) for(const outer of [false,true]) {
  const x=-44.15,a=5.05;
  const lo=outer?15.2:3.5,hi=outer?30.5:12.8;
  const b=(hi-lo)/2,z=51+side*(lo+b);
  const corners=[[-a+1.5,-b],[a-1.5,-b],[a,-b+1.5],[a,b-1.5],
    [a-1.5,b],[-a+1.5,b],[-a,b-1.5],[-a,-b+1.5]];
  const outline=corners.map(([u,v])=>[x+u,z+v]);
  outline.push(outline[0]);
  // Distribute the border plants by edge length, retaining each mitre.
  const stations=[];
  corners.forEach(([u,v],i)=>{
    const [U,V]=corners[(i+1)%8],n=i%2?3:i%4?(outer?14:11):(outer?10:7);
    for(let j=0;j<n;j++) stations.push([u+(U-u)*j/n,v+(V-v)*j/n]);
  });
  const count=stations.length;
  function point(t,k=1) {
    const [u,v]=stations[Math.round(t*count/TAU)%count];
    return [x+u*k,z+v*k];
  }
  gardenBeds.push({x,z,a,b,outer,point,outline,count});
}

export function gardenBedBlocked(x,z) {
  if(x< -49.5||x> -38.8||z<20||z>82) return false;
  for(const bed of gardenBeds) {
    const u=Math.abs(x-bed.x)-bed.a,v=Math.abs(z-bed.z)-bed.b;
    if(u<.24 && v<.24 && u+v< -1.16) return true;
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
  for(const {x,z,outer,point,count} of gardenBeds) {
    const at=(t,r,h)=>{
      const [u,v]=point(t,r);
      return [u,terrain(u,v)+h,v];
    };
    const centre=[x,terrain(x,z)+.087,z];
    for(let i=0;i<count;i++) {
      const t=i*TAU/count,u=(i+1)*TAU/count;
      surface(38);
      tri(centre,at(t,1,.087),at(u,1,.087),tint(0x78884a,.95+.1*rand()));
      quad(at(t,1,-.045),at(u,1,-.045),at(u,1,.087),at(t,1,.087),0x473823);
      // Bevel the evergreen edging. The soil and box remain through winter.
      surface(34);
      const h=outer?.34:.33;
      for(const [r,R,H,B,c] of [[1,.985,.045,h,0x354830],[.985,.96,h,h+.035,0x647643],
        [.96,.908,h+.035,h+.03,0x586e39],[.908,.895,h+.03,.041,0x33482c]])
        quad(at(t,r,H),at(u,r,H),at(u,R,B),at(t,R,B),tint(c,.95+rand()*.09));
      boxSprig(...at(t,.95,h),.6);
      const [a,b,c]=at(t,.79,.088);
      flowers(a,b,c,.69,0);
      rose(a,b,c,.43+.09*rand(),rand,i%6<3?0xf1ebd6:0xb4a5c1);
    }
    for(let i=0;i<(outer?23:15);i++) {
      const n=outer?23:15,a=i*2.39996;
      const [u,y,v]=at(a,.57*Math.sqrt(i/n),.088);
      rose(u,y,v,.91+.31*rand(),rand,i%7<4?0xe9d8cc:0xb96870);
    }
  }
  surface(0);
}
