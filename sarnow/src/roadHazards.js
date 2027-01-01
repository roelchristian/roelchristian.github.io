import {valleyRoads} from './valleyPlan.js';
import {holdingRoads} from './holdingRoads.js';
import {districtRoutes,districtBridges,nahujRoadStart} from './districtPlan.js';
import {medBridges} from './medWater.js';
import {hillBridges} from './belwederDrainage.js';
import {randomStream} from './mesh.js';
import {snowResistance} from './lakeIce.js';

// Only unmade lanes. Keep the metalled highways, streets, park roads
// and the whole approach out of the survey, including their crossings.
const lanes=[...valleyRoads.slice(2),...holdingRoads,...districtRoutes.slice(0,nahujRoadStart)]
  .filter(([,width])=>width>=3 && width<=5.5);
const bridges=[...medBridges,...hillBridges,...districtBridges.map(b=>[b.x,b.z])];
const cells=new Map();
const key=(i,j)=>i*65536+j;
function index(p) {
  for(let i=Math.floor((p.x-6)/64);i<=Math.floor((p.x+6)/64);i++)
    for(let j=Math.floor((p.z-6)/64);j<=Math.floor((p.z+6)/64);j++) {
      const k=key(i,j);
      if(!cells.has(k)) cells.set(k,[]);
      cells.get(k).push(p);
    }
}
// Measure along each road independently of the spacing of survey points.
// The weak spots persist through a change of weather or a return journey.
for(const [line,width] of lanes) {
  const [a,b]=line[0],random=randomStream(Math.imul(Math.round(a*10),73856093)^Math.round(b*10));
  let station=38+random()*85;
  for(let i=1;i<line.length;i++) {
    const [X,Z]=line[i-1],dx=line[i][0]-X,dz=line[i][1]-Z,len=Math.hypot(dx,dz);
    for(;station<len;station+=85+random()*175) {
      const u=dx/len,v=dz/len,x=X+station*u,z=Z+station*v;
      if(x>-710 && x<55 && z>-355 && z<10) continue;
      if(bridges.some(([A,B])=>(x-A)**2+(z-B)**2<32**2)) continue;
      if(lanes.some(([l])=>[l[0],l.at(-1)].some(([A,B])=>(x-A)**2+(z-B)**2<22**2))) continue;
      const side=(random()-.5)*width*.39;
      index({x:x-v*side,z:z+u*side,u,v,width,drift:random(),rut:random(),length:2.6+random()*2.2});
    }
    station-=len;
  }
}

export function roadWeather(w) {
  const snow=snowResistance(w);
  if(snow>.12) return Math.min(1,(snow-.12)/.64);
  return -(w?.sky?.[1]??0)*(.72+.28*(w?.wet??0));
}
function strength(p,weather) {
  return weather>0 ? weather*(.32+.68*p.drift) : -weather*(.29+.71*p.rut);
}
const length=(p,snow)=>snow?p.length:p.length*.45;
const radius=(p,snow)=>p.width*(snow?.46:.32);
export function obstruction(x,z,weather) {
  if(!weather) return 0;
  const sites=cells.get(key(Math.floor(x/64),Math.floor(z/64)));
  if(!sites) return 0;
  let worst=0;
  for(const p of sites) {
    const a=x-p.x,b=z-p.z;
    if(Math.abs(a)>6 || Math.abs(b)>6) continue;
    const d=((a*p.u+b*p.v)/length(p,weather>0))**2+((b*p.u-a*p.v)/radius(p,weather>0))**2;
    if(d<1) worst=Math.max(worst,strength(p,weather)*(1-d*d));
  }
  return worst;
}

// Share the existing streamed triangle pass in both renderers. Cache only
// the nearest few terrain profiles, independent of camera and weather.
export function roadPatches(terrain) {
  const profiles=new Map();
  let snow=false,current=[],last='',version=0;
  function update(camera,w) {
    const weather=roadWeather(w);
    snow=weather>0;
    const range=camera.scope?320:85,near=[];
    if(weather) {
      for(let i=Math.floor((camera.x-range)/64);i<=Math.floor((camera.x+range)/64);i++)
        for(let j=Math.floor((camera.z-range)/64);j<=Math.floor((camera.z+range)/64);j++) {
          const sites=cells.get(key(i,j));
          if(!sites) continue;
          for(const p of sites) {
            const d=(camera.x-p.x)**2+(camera.z-p.z)**2;
            if(d<range*range && !near.some(q=>q.p===p)) near.push({p,d});
          }
        }
    }
    current=near.sort((a,b)=>a.d-b.d).slice(0,8);
    let signature='';
    for(const item of current) {
      const {p,d}=item,n=camera.detailed && (d<900 || camera.scope)?18:10;
      const id=[p.x,p.z,snow,n].join(',');
      item.depth=Math.ceil(strength(p,weather)*64)/64;
      signature+=id+':'+item.depth+'|';
      if(!profiles.has(id)) {
        if(profiles.size>=16) profiles.delete(profiles.keys().next().value);
        const points=new Float64Array(3+6*n);
        function put(k,u,v) {
          const x=p.x+p.u*u-p.v*v,z=p.z+p.v*u+p.u*v;
          points[k]=x;points[k+1]=terrain(x,z);points[k+2]=z;
        }
        put(0,0,0);
        for(let i=0;i<n;i++) {
          const t=i*2*Math.PI/n,r=1+.075*Math.sin(5*t+p.x);
          const a=length(p,snow)*Math.cos(t)*r,b=radius(p,snow)*Math.sin(t)*r;
          put(3+i*6,a,b);put(6+i*6,a*.76,b*.76);
        }
        profiles.set(id,points);
      }
      item.points=profiles.get(id);
    }
    if(last!==signature) {last=signature;version++;}
    return current.length?version:0;
  }
  function paint(tri) {
    for(const {points:q,depth} of current) {
      const h=snow?.08+.78*depth:.035;
      const rim=snow?0xbacbd9:0x493627,centre=snow?0xe7eff4:0x687478;
      function face(a,b,c,colour) {
        const lift=k=>!k?h:k%6===3?.018:snow?h*.47:.052;
        tri(q[a],q[a+1]+lift(a),q[a+2],q[b],q[b+1]+lift(b),q[b+2],q[c],q[c+1]+lift(c),q[c+2],colour);
      }
      for(let i=3;i<q.length;i+=6) {
        const j=i+6<q.length?i+6:3;
        face(0,j+3,i+3,centre);
        face(i+3,j+3,j,rim);face(i+3,j,i,rim);
      }
    }
  }
  return {update,paint};
}
