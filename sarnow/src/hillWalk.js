import {rawLift as lift} from './eminence.js';
import {CASTLE,summitWalks} from './castlePlan.js';
import {spurWalks,bridgePoint,bridgeFrame,southernPromenade,woodlandWalk,BELWEDER,bridleway,hillFootpath,hillDistance} from './hillPlan.js';

const {x,z,yaw}=BELWEDER;
const [a,b]=bridleway[0],[u,v]=bridleway[2];
const d=Math.hypot(u-a,v-b);
const [fx,fz,dx,dz]=along(hillFootpath,5);
// Stand clear of the cart road so that road-following takes the uphill fork.
export const hillViews=[
  {label:'Belweder',slug:'belweder',aliases:'hill summit Aussichtspunkt Aussichtsplatz panorama observatory Castle Hill Zamczysko Stara Baszta Góra Zamkowa Schlossberg Sternwarte Obserwatorium watchtower ruins astronomical refractor 1805 viewpoint obelisk telescope brass 534',
    x:x+1.48*Math.sin(yaw)-.32*Math.cos(yaw),z:z-1.48*Math.cos(yaw)-.32*Math.sin(yaw),yaw,pitch:Math.atan2(28+lift(0,0)-BELWEDER.y-1.73,Math.hypot(x,z))},
  {label:'Bridleway',slug:'bridleway',aliases:'hill ascent ride climb trail',
    x:a+6*(u-a)/d,z:b+6*(v-b)/d,yaw:Math.atan2(u-a,b-v),pitch:.045},
  {label:'Hill footpath',slug:'footpath',aliases:'walk climb steps',
    x:fx,z:fz,yaw:Math.atan2(dx,-dz),pitch:.035}
];
export const hillRoads=[[bridleway,3.4],[hillFootpath,1.45],...summitWalks,...spurWalks.map(path=>[path,1.65]),[southernPromenade,2.25],[woodlandWalk,1.95]];

// The valley-wide road sheet is too coarse for a narrow woodland path.
// Use the spare channel of the forest mask with an independent local scale.
export const summitTurn=[x-7.5*Math.sin(yaw),z+7.5*Math.cos(yaw),6.6,4.7,yaw+Math.PI/2];
export const hillSheet={x:860,z:-230,span:1220};
// Only the north-west corner of the sheet is clear of paths. Reserve
// 224 pixels for the court, clear of the southern lime walk.
export const inset={x:CASTLE.x,z:CASTLE.z,span:64,side:224/1024};
export function hillMask(size,forest) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const g=canvas.getContext('2d',{willReadFrequently:true}),k=size/hillSheet.span;
  function draw(k,u,v) {
    g.setTransform(k,0,0,k,u,v);
    g.lineCap=g.lineJoin='round';
    for(const [points,width] of hillRoads) {
      g.lineWidth=width;
      g.beginPath();
      for(const p of points) g.lineTo(...p);
      g.stroke();
    }
    // The two tracks open onto one gravel turning place behind the stonework.
    g.beginPath();
    g.ellipse(...summitTurn,0,2*Math.PI);
    g.fill();
  }
  draw(k,size/2-hillSheet.x*k,size/2-hillSheet.z*k);
  const n=size*inset.side,r=n/inset.span;
  g.setTransform(1,0,0,1,0,0);
  g.beginPath();
  g.rect(0,size-n,n,n);
  g.clip();
  draw(r,n/2-inset.x*r,size-n/2-inset.z*r);
  const pixels=g.getImageData(0,0,size,size).data;
  canvas.width=0;
  const mask=new Uint8Array(size*size*(forest?2:1));
  for(let i=0;i<size*size;i++) {
    if(forest) mask[2*i]=forest[i];
    mask[forest?2*i+1:i]=pixels[i*4+3];
  }
  return mask;
}

// Short flights have level treads and one oak rail on the downhill side.
// The same stations locate the masonry, its walking plane and the rail.
export function along(line,d) {
  for(let i=1;i<line.length;i++) {
    const [a,b]=line[i-1],[x,z]=line[i],span=Math.hypot(x-a,z-b);
    if(d<=span || i===line.length-1) {
      const c=(x-a)/span,s=(z-b)/span;
      return [a+c*d,b+s*d,c,s];
    }
    d-=span;
  }
}
// Single flags and short unrailed repairs on rising pitches only.
// Fixed stations keep the stones in place across visits and detail levels.
export const flights=[
  [177,23,1],[210,27,1],[377,17,-1],[837,24,-1],
  [41,1,0],[135,2,0],[159,3,0],[235,1,0],[331,3,0],[358,1,0],
  [401,2,0],[462,1,0],[792,2,0],[867,3,0],[911,1,0],[939,2,0]
].map(([start,n,side])=>{
  const treads=Array.from({length:n},(_,i)=>along(hillFootpath,start+i*.49));
  const [x,z]=treads[n>>1];
  return {x,z,side,treads};
});
// Span the uninterrupted ditch from uncut turf to uncut turf. This same
// plane sets both the visible deck and the soles of a passing walker.
export function bridgeLevel(t,w,terrain) {
  const a=terrain(...bridgePoint(-1,w)),b=terrain(...bridgePoint(5.5,w));
  return a+(b-a)*(t+1)/6.5+.018;
}
export function treadLevel(x,z,c,s,terrain) {
  return terrain(x+.245*c,z+.245*s)+.017;
}
export function stairSurface(x,z,terrain) {
  if(x>353 && x<363 && z>35 && z<41) {
    const [t,w]=bridgeFrame(x,z);
    if(t>=-1 && t<=5.5 && Math.abs(w)<=1.4) return bridgeLevel(t,w,terrain);
  }
  if(x<390 || x>1045 || z< -390 || z> -20) return;
  for(const f of flights) {
    if(Math.abs(x-f.x)>9 || Math.abs(z-f.z)>9) continue;
    for(const [u,v,c,s] of f.treads) {
      const dx=x-u,dz=z-v;
      if(Math.abs(dx*c+dz*s)<.252 && Math.abs(dz*c-dx*s)<.77)
        return treadLevel(u,v,c,s,terrain);
    }
  }
}
export const railLines=[];
for(const {treads,side} of flights) {
  if(!side) continue;
  let end;
  for(let i=0;i<treads.length;i++) {
    if(i%3 && i!==treads.length-1) continue;
    const [x,z,c,s]=treads[i],p=[x-side*.92*s,z+side*.92*c];
    if(end) railLines.push([...end,...p]);
    end=p;
  }
}

// Exposed beds run along the cutting. Share each footprint with movement,
// including when the optional stone chips and herbs are out of range.
export const ledges=[];
function ledge(x,z,a,w,d,h) {
  if(hillDistance(x,z)<w+2.45) return;
  ledges.push({x,z,c:Math.cos(a),s:Math.sin(a),w,d,h});
}
for(const [line,stations] of [[hillFootpath,[84,139,167,231,340,408,515,612,696,801]],
  [bridleway,[326,541,683,837,985,1128,1422,1743,2090]]]) {
  for(const n of stations){
    const [a,b,c,s]=along(line,n),k=(n%3===0?-1:1)*(line===bridleway?6.1:4.9);
    ledge(a-s*k,b+c*k,Math.atan2(s,c),1.4+n%5*.2,.78+n%4*.09,.81+n%6*.16);
  }
}
// Set the named stones just beyond the forks on the ascending branch.
// Distances follow the surveyed centreline to the lip of the terrace,
// including the last shared stretch from the footpath to the turning place.
export const milestones=[];
const arrival=bridleway.at(-1);
function length(line) {
  let d=0;
  for(let i=1;i<line.length;i++)
    d+=Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);
  return d;
}
const terraceRun=Math.hypot(arrival[0]-x,arrival[1]-z)-2.34;
const join=bridleway.findIndex(([a,b])=>a===hillFootpath.at(-1)[0] && b===hillFootpath.at(-1)[1]);
function mark(line,stations,offset,tail) {
  const run=length(line)+tail;
  for(const [at,side,style] of stations) {
    const [a,b,c,s]=along(line,at);
    milestones.push({x:a-s*side*offset,z:b+c*side*offset,c,s,at,style,
      metres:10*Math.round((run-at)/10),ride:line===bridleway});
  }
}
mark(hillFootpath,[
  [10,1,'fork'],[69,1,'old'],[199,-1],[307,1,'old'],[407,1],
  [490,-1,'old'],[564,1,'fork'],[670,-1],[774,1,'old'],[883,-1],[968,1,'old']
],1.38,terraceRun+length(bridleway.slice(join)));
mark(bridleway,[
  [13,1,'fork'],[190,-1,'fork'],[323,1,'old'],[453,-1],[587,1,'fork'],
  [707,1,'old'],[773,-1,'fork'],[906,1],[1047,-1,'fork'],[1214,1,'old'],
  [1388,-1,'fork'],[1544,1,'fork'],[1660,-1,'old'],[1763,1,'fork'],
  [1906,1,'old'],[2050,1,'fork'],[2215,1,'fork'],[2335,-1,'old'],
  [2431,1,'fork'],[2563,-1]
],2.54,terraceRun);

// One small broad-phase box per site. Retain the footprints even when
// nearby stone facings and foliage are outside the detail budget.
export const ascentSites=[];
export function indexAscent(blocks,point,names) {
  if(!blocks.length)return;
  const rects=blocks.map(([x,z,w,d,a])=>({x,z,w:w/2,d:d/2,c:Math.cos(a),s:Math.sin(a)}));
  const xs=rects.map(r=>r.x),zs=rects.map(r=>r.z);
  const pad=1+Math.max(...rects.map(r=>Math.hypot(r.w,r.d)));
  ascentSites.push({rects,point,names,x0:Math.min(...xs)-pad,x1:Math.max(...xs)+pad,
    z0:Math.min(...zs)-pad,z1:Math.max(...zs)+pad});
}
export function blockedByRock(x,z,mounted) {
  if(x<300 || x>1190 || z< -406 || z>190) return false;
  const margin=mounted?.44:.19;
  for(const m of milestones) {
    if(Math.abs(x-m.x)>.8 || Math.abs(z-m.z)>.8) continue;
    if((x-m.x)**2+(z-m.z)**2<(.34+margin)**2)return true;
  }
  for(const site of ascentSites) {
    if(x<site.x0||x>site.x1||z<site.z0||z>site.z1)continue;
    for(const r of site.rects) {
      const u=x-r.x,v=z-r.z;
      if(Math.abs(u*r.c+v*r.s)<r.w+margin && Math.abs(v*r.c-u*r.s)<r.d+margin)return true;
    }
  }
  for(const r of ledges) {
    const a=x-r.x,b=z-r.z;
    if(Math.abs(a)>4 || Math.abs(b)>4) continue;
    const u=(a*r.c+b*r.s)/(r.w+margin),v=(b*r.c-a*r.s)/(r.d+margin);
    if(u*u+v*v<1) return true;
  }
  return false;
}

// Quiet overlooks on either side of the sighting table.
function lookout(u,v,targetX,targetZ,height) {
  const a=x+u*Math.cos(yaw)-v*Math.sin(yaw),b=z+u*Math.sin(yaw)+v*Math.cos(yaw);
  return {x:a,z:b,yaw:Math.atan2(targetX-a,b-targetZ),
    pitch:Math.atan2(height-BELWEDER.y-1.73,Math.hypot(targetX-a,targetZ-b))};
}
const [stepX,stepZ,stepU,stepV]=along(hillFootpath,178);
export const hillStops={
  'south-west-spur':lookout(0,6.1,1275,70,140),
  'hill-steps':{x:stepX,z:stepZ,yaw:Math.atan2(stepU,-stepV)+.43,pitch:.115},
  'lake-prospect':lookout(-1.82,-2.63,-91,436,4),
  'village-prospect':lookout(2.97,-1.49,-698,-96,6),
  'palace-prospect':lookout(-.83,-3.26,0,-10,28+lift(0,0)),
  'castle-walk':lookout(1.32,2.28,CASTLE.x+2,CASTLE.z-3,CASTLE.y+3.8),
  'belweder-approach':lookout(0,6.1,x,z,BELWEDER.y-.18)
};