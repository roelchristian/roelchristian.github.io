import {box,quad,tri,ring,surface,tint} from './mesh.js';
import {palaceFloor as Y,westTop} from './palaceThresholds.js';
import {palette as C} from './palacePalette.js';
import {coping,inner,turn,elbow,high,low,end} from './esplanadePlan.js';

function rail(sign,[x,z],[u,v],bays,urns) {
  const angle=Math.atan2(v-z,(u-x)*sign),span=Math.hypot(v-z,u-x);
  const at=t=>[(x+(u-x)*t)*sign,z+(v-z)*t];
  const [cx,cz]=at(.5);
  for(const [h,k,w,c] of [[-.27,.16,.7,C.stone],[-.11,.29,.62,C.ivory],[.18,.08,.53,C.stone],[.98,.09,.47,C.stone],[1.07,.104,.56,C.ivory]])
    box(cx,Y+h,cz,span,k,w,c,angle);
  const n=Math.round(span/bays/.54);
  for(let j=0;j<=bays*n;j++){
    const [a,b]=at(j/(bays*n));
    if(j%n){
      ring(a,Y+.26,b,.158,.26,.082,C.ivory,5,1,false);
      ring(a,Y+.52,b,.082,.27,.146,C.stone,5,1,false);
      ring(a,Y+.79,b,.146,.2,.095,C.ivory,5,1,false);
    }else{
      if(!urns&&j===0)continue;
      box(a,Y,b,.73,1.32,.73,C.stone,angle);
      for(const h of [.18,1.18,1.3])box(a,Y+h,b,.88,.102,.88,C.ivory,angle);
      if(urns && j%(2*n)===0 && j>0 && j<bays*n)
        for(const [h,k,r,s] of [[0,.17,.23,.14],[.17,.22,.14,.36],[.39,.33,.36,.23],[.72,.1,.22,.31],[.82,.11,.31,.05]])
          ring(a,Y+1.4+h,b,r,k,s,C.stone,9,1,false);
    }
  }
}
export function buildEsplanade(){
  surface(16);
  for(const sign of [-1,1]){
    function flags([x,z],[u,v],[a,b],[c,d],count){
      const at=(t,r,h=0)=>[sign*((x+(u-x)*t)*(1-r)+(a+(c-a)*t)*r),Y+h,(z+(v-z)*t)*(1-r)+(b+(d-b)*t)*r];
      surface(13);
      for(const r of [0,1])quad(at(0,r,-5),at(1,r,-5),at(1,r),at(0,r),C.plinth);
      surface(14);
      for(let j=0;j<count;j++)for(let k=0;k<6;k++){
        const s=j/count,t=(j+1)/count,l=k/6,r=(k+1)/6;
        quad(at(s,l),at(s,r),at(t,r),at(t,l),tint(C.stone,.98+.009*((j*7+k*3)%5)));
      }
      surface(16);
      for(const r of [.065,.935])quad(at(0,r-.009,.008),at(0,r+.009,.008),at(1,r+.009,.008),at(1,r-.009,.008),0xb59e81);
    }
    // The central stair is recessed so the existing parterre remains intact.
    box(sign*33,20.49,3,66,Y-20.49,6,C.stone);
    box(sign*3.225,20.49,(6+westTop)/2,6.45,Y-20.49,westTop-6,C.stone);
    flags([6.45,6],[turn,6],[6.45,18],[elbow,18],23);
    flags([turn,6],[end,low],[elbow,18],[end,high],27);
    // Fill the triangular return under the balcony up to the first rail post.
    const a=[sign*turn,Y,6],b=[sign*66,Y,6],c=[sign*66,Y,inner[0][1]];
    surface(14);
    tri(a,sign>0?c:b,sign>0?b:c,C.stone);
    surface(13);
    quad(b,c,[c[0],Y-5,c[2]],[b[0],Y-5,6],C.plinth);
    for(let i=0;i<3;i++)rail(sign,coping[i],coping[i+1],[1,6,8][i],i!==0);
    rail(sign,...inner,6,false);
  }
  surface(0);
}
