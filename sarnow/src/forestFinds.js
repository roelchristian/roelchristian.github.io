// Local discoveries never enter the directory, search index or jump list.
// Each position is measured along a segment, then out past the verge.
import {forestRoads} from './valleyPlan.js';

function verge(road,segment,t,side,id,title,line,setback=2.4) {
  const [path,width]=forestRoads[road];
  const [x,z]=path[segment],[a,b]=path[segment+1];
  const length=Math.hypot(a-x,b-z),u=(a-x)/length,v=(b-z)/length;
  const offset=side*(width/2+setback);
  return {id,title,line,road,offset:Math.abs(offset),x:x+t*(a-x)-offset*v,z:z+t*(b-z)+offset*u,
    angle:Math.atan2(-side*v,-side*u)};
}
export const finds=[
  verge(0,2,.57,1,'bell','The wayside bell','The rope is new. The bell has no clapper.'),
  verge(1,4,.64,-1,'dial','The thirteenth hour','There are two twelves on the dial.'),
  verge(2,4,.15,1,'glass','The empty mirror','The frame is gilt on both sides.'),
  verge(3,1,.77,-1,'hive','The bee house','Only one of the seven doors is open.'),
  verge(4,1,.66,1,'urn','The stone peonies','Even the fallen petals are marble.'),
  verge(5,2,.31,-1,'key','The captive key','The key hangs on the wrong side of the lock.'),
  verge(0,1,.18,-1,'letter','The dead letter','Two red seals secure a single flap.'),
  verge(1,3,.06,1,'stirrups','The spare stirrup','Three stirrups hang from the same rail.'),
  verge(2,2,.74,-1,'stairs','The last landing','The stairs end at a door without a wall.'),
  verge(3,0,.87,1,'sand','The arrested hour','All the sand is still in the upper bulb.'),
  verge(4,0,.48,-1,'scales','The weighing','The feather outweighs the stone.'),
  verge(5,0,.74,1,'cage','The open cage','The door is open. A gold feather remains.'),
  verge(0,0,.67,1,'ledger','The blank ledger','The spectacles are folded over two blank pages.',63),
  verge(1,1,.7,-1,'prints','The red ascent','A trail of red footprints climbs the stone.',49),
  verge(2,0,.85,1,'theatre','The little theatre','Sun and moon share the same sky.',39),
  verge(3,0,.59,1,'pawns','The missing pawn','Seven white pawns await their eighth.',54)
];
export const revealAt=90,readAt=16;
// A central exclusion saves a scan per tree and collision probe.
const innerLimit=Math.min(...finds.map(f=>Math.max(Math.abs(f.x),Math.abs(f.z))));
export function nearby(x,z,radius=revealAt) {
  if(Math.max(Math.abs(x),Math.abs(z))<innerLimit-radius) return null;
  for(const f of finds) if((x-f.x)**2+(z-f.z)**2<=radius*radius) return f;
  return null;
}

export function discoveries(saved,onFind) {
  const seen=new Set(finds.filter(f=>Array.isArray(saved) && saved.includes(f.id)));
  let current,until=0;
  return {
    has:f=>seen.has(f),
    include(f) {
      if(!finds.includes(f) || seen.has(f)) return;
      seen.add(f);
      if(current) current={...current,count:seen.size};
    },
    snapshot:()=>Array.from(seen,f=>f.id),
    get count(){return seen.size;},
    visit(f,distance,now) {
      if(f!==current?.site) current=null;
      if(!f) return null;
      if(distance<=readAt) {
        if(!seen.has(f)) {
          seen.add(f);
          onFind?.(f);
        }
        current??={site:f,count:seen.size};
        until=now+6500;
      }
      return now<until?current:null;
    }
  };
}
