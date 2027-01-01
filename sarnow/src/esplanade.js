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
    box(x,Y+.595+i*.14,seatZ-.19,2.43,.118,.042,tint(wood,.91+i*.04));
}

function bayTree(x){
  const z=seatZ, paint=0x465e50;
  surface(16);
  ring(x,Y,z,.31,.61,.403,paint,10);
  for(const h of [.07,.48,.59]){
    const r=.328+h*.15;
    ring(x,Y+h,z,r,.046,r,C.iron,10,1,false);
    if(h===.59)ring(x,Y+.636,z,r,.002,.37,C.iron,10,1,false);
  }
  ring(x,Y+.606,z,.398,.017,.398,0x514332,10);
  ring(x,Y+.62,z,.055,.74,.034,C.oak,6,1,false);
  for(const [h,r,k,t,c] of [[1.19,.048,.25,.42,0x35482d],[1.44,.42,.37,.38,0x486039],[1.81,.38,.28,.045,0x657748]])
    ring(x,Y+h,z,r,k,t,c,9,1,h===1.81);
}

// Two colours of stone in a roundel at the head of the stair.
function landing(){
  surface(14);
  const point=(i,r)=>[Math.sin(i*Math.PI/8)*r,Y,9.6+Math.cos(i*Math.PI/8)*r];
  // Cut the roundel into the flags, with no second surface underneath.
  const corner=i=>point(i,2.7/Math.max(Math.abs(Math.sin(i*Math.PI/8)),Math.abs(Math.cos(i*Math.PI/8))));
  const centre=point(0,0);
  const xs=[-6.45,-4.575,-2.7,0,2.7,4.575,6.45],zs=[0,1.5,3,4.5,6,6.9,8.25,9.6,10.95,12.3,westTop];
  for(let j=0;j<xs.length-1;j++)for(let k=0;k<zs.length-1;k++){
    if(xs[j]>=-2.7 && xs[j+1]<=2.7 && zs[k]>=6.9 && zs[k+1]<=12.3)continue;
    const p=(u,v)=>[xs[j+u],Y,zs[k+v]];
    quad(p(0,0),p(0,1),p(1,1),p(1,0),tint(C.stone,.975+.012*((j+3*k)%5)));
  }
  for(let i=0;i<16;i++){
    quad(point(i,2.55),corner(i),corner(i+1),point(i+1,2.55),C.stone);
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
      // Each corner has one pier shared by the two adjoining runs.
      if(j===bays*n && u!==end)continue;
      box(a,Y,b,.73,1.32,.73,C.stone,angle);
      for(const h of [.18,1.18,1.3])box(a,Y+h,b,.88,.102,.88,C.ivory,angle);
      if(urns)box(a,Y+.38,b,.5,.63,.75,C.ivory,angle);
      if(urns && j%(2*n)===0 && j>0 && j<bays*n)
        for(const [h,k,r,s] of [[0,.17,.23,.14],[.17,.22,.14,.36],[.39,.33,.36,.23],[.72,.1,.22,.31],[.82,.11,.31,.05]])
          ring(a,Y+1.402+h,b,r,k,s,C.stone,9,1,h===.82);
    }
  }
}
export function buildEsplanade(){
  surface(16);
  for(const sign of [-1,1]){
    function flags([x,z],[u,v],[a,b],[c,d],count,exposed){
      const at=(t,r,h=0)=>[sign*((x+(u-x)*t)*(1-r)+(a+(c-a)*t)*r),Y+h,(z+(v-z)*t)*(1-r)+(b+(d-b)*t)*r];
      surface(13);
      for(const r of exposed?[0,1]:[1])quad(at(0,r,-5),at(1,r,-5),at(1,r),at(0,r),C.plinth);
      surface(14);
      // Inset the border stones into the same plane as the paving.
      const rows=[0,.056,.074,1/6,2/6,.5,4/6,5/6,.926,.944,1];
      for(let j=0;j<count;j++)for(let k=0;k<rows.length-1;k++){
        const s=j/count,t=(j+1)/count,l=rows[k],r=rows[k+1];
        const col=k===1||k===8?0xb59e81:tint(C.stone,.98+.009*((j*7+k*3)%5));
        const q=[at(s,l),at(s,r),at(t,r),at(t,l)];
        if(sign<0)q.reverse();
        quad(...q,col);
      }
    }
    // A continuous deck from the house to the stair, with an open top
    // under the inlay. Close the exposed riser above the first tread.
    surface(14);
    box(sign*36.225,20.49,3,59.55,Y-20.49,6,C.stone);
    quad([0,Y,westTop],[sign*6.45,Y,westTop],[sign*6.45,20.49,westTop],[0,20.49,westTop],C.stone);
    const cheek=(z,y)=>[sign*6.45,y,z];
    quad(cheek(westTop,Y),cheek(18,Y),cheek(18,20.49),cheek(westTop,20.49),C.plinth);
    flags([6.45,6],[turn,6],[6.45,18],[elbow,18],23,false);
    // The inner rail changes bearing at the return. Split the paving
    // there as well so its edge follows the surveyed walking boundary.
    const t=(66-turn)/(end-turn),split=[elbow+t*(end-elbow),18+t*(high-18)];
    flags([turn,6],inner[0],[elbow,18],split,9,false);
    flags(inner[0],[end,low],split,[end,high],18,true);
    // Fill the triangular return under the balcony up to the first rail post.
    const a=[sign*turn,Y,6],b=[sign*66,Y,6],c=[sign*66,Y,inner[0][1]];
    surface(14);
    tri(a,sign>0?c:b,sign>0?b:c,C.stone);
    surface(13);
    quad(b,c,[c[0],Y-5,c[2]],[b[0],Y-5,6],C.plinth);
    for(let i=0;i<3;i++)rail(sign,coping[i],coping[i+1],[1,6,8][i],i!==0);
    rail(sign,...inner,6,false);
  }
  landing();
  for(const x of seatBays)for(const sign of [-1,1])gardenSeat(sign*x);
  surface(0);
}

