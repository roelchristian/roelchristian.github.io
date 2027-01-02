import {pavilionCeiling} from './saloonCeilings.js';
import {buildHouseChapel} from './houseChapel.js';
import {cover} from './upholstery.js';
import {e2Plan,chapelVoid,flight,galleryBays,returnEnd,returnEast,suiteDepth,upperEast,upperWest,setback,salonLeft,salonRight,salonWest} from './e2Plan.js';
import {palaceFloor as Y,outerGalleryStart,galleryStart,galleryLength,galleryEnd,pavilionAxis,pavilionEnd,pavilionEast,pavilionWest,serviceAxis,pavilionWidth,galleryWest,galleryEast,gardenAxis} from './palaceThresholds.js';
import {storey} from './palaceStairs.js';
import {northDetail} from './northSuite.js';
import {southDetail} from './southSuite.js';
import {suite,pieces,waterCloset} from './southFittings.js';
import {palette as C} from './palacePalette.js';
import {box,quad,tri,ring,hip,surface,tint} from './mesh.js';
import {bayCraft,limewash} from './palaceBays.js';
import {register,palaceWindow,cornice,capital,patera} from './exteriorDetail.js';

const gilt=0xc7a35c,oak=0x7d5132,ebony=0x382721,porcelain=0xf9eedc,blue=0x385b80;
const levels=[false,true], sides=[-1,1];
function slab([e,s,u,v],y,h,c) {
  box((s+v)/2,Y+y,-11-(e+u)/2,v-s,h,u-e,c);
}
// Split the shell at every clear light. Only interior glass is transparent.
// Match the opaque garden view to the indoor glazing survey.
function schedule(upper) {
  const {walls,windows}=e2Plan(upper),exterior=[],partitions=[],arches=[];
  for(const rect of walls) {
    const [l,t,r,b]=rect;
    if(Math.min(r-l,b-t)<.4) {
      if(r-l>.2 && b-t>.2)partitions.push(rect);
      continue;
    }
    const vertical=r-l<b-t;
    const bays=windows.filter(([e,s,side])=>vertical===(side==='W'||side==='E') &&
      e>=l && e<=r && s>=t && s<=b).map(([e,s,face,w])=>[vertical?s:e,w,face]).sort((a,b)=>a[0]-b[0]);
    let start=vertical?t:l;
    const gallery=Math.abs((t+b)/2)<galleryEnd;
    const add=(end,h=0,top=upper?(gallery?4.27:5.6):storey)=>{
      if(end>start)exterior.push([vertical?[l,start,r,end]:[start,t,end,b],h,top-h,vertical]);
    };
    for(const [at,w,face] of bays) {
      add(at-w/2);start=at-w/2;
      add(at+w/2,0,1.05);add(at+w/2,upper?(gallery?3.62:4.68):4.78);
      if(!upper)arches.push({rect,at,w,face,vertical,gallery});
      start=at+w/2;
    }
    add(vertical?b:r);
  }
  return {exterior,partitions,arches};
}
const sections=levels.map(schedule);
// The fanlight is a real opening in the masonry, not coloured glass
// pasted across a solid lintel. Draw the curved soffit and its returns.
function archFill({rect,at,w,face,vertical,gallery},inside){
  const [l,t,r,b]=rect,edges=vertical?[l,r]:[t,b],inner=face==='W'||face==='N'?edges[1]:edges[0];
  const outer=inner===edges[1]?edges[0]:edges[1];
  const p=(u,v,h)=>vertical?[at+u,Y+h,-11-v]:[v,Y+h,-11-at-u];
  const rise=gallery?1:.46;
  const cut=(a,v)=>p(w/2*Math.cos(a),v,4.78-rise+rise*Math.sin(a));
  const top=(a,v)=>p(w/2*Math.cos(a),v,4.78);
  const colour=inside?((t+b)/2<0?0xadc1b8:0xe6c7a8):C.ground;
  surface(inside?0:12,inside?3:0);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/8,c=(i+1)*Math.PI/8;
    const v=inside?inner+(inner===edges[1]?.012:-.012):outer;
    if(i===3)tri(cut(a,v),cut(c,v),top(a,v),colour);
    else if(i===4)tri(cut(a,v),cut(c,v),top(c,v),colour);
    else quad(cut(a,v),cut(c,v),top(c,v),top(a,v),colour);
    if(!inside)quad(cut(a,edges[0]),cut(c,edges[0]),cut(c,edges[1]),cut(a,edges[1]),C.stone);
  }
}
function sash([e,s,face,w],upper,mode,panes) {
  const across=face==='N'||face==='S',sign=face==='W'||face==='S'?1:-1;
  const gallery=Math.abs(s)<galleryEnd;
  const y=Y+(upper?storey:0),top=upper?(gallery?3.62:4.68):(gallery?3.78:4.32),r=w/2;
  const rise=gallery?1:.46;
  const p=(u,h,v)=>across?[s+v*sign,y+h,-11-e+u]:[s+u,y+h,-11-e+v*sign];
  const B=(u,h,v,a,d,t,col)=>box(...p(u,h,v),across?t:a,d,across?a:t,col);
  const panel=(u,h,a,d,v,col)=>quad(p(u-a/2,h,v),p(u+a/2,h,v),p(u+a/2,h+d,v),p(u-a/2,h+d,v),col);
  if(mode==='panes') {
    const high=upper?top:4.78;
    const a=p(-r,1.05,-.18),b=p(r,1.05,-.18),c=p(r,high,-.18),d=p(-r,high,-.18);
    if(panes!==true) {
      panes.push({across,sign,l:Math.min(a[0],c[0]),r:Math.max(a[0],c[0]),
        n:Math.min(a[2],c[2]),f:Math.max(a[2],c[2]),b:a[1],t:c[1]});
      return;
    }
    surface(66,3);
    tri(a,b,c,210,0x8000d2,0x80ffd2);tri(a,c,d,210,0x80ffd2,0xffd2);
    return;
  }
  if(mode==='outside') {
    // The outer glass is replaced by transparent panes when the rooms
    // are drawn. Set it between the two layers of glazing bars.
    surface(15,3);
    panel(0,1.05,w,top-1.05,-.18,C.glass);
    surface(16);
    // Keep the wing muntins in the deep reveal behind the outer stonework.
    const pediment=upper&&!gallery;
    palaceWindow(p,0,1.05,1.05,w,top,upper?0:rise,4,false,pediment,upper,w,-.23);
    const end=r+.23;
    panel(0,.87,w+.46,.18,.26,C.stone);
    for(const y of [.87,1.05])quad(p(-end,y,-.11),p(end,y,-.11),p(end,y,.26),p(-end,y,.26),C.stone);
    for(const side of sides){
      // A jamb is bedded in the wall. Only the face and returns show.
      panel(side*(r+.08),1.05,.16,top-1.05,.131,C.ivory);
    }
    if(!upper) {
      // A glazed fan above the operable rectangular light. Keep the
      // arch and its masonry entirely above the clear opening.
      const edge=(a,d,t)=>p((r+d)*Math.cos(a),top+(rise+d)*Math.sin(a),t);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
        surface(15,3);
        tri(p(0,top,-.18),edge(a,0,-.18),edge(b,0,-.18),C.glass);
        surface(16);
        quad(edge(a,0,.15),edge(b,0,.15),edge(b,.245,.202),edge(a,.245,.202),i%2?C.ivory:C.stone);
        if(i%2)tri(p(0,top,.096),edge(a-.029,0,.096),edge(a+.029,0,.096),C.frame);
      }
      panel(0,top-.033,w,.066,.147,C.frame);
      panel(0,top+rise-.06,.28,.48,.35,C.ivory);
    } else {
      panel(0,top,w+.46,.15,.198,C.ivory);
      panel(0,top+.15,w+.58,.085,.287,C.stone);
      if(pediment) {
        const left=p(-r-.29,top+.235,.19),right=p(r+.29,top+.235,.19);
        tri(left,right,p(0,top+.59,.19),C.ground);
        for(const a of sides){
          const u=a*(r+.33);
          quad(p(u,top+.227,.24),p(0,top+.59,.24),p(0,top+.69,.24),p(u,top+.327,.24),C.ivory);
        }
      }
    }
    register(p(0,2.6,0),3,()=>{
      surface(16);
      for(const side of sides){
        panel(side*(r+.17),1.05,.08,top-1.05,.202,C.stone);
        panel(side*(r+.225),1.05,.045,top-1.05,.229,C.ivory);
      }
      for(const a of sides)panel(a*w/4,1.05,.036,top-1.05,-.12,C.frame);
      for(const u of [-end,end])quad(p(u,.87,0),p(u,1.05,0),p(u,1.05,.26),p(u,.87,.26),C.stone);
      for(const side of sides)for(const u of [side*r,side*(r+.247)])
        quad(p(u,1.05,0),p(u,top,0),p(u,top,.229),p(u,1.05,.229),C.stone);
      B(0,.835,.112,w+.55,.057,.39,C.ivory);
      panel(0,.26,w-.15,.34,.015,C.plinth);
      panel(0,.295,w-.22,.27,.025,upper?C.plaster:C.ground);
      for(const a of sides)B(a*(r+.033),1.05,.14,.043,top-1.05,.04,C.plinth);
      if(upper) {
        B(0,top,.07,w+.46,.15,.25,C.ivory);
        B(0,top+.15,.115,w+.58,.085,.337,C.stone);
      }
    });
  } else {
    surface(61,3);
    const inside=Math.abs(s)<galleryEnd?-.44:-.55;
    // Tiebacks are drawn in the reveal. Leave the sacrarium and the
    // sunlit access galleries bare. Pleats share vertices along the folds.
    if(!gallery && e<0 && !(s>0 && s<99 && e< -30) && (e< -29 || Math.abs(s)<108)){
      const dye=s<0?(upper?0x3c5368:0x43685c):(upper?0x88434a:0xb7834c);
      const head=upper?4.91:4.80;
      surface(69,3);panel(0,head,w+.57,.062,inside-.158,gilt);
      surface(0,3);
      for(const a of sides){
        const point=(i,h,spread)=>p(a*(r+.18-spread*i/8),h,inside-.098-.058*(i%2));
        for(let i=0;i<8;i++){
          const col=tint(dye,[.74,.98,1.16,.9][i%4]);
          for(const [y,u,k,v] of [[.97,.39,1.83,.27],[1.83,.27,head,.53]])
            quad(point(i,y,u),point(i+1,y,u),point(i+1,k,v),point(i,k,v),col);
        }
        panel(a*(r+.05),1.81,.32,.065,inside-.167,gilt);
        panel(a*(r-.08),1.54,.023,.27,inside-.17,gilt);
        panel(a*(r-.08),1.49,.075,.085,inside-.171,gilt);
      }
    }
    const sill=(u,h,t)=>p(u,h,inside+t);
    quad(sill(-r,1.058,-.08),sill(r,1.058,-.08),sill(r,1.058,.31),sill(-r,1.058,.31),oak);
    panel(0,.993,w+.16,.065,inside-.08,oak);
    for(const a of sides)panel(a*(r+.042),1.05,.089,top-1.05,inside-.035,C.frame);
    panel(0,top,w+.175,.094,inside-.035,C.frame);
    surface(18,3);
    panel(0,1.13,.018,top-1.21,-.263,gilt);
    panel(.039,2.02,.128,.033,-.283,gilt);
    surface(113,3);
    if(!upper){
      const edge=(a,d)=>p((r+d)*Math.cos(a),top+(rise+d)*Math.sin(a),-.255);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
        quad(edge(a,-.032),edge(b,-.032),edge(b,.043),edge(a,.043),C.frame);
        if(i===2||i===4||i===6)tri(p(0,top,-.255),edge(a-.022,0),edge(a+.022,0),C.frame);
      }
      panel(0,top-.034,w,.067,-.291,C.frame);
    }
  }
  const depth=mode==='outside'?-.12:-.25;
  for(const a of sides)panel(a*(r-.034),1.05,.068,top-1.05,depth,C.frame);
  panel(0,1.05,.075,top-1.05,depth,C.frame);
  if(mode!=='outside')for(const a of sides)panel(a*w/4,1.05,.036,top-1.05,depth,C.frame);
  for(let i=1;i<4;i++)panel(0,1.05+i*(top-1.05)/4,w,.05,depth,C.frame);
}
export function buildE2Panes(panes) {
  for(const upper of levels)for(const window of e2Plan(upper).windows)sash(window,upper,'panes',panes);
}
const width=pavilionWidth,depth=pavilionEast-pavilionWest;
const midZ=-11-(pavilionEast+pavilionWest)/2,galleryZ=-11-(galleryEast+galleryWest)/2;
const galleryDepth=galleryEast-galleryWest,salonZ=-11-salonWest;
const salonDepth=galleryWest-salonWest,salonWidth=salonRight-salonLeft;
const endZ=-11-pavilionEast,lakeZ=-11-pavilionWest;
const bridgeDepth=returnEast-upperEast,bridgeZ=-11-upperEast-bridgeDepth/2;
// Reduce the hall order to the pavilion eaves. Both jambs of the
// garden portal and the connecting walk remain on their survey lines.
function pavilionOrder(x,z,dx,dz,axes,length){
  const scale=(storey+5.6)/11.06;
  const p=(u,y,t)=>[x+dz*u+dx*t,Y+y*scale,z-dx*u+dz*t];
  const block=(u,y,t,w,h,d,col)=>box(...p(u,y,t),dx?d:w,h*scale,dx?w:d,col);
  const panel=(u,y,t,w,h,col)=>quad(p(u-w/2,y,t),p(u+w/2,y,t),
    p(u+w/2,y+h,t),p(u-w/2,y+h,t),col);
  const {pilaster}=bayCraft({p,block,panel},false,true);
  surface(16);
  for(const u of axes){
    // A continuous shaft remains even when the close carved order is absent.
    panel(u,.055,.095,.62,10.98,C.ivory);
    panel(u,10.69,.149,.94,.37,C.stone);
    capital(p,u);
    register(p(u,5.53,0),5.75,()=>{
      surface(16);
      pilaster(u);
    });
  }
  const eaves=(u,h,t)=>p(u,(h-.285)/scale,t*.78);
  cornice(eaves,length,Math.round(length/.475));
}
// Break the exposed stone base into alternating headers and stretchers.
// Use face coordinates so the same courses turn onto the narrow returns.
function ashlar(x,z,dx,dz,len,depth){
  const p=(u,y,d)=>[x+dz*u+dx*d,Y+y,z-dx*u+dz*d];
  const n=Math.ceil(len/7);
  for(let i=0;i<n;i++){
    const a=len*(i/n-.5),b=len*((i+1)/n-.5);
    register(p((a+b)/2,-depth/2,0),4.7,()=>{
      surface(13);
      const bed=(l,r,h,t,c)=>quad(p(l,h,.072),p(r,h,.072),p(r,t,.072),p(l,t,.072),c);
      for(let j=0;j<Math.ceil(depth/.465);j++){
        const h=-.051-j*.465,t=Math.max(-depth,h-.465);
        const pitch=j%3===0?.78:1.21;
        for(let u=a-(j%2)*pitch/2;u<b;u+=pitch){
          const l=Math.max(a,u),r=Math.min(b,u+pitch);
          if(r-l>.025)bed(l+.008,r-.008,t+.009,h-.009,tint(C.plinth,.91+.06*Math.sin(13*u+j*7)));
        }
      }
    });
  }
}
function gardenHood(x,y,z){
  const p=(u,h,d)=>[x+u,Y+y+h,z+d];
  register(p(0,3.6,.25),2.3,()=>{
    surface(16);
    for(const a of sides){
      box(...p(a*1.49,.016,.125),.105,3.24,.275,C.stone);
      box(...p(a*1.36,.035,.16),.31,.39,.35,C.stone);
      box(...p(a*1.37,3.035,.173),.34,.174,.376,C.ivory);
      const end=a*1.65;
      quad(p(end,3.64,.28),p(0,4.26,.28),p(0,4.39,.28),p(end,3.77,.28),C.ivory);
      quad(p(end,3.77,.28),p(0,4.39,.28),p(0,4.39,0),p(end,3.77,0),C.slate);
    }
    box(...p(0,3.585,.17),3.35,.087,.38,C.plinth);
    tri(p(-1.63,3.65,.17),p(1.63,3.65,.17),p(0,4.267,.17),C.ground);
    patera(p,0,3.91,.18,.19,C.ivory);
  });
}
function facade(x,sign) {
  const centre=sign*(galleryStart+galleryEnd)/2;
  surface(16);
  for(const end of sides) {
    const z=midZ+end*depth/2;
    const drop=sign<0?4.6:3;
    ashlar(x,z,0,end,width,drop);
    const start=end===sign?endZ:-11-galleryWest;
    ashlar(x+end*width/2,(start+lakeZ)/2,end,0,lakeZ-start,drop);
    pavilionOrder(x,z,0,end,[-6.6,-2.2,2.2,6.6],width);
    pavilionOrder(x+end*width/2,midZ,end,0,[-1,9,19,23,27,31,35].map(z=>end*(midZ-z)),depth);
    for(const [h,d,t,c] of [[.02,.21,.15,C.plinth],[.23,.085,.17,C.stone],[5.4,.1,.22,C.stone]]){
      const gap=sign>0 && end<0 && h<1;
      const spans=gap?[[galleryEnd,serviceAxis-1.1],[serviceAxis+1.1,pavilionEnd]]:
        end>0?[[galleryEnd,pavilionAxis-1.2],[pavilionAxis+1.2,pavilionEnd]]:[[galleryEnd,pavilionEnd]];
      for(const [a,b] of spans)box(sign*(a+b)/2,Y+h,z,b-a,d,t*2,c);
      const returns=end===sign||h>1?[[endZ,lakeZ]]:[[-11-galleryWest,lakeZ]];
      for(const [a,b] of returns)box(x+end*width/2,Y+h,(a+b)/2,t*2,d,b-a,c);
    }
    for(const j of sides){
      const a=x+j*(width/2-.13),b=z-end*.13;
      box(a,Y,b,.39,10.99,.39,C.ivory);
      box(a,Y+10.75,b,.6,.23,.6,C.stone);
      register([a,Y+8.1,b],3,()=>{
        surface(16);
        for(let i=0;i<9;i++){
          const h=Y+5.52+i*.575;
          box(a,h,b,i%2?.51:.62,.545,i%2?.62:.51,i%2?C.stone:C.ivory);
        }
      });
      register([a,Y+2.6,b],3,()=>{
        surface(16);
        for(let i=0;i<8;i++)box(a,Y+.32+i*.59,b,i%2?.51:.6,.55,i%2?.6:.51,C.stone);
      });
    }
    const edge=galleryZ+galleryDepth*.5*end;
    for(const [a,b,v] of end>0?[[galleryStart,salonLeft,edge],[salonRight,galleryEnd,edge],
      [salonLeft,gardenAxis-1,salonZ],[gardenAxis+1,salonRight,salonZ]]:[[galleryStart,galleryEnd,edge]]) {
      box(sign*(a+b)/2,Y+.035,v,b-a,.25,.25,C.plinth);
      box(sign*(a+b)/2,Y+.285,v,b-a,.085,.315,C.ivory);
      box(sign*(a+b)/2,Y+5.09,v,b-a,.25,.43,C.ivory);
    }
    const spans=end>0?[[outerGalleryStart,salonLeft,edge],[salonLeft,salonRight,salonZ],
      [salonRight,galleryEnd,edge]]:[[returnEnd,galleryEnd,edge]];
    for(const [l,r,z] of spans){
      const mid=(l+r)*sign/2;
      ashlar(mid,z,0,end,r-l,drop);
      cornice((u,h,t)=>[mid+u,Y+9.41+(h-11.245)*.68,z+end*(t*.64-setback)],r-l,Math.round((r-l)/.475));
    }
    for(let j=1;j<galleryBays;j++){
      const u=sign*(galleryStart+j*galleryLength/galleryBays);
      for(const v of [0,storey]){
        // The first upper bay turns along the back stair wall.
        if(v && j===1 && end<0)continue;
        const front=end>0 && Math.abs(u)>=salonLeft && Math.abs(u)<=salonRight?salonZ:edge;
        const face=front-(v?end*setback:0),h=v?3.69:4.74;
        box(u,Y+v+.37,face,.42,h,.22,C.ivory);
        box(u,Y+v+.37,face,.62,.32,.35,C.stone);
        box(u,Y+v+h+.09,face,.62,.28,.37,C.stone);
        register([u,Y+v+2.6,face],2.6,()=>{
          surface(16);
          box(u,Y+v+.78,face,.255,h-.78,.235,C.ground);
          for(const a of sides)box(u+a*.153,Y+v+.78,face,.038,h-.78,.27,C.stone);
          const local=(a,b,t)=>[u+a,Y+v+b,face+end*t];
          patera(local,0,h+.217,.19,.107,C.ivory);
          for(const ht of [.68,h+.04])box(u,Y+v+ht,face,.52,.082,.34,C.ivory);
        });
      }
    }
    if(end>0) {
      const edge=salonZ;
      box(centre,Y+5.09,edge,2,.25,.43,C.ivory);
      for(const u of [salonLeft,salonRight]){
        for(const [y,h,t,c] of [[.035,.25,.25,C.plinth],[.285,.085,.315,C.ivory],[5.09,.25,.43,C.ivory]])
          box(sign*u,Y+y,edge-salonDepth/2,t,h,salonDepth,c);
      }
      box(centre,Y+3.26,edge-.22,2,storey-3.26,.44,C.ground);
      // Empty reveal for the paired moving garden doors.
      for(const a of sides)box(centre+a*1.09,Y,edge+.04,.18,3.26,.32,C.ivory);
      box(centre,Y+3.26,edge+.06,2.47,.19,.35,C.stone);
      register([centre,Y+3.48,edge],2.2,()=>{
        surface(16);
        const fan=(a,r,t)=>[centre+r*Math.cos(a),Y+3.45+r*Math.sin(a),edge+t];
        for(let k=1;k<6;k++){
          const a=k*Math.PI/6;
          tri(fan(0,.028,.155),fan(Math.PI,.028,.155),fan(a,.983,.155),C.frame);
        }
        for(let k=0;k<12;k++){
          const a=k*Math.PI/12,b=(k+1)*Math.PI/12;
          quad(fan(a,.445,.157),fan(b,.445,.157),fan(b,.475,.157),fan(a,.475,.157),C.frame);
          quad(fan(a,1.16,.145),fan(b,1.16,.145),fan(b,1.235,.22),fan(a,1.235,.22),C.ivory);
        }
        box(centre,Y+4.435,edge+.123,.275,.41,.262,C.ivory);
        patera((u,h,t)=>[centre+u,Y+h,edge+t],0,4.638,.26,.111,C.stone);
      });
      const arch=(t,r)=>[centre+r*Math.cos(t),Y+3.45+r*Math.sin(t),edge+.13];
      for(let i=0;i<12;i++){
        const a=Math.PI*i/12,b=Math.PI*(i+1)/12;
        surface(15,121);tri([centre,Y+3.45,edge+.125],arch(a,1),arch(b,1),C.glass);
        surface(16);quad(arch(a,1),arch(b,1),arch(b,1.17),arch(a,1.17),C.ivory);
      }
    }
  }
}
function galleryRoof(side) {
  const x=side*(galleryStart+galleryEnd)/2,bridge=side*(galleryStart+returnEnd)/2;
  surface(16);
  box(bridge,Y+4.86,bridgeZ,4.28,.3,bridgeDepth+.22,C.stone);
  box(bridge,Y+5.16,bridgeZ,4.42,.18,bridgeDepth+.39,C.ivory);
  // Transverse masonry arch, springing from the house and gallery
  // returns. Keep both haunches above the pedestrians' heads.
  for(const at of [galleryStart+.18,returnEnd-.18]){
    const point=(t,h)=>[side*at,Y+h,-11-upperEast-bridgeDepth*t];
    const edge=t=>3.36+1.39*Math.sqrt(Math.max(0,1-(2*t-1)**2));
    for(let j=0;j<12;j++){
      const a=j/12,b=(j+1)/12;
      const u=point(a,edge(a)),v=point(b,edge(b));
      quad(u,v,point(b,4.88),point(a,4.88),C.stone);
      quad(u,v,[v[0]-.24*side,v[1],v[2]],[u[0]-.24*side,u[1],u[2]],C.ivory);
    }
  }
  for(const [u,v,w,d] of [[x,galleryZ,galleryLength,upperEast-upperWest],[bridge,bridgeZ,4,bridgeDepth]]) {
    box(u,Y+9.52,v,w+.32,.28,d+.32,C.ivory);
    surface(11);
    hip(u,Y+9.8,v,w+.18,d+.18,.72,w-3.4,d-3.4,C.slate);
    surface(16);
  }
  const z0=salonZ-setback;
  // A separate hip and a short triangular pediment distinguish
  // the three salon bays without carrying the whole hall out to them.
  box(x,Y+9.52,z0-salonDepth/2,salonWidth+.32,.28,salonDepth+.32,C.ivory);
  surface(11);
  hip(x,Y+9.8,z0-salonDepth*.65,salonWidth+.26,salonDepth*1.3+.15,1.7,8,.6,C.slate);
  surface(16);
  tri([x-6.13,Y+9.8,z0+.17],[x+6.13,Y+9.8,z0+.17],[x,Y+11.76,z0+.17],C.ground);
  register([x,Y+10.66,z0],6.55,()=>{
    surface(16);
    const tympanum=(u,h,t)=>[x+u,Y+h,z0+.17+t];
    patera(tympanum,0,10.58,.016,.475,C.ivory);
    for(const a of sides){
      for(const [u,h,r] of [[.98,10.54,.186],[1.62,10.4,.138],[2.22,10.27,.092]]){
        patera(tympanum,a*u,h,.011,r,C.stone);
      }
      const at=(u,v,t)=>tympanum(a*u,11.76-u*1.96/6.18+v,t);
      quad(at(0,-.135,.026),at(6.03,-.135,.026),at(6.03,-.07,.026),at(0,-.07,.026),C.stone);
      quad(at(0,.13,.035),at(6.14,.13,.035),at(6.14,.19,.105),at(0,.19,.105),C.ivory);
    }
  });
  for(const k of sides){
    const pt=(f,y)=>[x+6.18*k*f,Y+11.76-1.96*f+y,z0+.2];
    quad(pt(0,0),pt(1,0),pt(1,.19),pt(0,.19),C.ivory);
  }
  for(const end of sides) {
    const z=galleryZ+end*(galleryDepth/2-setback);
    const start=end===1?galleryStart:returnEnd;
    for(let j=start;j<galleryEnd;j+=4) {
      if(end>0 && j>=salonLeft && j<salonRight)continue;
      box(side*(j+2),Y+10.59,z,4,.145,.32,C.ivory);
      box(side*(j+.16),Y+9.8,z,.32,.79,.33,C.stone);
      for(let i=1;i<=7;i++){
        const u=side*(j+.5*i+.12);
        const stripe=(a,b,w,h)=>quad([u-w,Y+a,z],[u+w,Y+a,z],[u+h,Y+b,z],[u-h,Y+b,z],C.ivory);
        stripe(9.8,10.07,.07,.11);stripe(10.07,10.59,.11,.047);
      }
    }
  }
}
function pavilionRoof(x) {
  const z=midZ;
  surface(16);
  for(const [y,w,h,c] of [[10.98,.31,.21,C.stone],[11.19,.52,.28,C.ivory],[11.47,.78,.13,C.plinth]])
    box(x,Y+y,z,width+w,h,depth+w,c);
  const topW=width*.39,topD=depth-width+topW;
  surface(11);
  hip(x,Y+11.6,z,width+.86,depth+.86,5.81,topW,topD,C.slate);
  hip(x,Y+17.41,z,topW,topD,.83,topW-2,topD-2,C.slate);
  // Each roll and the broad ridge covering are exposed metal.
  const roll=tint(C.slate,1.23);
  surface(4);
  box(x,Y+17.36,z,topW+.12,.103,topD+.12,roll);
  surface(11);
  box(x,Y+18.22,z,topW-1.9,.087,topD-1.9,C.slate);
  for(const a of sides)for(const b of sides){
    const run=(width+.86-topW)/2;
    const edge=(t,u)=>[x+a*(width/2+.43-run*t+u),Y+11.63+5.81*t,z+b*(depth/2+.43-run*t-u)];
    surface(4);
    quad(edge(0,-.067),edge(0,.067),edge(1,.067),edge(1,-.067),roll);
    surface(16);
    const cx=x+a*width*.29,cz=z+b*suiteDepth;
    box(cx,Y+12.4,cz,.78,4.2,1.17,C.stone);
    box(cx,Y+16.6,cz,.93,.19,1.32,C.ivory);
  }
  for(const end of sides) {
    surface(0);
    ring(x,Y+18.24,z+end*(topD/2-1.6),.099,1.31,.009,gilt,6);
    ring(x,Y+18.53,z+end*(topD/2-1.6),.165,.2,.095,gilt,7);
  }
  // Pedimented dormers under the two finials and along the long hips.
  function dormer(a,b,dx,dz) {
    const p=(u,h,v)=>[a+u*dz+v*dx,Y+h,b-u*dx+v*dz];
    const B=(u,h,v,w,t,d,c)=>box(...p(u,h,v),dx?d:w,t,dx?w:d,c);
    surface(16);
    B(0,12,-1.8,1.88,1.77,3,C.stone);
    register(p(0,13,-.2),2,()=>{
      surface(16);
      B(0,11.99,-.18,2.04,.14,.34,C.ivory);
      B(0,13.62,-.15,2.11,.096,.34,C.stone);
      for(const side of sides){
        B(side*.71,12.14,-.215,.126,1.43,.19,C.ivory);
        const u=side*1.29;
        quad(p(u,13.73,-.11),p(0,14.5,-.11),p(0,14.62,-.11),p(u,13.85,-.11),C.stone);
      }
      patera(p,0,14.02,-.13,.14,C.stone);
    });
    surface(15,121);
    const face=(u,y,v,w,h,c)=>quad(p(u-w/2,y,v),p(u+w/2,y,v),p(u+w/2,y+h,v),p(u-w/2,y+h,v),c);
    face(0,12.14,-.255,1.26,1.43,C.glass);
    surface(16);
    for(const i of [-1,0,1])face(i*.47,12.14,-.218,.048,1.43,C.frame);
    face(0,12.84,-.217,1.26,.047,C.frame);
    tri(p(-1.26,13.77,-.14),p(1.26,13.77,-.14),p(0,14.54,-.14),C.ivory);
    surface(11);
    for(const i of sides)quad(p(0,14.54,-.14),p(i*1.26,13.77,-.14),p(i*1.26,13.77,-3.5),p(0,14.54,-3.5),C.slate);
  }
  for(const end of sides){
    dormer(x,z+end*depth/2,0,end);
    for(const j of [-2,-1,0,1,2])dormer(x+end*width/2,z+j*suiteDepth,end,0);
  }
}
export function buildE2Exterior() {
  for(const upper of levels) {
    surface(12);
    // The sill and lintel abut solid piers. Only their broad faces and
    // the reveal facing the glass can be seen. Courses meet at floor level.
    for(const [[l,t,r,b],y,h,vertical] of sections[+upper].exterior) {
      const a=Y+(upper?storey:0)+y,c=a+h,col=upper?C.plaster:C.ground;
      for(const z of [-11-l,-11-r])if(vertical || (!y && h>1.05))
        limewash((u,v)=>[u,v+Y,z],t,b,a-Y,c-a,col,b-t);
      for(const x of [t,b])if(!vertical || (!y && h>1.05))
        limewash((u,v)=>[x,v+Y,-11-u],l,r,a-Y,c-a,col,r-l);
      if(h===1.05 || (y && upper)){
        const v=y?a:c;
        quad([t,v,-11-l],[b,v,-11-l],[b,v,-11-r],[t,v,-11-r],col);
      }
    }
    for(const arch of sections[+upper].arches)archFill(arch,false);
    for(const window of e2Plan(upper).windows)sash(window,upper,'outside');
  }
  for(const side of sides) {
    const x=pavilionAxis*side,centre=side*(galleryStart+galleryEnd)/2;
    if(side===1) {
      surface(16);
      for(const j of sides)box(serviceAxis+j*.99,Y,endZ-.04,.18,2.85,.22,C.ivory);
      box(serviceAxis,Y+2.83,endZ+.27,2.18,.73,.78,C.stone);
      box(serviceAxis,Y+3.56,endZ+.275,1.8,storey-3.56,.55,C.ground);
      box(serviceAxis,Y+2.84,endZ-.12,1.8,.12,.09,C.frame);
    }
    // Garden portals align on both floors. The ground pair opens at the
    // threshold, while the terrace has an unobstructed upper doorway.
    surface(16);
    for(const y of [0,storey]){
      gardenHood(x,y,lakeZ);
      const height=y?5.6:storey;
      for(const k of sides)box(x+k*1.32,Y+y,lakeZ+.04,.24,3.26,.26,C.ivory);
      box(x,Y+y+3.26,lakeZ-.275,2.4,height-3.26,.55,C.plaster);
      box(x,Y+y+3.26,lakeZ+.1,2.92,.21,.34,C.stone);
      box(x,Y+y+3.47,lakeZ+.13,3.08,.12,.39,C.ivory);
    }
    surface(13);
    // The glasshouse walk drops another two metres along the north range.
    const foundation=side<0?4.6:3;
    for(const [a,b,w,d] of [[x,midZ,width,depth],[centre,galleryZ,galleryLength,galleryDepth],
      [centre,salonZ-salonDepth/2,salonWidth,salonDepth]])
      box(a,Y-foundation,b,w+.13,foundation-.045,d+.13,C.plinth);
    facade(x,side);
    galleryRoof(side);
    pavilionRoof(x);
  }
  surface(0);
}
function display(f,w,d,colour,kind) {
  const {B,R,use,p}=f;
  const panel=(x,z,y,w,h,c)=>quad(p(x-w/2,z,y),p(x+w/2,z,y),p(x+w/2,z,y+h),p(x-w/2,z,y+h),c);
  if(kind[0]==='N'||kind[0]==='S'){
    (kind[0]==='N'?northDetail:southDetail)(f,w,d,colour,kind,pieces,quad);
    return;
  }
  if(kind==='basin'){
    use(0);
    R(0,0,0,.69,.12,.67,C.stone,12);
    R(0,0,.12,.36,.48,.19,porcelain,10);
    R(0,0,.6,.24,.23,.7,C.stone,12);
    R(0,0,.83,.7,.08,.71,porcelain,12);
    R(0,0,.91,.63,.009,.63,0x578686,12);
    R(0,0,.916,.075,.18,.034,gilt);
    for(const a of sides){
      let v=p(0,0,1.095);
      for(let j=1;j<=6;j++){
        const t=j/6,q=p(a*t*.48,0,1.095+t*(.82-t));
        tri(v,q,[q[0],q[1]+.021,q[2]+.012],0xc1dcdc);
        v=q;
      }
    }
    return;
  }
  if(kind==='citrus'||kind==='roses'){
    const tree=kind==='citrus',h=tree?1.32:.62;
    use(0);R(0,0,0,.234,.45,.318,0x9b5841,8);
    R(0,0,.45,.337,.072,.337,0xb16a4a,8);
    R(0,0,.522,.29,.009,.29,oak);
    R(0,0,.53,.052,h-.53,.028,oak);
    for(let i=0;i<9;i++){
      const a=i*2.4,x=.225*Math.sin(a),z=.225*Math.cos(a),y=h+.09*(i%4);
      R(x,z,y,.06,.21,.19,0x385840);
      R(x,z,y+.21,.19,.18,.06,0x56744a);
      R(x*1.7,z*1.7,y+.135,.056,.087,.049,tree?0xe9a13a:i%2?0xa8424c:porcelain);
      if(!tree)tri(p(0,0,.51),p(x,z,y+.14),p(x+.043,z,y+.14),0x456438);
    }
    return;
  }
  if(kind==='stand'){
    R(0,0,0,.31,.07,.3,oak);
    R(0,0,.07,.065,1.64,.039,oak);
    R(0,0,1.71,.067,.09,.022,gilt);
    for(const i of sides){
      B(i*.135,0,1.52,.27,.04,.04,gilt);
      B(i*.26,0,1.52,.03,.03,.1,gilt);
      R(i*.185,0,.07,.035,1.05,.024,ebony);
      R(i*.185,0,1.12,.052,.08,.05,gilt);
    }
    return;
  }
  if(kind==='herm')kind='bust';
  if(kind==='urn'){
    use(0);
    B(0,0,0,.64,.64,.13,C.stone); B(0,0,.13,.49,.49,.85,porcelain);
    B(0,0,.98,.62,.62,.08,C.stone);
    for(const [y,r,h,t,c] of [[1.06,.24,.15,.13,oak],[1.21,.13,.23,.38,0x51696a],
      [1.44,.38,.28,.27,0x405351],[1.72,.27,.06,.28,gilt],[1.78,.28,.13,.12,0x51696a],
      [1.91,.12,.12,.22,gilt]])R(0,0,y,r,h,t,c,9);
    return;
  }
  if(kind==='stove'){
    use(0);
    B(0,0,0,w,d,.2,C.stone);
    B(0,0,.2,w*.93,d*.93,2.49,colour);
    for(const y of [1.16,2.69])B(0,0,y,w,d,.097,C.stone);
    B(0,-.51,2.37,.18,.56,.18,ebony);
    panel(0,d*.47,.34,.49,.53,ebony);panel(.13,d*.48,.54,.07,.16,gilt);
    for(let i=0;i<8;i++)panel(0,d*.467,.2+i*.31,w*.93,.013,0x93a699);
    return;
  }
  if(kind==='console'||kind==='study'||kind==='musicstand'){
    if(kind==='musicstand'){
      use(61);R(0,0,0,.23,.065,.075,oak,7);
      R(0,0,.065,.034,1.01,.029,oak,6);
      B(0,0,.99,w,.28,.041,ebony);
      B(0,-.13,1.01,w,.045,.34,oak);
      B(0,-.103,1.04,w-.13,.025,.26,porcelain);
      for(let i=0;i<5;i++)panel(0,-.083,1.07+i*.039,w-.23,.009,ebony);
      return;
    }
    if(kind==='study')pieces.table(f,w,d,oak);
    else {
      for(const i of sides)for(const j of sides)B(i*(w/2-.065),j*(d/2-.055),0,.06,.06,.73,oak);
      B(0,0,.73,w,d,.06,colour);
    }
    use(0);
    if(kind==='study'){
      B(-.3,0,.794,.84,.62,.012,0x49685b);
      B(-.18,0,.809,.42,.34,.016,porcelain);
      for(let i=0;i<5;i++)B(-.18,.104-i*.043,.827,.30,.012,.005,0x998e73);
      B(.55,.08,.795,.27,.23,.025,ebony);
      R(.5,.08,.82,.047,.08,.045,blue,7);
      R(.61,.08,.82,.047,.08,.045,blue,7);
      B(-.76,-.13,.794,.3,.22,.075,0x824d3c);
    }else{
      // A restrained bronze or porcelain bowl below the window sill.
      R(0,0,.792,.087,.06,.116,gilt,8);
      R(0,0,.852,.105,.11,.18,colour,10);
      R(0,0,.962,.183,.031,.171,gilt,10);
      for(const a of sides)R(a*.25,0,.79,.055,.043,.075,porcelain,5);
    }
    return;
  }
  if(kind==='case') {
    pieces.table(f,w,d,oak);use(0);
    B(0,0,.79,w,d,.03,ebony);
    B(0,0,.82,w-.1,d-.1,.06,0x4b616a);
    for(let i=-3;i<=3;i++)R(.369*i,0,.88,.094,.19,.13,i%2?porcelain:blue,7);
    return;
  }
  if(kind==='tea') {
    pieces.table(f,w,d,oak);use(0);
    R(0,0,.79,.304,.022,.324,gilt,8);
    R(0,0,.812,.09,.16,.106,porcelain,7);
    R(0,0,.972,.113,.055,.03,blue,7);
    for(const a of sides)R(a*.194,0,.812,.04,.08,.071,porcelain,6);
    return;
  }
  if(kind==='rug'){
    use(164);
    const a=w/2,b=d/2;
    for(const [i,c] of [ebony,gilt,colour,porcelain,colour].entries()){
      const r=[0,.066,.102,.284,.325][i],h=.009+i*.002;
      quad(p(r-a,r-b,h),p(a-r,r-b,h),p(a-r,b-r,h),p(r-a,b-r,h),c);
    }
    // Paired leaf motifs occupy the border, out from under the table.
    const repeats=Math.min(6,Math.floor((a-.34)/.54));
    for(const m of sides)for(const n of sides)for(let j=-repeats;j<=repeats;j++){
      const pt=(u,v)=>p(.54*j+u,m*(b-.19+v),.019);
      tri(pt(0,0),pt(.17*n,.062*n),pt(.072*n,-.031*n),gilt);
    }
    return;
  }
  if(kind==='chair'||kind==='sofa') {
    const a=w/2,b=d/2;
    use(61);
    // The feet meet the floor and the seat rail. Omit the hidden caps.
    for(const i of sides)for(const j of sides){
      const x=i*(a-.053),z=j*(b-.052),h=j<0?.965:.43;
      for(const k of sides){
        const l=x+k*.03,t=z+k*.03;
        quad(p(l,z-.03,0),p(l,z+.03,0),p(l,z+.03,h),p(l,z-.03,h),oak);
        quad(p(x-.03,t,0),p(x+.03,t,0),p(x+.03,t,h),p(x-.03,t,h),oak);
      }
    }
    B(0,0,.36,w,d,.08,oak);
    use(cover(p(0,0,0)[1]>Y+1?'velvet':'damask',p));
    B(0,0,.44,w,d,.11,colour);
    const top=(t,h,z)=>p(t*a,z-b,.92+.134*(1-t*t)+h);
    for(let j=0;j<3;j++){
      const l=j*2/3-1,r=l+2/3;
      for(const z of [.01,.105])quad(p(l*a,z-b,.52),p(r*a,z-b,.52),top(r,0,z),top(l,0,z),colour);
      quad(top(l,0,.01),top(r,0,.01),top(r,0,.105),top(l,0,.105),oak);
    }
    for(const i of sides){
      quad(p(i*a,.01-b,.52),p(i*a,.105-b,.52),top(i,0,.105),top(i,0,.01),colour);
      if(kind==='sofa')B(i*(a-.09),0,.53,.18,d,.24,colour);
    }
    return;
  }
  if(kind==='china'||kind==='books'){
    pieces.shelf(f,w,d,oak,'shelf');use(0);
    for(let j=0;j<4;j++){
      const y=.2+.44*j;
      if(kind==='books'){
        use(61);
        for(let i=-4;i<=4;i++){
          const at=i*w*.099,height=.25+((i+j+5)%4)*.037;
          panel(at,d*.455,y,w*.097,height,[0x74362d,0x4d5541,0x67482c][(i+j+4)%3]);
          panel(at,d*.461,y+height-.058,w*.093,.012,gilt);
        }
      }else for(const i of [-1,0,1]){
        R(i*w*.289,0,y,.081,.174,.145,porcelain,5);
        R(i*w*.289,0,y+.174,.146,.146,.058,[blue,0x547563,0x874433,blue][j],5);

      }
    }
    return;
  }
  if(kind==='piano'){
    for(const i of sides)for(const j of sides)B(i*.87,j*.73,0,.11,.11,.76,ebony);
    B(0,-.08,.7,w,d-.16,.34,ebony);B(0,-.08,1.04,w+.02,d-.13,.041,oak);
    B(0,.77,.77,w-.16,.196,.046,porcelain);
    for(let i=0;i<44;i++)if(i%7!==2&&i%7!==6){
      const u=(i-21.5)*.04;
      quad(p(u-.012,.69,.825),p(u+.012,.69,.825),p(u+.012,.82,.825),p(u-.012,.82,.825),ebony);
    }
    B(0,.571,1.075,.68,.047,.279,porcelain);B(0,.6,1.075,.017,.023,.279,oak);
    return;
  }
  if(kind==='bench') {
    B(0,0,.342,w,d,.085,oak);
    for(const i of sides)for(const j of sides)B(i*(w/2-.11),j*(d/2-.087),0,.07,.07,.35,oak);
    use(160);B(0,0,.427,w,d,.09,colour);
    use(69);B(0,d/2+.002,.46,w,.009,.013,gilt);
    return;
  }
  use(0);B(0,0,0,.57,.57,.13,C.stone);B(0,0,.13,.44,.44,.96,C.ivory);B(0,0,1.09,.61,.61,.08,C.stone);
  if(kind==='bust') {
    R(0,0,1.17,.17,.24,.342,porcelain,8);R(0,0,1.41,.342,.14,.108,porcelain,8);
    R(0,0,1.55,.098,.254,.172,C.ivory,8);R(0,0,1.804,.17,.137,.094,C.stone,8);
    B(0,.143,1.68,.036,.065,.086,porcelain);
  } else {
    R(0,0,1.17,.142,.33,.245,blue,8);
    R(0,0,1.448,.238,.047,.248,gilt,8);
    R(0,0,1.495,.244,.093,.158,porcelain,8);
    for(let i=0;i<7;i++) {
      const a=i*2.4,x=.164*Math.sin(a),z=.164*Math.cos(a),h=.17+.061*(i%3);
      R(x,z,1.5,.015,h,.041,0x46643b,5);
      for(const side of sides) {
        const tip=p(x*1.86,z*1.86,1.54+h*.59+side*.056);
        tri(p(x,z,1.53),p(x-.065*side,z+.046,1.61+h*.2),tip,0x52704b);
      }
      const dye=i%2?0xc37368:porcelain;
      R(x,z,1.5+h,.058,.065,.105,dye,7);
      R(x,z,1.565+h,.105,.064,.041,tint(dye,1.1),7);
    }
  }
}
export function furnishWing(upper,items) {
  const room=suite(upper,s=>s,5);
  // Keep nearby pieces consecutive so the indoor range culler rejects
  // whole groups in the opposite apartment before testing individual runs.
  const cell=([e,s])=>Math.floor(s/6)*32+Math.floor(e/6);
  const sorted=items.slice().sort((a,b)=>cell(a)-cell(b));
  for(const [e,s,face,w,d,kind,c] of sorted) {
    if(kind==='lamp')room.detail(e,s,face,({R,B,use,p})=>{
      const gallery=Math.abs(s)<galleryEnd;
      use(69);R(0,0,3.51,.022,upper?(gallery?.76:2.09):1.44,.022,gilt,5);
      const main=!gallery && Math.abs(s)<105 && Math.abs(s)>96 &&
        (Math.abs(s-101)<1 || s<0);
      if(main){
        // Cut drops, gilt arms and ceiling rose on the principal axes.
        const top=upper?5.6:4.95;
        R(0,0,top-.087,.44,.085,.66,porcelain,8);
        R(0,0,3.65,.14,.28,.043,gilt);
        for(let i=0;i<6;i++){
          const a=i*Math.PI/3,x=Math.sin(a),z=Math.cos(a);
          const at=(r,h,k=0)=>p(x*r+z*k,z*r-x*k,h);
          use(69);
          for(const [r,h,t,k] of [[.05,3.67,.38,3.32],[.38,3.32,.67,3.41]])
            quad(at(r,h),at(t,k),at(t,k+.047),at(r,h+.047),gilt);
          R(x*.67,z*.67,3.41,.059,.07,.12,gilt);
          use(100);R(x*.67,z*.67,3.48,.057,.19,.088,porcelain);
          use(0);
          quad(at(.38,3.34),at(.38,3.21,.052),at(.38,3.10),at(.38,3.21,-.052),0xb9d2d5);
        }
        use(69);
      } else if(!gallery)for(const side of sides){
        const u=side*.34;
        B(u/2,0,3.47,.34,.035,.035,gilt);
        R(u,0,3.49,.067,.18,.107,porcelain,5);
        R(u,0,3.45,.09,.04,.067,gilt,5);
      }
      R(0,0,3.46,.24,.12,.08,gilt,8);use(100);
      R(0,0,3.24,.07,.22,.24,porcelain,8);
    });
    else if(kind==='waterCloset')room.place(e,s,face,w,d,waterCloset,c);
    else if(pieces[kind] && !['books','chair','sofa','stove'].includes(kind))
      room.place(e,s,face,w,d,kind,c);
    else room.detail(e,s,face,f=>display(f,w,d,c??0x74524a,kind));
  }
  room.build();
}
function stairs(sign) {
  const {foot,head,inner,outer,n}=flight,d=(foot-head)/n,h=storey/n;
  const x=sign*(inner+outer)/2,z=-11-foot,w=outer-inner;
  surface(61,3);
  for(let i=0;i<n;i++) {
    const v=Y+(i+1)*h,u=z+i*d;
    for(const [a,b,c] of [[w/2,v,oak],[.655,v+.003,0x823e36]]) {
      quad([x-a,b,u],[x+a,b,u],[x+a,b,u+d],[x-a,b,u+d],c);
      quad([x-a,b,u],[x+a,b,u],[x+a,b-h,u],[x-a,b-h,u],c);
    }
    // Bind each side of the runner over the nosing and down the riser.
    for(const side of sides){
      const a=x+side*.58,b=a+side*.042;
      quad([a,v+.007,u],[b,v+.007,u],[b,v+.007,u+d],[a,v+.007,u+d],gilt);
      quad([a,v,u-.004],[b,v,u-.004],[b,v-h,u-.004],[a,v-h,u-.004],gilt);
    }
    for(const s of [inner,outer]){
      const a=sign*s,b=u+d/2;
      if(i%4===0||i===n-1){
        box(a,v,b,.105,.9,.105,oak);
        box(a,v+.74,b,.124,.056,.124,gilt);
      }
      for(const k of [-.024,.024]){
        quad([a+k,v,b-.024],[a+k,v,b+.024],[a+k,v+.93,b+.024],[a+k,v+.93,b-.024],ebony);
        quad([a-.024,v,b+k],[a+.024,v,b+k],[a+.024,v+.93,b+k],[a-.024,v+.93,b+k],ebony);
      }
    }
  }
  for(const s of [inner,outer]) {
    const p=(a,v,u)=>[sign*s+a,Y+v+u*storey,z+u*(foot-head)];
    for(const [v,t] of [[.94,.095],[-.25,.34]]) {
      for(const a of [-.065,.065])quad(p(a,v,0),p(a,v,1),p(a,v+t,1),p(a,v+t,0),oak);
      quad(p(-.065,v+t,0),p(.065,v+t,0),p(.065,v+t,1),p(-.065,v+t,1),ebony);
    }
  }
  quad([x-w/2,Y-.24,z],[x+w/2,Y-.24,z],[x+w/2,Y+storey-.24,z+foot-head],[x-w/2,Y+storey-.24,z+foot-head],oak);
  box(x,Y+storey+.93,z,w,.085,.107,ebony);
  for(let i=0;i<=10;i++)box(sign*(inner+i*w/10),Y+storey,z,.05,.94,.05,oak);
  box(x,Y,z+foot-head+.064,w,storey,.13,C.stone);
  for(const s of [inner,outer])box(sign*s,Y,z+(foot-head)/2,.104,.76,foot-head,C.stone);
}
// Stop the joinery at every opening, including both garden thresholds.
// The return above the outside path has its own continuous floor.
function joinery(upper) {
  const y=Y+(upper?storey:0),h=upper?5.6:4.95,gh=upper?4.27:h;
  for(const sign of sides){
    const colour=sign<0?0x708e83:0xb4866e;
    const block=(x,z,w,d,v,height,c)=>box(sign*x,y+v,z,w,height,d,c);
    const face=(x,z,w,d,v,c)=>{
      const X=sign*x,a=X-w/2,b=X+w/2,l=z-d/2,r=z+d/2;
      quad([a,y+v,l],[a,y+v,r],[b,y+v,r],[b,y+v,l],c);
    };
    function wall(x,z,l,along,top=h,inward) {
      for(const [v,k,t,c] of [[0,.16,.12,oak],[.16,.70,.061,colour],[.86,.075,.128,porcelain],
        [top-.23,.12,.17,C.stone],[top-.11,.11,.32,porcelain]]) {
        surface(v===0?61:0,3);
        // Back faces of the mouldings are buried in the masonry.
        const direction=inward??(along?(z===endZ+.555||z<-11?1:-1):(x>pavilionAxis||x<galleryEnd?-1:1));
        const p=(a,b,d)=>[sign*(x+(along?a:d*direction)),y+b,z+(along?d*direction:a)];
        const a=-l/2,b=l/2,d=t/2;
        quad(p(a,v,d),p(b,v,d),p(b,v+k,d),p(a,v+k,d),c);
        if(v===0||v===.86||v===top-.23)
          quad(p(a,v+k,0),p(a,v+k,d),p(b,v+k,d),p(b,v+k,0),c);
        if(v>.16)quad(p(a,v,0),p(a,v,d),p(b,v,d),p(b,v,0),c);
      }
    }
    const x=pavilionAxis;

    if(upper || sign<0)wall(x,endZ+.555,width-1.1,true);
    else for(const [a,b] of [[galleryEnd+.55,serviceAxis-.9],[serviceAxis+.9,pavilionEnd-.55]])wall((a+b)/2,endZ+.555,b-a,true);
    wall(pavilionEnd-.555,11,54.9,false);
    for(const [a,b] of [[-49.45,1.69],[3.89,pavilionEast-.55]])wall(galleryEnd+.555,-11-(a+b)/2,b-a,false);
    for(const side of sides)wall(x+side*5.83,lakeZ-.555,9.26,true);
    const west=upper?upperWest:galleryWest,east=upper?upperEast:galleryEast;
    const lake=salonWest+(upper?setback:0),passageZ=-13.79;
    const dye=sign<0?0x39594f:0x92493e;
    for(const [a,b] of [[outerGalleryStart,salonLeft],[salonRight,galleryEnd]])
      wall((a+b)/2,-11-west-.445,b-a,true,gh);
    const run=galleryEnd-outerGalleryStart,mid=outerGalleryStart+run/2;
    wall(mid,-11-east+.445,run,true,gh);
    // A continuous dado upstairs, two short runs either side of the
    // garden door below. The side panels stop at the inner corners.
    const inner=salonLeft+.445,outer=salonRight-.445;
    for(const [a,b] of upper?[[inner,outer]]:[[inner,gardenAxis-1],[gardenAxis+1,outer]])
      wall((a+b)/2,-11-lake-.445,b-a,true,gh);
    wall(inner,-11-(lake+west)/2,salonDepth,false,gh,1);
    wall(outer,-11-(lake+west)/2,salonDepth,false,gh,-1);
    surface(0,3);
    for(const a of sides)face(mid,passageZ+a*1.98,run,.076,.009,dye);
    const bay=galleryLength/galleryBays;
    for(let u=outerGalleryStart+bay/2;u<galleryEnd;u+=bay){
      if(!upper)for(const [r,c] of [[.81,dye],[.64,porcelain],[.28,dye]]){
        const point=(a,b)=>[sign*(u+a),y+.014-r*.006,passageZ+b];
        quad(point(-r,0),point(0,r),point(r,0),point(0,-r),c);
      }
      // Recessed fields over the walk, the window seats and the
      // projecting salon. Keep the transverse path free of fittings.
      const field=(z,d)=>{
        face(u,z,bay-.24,d,gh-.065,C.stone);
        face(u,z,bay-.43,d-.18,gh-.092,porcelain);
      };
      field(passageZ,4.96);
      field(-11-(west+.44+.31)/2,.31-west-.64);
      if(u>salonLeft&&u<salonRight)field(-11-(lake+west)/2,salonDepth-.62);
    }
    // Inlaid border and square corner keys on the lake axis.
    for(const a of sides){
      const z=-11-(lake+west)/2;
      face(gardenAxis+a*1.29,z,.085,salonDepth,.009,dye);
      for(const b of sides){
        const x=gardenAxis+a*1.29,t=z+b*1.85;
        face(x,t,.36,.36,.012,dye);
        face(x,t,.21,.21,.015,upper?gilt:porcelain);
      }
    }
    for(const a of sides)block(galleryEnd-.04,passageZ+a*1.18,.15,.16,0,3.55,porcelain);
    block(galleryEnd-.04,passageZ,.19,2.68,3.55,.19,porcelain);
  }
  // Plaster ceiling frames follow each room, including the long
  // concert salon. Paint the soffits only, leaving the stair void open.
  for(const {bounds:[l,t,r,b],label} of e2Plan(upper).zones){
    if(Math.min(Math.abs(t),Math.abs(b))<90 || Math.min(r-l,b-t)<4.6 ||
      ['79','84','88','89'].includes(label[2]))continue;
    const x=(t+b)*.5,z=-11-(l+r)*.5;
    const field=(w,d,drop,c)=>{
      const k=y+h-drop;
      quad([x-w,k,z-d],[x+w,k,z-d],[x+w,k,z+d],[x-w,k,z+d],c);
    };
    const w=(b-t)*.5,d=(r-l)*.5;
    for(const [edge,drop,c] of [[.44,.024,0xd0bd9b],[.52,.033,0xf7edda],
      [.65,.04,0xc6a562],[.68,.048,t<0?0xe9e8d8:0xf5e6d6]])
      field(w-edge,d-edge,drop,c);
    if(!upper && / salon$/.test(label[3])){
      for(const [e,s] of e2Plan(upper).lights)
        if(e>l && e<r && s>t && s<b)pavilionCeiling(s,y+h,-11-e,label[2]);
    }
  }
  // The lining follows the actual openings, including the offset service
  // doors. The two jambs sit outside the surveyed clear width.
  surface(0,3);
  for(const [l,t,r,b] of e2Plan(upper).lintels){
    if(Math.abs(t)<90 || Math.min(r-l,b-t)>.36)continue;
    const across=r-l<b-t,span=Math.max(r-l,b-t),x=(t+b)/2,z=-11-(l+r)/2;
    const trim=(v,k,len,height,depth,c)=>box(x+(across?v:0),y+k,z+(across?0:v),
      across?len:depth,height,across?depth:len,c);
    for(const a of sides)trim(a*(span/2+.065),0,.13,3.55,.39,C.ivory);
    trim(0,3.55,span+.32,.16,.41,C.ivory);
    trim(0,3.71,span+.43,.045,.46,gilt);
    if(span>2){
      trim(0,3.755,span+.55,.089,.5,porcelain);
      // Bell pulls on the private side of paired doors.
      if(across) {
        const a=x+Math.sign(x)*(span/2+.29);
        surface(69,3);
        box(a,y+1.19,z+.19,.023,2.43,.027,gilt);
        ring(a,y+1.09,z+.19,.075,.12,.033,gilt,6);
        ring(a,y+1.21,z+.19,.04,.055,.042,oak,6);
        surface(0,3);
      }
    }
  }
}

export function buildE2Interior() {
  for(const upper of levels) {
    const plan=e2Plan(upper),floor=upper?storey:0,h=upper?5.6:4.95;
    surface(0,3);
    for(const [r,y,height] of sections[+upper].exterior) {
      // Render the exposed face of the inner lining. Omit the five
      // buried faces of each panel, including those above the sashes.
      const [e,s,u,v]=r,colour=s<0?0xadc1b8:0xe6c7a8;
      const a=Y+floor+y,b=a+height;
      const mid=Math.abs((s+v)/2);
      if(e===pavilionWest || e===salonWest+(upper?setback:0) || e===(upper?upperWest:galleryWest) || u===pavilionEast ||
         u===(upper?upperEast:galleryEast) || u===returnEast){
        const z=-11-(e===pavilionWest || e===salonWest+(upper?setback:0) || e===(upper?upperWest:galleryWest)?u+.014:e-.014);
        quad([s,a,z],[v,a,z],[v,b,z],[s,b,z],colour);
      } else {
        const inwards=mid>pavilionAxis || mid<galleryEnd;
        const x=(s+v)/2+(v-s+.028)/2*(s<0?-1:1)*(inwards?-1:1);
        quad([x,a,-11-e],[x,a,-11-u],[x,b,-11-u],[x,b,-11-e],colour);
      }
    }
    for(const arch of sections[+upper].arches)archFill(arch,true);
    // Partition ends meet the floor and soffit.
    for(const [a,b,c,d] of sections[+upper].partitions){
      const corners=[[b,-11-a],[d,-11-a],[d,-11-c],[b,-11-c]];
      const y=Y+floor;
      for(let i=0;i<4;i++){
        const [x,z]=corners[i],[u,v]=corners[(i+1)%4];
        const north=x<0,paint=north?(upper?0x9ba9ab:0xb4c7b6):(upper?0xd2c5af:0xe8d6b6);
        quad([x,y,z],[u,y,v],[u,y+h,v],[x,y+h,z],paint);
        if(Math.max(Math.abs(x-u),Math.abs(z-v))<.4)continue;
        const dx=Math.sign(z-v),dz=Math.sign(u-x);
        const stripe=(base,height,d,c)=>{
          const l=x+dx*d,r=u+dx*d,t=z+dz*d,b=v+dz*d,k=y+base;
          quad([l,k,t],[r,k,b],[r,k+height,b],[l,k+height,t],c);
        };
        stripe(0,.16,.028,oak);
        stripe(.16,.79,.01,north?0x64847b:0xb78b66);
        // Recessed fields between the stiles. Draw two flush faces
        // per field instead of boxes with hidden backs and returns.
        const length=Math.hypot(u-x,v-z),count=Math.round(length/1.36);
        if(count && Math.abs(x)<108){
          const at=(a,k,depth)=>[x+(u-x)*a+dx*depth,y+k,z+(v-z)*a+dz*depth];
          const panel=(a,b,k,h,d,col)=>quad(at(a,k,d),at(b,k,d),at(b,h,d),at(a,h,d),col);
          for(let j=0;j<count;j++){
            const left=j/count+.077/length,right=(j+1)/count-.077/length;
            panel(left,right,.235,.869,.014,north?0x415f56:0x906846);
            panel(left+.026/length,right-.026/length,.266,.84,.018,north?0x749187:0xc29671);
          }
        }
        stripe(.95,.076,.033,porcelain);
        stripe(1.026,.019,.035,gilt);
        stripe(h-.26,.071,.021,C.stone);
        stripe(h-.189,.189,.05,porcelain);
      }
    }
    for(const r of plan.lintels){
      const start=r[0]===galleryWest?3.26:3.55;
      if(start===3.26 || r[2]===pavilionEast || r[0]===salonWest || r[0]===pavilionWest)continue;
      slab(r,floor+start,h-start,C.stone);
    }
    for(const r of plan.floors) {
      const gallery=Math.abs((r[1]+r[3])/2)<galleryEnd;
      if(upper){
        slab(r,floor+(gallery?4.27:h)-.012,.14,porcelain);
        if(gallery) {
          surface(65,3);slab(r,5.32,storey-5.32,0x9c704d);
          surface(0,3);
          if(r[2]===returnEast)slab(r,5.3,.025,porcelain);
        }
      } else {
        surface(gallery?64:65,3);slab(r,-.16,.16,gallery?C.stone:0xa77750);
        surface(0,3);
        if(gallery)slab(r,h,.37,porcelain);
      }
    }
    for(const window of plan.windows)sash(window,upper,'inside');
    joinery(upper);
    furnishWing(upper,plan.items.filter(([,s])=>Math.abs(s)<90));
    if(!upper)buildHouseChapel();
  }
  for(const sign of sides) {
    const {foot,head,inner,outer}=flight;
    const [l,t,r,b]=chapelVoid;
    const main=sign<0?[[pavilionWest,galleryEnd,pavilionEast,inner]]:[
      [pavilionWest,galleryEnd,l,inner],[r,galleryEnd,pavilionEast,inner],
      [l,galleryEnd,r,t],[l,b,r,inner]];
    for(const [e,s,u,v] of [...main,[head,outer,foot,pavilionEnd],
      [pavilionWest,inner,head,pavilionEnd],[foot,inner,pavilionEast,pavilionEnd]]) {
      const rect=[e,sign<0?-v:s,u,sign<0?-s:v];
      surface(0,3);slab(rect,4.95,.37,porcelain);
      surface(65,3);slab(rect,5.32,storey-5.32,0x9c704d);
    }
    stairs(sign);
  }
  surface(0);
}
