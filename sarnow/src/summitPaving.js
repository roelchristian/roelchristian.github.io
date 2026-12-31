// Worn sandstone at the two thresholds, with a low edging to retain
// the gravel on the bend. Leave the branches into the court unkerbed.
import {castlePath,summitWalks,summitClearance} from './castlePlan.js';
import {summitTurn,along} from './hillWalk.js';
import {terrain} from './estate.js';
import {surface,quad,tint,randomStream} from './mesh.js';

export function summitPaving(){
  const rng=randomStream(180508);
  const [cx,cz,a,b,t]=summitTurn;
  function flag([x,z,c,s],u,v,w,d,rise) {
    const point=(l,k)=>{
      const X=x+c*l-s*k,Z=z+s*l+c*k;
      return [X,terrain(X,Z)+rise+.003*rng(),Z];
    };
    const corners=[point(u,v),point(u+w,v),point(u+w,v+d),point(u,v+d)];
    const col=tint(0xb5a58a,.87+.19*rng());
    quad(...corners,col);
    const foot=([x,y,z])=>[x,y-.12,z];
    for(let j=0;j<4;j++) {
      const l=corners[j],r=corners[(j+1)%4];
      quad(l,r,foot(r),foot(l),tint(col,.68));
    }
  }
  surface(16);
  const approach=summitWalks[1][0];
  const len=castlePath.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(x-castlePath[i][0],z-castlePath[i][1]),0);
  for(const [pose,rows,width] of [[along(approach,.07),4,1.38],[along(castlePath,len-1.96),5,1.08]]) {
    for(let i=0;i<rows;i++){
      let v=-width;
      while(v<width-.01){
        let end=v+((i%2 && v===-width)?.36:.59+.24*rng());
        if(end>width-.35) end=width;
        flag(pose,i*.387,v,.371,end-v-.014,.034-.004*rng());
        v=end;
      }
    }
  }
  for(let u=3;u<len-2.25;u+=.61) {
    const [x,z,c,s]=along(castlePath,u);
    for(const side of [-1,1]) {
      const X=x-side*s*1.18,Z=z+side*c*1.18;
      const dx=X-cx,dz=Z-cz;
      if(Math.hypot((dx*Math.cos(t)+dz*Math.sin(t))/a,(dz*Math.cos(t)-dx*Math.sin(t))/b)<1.06) continue;
      if(summitClearance(X,Z)<.015) continue;
      const [,,p,q]=along(castlePath,u+.29);
      const w=.58*(1-side*1.18*(c*q-s*p)/.29);
      if(w>.22) flag([X,Z,c,s],-w/2,-.075,w,.15,.035+.022*rng());
    }
  }
  surface(0);
}
