import {lodgeDoors} from './lodgePlan.js';
import {stableLeaf} from './stableDetails.js';
import {roomDoors} from './workingRooms.js';
import {iceDoors,iceFloor} from './iceVault.js';
import {officeLevels} from './economyWorksPlan.js';
// Opaque joinery and the transparent pass share one hinge pose. Repeated
// door sizes share a mesh, created only when the doorway comes into view.
import {box,quad,localMesh,surface} from './mesh.js';
import {house,toHill,seeDoors} from './grounds.js';
import {terrain} from './estate.js';
import {serviceLeaves} from './serviceLeaves.js';
import {churchLeaves} from './churchLeaves.js';
import {churchPortals,funeral,family} from './churchPlan.js';
import {doors,yardKinds,palm} from './glassPlan.js';
import {privies,privyDatum} from './privyPlan.js';
import {CASTLE} from './castlePlan.js';
import {monasteryLevel} from './regionPlan.js';
import {liszniaLeaves} from './liszniaLeaves.js';
import {X,Y,Z,depthScale,workRooms} from './stationPlan.js';

export function estateEntrances(){
  const sites=serviceLeaves(terrain);
  sites.push(...roomDoors(terrain),...lodgeDoors(terrain));
  for(const x of iceDoors) sites.push({x,z:111,dx:-1,dz:0,y:iceFloor(terrain),
    width:2.32,height:2.18,style:'rustic'});
  sites.push({x:-51,z:-321.29,dx:0,dz:-1,y:officeLevels(terrain).floor,width:1.82,height:2.62,style:"oak"});
  for(const [i,leaf] of churchLeaves().entries()) sites.push({...leaf,parish:churchPortals[i].parish});
  for(const d of seeDoors){
    const [x,z]=toHill(d.south,d.v),french=d.side<0;
    sites.push({x,z,dx:d.side*Math.sin(house.angle),dz:-d.side*Math.cos(house.angle),
      y:house.floor,width:d.east===0?1.40:french?1.79:d.east===16.4?1.95:1.13,height:d.east===0?3.3:french?3.2:2.4,
      style:french?'glass':'oak',outward:true,see:true});
  }
  for(const {site,axis,side,x,z,opening,inside} of doors) {
    if(inside) continue;
    const service=yardKinds.includes(site.key);
    const head=service?2.71:site.h<2?2.46:site===palm||site.key==='palm'?5.16:3.6;
    sites.push({x,z,dx:axis==='x'?side:0,dz:axis==='z'?side:0,
      y:terrain(site.x,site.z)+site.lift,width:opening-.1,height:head-site.lift-.1,
      style:service?'painted':'garden',single:opening<1.36});
  }
  for(const p of privies) for(const z of p.bays)
    sites.push({x:p.x+p.w/2-.15,z,dx:1,dz:0,y:privyDatum(p,terrain)+.09,
      width:1.03,height:1.88,single:true,style:'painted',narrow:true});
  sites.push({x:-31,z:299.47,dx:0,dz:-1,y:.83,width:3.07,height:3.66,style:'painted'},
    {x:CASTLE.x+4.86,z:CASTLE.z,dx:1,dz:0,y:CASTLE.y+.02,width:1.58,height:2.36,single:true,style:'rustic'},
    {x:-38,z:-4500+8.88,dx:0,dz:1,y:monasteryLevel+.09,width:2.28,height:2.27,style:'rustic'},
    {x:X-58,z:Z+6.2,dx:0,dz:1,y:Y+.12,width:2.08,height:2.81,style:'oak'},
    {x:X-58,z:Z+32.5,dx:0,dz:-1,y:Y+.15,width:1.81,height:2.46,style:'oak'});
  for(const dz of [-1,1]) for(const a of [0,12.35])
    sites.push({x:X+a,z:Z+7.5*depthScale*dz,dx:0,dz,y:Y+.095,width:a?2.1:3.2,height:2.81,style:'glass'});
  for(const [u,v,w,d] of workRooms)
    sites.push({x:X+u,z:Z+v+d/2,dx:0,dz:1,y:Y+.077,width:1.94,height:2.53,style:'rustic'});
  // The Drohobycz parish church has a west and a south portal.
  const sill=terrain(4291,-10422.5)+.47;
  sites.push({x:4291,z:-10411,dx:0,dz:1,y:sill,width:2.46,height:2.95,style:'oak'},
    {x:4302.5,z:-10422.5,dx:1,dz:0,y:sill,width:2.46,height:2.95,style:'oak'});
  sites.push(...liszniaLeaves(terrain));
  return sites;
}

function leaf(w,h,style,panes,plain){
  const glass=style==='glass'||style==='garden', rustic=style==='rustic'||style==='painted';
  const wood=style==='garden'?0x426460:style==='painted'?0x395748:style==='glass'?0xe1d7ba:rustic?0x684531:0x79482b;
  const base=glass?.58:h;
  if(panes){
    surface(22);
    quad([.055,base,0],[w-.055,base,0],[w-.055,h-.06,0],[.055,h-.06,0],0x58685e);
    return;
  }
  surface(17);
  box(w/2,.018,0,w-.008,base-.018,.068,wood);
  if(glass){
    for(const x of [.036,w-.036]) box(x,base,0,.068,h-base,.073,wood);
    for(const a of [0,.25,.5,.75,1]) box(w/2,base+(h-base-.06)*a,0,w,.06,.065,wood);
  }
  if(plain) return;
  for(const sign of [-1,1]){
    surface(17);
    if(rustic){
      const n=Math.ceil(w/.17);
      for(let j=1;j<n;j++) box(w*j/n,.02,.035*sign,.009,h-.025,.006,0x30251e);
      surface(18);
      for(const a of [.14,.84]){
        box(w*.35,h*a,.045*sign,.69*w,.064,.022,0x383638);
        for(let k=1;k<4;k++) box(.17*k*w,h*a+.02,.06*sign,.023,.023,.014,0x99826a);
      }
    }else{
      for(const [y,t] of glass?[[.09,.40]]:[[.14,.29*h],[.29*h+.29,.71*h-.44]]){
        box(w/2,y,.039*sign,w-.15,t,.014,0x4b3023);
        box(w/2,y+.038,.05*sign,w-.22,t-.076,.018,wood);
      }
    }
    surface(18);
    const metal=rustic?0x393531:0xba8d48;
    box(w-.069,.945,.056*sign,.076,.24,.04,metal);
    box(w-.11,1.072,.104*sign,.147,.036,.076,metal);
    for(const y of [.18,h-.28]) box(.024,y,.04*sign,.045,.108,.043,0x433832);
  }
}
function ease(t){
  t=Math.min(1,Math.max(0,t));
  return t*t*(3-2*t);
}
export function swing(d,x,z,still=false,previous=0){
  const along=((x-d.x)*d.dx+(z-d.z)*d.dz)*(d.outward?-1:1);
  const across=Math.abs((x-d.x)*d.dz-(z-d.z)*d.dx);
  const span=d.width/(d.single?1:2);
  const dist=Math.hypot(Math.max(0,along,-along-span),Math.max(0,across-d.width/2)*3);
  if(d.narrow) return ease((1.4-dist)/.94);
  if(still) return ease((5-dist)/1.5);
  return Math.max(ease((2.42-dist)/1.88),Math.min(previous,ease((3.72-dist)/2)));
}

let catalogue;
function all(){
  return catalogue??=estateEntrances().map(d=>({...d,
    span:d.width/(d.single?1:2),radius:d.width+.24}));
}
// Overlap the two render passes only while an entrance can be seen.
export function doorwayView(camera){
  if(camera.inPalace || camera.inSee || camera.inCastle || camera.boat) return null;
  const x=camera.walker?.x??camera.x,z=camera.walker?.z??camera.z;
  let best=null,dist=6.1;
  for(const d of all()){
    if(!d.service && d.parish!==family && d.parish!==funeral) continue;
    if(camera.service && camera.service!==d.service || camera.parish && camera.parish!==d.parish) continue;
    if(Math.abs(x-d.x)>dist || Math.abs(z-d.z)>dist) continue;
    const y=camera.service?d.insideY:d.y;
    if(camera.y-y>3.32 || camera.y-y<-.25) continue;
    const gap=Math.hypot(x-d.x,z-d.z);
    if(gap<dist){dist=gap;best=d;}
  }
  return best;
}

export function estateDoors(upload,draw){
  const cache=new Map(),matrix=new Float32Array(16);
  matrix[5]=matrix[15]=1;
  const entries=all().map(d=>({d,amount:0,bounds:{l:d.x-d.radius,r:d.x+d.radius,
    n:d.z-d.radius,f:d.z+d.radius,b:d.y,t:d.y+d.height+.15}}));
  let lastX,lastZ;
  return function render(camera,visible,still,panes=false,insideOnly=false){
    const x=camera.walker?.x??camera.x,z=camera.walker?.z??camera.z;
    const reset=Math.abs(x-lastX)>2||Math.abs(z-lastZ)>2;
    lastX=x;lastZ=z;
    for(const e of entries){
      const {d,bounds}=e;
      if(insideOnly && !(camera.service && d.service===camera.service || camera.parish && d.parish===camera.parish))continue;
      if(panes && d.style!=='glass' && d.style!=='garden')continue;
      const distance=Math.max(Math.abs(x-d.x),Math.abs(z-d.z));
      const y=insideOnly && camera.service?d.insideY:d.y;
      const eyeY=camera.y+(camera.service && camera.service===d.service && !insideOnly?d.y-d.insideY:0);
      if(!panes) e.amount=distance>9 || eyeY-y>3.48 || eyeY-y<-.25 ? 0 : swing(d,x,z,still,reset?0:e.amount);
      if(distance>240 || (!insideOnly && visible && !visible(bounds)))continue;
      const plain=distance>22,w=d.span,h=d.height;
      const stud=w>1 && (d.service==='stable'||d.service==='carriage'||d.service==='coach');
      const key=(stud?'stud-':'')+d.style+'/'+w+'/'+h+'/'+panes+'/'+plain;
      let mesh=cache.get(key);
      if(!mesh){
        mesh=localMesh(()=>stud?stableLeaf(w,h,d.service==='coach',plain):leaf(w,h,d.style,panes,plain));
        upload(mesh);cache.set(key,mesh);
      }
      const a=e.amount*(d.outward?-Math.PI/2:Math.PI/2),c=Math.cos(a),s=Math.sin(a);
      for(let side=d.narrow?1:-1;side<=1;side+=2){
        const u=-side*d.dz,v=side*d.dx,hinge=d.single?w/2:w;
        matrix[0]=u*c-d.dx*s;matrix[2]=v*c-d.dz*s;
        matrix[8]=d.dx*c+u*s;matrix[10]=d.dz*c+v*s;
        matrix[12]=d.x-u*hinge;matrix[13]=y;matrix[14]=d.z-v*hinge;
        draw(mesh,matrix);
        if(d.single)break;
      }
    }
  };
}
