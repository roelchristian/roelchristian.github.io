// Metres from the established Drohobycz yard, X south, Z west.
// Retain the existing yard and splice into its southern approach.
import {survey} from './lembergSurvey.js';
import {railLevel} from './regionPlan.js';
import {stationBlocked} from './lembergStations.js';
const names=['','Drohobycz','Bolechowce–Nowa Wieś','Gaje Wyżne','Zawadów','Stryj',
  'Uhersko–Dobrzany','Wolica','Bilcze–Wolica','Piaseczna','Mikołajów','Drohowyże',
  'Czerkasy','Dmytrze','Miasto Szczerzec','Szczerzec','Pustomyty','Glinna–Nawarya','Basiówka','Lwów'];
// Interpretive vertical profile, relative to the same datum as Drohobycz.
const levels=[0,-62,-60,-33,-47,-58,-76,-88,-91,-100,-98,-96,-92,-87,-84,-82,-65,-54,-41,-55];
const [lat,lon]=survey[0],rad=Math.PI/180;
const controls=survey.map(([a,b,id])=>({x:4020+(lat-a)*111225,
  z:-12962.5-(b-lon)*111536*Math.cos((a+lat)*rad/2),id}));
const start={x:5490,z:-13219,id:0};
const split=controls.findIndex(p=>p.id===5);
const arrival=[start,{x:5650,z:-13305,id:0},{x:5800,z:-13465,id:0},
  ...controls.slice(7,split+1)];
const departure=controls.slice(split);
const unit=(x,z)=>{const d=Math.hypot(x,z)||1;return [x/d,z/d]};
function sample(points){
  const dir=points.map((p,i)=>{
    const a=points[i-1]||p,b=points[i+1]||p;
    const [u,v]=unit(p.x-a.x,p.z-a.z),[w,k]=unit(b.x-p.x,b.z-p.z);
    return unit(u+w,v+k);
  });
  if(points===arrival)dir[points.length-2]=dir.at(-1);else dir[1]=dir[0];
  if(points===arrival)dir[0]=unit(230,-83);
  const line=[];
  let dist=0;
  function add(x,z,id){
    const a=line.at(-1);
    if(a)dist+=Math.hypot(x-a.x,z-a.z);
    line.push({x,z,id,dist});
  }
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],d=Math.hypot(b.x-a.x,b.z-a.z);
    const [u,v]=dir[i-1],[w,k]=dir[i];
    const n=Math.ceil(Math.max(d/52,Math.sqrt(d*Math.hypot(u-w,v-k)/.65),d<500?d/14:1));
    for(let j=0;j<n;j++){
      const t=j/n,f=t*t*(3-2*t),g=d*t*(1-t);
      add(a.x+(b.x-a.x)*f+g*((1-t)*u-t*w),a.z+(b.z-a.z)*f+g*((1-t)*v-t*k),j?0:a.id);
    }
  }
  const last=points.at(-1);
  add(last.x,last.z,last.id);
  const anchors=line.filter(p=>p.id>0||!p.dist);
  let i=1;
  for(const [j,p] of line.entries()){
    if(p.dist>anchors[i].dist)i++;
    const a=anchors[i-1],b=anchors[i],low=a.id?levels[a.id]:railLevel(5260)-.46;
    const from=a.dist+(a.id===5?1450:95),to=b.dist-(b.id===5?1450:95);
    const t=Math.min(1,Math.max(0,(p.dist-from)/(to-from)));
    p.y=low+(levels[b.id]-low)*t*t*(3-2*t);
    const prev=line[j-1]||p,next=line[j+1]||p;
    [p.dx,p.dz]=unit(next.x-prev.x,next.z-prev.z);
    if(p.id>1)Object.assign(p,{label:names[p.id],kind:p.id===19?'capital':p.id===5?'junction':
      [3,8,10,15,17].includes(p.id)?'station':'halt'});
  }
  return line;
}
const inbound=sample(arrival),outbound=sample(departure);
const fork=departure[1],index=outbound.findIndex(p=>p.x===fork.x&&p.z===fork.z);
if(index<1)throw Error('Missing Stryj junction');
export const reversal=outbound[index].dist;
export const railwayStops=[...inbound,...outbound.slice(index)].filter(p=>p.id>1);
export const dniester=outbound.find(p=>p.id===-1);
for(const shift of [-78,78]){
  const dist=dniester.dist+shift,i=outbound.findIndex(p=>p.dist>dist);
  const a=outbound[i-1],b=outbound[i],t=(dist-a.dist)/(b.dist-a.dist);
  outbound.splice(i,0,{...a,id:0,dist,x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z),y:a.y+t*(b.y-a.y)});
}
const lwow=outbound.at(-1);
for(const d of [35,70,110,160,210,255,300]){
  outbound.push({...lwow,x:lwow.x+d*lwow.dx,z:lwow.z+d*lwow.dz,dist:lwow.dist+d,id:0});
}
export const railwayLines=[inbound,outbound.slice(index)];
export const railwayViews=railwayStops.map(s=>({
  x:s.x+16*s.dz,z:s.z-16*s.dx,yaw:Math.atan2(-s.dz,-s.dx),pitch:.095,
  label:s.label,slug:'rail-'+s.id,aliases:'railway station stacja przystanek dworzec Bahnhof kolej '+(s.id===19?'Lemberg Lviv Львів':s.id===2?'Neudorf':'')
}));
// Bounded corridor lookup. No search through 100 km of track per step.
const grid=new Map(),cell=v=>Math.floor(v/128),key=(a,b)=>a*4096+b;
for(const line of railwayLines)for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],u=b.x-a.x,v=b.z-a.z;
  const edge={a,b,u,v,inv:1/(u*u+v*v)};
  for(let x=cell(Math.min(a.x,b.x)-165);x<=cell(Math.max(a.x,b.x)+165);x++)
    for(let z=cell(Math.min(a.z,b.z)-165);z<=cell(Math.max(a.z,b.z)+165);z++){
      const k=key(x,z);
      if(!grid.has(k))grid.set(k,[]);
      grid.get(k).push(edge);
    }
}
export function railNear(x,z){
  if(z> -13050)return;
  const edges=grid.get(key(cell(x),cell(z)));
  if(!edges)return;
  let best=165**2,y;
  for(const {a,b,u,v,inv} of edges){
    const t=Math.min(1,Math.max(0,((x-a.x)*u+(z-a.z)*v)*inv));
    const d=(x-a.x-u*t)**2+(z-a.z-v*t)**2;
    if(d<best){best=d;y=a.y+t*(b.y-a.y)}
  }
  if(y!==undefined)return {d:Math.sqrt(best),y};
}
export function railWalk(x,z){
  const p=railNear(x,z);
  if(!p||p.d>95)return;
  if(Math.abs((x-dniester.x)*dniester.dx+(z-dniester.z)*dniester.dz)<78 && p.d>1.82)return false;
  return !railwayStops.some(s=>Math.abs(s.x-x)<40&&Math.abs(s.z-z)<40&&stationBlocked(s,x,z));
}
