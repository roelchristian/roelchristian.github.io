// Set out a longitudinal section once, before building the ground mesh.
// Only the road bed and its banks are graded. The centreline still decides
// the position of the gravel, planting clearances, map and riding guide.
import {lakeCircuit,millRoad,timberApproach,southLane} from './parkroads.js';
import {southRoad,timberRoad,fieldLane} from './valleyPlan.js';
import {outRoads,outCentres} from './outfarmPlan.js';

const cells=new Map();
const key=(x,z)=>Math.floor(x/32)*256+Math.floor(z/32);
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
function grade(line,radius,limit,survey,margin,yard) {
  const closed=line===lakeCircuit;
  const stations=[];
  let length=0;
  for(let i=1;i<line.length;i++) {
    const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z;
    const span=Math.hypot(dx,dz),n=Math.ceil(span/5);
    for(let j=0;j<n;j++) {
      const a=x+dx*j/n,b=z+dz*j/n;
      stations.push({x:a,z:b,s:length+span*j/n,h:survey(a,b)});
    }
    length+=span;
  }
  const [x,z]=line.at(-1);
  stations.push({x,z,s:length,h:survey(x,z)});
  // The upper and lower envelopes of a constant limiting grade split
  // the earthworks between cut and fill. Round off crests over 40 m.
  // Two sweeps suffice on an open road. On the circuit carry the
  // limits past the join and smooth the first and last station together.
  for(const p of stations) p.low=p.high=p.h;
  for(const dir of [1,-1]) {
    for(let pass=0;pass<=(closed?1:0);pass++) {
      if(closed) {
        const a=stations[0],b=stations.at(-1);
        a.low=b.low=Math.min(a.low,b.low);
        a.high=b.high=Math.max(a.high,b.high);
      }
      for(let i=1;i<stations.length;i++) {
        const j=dir>0?i:stations.length-1-i,p=stations[j],q=stations[j-dir];
        const rise=limit*Math.abs(q.s-p.s);
        p.low=Math.min(p.low,q.low+rise);
        p.high=Math.max(p.high,q.high-rise);
      }
    }
  }
  const count=stations.length-1;
  if(length<40) return;
  for(let i=0;i<=count;i++) {
    const p=stations[i];
    let sum=0,total=0;
    for(const dir of [-1,1]) {
      for(let j=dir<0?i:i+1;;j+=dir) {
        if(!closed && (j<0 || j>count)) break;
        const sample=stations[j]??stations[(j+count)%count];
        const d=Math.abs(sample.s-p.s),w=20-(closed?Math.min(d,length-d):d);
        if(w<=0) break;
        sum+=(sample.low+sample.high)*.5*w;total+=w;
      }
    }
    // Retain the original abutments, stream beds and junctions.
    const water=margin(p.x,p.z);
    p.weight=ease((water-7)/(closed?7:16))*(closed?1:ease(Math.min(p.s,length-p.s)/32));
    p.bank=Math.min(14,Math.max(4,water-radius-3));
    p.y=sum/total;
  }
  for(let i=1;i<stations.length;i++) {
    const a=stations[i-1],b=stations[i],dx=b.x-a.x,dz=b.z-a.z;
    if((!a.weight && !b.weight) || dx*dx+dz*dz<1e-8) continue;
    const r=radius+14;
    const seg={a,b,dx,dz,radius,yard,k:1/(dx*dx+dz*dz)};
    for(let u=Math.floor((Math.min(a.x,b.x)-r)/32);u<=Math.floor((Math.max(a.x,b.x)+r)/32);u++)
      for(let v=Math.floor((Math.min(a.z,b.z)-r)/32);v<=Math.floor((Math.max(a.z,b.z)+r)/32);v++) {
        const id=u*256+v;
        if(!cells.has(id)) cells.set(id,[]);
        cells.get(id).push(seg);
      }
  }
}
export function setGrades(survey,margin) {
  cells.clear();
  grade(lakeCircuit,1.35,.105,survey,margin);
  grade(millRoad,2.3,.085,survey,margin);
  const timberEnd=timberRoad.findIndex(([,z])=>z>975);
  grade([...timberApproach.slice().reverse(),...timberRoad.slice(1,timberEnd)],2.8,.083,survey,margin);
  grade([...southLane,...southRoad.slice(1,southRoad.findIndex(([x])=>x>550))],2.2,.093,survey,margin);
  grade(fieldLane,2,.083,survey,margin);
  for(const i of [1,2,5]) grade(outRoads[i][0],2.1,.09,survey,margin,outCentres[i]);
}

export function roadGrade(x,z,h) {
  const cell=cells.get(key(x,z));
  if(!cell) return h;
  let best=Infinity,level,weight,farm;
  for(const {a,b,dx,dz,k,radius,yard} of cell) {
    const u=x-a.x,v=z-a.z,t=Math.min(1,Math.max(0,(u*dx+v*dz)*k));
    const d=(u-t*dx)**2+(v-t*dz)**2;
    if(d>=best || d>=(radius+14)**2) continue;
    best=d;farm=yard;
    level=a.y+(b.y-a.y)*t;
    weight=(a.weight+(b.weight-a.weight)*t)*(1-ease((Math.sqrt(d)-radius)/(a.bank+(b.bank-a.bank)*t)));
  }
  if(best===Infinity) return h;
  if(farm) {
    const gap=Math.max(Math.abs(x-farm[0])-56,Math.abs(z-farm[1])-77);
    weight*=ease(gap/16);
  }
  return h+(level-h)*weight;
}
