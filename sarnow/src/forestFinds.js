// Local discoveries never enter the directory, search index or jump list.
// Each position is measured along a segment, then out past the verge.
import {forestRoads} from './valleyPlan.js';

function verge(road,segment,t,side,id,title,line) {
  const [path,width]=forestRoads[road];
  const [x,z]=path[segment],[a,b]=path[segment+1];
  const length=Math.hypot(a-x,b-z),u=(a-x)/length,v=(b-z)/length;
  const offset=side*(width/2+2.4);
  return {id,title,line,x:x+t*(a-x)-offset*v,z:z+t*(b-z)+offset*u,
    angle:Math.atan2(-side*v,-side*u)};
}
export const finds=[
  verge(0,2,.57,1,'bell','The wayside bell','The rope is new. The bell has no clapper.'),
  verge(1,4,.64,-1,'dial','The thirteenth hour','There are two twelves on the dial.'),
  verge(2,4,.15,1,'glass','The empty mirror','The frame is gilt on both sides.'),
  verge(3,1,.77,-1,'hive','The bee house','Only one of the seven doors is open.'),
  verge(4,1,.66,1,'urn','The stone peonies','Even the fallen petals are marble.'),
  verge(5,2,.31,-1,'key','The captive key','The key hangs on the wrong side of the lock.')
];
export const revealAt=90,readAt=16;
export function nearby(x,z,radius=revealAt) {
  if(Math.max(Math.abs(x),Math.abs(z))<2100) return null;
  for(const f of finds) if((x-f.x)**2+(z-f.z)**2<=radius*radius) return f;
  return null;
}

export function discoveries(saved) {
  const seen=new Set(finds.filter(f=>Array.isArray(saved) && saved.includes(f.id)));
  let current,until=0;
  return {
    snapshot:()=>Array.from(seen,f=>f.id),
    get count(){return seen.size;},
    visit(f,distance,now) {
      if(f!==current?.site) current=null;
      if(!f) return null;
      if(distance<=readAt) {
        seen.add(f);
        current??={site:f,count:seen.size};
        until=now+6500;
      }
      return now<until?current:null;
    }
  };
}
