import {gardenCap,gardenWalk} from './terracePlan.js';
import {register} from './exteriorDetail.js';
import {box,quad,tri,ring,surface,tint} from './mesh.js';
import {palaceFloor,westTop,thresholds,gardenAxis,salonTerrace} from './palaceThresholds.js';
import {palette as C} from './palacePalette.js';
import {seatBays,seatZ,tubOffset,coping,inner,turn,elbow,high,low,end} from './esplanadePlan.js';


const Y=palaceFloor;

// The cast ends carry oiled slats. Keep the gap below the seat open.
function gardenSeat(x){
  const wood=0x99683f, green=0x30483e;
  surface(16,gardenCap);
  for(const side of [-1,1]){
    const a=x+side*1.04;
    for(const dz of [-.23,.23])
      box(a,Y,seatZ+dz,.075,dz<0?.99:.68,.075,green);
    for(const h of [.38,.66])box(a,Y+h,seatZ,.087,.055,.59,green);
    box(a,Y+.715,seatZ,.104,.034,.64,wood);
    bayTree(x+side*tubOffset);
  }
  surface(16,gardenCap);
  for(let i=0;i<4;i++)
    box(x,Y+.435,seatZ-.15+i*.1,2.43,.046,.092,tint(wood,1-i*.035));
  for(let i=0;i<3;i++)
    box(x,Y+.595+i*.14,seatZ-.19,2.43,.118,.042,tint(wood,.91+i*.04));
}

function bayTree(x){
  const z=seatZ, paint=0x465e50;
  surface(16,gardenCap);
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

// The joints follow the surveyed edges, including the two splayed walks.
// Keep material 14 for snow. The shader recognises the deck by elevation.
export function flag(points,col,inlay){
  const edge=tint(col,.72);
  const inset=points.map(([x,y,z],i)=>{
    const toward=j=>{
      const [u,,v]=points[(i+j)%4],scale=.009/Math.hypot(u-x,v-z);
      return [(u-x)*scale,(v-z)*scale];
    };
    const [a,b]=toward(1),[c,d]=toward(3);
    return [x+a+c,y,z+b+d];
  });
  if(inlay){
    // Split the border slab itself around a lozenge of contrasting stone.
    const mid=inset.map(([x,y,z],i)=>{
      const [u,,v]=inset[(i+1)%4];
      return [(x+u)/2,y,(z+v)/2];
    });
    for(let i=0;i<4;i++)tri(mid[(i+3)%4],inset[i],mid[i],col);
    quad(...mid,inlay);
  }else quad(...inset,col);
  const rim=points.map(([x,y,z])=>[x,y-.003,z]);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    tri(rim[i],rim[j],inset[j],edge,edge,col);
    tri(rim[i],inset[j],inset[i],edge,col,col);
  }
}

function courtFlags(x0,x1,z0,z1,n,m){
  for(let row=0;row<m;row++){
    const z=z0+(z1-z0)*row/m,v=z0+(z1-z0)*(row+1)/m;
    for(let j=0;j<n+row%2;j++){
      const at=i=>x0+(x1-x0)*Math.max(0,Math.min(1,(i-.5*(row%2))/n));
      const x=at(j),u=at(j+1);
      flag([[x,Y,z],[x,Y,v],[u,Y,v],[u,Y,z]],tint(C.stone,.965+.012*((j*5+row*3)%7)));
    }
  }
}

// The garden hall projects beyond the wings. Start every adjoining run
// at the door plane so the indoor paving alone covers the recess.
const hallFront=thresholds.find(p=>p.terrace).z;

// Two colours of stone in a roundel at the head of the stair.
function landing(){
  surface(14,gardenWalk);
  const point=(i,r)=>[Math.sin(i*Math.PI/8)*r,Y,9.6+Math.cos(i*Math.PI/8)*r];
  // Cut the roundel into the flags, with no second surface underneath.
  const corner=i=>point(i,2.7/Math.max(Math.abs(Math.sin(i*Math.PI/8)),Math.abs(Math.cos(i*Math.PI/8))));
  const centre=point(0,0);
  courtFlags(-6.45,6.45,hallFront,6.9,9,5);
  for(const x of [-6.45,2.7])courtFlags(x,x+3.75,6.9,12.3,3,5);
  courtFlags(-6.45,6.45,12.3,westTop,8,2);
  for(let i=0;i<16;i++){
    quad(point(i,2.55),corner(i),corner(i+1),point(i+1,2.55),C.stone);
    for(const [r,t,col] of [[2.5,2.55,C.recess],[2.46,2.5,C.ivory],[2.25,2.46,i%2?0x936754:0x555d60],[2.21,2.25,C.ivory],[2.19,2.21,C.plinth]])
      quad(point(i,r),point(i,t),point(i+1,t),point(i+1,r),col);
    const tip=j=>point(j,j%2?.67:j%4?1.54:2.13);
    tri(centre,tip(i),tip(i+1),i%2?0x936754:0x555d60);
    const a=point(i,2.19),b=point(i+1,2.19);
    quad(tip(i),a,b,tip(i+1),C.ivory);
  }
}

// Heights from the paving. A bulbous foot rises to a narrow neck
// under the bell and abacus. Share the rings without hidden end caps.
const turning=[
  [.26,.164],[.32,.164],[.37,.115],[.495,.155],
  [.795,.071],[.925,.151],[.98,.151]
];
export function baluster(x,z,tone,Y){
  for(let i=1;i<turning.length;i++){
    const [y,r]=turning[i-1],[top,radius]=turning[i];
    const col=i===2?C.plinth:i===5||i===1?C.stone:C.ivory;
    ring(x,Y+y,z,r,top-y,radius,tint(col,tone),6,1,false);
  }
}

// A projecting collar below the bell, kept in the nearby detail cells.
export function collar(x,y,z){
  ring(x,y+.775,z,.074,.016,.101,C.stone,6,1,false);
  ring(x,y+.791,z,.101,.019,.078,C.ivory,6,1,false);
}

// The same weathered coping section follows a straight, inclined or
// radial bed. Each station supplies its own transverse direction.
export function dressedCoping(p,length,blocks,half,seed){
  const gap=.0045/length;
  for(let i=0;i<blocks;i++){
    const a=i/blocks+gap,b=(i+1)/blocks-gap;
    const tone=.962+.009*((i*7+seed+6)%6),col=tint(C.ivory,tone);
    const top=half-.016;
    quad(p(a,1.174,-top),p(a,1.174,top),p(b,1.174,top),p(b,1.174,-top),col);
    for(const side of [-1,1]){
      const w=side*half,t=side*top;
      quad(p(a,1.082,w),p(b,1.082,w),p(b,1.158,w),p(a,1.158,w),col);
      quad(p(a,1.158,w),p(b,1.158,w),p(b,1.174,t),p(a,1.174,t),C.ivory);
      for(const u of [a,b])tri(p(u,1.158,w),p(u,1.174,t),p(u,1.158,t),C.stone);
    }
    for(const u of [a,b]){
      quad(p(u,1.082,-half),p(u,1.082,half),p(u,1.158,half),p(u,1.158,-half),C.stone);
      quad(p(u,1.158,-top),p(u,1.158,top),p(u,1.174,top),p(u,1.174,-top),C.stone);
    }
    quad(p(a,1.082,-half),p(b,1.082,-half),p(b,1.082,half),p(a,1.082,half),C.stone);
  }
}

// Small reliefs share the pier cell. The arrises catch light on both faces.
function rose(a,b,angle,side,Y){
  const c=Math.cos(angle),s=Math.sin(angle);
  const p=(i,r,d)=>{
    const x=r*Math.cos(i*Math.PI/4);
    return [a+x*c-side*d*s,Y+.695+r*Math.sin(i*Math.PI/4),b+x*s+side*d*c];
  };
  surface(16,gardenCap);
  for(let i=0;i<8;i++){
    const root=p(i,.083,.365),next=p(i+1,.083,.365);
    const tip=p(i+.5,.176,.365),ridge=p(i+.5,.095,.425);
    tri(root,tip,ridge,C.stone);
    tri(ridge,tip,next,C.ivory);
    tri(root,ridge,p(0,0,.432),C.ivory);
    tri(ridge,next,p(0,0,.432),C.stone);
  }
}
export function rail(sign,[x,z],[u,v],bays,urns,omitStart=false,garden=null) {
  const Y=garden?.level??palaceFloor;
  surface(16,gardenCap);
  const angle=Math.atan2(v-z,(u-x)*sign),span=Math.hypot(v-z,u-x);
  const at=t=>[(x+(u-x)*t)*sign,z+(v-z)*t];
  const [cx,cz]=at(.5);
  for(const [h,k,w,c] of [[-.27,.16,.7,C.stone],[-.11,.25,.59,C.stone],[.14,.036,.56,C.plinth],
    [.176,.052,.62,C.ivory],[.228,.032,.53,C.stone],[.98,.044,.47,C.stone],
    [1.024,.028,.43,C.plinth],[1.052,.03,.51,C.ivory],[1.082,.07,.542,C.plinth]])
    box(cx,Y+h,cz,span,k,w,c,angle);
  // Leave a recessed mortar bed visible between individual coping stones.
  const blocks=bays*Math.max(1,Math.round(span/bays/1.45));
  const c=Math.cos(angle),s=Math.sin(angle);
  dressedCoping((t,h,w)=>{
    const [a,b]=at(t);
    return [a-w*s,Y+h,b+w*c];
  },span,blocks,.28,bays+sign);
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
    surface(16,gardenCap);
  }
  const bay=span/bays,count=Math.max(1,Math.round((bay-.74)/.54));
  for(let j=0;j<=bays;j++){
    if(j<bays){
      for(let i=0;i<count;i++){
        const [a,b]=at((j+(.37+(i+.5)*(bay-.74)/count)/bay)/bays);
        if(!garden)register([a,Y+.79,b],.18,()=>{
          surface(16,gardenCap);
          collar(a,Y,b);
        });
        baluster(a,b,.96+.009*((j*3+i*7+sign+5)%6),Y);
      }
    }
    const [a,b]=at(j/bays);
    // Each corner has one pier shared by the two adjoining runs.
    if((j===0 && omitStart) || (j===bays && !garden && u!==end))continue;
    box(a,Y,b,.73,1.32,.73,C.stone,angle);
    for(const [h,k,w,col] of [[.18,.102,.88,C.ivory],[.282,.048,.79,C.stone],
      [1.18,.056,.79,C.stone],[1.236,.034,.82,C.plinth],[1.27,.096,.88,C.ivory],
      [1.366,.036,.81,C.stone]])box(a,Y+h,b,w,k,w,col,angle);
    // Raised margins around a weathered field on both faces of the die.
    for(const side of [-1,1]){
      const c=Math.cos(angle),s=Math.sin(angle);
      const frame=(w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>
        [a+p*w*c-side*d*s,Y+.695+q*(w+.06),b+p*w*s+side*d*c]);
      const outer=frame(.265,.365),lip=frame(.237,.4),field=frame(.207,.368);
      for(let k=0;k<4;k++){
        const m=(k+1)%4;
        quad(outer[k],outer[m],lip[m],lip[k],C.ivory);
        quad(lip[k],lip[m],field[m],field[k],k===2?C.plinth:C.stone);
      }
      quad(...field,tint(C.stone,.955));
      // Deferred triangles inherit the grade filter. Cell bounds need the same offset.
      register([a,Y+.695-(garden?.lift(a,b)??0),b],.55,()=>rose(a,b,angle,side,Y),()=>{
        surface(16,gardenCap);
        const line=frame(.258,.372),bead=frame(.25,.407),foot=frame(.24,.394);
        for(let k=0;k<4;k++){
          const m=(k+1)%4;
          quad(line[k],line[m],bead[m],bead[k],C.ivory);
          quad(bead[k],bead[m],foot[m],foot[k],C.stone);
        }
      });
    }
    if(urns && j%2===0 && j>0 && j<bays)
      for(const [h,k,r,s] of [[0,.17,.23,.14],[.17,.22,.14,.36],[.39,.33,.36,.23],[.72,.1,.22,.31],[.82,.11,.31,.05]])
        ring(a,Y+1.402+h,b,r,k,s,C.stone,9,1,h===.82);
  }
}
export function buildEsplanade(){
  surface(16,gardenCap);
  for(const sign of [-1,1]){
    function flags([x,z],[u,v],[a,b],[c,d],count,exposed){
      const at=(t,r,h=0)=>[sign*((x+(u-x)*t)*(1-r)+(a+(c-a)*t)*r),Y+h,(z+(v-z)*t)*(1-r)+(b+(d-b)*t)*r];
      surface(13);
      for(const r of exposed?[0,1]:[1])quad(at(0,r,-5),at(1,r,-5),at(1,r),at(0,r),C.plinth);
      surface(14,gardenWalk);
      // Inset the border stones into the same plane as the paving.
      const rows=[0,.056,.074,1/6,2/6,.5,4/6,5/6,.926,.944,1];
      for(let j=0;j<count;j++)for(let k=0;k<rows.length-1;k++){
        const s=j/count,t=(j+1)/count,l=rows[k],r=rows[k+1];
        const col=k===1||k===8?0xb59e81:tint(C.stone,.98+.009*((j*7+k*3)%5));
        const q=[at(s,l),at(s,r),at(t,r),at(t,l)];
        if(sign<0)q.reverse();
        flag(q,col,k===1||k===8?((j+k)%2?0x946c57:0x686b68):0);
      }
    }
    // A continuous deck from the house to the stair, with an open top
    // under the inlay. Close the exposed riser above the first tread.
    surface(14,gardenWalk);
    courtFlags(...(sign<0?[-66,-17]:[17,66]),0,6,34,6);
    courtFlags(...(sign<0?[-17,-6.45]:[6.45,17]),hallFront,6,7,4);
    surface(13);
    quad([sign*66,20.49,0],[sign*66,Y,0],[sign*66,Y,6],[sign*66,20.49,6],C.plinth);
    quad([sign*6.45,20.49,0],[sign*6.45,Y,0],[sign*66,Y,0],[sign*66,20.49,0],C.plinth);
    surface(16,gardenCap);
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
    const b=[sign*66,Y,6],c=[sign*66,Y,inner[0][1]];
    surface(14,gardenWalk);
    // Cut the last flags on the diagonal against the balcony.
    const p=(i,j)=>[sign*(turn+(66-turn)*i/8),Y,6+(inner[0][1]-6)*j/8];
    for(let i=0;i<8;i++){
      for(let j=0;j<i;j++){
        const q=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
        flag(sign<0?q.reverse():q,tint(C.stone,.97+.012*((i+3*j)%6)));
      }
      const tip=p(i,i),foot=p(i+1,i),head=p(i+1,i+1);
      tri(tip,sign>0?head:foot,sign>0?foot:head,C.stone);
    }
    surface(13);
    quad(b,c,[c[0],Y-5,c[2]],[b[0],Y-5,6],C.plinth);
    for(let i=0;i<3;i++)rail(sign,coping[i],coping[i+1],[1,6,8][i],i!==0);
    rail(sign,...inner,6,false);
    // Two short returns die into the facade. Each front corner has
    // one shared pier, with the paired doors clear between them.
    const {back,front,half}=salonTerrace,l=gardenAxis-half,r=gardenAxis+half;
    surface(16,gardenWalk);
    box(sign*gardenAxis,Y-.25,(back+front)/2,2*half,.27,front-back,C.plinth);
    for(let i=0;i<6;i++)for(let j=0;j<2;j++)
      box(sign*(l+(i+.5)*half/3),Y+.02,back+(j+.5)*(front-back)/2,
        half/3-.009,.015,(front-back)/2-.008,tint(C.stone,.98+.01*((i+j)%4)));
    rail(sign,[l,front],[r,front],1,false);
    rail(sign,[r,front],[r,back],1,false);
    rail(sign,[l,back],[l,front],1,false,true);
  }
  landing();
  for(const x of seatBays)for(const sign of [-1,1])gardenSeat(sign*x);
  surface(0);
}
