import {medRoads,medStops} from './medPlan.js';
// Preserve the original post-road chainage. Give each unordered pair of
// district stops a separate interval so the map, axles and driver can
// sample different journeys concurrently, including a parked carriage.
import {fieldTracks,fieldViews} from './bereznicaPlan.js';
import {districtRoutes,coachSites,nahujSites,nahujRoadStart,luzekRoadStart,luzekSites} from './districtPlan.js';
import {valleyRoads,southRoad,pondDrive} from './valleyPlan.js';
import {townRoads} from './drohobyczPlan.js';
// Retain the two Zbór streets and the pass, keeping hired carriages off
// the droves and the short working spur to the hayrack. The pond turn
// connects these roads to the palace without cutting across the park.
const cartRoad=southRoad.slice(southRoad.findIndex(([x,z])=>x===pondDrive[0][0]&&z===pondDrive[0][1]));
const coachRoads=[...districtRoutes.slice(0,nahujRoadStart+3),...medRoads,
  [cartRoad,4.2],...fieldTracks.slice(0,2)];
export const southernNames=['Nahujowice Wyżne','Słoboda',...fieldViews.map(v=>v.label),'Bereźnica'];
// Keep the railway and Medweża stop numbers stable across map revisions.
export const districtStops=[...coachSites,...medStops,...Object.values(luzekSites),
  nahujSites.wyzne,nahujSites.sloboda,...fieldViews.map(({x,z})=>[x,z]),fieldTracks[0][0][0]];
const sites=districtStops,stride=65536;
// Both the long drive and its spur rise through the forest. Use interior
// vertices only so through traffic on the Sambor road stays on dry footing.
const wooded=new Set([7,luzekRoadStart].flatMap(i=>districtRoutes[i][0].slice(1,-1)));
// Avoid scanning every road for each axle while a carriage is waiting.
const approaches=sites.map(p=>{
  const [line]=coachRoads.find(([path])=>path.some(a=>a[0]===p[0]&&a[1]===p[1]));
  const k=line.findIndex(a=>a[0]===p[0]&&a[1]===p[1]);
  const [x,z]=line[k-1]||p,[a,b]=line[k+1]||p,d=Math.hypot(a-x,b-z);
  return [(a-x)/d,(b-z)/d];
});
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const villageStops=sites.map((_,i)=>stride*(i+1));
const key=p=>p.map(x=>Math.round(x*100)).join('/');
const junctions=[districtRoutes[1][0].at(-1),districtRoutes[2][0].at(-1),
  townRoads[5][0][1],valleyRoads[3][0][0],valleyRoads[4][0][0]];
function network(spine,stops,connection){
  const nodes=new Map();
  function get(p){
    const id=key(p);
    if(!nodes.has(id))nodes.set(id,{p,edges:[]});
    return nodes.get(id);
  }
  function link(a,b,farm){
    const d=dist(a.p,b.p);
    if(d>.001){a.edges.push([b,d,farm]);b.edges.push([a,d,farm]);}
  }
  const main=spine.slice();
  // Split the post road exactly at each cross street or stopping place.
  for(const p of [...stops.slice(0,7),...junctions]){
    let best=Infinity,at=0;
    for(let i=1;i<main.length;i++){
      const a=main[i-1],b=main[i],gap=dist(p,a)+dist(p,b)-dist(a,b);
      if(gap<best){best=gap;at=i;}
    }
    main.splice(at,0,p);
  }
  for(const path of [main,connection,valleyRoads[3][0],valleyRoads[4][0],townRoads[5][0].slice(0,2),...coachRoads.map(r=>r[0])]){
    for(let i=1;i<path.length;i++) link(get(path[i-1]),get(path[i]),path===cartRoad);
  }
  // Only farm bookings take the estate cart road. Through carriages to
  // the Zbór stay on the established public approach by Staw Długi.
  const farmStops=new Set(stops.slice(-fieldViews.length-1));
  return function shortest(i,j){
    const farmTrip=farmStops.has(stops[i])||farmStops.has(stops[j]);
    const start=get(stops[i]),end=get(stops[j]),pending=new Set([start]),cost=new Map([[start,0]]),prev=new Map();
    while(pending.size){
      let a;
      for(const n of pending)if(!a||cost.get(n)<cost.get(a))a=n;
      if(a===end)break;
      pending.delete(a);
      for(const [b,length,farm] of a.edges){
        if(farm&&!farmTrip)continue;
        const d=cost.get(a)+length;
        if(d>=(cost.get(b)??Infinity))continue;
        prev.set(b,a);cost.set(b,d);pending.add(b);
      }
    }
    if(!cost.has(end))throw Error('Disconnected coach road '+i+'–'+j);
    const path=[];
    for(let n=end;n;n=prev.get(n))path.push(n.p);
    return path.reverse();
  };
}
export function measureCoach(path,base,stops,turns=junctions){
  const points=[],s=[],halts=[];
  function add(p){
    const d=points.length?dist(points.at(-1),p):0;
    if(points.length&&d<.001)return;
    s.push((s.at(-1)??base)+d);points.push(p);
  }
  // The main carriage line already rounds its bends. Where the coach
  // leaves that line, keep the surveyed junction and replace just the
  // last few metres of the old bend with the tangent of the new turn.
  const pin=p=>stops.findIndex(q=>dist(q,p)<.01);
  // A round trip may cross the same junction twice. Trim only the
  // contiguous approaches to the turn, leaving the through pass intact.
  const trim=new Set();
  for(let i=0;i<path.length;i++) if(turns.includes(path[i])){
    for(const step of [-1,1]){
      for(let j=i+step;j>=0&&j<path.length;j+=step){
        if(dist(path[i],path[j])>=9||turns.includes(path[j])||pin(path[j])!==-1)break;
        trim.add(j);
      }
    }
  }
  const route=path.filter((_,i)=>!trim.has(i));
  // The branch can be taken from either end of the drive. Record the
  // actual extent travelled, including the short chord at each junction.
  const first=route.findIndex(p=>wooded.has(p));
  const woodland=first<0?null:[];
  const entry=route[first-1],exit=woodland?route[route.findLastIndex(p=>wooded.has(p))+1]:null;
  function mark(p,index){
    if(index!==-1)halts.push({s:s.at(-1),index});
    if(woodland&&(p===entry||p===exit))woodland.push(s.at(-1));
  }
  for(let i=0;i<route.length;i++){
    const a=route[i-1],p=route[i],b=route[i+1],index=pin(p);
    if(!a||!b){
      add(p);mark(p,index);continue;
    }
    const l=dist(a,p),r=dist(p,b),u=(a[0]-p[0])/l,v=(a[1]-p[1])/l,w=(b[0]-p[0])/r,h=(b[1]-p[1])/r;
    const angle=Math.atan2(v*w-u*h,-u*w-v*h);
    if(Math.abs(angle)<.04){
      add(p);mark(p,index);
      continue;
    }
    // A tangent arc keeps the axle speed constant. At the midpoint
    // its distance from the nearer centreline is R (1 - cos(theta/2)).
    // At a through halt use that point for alighting. Origins and final
    // destinations still coincide exactly with the surveyed stopping pin.
    const tangent=Math.tan(Math.abs(angle)/2);
    const radius=Math.min(20,.47*Math.min(l,r)/tangent,1.32/(1-Math.cos(angle/2)));
    const run=radius*tangent,side=Math.sign(angle)*radius;
    const n=2*Math.ceil(radius*Math.abs(angle));
    for(let k=0;k<=n;k++){
      const t=k*angle/n,back=run-side*Math.sin(t),offset=side*(1-Math.cos(t));
      add([p[0]+back*u+offset*v,p[1]+back*v-offset*u]);
      if(k===n/2)mark(p,index);
    }
  }
  function sample(d){
    if(d<=base)return points[0];
    if(d>=s.at(-1))return points.at(-1);
    let i=0,j=s.length-1;
    while(j-i>1){const k=(i+j)>>1;if(s[k]>d)j=k;else i=k;}
    const f=(d-s[i])/(s[j]-s[i]);
    return [points[i][0]*(1-f)+points[j][0]*f,points[i][1]*(1-f)+points[j][1]*f];
  }
  return {sample,halts,end:s.at(-1),woodland,estimatedBytes:points.length*160+halts.length*96+1024};
}
export function districtCoach(spine,stops,boarding,pondConnection){
  const trips=new Map();
  // A parked carriage can outlive the planner preview that created it.
  // Recover older routes from the encoded pair if the cache has rotated.
  let shortest,turns,bytes=0;
  const baseId=sites.length+1;
  function lookup(id){
    if(trips.has(id))return trips.get(id);
    // One slot per unordered pair. The old square addressing would
    // run into the lake circuit at the next expansion of the network.
    const pair=id-baseId;
    if(pair<0)return;
    const j=Math.floor((1+Math.sqrt(1+8*pair))/2),i=pair-j*(j-1)/2;
    if(i<0||j<7||j<=i||j>=stops.length)return;
    if(!shortest){
      const connection=pondConnection();
      shortest=network(spine,stops,connection.path);
      turns=[...junctions,...connection.turns];
    }
    const route=measureCoach(shortest(i,j),id*stride,stops,turns);
    while(trips.size && (trips.size>=8 || bytes+route.estimatedBytes>4*1024*1024)){
      const oldest=trips.keys().next().value;
      bytes-=trips.get(oldest).estimatedBytes;
      trips.delete(oldest);
    }
    if(route.estimatedBytes<=4*1024*1024){
      trips.set(id,route);
      bytes+=route.estimatedBytes;
    }
    return route;
  }
  function span(a,b){
    if(a===b||Math.max(a,b)<7)return [boarding[a],boarding[b]];
    const i=Math.min(a,b),j=Math.max(a,b),id=baseId+j*(j-1)/2+i,base=id*stride;
    const end=lookup(id).end;
    return a===i?[base,end]:[end,base];
  }
  const trip=s=>lookup(Math.floor((s+128)/stride));
  function sample(s){
    const t=trip(s);
    if(t)return t.sample(s);
    const i=Math.round(s/stride)-1,p=sites[i],[dx,dz]=approaches[i],offset=s-villageStops[i];
    return [p[0]+dx*offset,p[1]+dz*offset];
  }
  return {span,sample,trip};
}
