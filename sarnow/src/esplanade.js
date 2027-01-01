import {box,quad,tri,ring,surface,tint} from './mesh.js';
import {palaceFloor as Y,westTop} from './palaceThresholds.js';
import {palette as C} from './palacePalette.js';
import {seatBays,seatZ,tubOffset,coping,inner,turn,elbow,high,low,end} from './esplanadePlan.js';


// The cast ends carry oiled slats. Keep the gap below the seat open.
function gardenSeat(x){
  const wood=0x99683f, green=0x30483e;
  surface(16);
  for(const side of [-1,1]){
    const a=x+side*1.04;
    for(const dz of [-.23,.23])
      box(a,Y,seatZ+dz,.075,dz<0?.99:.68,.075,green);
    for(const h of [.38,.66])box(a,Y+h,seatZ,.087,.055,.59,green);
    box(a,Y+.715,seatZ,.104,.034,.64,wood);
    bayTree(x+side*tubOffset);
  }
  surface(16);
  for(let i=0;i<4;i++)
    box(x,Y+.435,seatZ-.15+i*.1,2.43,.046,.092,tint(wood,1-i*.035));
  for(let i=0;i<3;i++)
    box(x,Y+.595+i*.14,seatZ-.17,2.43,.118,.042,tint(wood,.91+i*.04));
}

function bayTree(x){
  const z=seatZ, paint=0x465e50;
  surface(16);
  ring(x,Y,z,.31,.61,.403,paint,10);
  for(const h of [.07,.48,.59]){
    const r=.328+h*.15;
    ring(x,Y+h,z,r,.046,r,C.iron,10,1,false);
  }
  ring(x,Y+.606,z,.38,.017,.38,0x514332,10);
  ring(x,Y+.62,z,.055,.74,.034,C.oak,6,1,false);
  for(const [h,r,k,t,c] of [[1.19,.035,.25,.42,0x35482d],[1.44,.42,.37,.38,0x486039],[1.81,.38,.28,.045,0x657748]])
    ring(x,Y+h,z,r,k,t,c,9,1,false);
}

// Two colours of stone in a roundel at the head of the stair.
function landing(){
  surface(14);
  const point=(i,r)=>[Math.sin(i*Math.PI/8)*r,Y+.009,9.6+Math.cos(i*Math.PI/8)*r];
  const centre=point(0,0);
  for(let i=0;i<16;i++){
    for(const [r,t,col] of [[2.46,2.55,C.recess],[2.25,2.46,C.ivory],[2.19,2.25,C.plinth]])
      quad(point(i,r),point(i,t),point(i+1,t),point(i+1,r),col);
    const tip=j=>point(j,j%2?.67:j%4?1.54:2.13);
    tri(centre,tip(i),tip(i+1),i%2?0x936754:0x555d60);
    const a=point(i,2.19),b=point(i+1,2.19);
    quad(tip(i),a,b,tip(i+1),C.ivory);
  }
}

function rail(sign,[x,z],[u,v],bays,urns) {
  const angle=Math.atan2(v-z,(u-x)*sign),span=Math.hypot(v-z,u-x);
  const at=t=>[(x+(u-x)*t)*sign,z+(v-z)*t];
  const [cx,cz]=at(.5);
  for(const [h,k,w,c] of [[-.27,.16,.7,C.stone],[-.11,.29,.62,C.ivory],[.18,.08,.53,C.stone],[.98,.09,.47,C.stone],[1.07,.104,.56,C.ivory]])
    box(cx,Y+h,cz,span,k,w,c,angle);
  // Project the string course and the pilasters beneath the outward piers.
  if(urns){
    surface(13);
    for(const [h,d,w,col] of [[-1.93,.17,.37,C.plinth],[-.52,.12,.29,C.stone],[-.4,.13,.46,C.ivory]])
      box(cx,Y+h,cz,span,d,w,col,angle);
    for(let i=0;i<bays;i++){
      const [a,b]=at(i/bays);
      box(a,Y-2.34,b,.88,2.02,.61,C.plinth,angle);
      box(a,Y-2.31,b,.65,1.72,.67,C.stone,angle);
      box(a,Y-.58,b,1.02,.18,.76,C.ivory,angle);
      // Small iron drain on the inside of the coping.
      const [p,q]=at((i+.5)/bays);
      const dx=Math.sin(angle)*sign,dz=-Math.cos(angle)*sign;
      box(p+dx*.56,Y+.002,q+dz*.56,.58,.009,.22,C.iron,angle);
      for(const off of [-.075,0,.075])
        box(p+dx*(.56+off),Y+.011,q+dz*(.56+off),.56,.006,.023,C.plinth,angle);
    }
    surface(16);
  }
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
      if(urns)box(a,Y+.38,b,.5,.63,.75,C.ivory,angle);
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
  surface(14);
  // Continue the flag courses through the recessed landing.
  for(let j=0;j<8;j++)for(let k=0;k<7;k++){
    const x=(j-4)*1.6125,z=3+k*11/7;
    const p=(u,v)=>[x+u*1.6125,Y+.004,z+v*11/7];
    quad(p(0,0),p(0,1),p(1,1),p(1,0),tint(C.stone,.975+.012*((j+3*k)%5)));
  }
  landing();
  for(const x of seatBays)for(const sign of [-1,1])gardenSeat(sign*x);
  surface(0);
}
