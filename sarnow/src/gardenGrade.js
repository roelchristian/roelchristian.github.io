// West garden. The staked levels are heights above the water, whereas
// terrain and collision live beneath the estate-wide rise. Undo it once
// at the point of sampling, including on the tilted Seehaus shoulder.
import {lift} from './gradeField.js';

const clamp=t=>t<0?0:t>1?1:t;
function ease(t){return t<=0?0:t>=1?1:t*t*(3-2*t);}
const mix=(h,y,w)=>h+(y-h)*w;
const bank=(d,r,b)=>ease((b-d)/(b-r));

// Short sections, indexed once rather than walking every bend for each
// blade of grass. The centre, both verges and the plan share the survey.
const cells=new Map();
const key=(x,z)=>Math.floor(x/8)*128+Math.floor(z/8);
export function gradePromenade(line,from,to,reach=12){
  let run=0;
  const points=line.map(([x,z],i)=>{
    if(i)run+=Math.hypot(x-line[i-1][0],z-line[i-1][1]);
    return {x,z,s:run};
  });
  // Ease the head and foot, maintaining a gentle middle gradient.
  const end=Math.min(2,run*.04);
  for(const p of points){
    const a=Math.min(p.s,run-p.s);
    const t=(a<end?a*a/(2*end):a-end/2)/(run-end);
    p.h=mix(from,to,p.s<run/2?t:1-t);
  }
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],u=b.x-a.x,v=b.z-a.z;
    if(u*u+v*v<1e-8)continue;
    const q={a,u,v,k:1/(u*u+v*v),dh:b.h-a.h,r:reach};
    for(let j=Math.floor((Math.min(a.x,b.x)-reach)/8);j<=Math.floor((Math.max(a.x,b.x)+reach)/8);j++)
      for(let m=Math.floor((Math.min(a.z,b.z)-reach)/8);m<=Math.floor((Math.max(a.z,b.z)+reach)/8);m++){
        const id=j*128+m;
        if(!cells.has(id))cells.set(id,[]);
        cells.get(id).push(q);
      }
  }
}
function walks(x,z,h){
  const nearby=cells.get(key(x,z));
  if(!nearby)return h;
  let best=Infinity,level=h,sum=0,total=0,weight=0;
  for(let i=0;i<nearby.length;i++){
    const {a,u,v,k,dh,r}=nearby[i];
    const p=x-a.x,q=z-a.z,t=clamp((p*u+q*v)*k);
    const d2=(p-t*u)**2+(q-t*v)**2;
    if(d2>=r*r)continue;
    const y=a.h+dh*t;
    if(d2<best){best=d2;level=y;}
    // Blend the two sloping banks continuously inside a returning bend.
    const w=bank(Math.sqrt(d2),1.65,r);
    const f=w*w/(1+d2);
    sum+=y*f;total+=f;weight=Math.max(weight,w);
  }
  if(!total)return h;
  const target=mix(sum/total,level,bank(Math.sqrt(best),1.6,3.6));
  return mix(h,target,weight);
}

// Finished spot levels. The road and the two promenades share the
// crossing levels, so grading one bank never breaks the other.
import {northLawnWalk,southLawnWalk,northernCross,southernCross} from './lakeLawn.js';
import {inlandArc,hallSweep,southDrive,millLink,lakeCircuit,lakePromenade} from './parkroads.js';
function fit(line,stations,radius){
  let prev;
  for(const [x,z,h] of stations){
    const i=line.findIndex(([u,v])=>Math.abs(x-u)<.001&&Math.abs(z-v)<.001);
    if(i<0)throw Error('Missing lake lawn station '+x+','+z);
    if(prev&&i<=prev.i)throw Error("Reversed survey section");
    if(prev)gradePromenade(line.slice(prev.i+(line[prev.i][1]===177?2:0),i+1),prev.h,h,radius);
    prev={i,h};
  }
}
fit(northLawnWalk,[[-58,177,15.5],[...northernCross,11.95], [0,318/1.1,3.61]],12);
fit(southLawnWalk,[[58,177,15.5],[...southernCross,13.35],[0,318/1.1,3.61]],14);
fit(inlandArc,[[117,315,11.25],[110,278,13.65],[...southernCross,13.35],[0,222,13.65],
  [...northernCross,11.95],[-91,225,11.38],[-124,264,7.56],[-147,275,6.12]],11);
gradePromenade(millLink,11.86,11.38,8);
fit(lakeCircuit.slice(lakeCircuit.findLastIndex(([x,z])=>Math.hypot(x-110,z-251)<.001)),[[110,251,13.534],[94,237,12.54]],7);
fit(lakePromenade,[[0,318/1.1,3.61],[-58.1818181818,290,5.50],[-108.18181818,273.636363636,7.6],[-158.18181818,295.45454545,3.45]],6);
fit(hallSweep,[[-91,225,11.38],[-85,275,7.83],[-124,264,7.56]],8);
fit(southDrive,[[181,236,20.58],[155,265,17.67],[110,278,13.65]],9);

// Continuous Hermite profile. The steeper pitch belongs to the grass.
// Flatten the worn strip across the road and the shore junction.
const profile=[[179,15.5,0],[202,15.1,-.037],[218,13.85,-.08],
 [222,13.65,-.025],[226,13.42,-.095],[240,11.15,-.18],
 [255,8.35,-.19],[270,5.45,-.176],[286,3.61,0],[290,3.61,0],
 [312,1.53,-.095]];
function axis(z){
  for(let i=1;i<profile.length;i++){
    const [b,y,v]=profile[i];
    if(z>b)continue;
    const [a,x,u]=profile[i-1],d=b-a,t=(z-a)/d;
    return mix(x,y,ease(t))+d*t*(1-t)*(u*(1-t)-v*t);
  }
  return 1.53-.095*(z-312);
}
export function gardenGrade(x,z,base){
  const a=Math.abs(x);
  if(z<=179||z>=330||a>=193)return base;
  const rise=lift(x,z);
  let h=base+rise;
  const side=ease((a-30)/106), low=ease((z-255)/40);
  const reach=158-65*low-82*ease((z-290)/21);
  const w=bank(a,Math.max(4,reach-38),reach)*ease((313-z)/2);
  if(w){
    const y=axis(z);
    const ledge=x<0?7.7:19.6;
    const crown=mix(y,ledge,side*ease((z-179)/(x<0?29:20))*(1-low));
    h=mix(h,crown,w);
  }
  if(a<14&&z>289)h=mix(h,axis(z),bank(a,4,13)*ease((z-289)/2)*ease(313-z));
  h=walks(x,z,h);
  // Keep the centre of the mowing line true to the section outside the wheel tracks.
  if(a<24&&z<300)h=mix(h,axis(z),bank(a,0,24-22*ease((z-255)/30))*ease((300-z)/10)*ease((Math.abs(z-222)-1.9)/3));
  return h-rise;
}
