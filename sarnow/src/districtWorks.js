import {medDeck} from './medWater.js';
// Continuous transverse sections keep the carriageway, flowing water and
// railway gauge aligned to the very same curves used for the regional map.
import {buildNorthStations} from './northStations.js';
import {tri,quad,surface,box,tint,randomStream} from './mesh.js';
import {buildForestWork,woodlandVerge} from './czertyz.js';
import {ribbon} from './current.js';
import {districtRoutes,districtRivers,districtRail,districtBridges} from './districtPlan.js';
import {streamLevel,bridgeLevel,crossingAt,districtRailHeight,villageNear} from './districtLand.js';

function station(path,i){
  const [x,z]=path[i],[a,b]=path[i-1]??path[i],[u,v]=path[i+1]??path[i];
  const l=Math.hypot(u-a,v-b);
  return [x,z,(b-v)/l,(u-a)/l];
}
const across=([x,z,u,v],d,y)=>[x+u*d,y,z+v*d];
const sides=[-1,1];

function carriageway(path,width,ground){
  const ridge=path===districtRoutes[7][0],wooded=ridge||width<=3.8;
  const half=width/2,cuts=wooded?[-half,-.65,.65,half]:[-half,-1.04,-.8,.8,1.04,half];
  const codes=cuts.map(d=>128+Math.round(d*(wooded?39:32)));
  function slice(s){
    const [x,z,u,v]=s;
    return cuts.map((d,i)=>{
      const y=ground(x+u*d,z+v*d)+.075+.026*(1-Math.abs(d)/half);
      return across(s,d,wooded&&(i===1||i===2)?y-.012:y);
    });
  }
  // Only subdivide a long chord where the road rises over its endpoints.
  // Carry the signed transverse road coordinate in the same byte as the
  // older post road, for the gravel and wheel wear in both renderers.
  function strip(a,b,left,right){
    const x=.5*(a[0]+b[0]),z=.5*(a[1]+b[1]);
    const span=Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
    const bridge=crossingAt(x,z)||medDeck(x,z);
    if(span>1&&(bridge||medDeck(a[0],a[1])||medDeck(b[0],b[1])||crossingAt(a[0],a[1])||crossingAt(b[0],b[1])||
      span>6&&villageNear(x,z,45)||
      span>2&&Math.abs(ground(x,z)+(wooded?.079:.095)-.5*(left[2][1]+right[wooded?1:3][1]))>.036)){
      const m=[x,z,(a[2]+b[2])/2,(a[3]+b[3])/2],mid=slice(m);
      strip(a,m,left,mid);strip(m,b,mid,right);
      return;
    }
    if(bridge)return;
    for(let i=1;i<cuts.length;i++){
      // Two verge strips carry the regional wheel-wear shader. Their
      // dark inner edges retain the ruts in the software renderer.
      if(wooded&&i===2){
        surface(1);
        quad(left[1],left[2],right[2],right[1],0x7d8248);
        continue;
      }
      if(wooded)surface(5,119);
      const colour=wooded?0x876900:i%2===0?0x917900:i===3?0xb6a000:0xc0a900;
      const l=colour+codes[i-1]+(wooded&&i===1?0x221c00:0),r=colour+codes[i]+(wooded&&i===3?0x221c00:0);
      tri(left[i-1],left[i],right[i],l,r,r);
      tri(left[i-1],right[i],right[i-1],l,r,l);
    }
  }
  surface(5,119);
  let a=station(path,0),left=slice(a);
  for(let i=1;i<path.length;i++){
    const b=station(path,i),right=slice(b);
    // On a straight, constant-grade reach, a single pair of chords
    // carries exactly the same ruts and crown. Keep junctions and all
    // sampled stations in the travel graphs. Test both verges as well
    // as the crown before omitting a redundant rendering section.
    if(!ridge&&i+1<path.length&&!villageNear(b[0],b[1],86)&&
       !crossingAt(b[0],b[1])&&!medDeck(b[0],b[1])){
      const c=station(path,i+1);
      const u=c[0]-a[0],v=c[1]-a[1],t=((b[0]-a[0])*u+(b[1]-a[1])*v)/(u*u+v*v);
      if(t>.35&&t<.65&&Math.hypot(b[0]-a[0]-u*t,b[1]-a[1]-v*t)<.12){
        const next=slice(c);
        if(right.every((p,k)=>Math.abs(p[1]-(left[k][1]*(1-t)+next[k][1]*t))<.022)){
          strip(a,c,left,next);
          a=c;left=next;i++;
          continue;
        }
      }
    }
    strip(a,b,left,right);
    if(ridge&&i>22&&i<path.length-5)woodlandVerge(a,b,path,i,ground);
    a=b;left=right;
  }
}

function stream(path,width,terrain,reach){
  const flow=ribbon(false,width);
  const rng=randomStream(188514+reach);
  let previous,previousNormal;
  for(let i=0;i<path.length;i++){
    const s=station(path,i),[x,z]=s,y=streamLevel(reach,x,z)+.022;
    const radius=width*.5+.31+.19*Math.sin(x*.03-z*.093);
    flow(across(s,-radius,y),across(s,radius,y),width*.107,2*radius);
    surface(16);
    const rows=sides.map((side,j)=>{
      const p=across(s,side*(radius+1.93),0);
      p[1]=terrain(p[0],p[2])+.026;
      const row=[across(s,side*(radius-.48),y-.28),p];
      if(previous)quad(...previous[j],row[1],row[0],i%5?0x89785c:0x908162);
      return row;
    });
    // A short loose shoal on the inside of a bend. Root every clump
    // in the drawn bank section, including the steep Hryszne ravine.
    const near=villageNear(x,z,490)||districtBridges.some(b=>Math.abs(x-b.x)+Math.abs(z-b.z)<160);
    if(previous && rng()<(near?.53:.066) && !crossingAt(x,z)){
      const turn=(s[2]*previousNormal[1]-s[3]*previousNormal[0]);
      const side=Math.abs(turn)<.009?(rng()<.5?0:1):turn>0?1:0;
      const [low,high]=rows[side];
      const point=(t,u,h)=>[low[0]+t*(high[0]-low[0])+u*s[3],
        low[1]+t*(high[1]-low[1])+h,low[2]+t*(high[2]-low[2])-u*s[2]];
      if(high[1]>y && high[1]<y+1.2){
        const lip=.28/(high[1]-low[1]);
        const shingle=reach===3||Math.abs(turn)>.04||rng()<.32;
        if(shingle){
          for(let n=0;n<(near?4:2);n++){
            const t=lip+.14*rng(),u=rng()*2.4-1.2,r=.08+.22*rng();
            const top=point(t,u,r*.54),tone=tint(0x998c78,.72+.46*rng());
            let a=point(t+r*.4,u,-.08);
            for(let k=1;k<=4;k++){
              const b=point(t+r*.4*Math.cos(k*Math.PI/2),u+r*1.45*Math.sin(k*Math.PI/2),-.08);
              tri(a,top,b,tone);a=b;
            }
          }
        }else{
          surface(1);
          for(let n=0;n<9;n++){
            const t=lip+.27*rng(),u=rng()*2.8-1.4;
            tri(point(t,u-.085,-.12),point(t-.1,u+.44*rng()-.22,.34+.63*rng()),
              point(t+.04,u+.08,-.12),0x646636,0xb5ad62,0x6a713d);
          }
        }
      }
    }
    previousNormal=s.slice(2);
    previous=rows;
  }
}

function crossing(b){
  const {x,z,dx,dz,width,length,rail}=b,angle=Math.atan2(dz,dx),level=bridgeLevel(b);
  const oak=0x6d4d34,rng=randomStream(2780+Math.floor(x));
  const beam=(u,v,y,w,d,h,c)=>box(x+u*dx-v*dz,level+y,z+u*dz+v*dx,w,h,d,c,angle);
  const n=Math.ceil(length/.34),step=length/n;
  surface(25);
  if(rail)beam(0,0,-.38,length,width,.38,0x65503e);
  else {
    // A continuous soffit and edge. Draw only the exposed wearing face
    // of each plank, leaving fine dark joints over the solid deck.
    beam(0,0,-.18,length,width+.54,.194,0x60452f);
    const top=(u,v)=>[x+u*dx-v*dz,level+.02,z+u*dz+v*dx];
    const r=width/2+.27;
    for(let i=0;i<n;i++){
      const a=i*step-length/2+.002,b=a+step-.004;
      quad(top(a,-r),top(a,r),top(b,r),top(b,-r),tint(0x9e7952,.87+.24*rng()));
    }
  }
  for(let i=-2;i<=2;i++)beam(0,i*width*.216,-.61,length,.32,.45,oak);
  for(const side of sides){
    const u=side*(length/2-.78),v=side*(width/2+.1);
    surface(16);
    beam(u,0,-8,1.6,width+.95,7.37,0x847764);
    beam(u,0,-.73,1.82,width+1.12,.23,0xb7a88c);
    surface(rail?18:25);
    // Sacrificial edge timbers beside the wheel track, and iron straps
    // on the end posts. Both remain outside the surveyed carriageway.
    if(!rail){
      beam(0,v,.025,length,.26,.17,0x735339);
      for(const end of sides){
        const at=end*length/2;
        surface(18);
        for(const h of [.31,.91])beam(at,v,h,.178,.18,.078,0x393732);
        surface(25);
        beam(at,v,1.13,.21,.21,.06,0x836546);
      }
    }
    const count=Math.ceil(length/2.1);
    for(let i=0;i<=count;i++)
      beam(length*(i/count-.5),v,-.35,.16,.16,1.48,oak);
    for(const h of [.43,1.02])beam(0,v,h,length+.17,.13,.13,oak);
  }
}

function railway(path){
  let last,previous;
  for(let i=0;i<path.length;i++){
    const s=station(path,i),y=districtRailHeight(s[0],s[1]);
    // Long tangents through the meadows share one section of ballast.
    // Retain every point on a bend or a change of gradient.
    if(previous && i+1<path.length){
      const [x,z,h]=previous,[u,v]=path[i+1],d=Math.hypot(u-x,v-z);
      const t=Math.hypot(s[0]-x,s[1]-z)/d;
      if(d<96 && t<1 && Math.hypot(s[0]-x-t*(u-x),s[1]-z-t*(v-z))<.003
        && Math.abs(y-(h+(districtRailHeight(u,v)-h)*t))<.005)continue;
    }
    previous=[s[0],s[1],y];
    const p=(d,h)=>across(s,d,y+h);
    if(last){
      const band=(a,h,b,k,col)=>quad(last(a,h),last(b,k),p(b,k),p(a,h),col);
      surface(16);
      band(-1.85,.074,1.85,.074,0x665e53);
      for(const side of sides){
        surface(16);
        band(1.85*side,.074,2.54*side,-.44,0x766955);
        surface(18);
        band(.718*side,.21,.786*side,.21,0x6d6a62);
        band(.718*side,.21,.718*side,.068,0x433d36);
      }
    }
    last=p;
  }
}
export function buildDistrictWorks(terrain,ground){
  for(const [line,width] of districtRoutes)carriageway(line,width,ground);
  buildForestWork(terrain);
  for(const [reach,[line,width]] of districtRivers.entries())stream(line,width,terrain,reach);
  for(const b of districtBridges)crossing(b);
  for(const line of districtRail)railway(line);
  buildNorthStations(districtRailHeight,railway);
  surface(0);
}
