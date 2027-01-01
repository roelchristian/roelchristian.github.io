import {gateX,gateZ} from './parkGate.js';
import {nearRide} from './ridingRoutes.js';
import {bosquetClear} from './bosquetsPlan.js';
import {palmPlantingClear} from './glassPlan.js';
import {wingPlantingClear} from './e2Plan.js';
// Park groups in metres south and west. The two long arcs on the further
// bank leave the inlet and reed meadows open. The companion groups at
// the deer walk and the distant feeding ground are separate plantations.
import {hillDistance} from './hillPlan.js';
import {demesne} from './demesne.js';
import {parkBelts} from './parkPlanting.js';
import {inside} from './groundcover.js';
import {parkFixtures} from './parkAmenities.js';
import {ponyTurf} from './parkWalks.js';
import {eastBoundary} from './eastPark.js';
import {clearVista} from './parkroads.js';
import {canStand,shore,terrain,trees,views} from './estate.js';
import {roads,lodges,buildings,walls} from './grounds.js';
import {landLots,landFences,park} from './landPlan.js';
import {bank} from './waterways.js';
import {parkRoe} from './mammalHabitat.js';
import {estateTree} from './estateTrees.js';
import {randomStream,surface,TAU,tri,quad,tint} from './mesh.js';

export const groveGroups=[
  // The northern arm from the weir round to the feeder brook.
  [-321,424,37,19,.68,20,'wet'],[-283,466,46,24,.83,29,'wood'],
  [-234,554,50,25,.71,39,'wood'],[-192,578,34,16,.91,21,'wet'],
  [-163,626,45,18,1.02,24,'wood'],[-130,648,27,14,1.04,13,'wet'],
  // A higher, darker ridge behind the shallows with a break at the meadow.
  [15,774,59,25,-.41,39,'wood'],[68,717,42,25,-.25,32,'wood'],
  [117,682,47,25,-.65,34,'wood'],[152,636,38,17,-.2,25,'wet'],
  [232,633,54,22,-.46,35,'wood'],[277,579,40,16,-.23,19,'wet'],
  // Keep the summer-house's line to the palace and its western fan open.
  [158,149,27,13,.06,13,'oak'],[193,143,38,21,-.54,19,'wood'],
  [274,118,24,11,-.36,10,'oak'],[237,217,39,23,.7,22,'oak'],
  [304,241,48,25,-.19,30,'wood'],[321,141,39,20,-.94,24,'oak'],
  [325,1478,36,18,1.32,21,'oak'],[364,1508,43,17,.07,25,'wood'],
  [408,1478,42,19,-1.04,25,'oak'],[394,1416,30,14,.43,16,'wood'],
  // Low coppice near the mill. Keep the wheel, saw yard and leat clear.
  [-398,290,32,19,.94,16,'wet'],[-372,319,27,13,-.94,13,'wet'],
  [-383,173,43,16,-1.1,22,'oak'],[-347,121,35,15,.6,14,'wood'],
  [-282,154,28,14,-.33,14,'oak'],[-307,184,29,11,1.48,15,'oak'],
  [-314,-47,15,14,.26,9,'wood'],[-387,-168,36,15,.43,17,'wood'],
  // Evergreen backing to the gate lodges and the domestic yards.
  [-449,-62,19,10,-.26,10,'screen'],[-452,-9,23,13,.31,13,'screen'],
  [-360,-97,19,9,-.76,9,'oak'],[-240,-283,43,15,-.21,17,'wood'],
  [-105,-45,28,9,1.12,12,'screen'],[136,-136,12,5,-.4,3,'hornbeam'],
  // Broken groups above the gate. The open interval between the second
  // and third gives a long view over the ha-ha towards the north fields.
  [-356,-310,29,11,-.94,8,'wood'],[-300,-381,32,11,-.66,10,'oak'],
  [-120,-445,24,11,-.1,8,'wood'],[-66,-450,18,10,.08,5,'oak'],
  // Remnants of the old hedge, fruit trees and individual standards
  // left about the counting room. Keep its approach open to the curve.
  [-94,-315,21,9,.71,5,'oak'],[-69,-301,10,5,-.4,2,'fruit'],
  [-29,-301,13,6,-.28,3,'fruit'],[24,-340,10,6,-.42,2,'oak'],
  [-161,-327,5,5,0,1,'oak'],[107,-309,7,6,0,2,'oak'],
  // Two staggered ranks break the sight of the kilns from the drive.
  // The meadow below is kept clear for hay, up to the service lane.
  [51,-435,31,10,.22,9,'wood'],[100,-430,34,9,.21,13,'screen'],
  [136,-411,32,10,.23,12,'wood'],[169,-419,34,8,.23,13,'screen'],
  [199,-401,9,7,.28,3,'wood'],
  ...parkBelts
].map(([x,z,rx,rz,angle,count,kind])=>({x,z,rx,rz,angle,count,kind}));

const palettes={
  hornbeam:['hornbeam'],standard:['oak'],
  beech:['beech','beech','beech','hornbeam','oak'],
  alder:['alder','alder','alder','maple'],
  fruit:['apple','pear','apple'],
  oak:['oak','oak','lime','beech','hornbeam'],
  wood:['beech','oak','beech','hornbeam','fir','spruce'],
  wet:['alder','alder','cherry','alder','maple'],
  screen:['hornbeam','fir','hornbeam','lime','spruce']
};
const square=v=>v*v;
const lots=[...lodges,...landLots,...buildings.map(row=>row.slice(1))];
// Index short road sections by metre bounds once, retaining the actual
// width rather than excluding a whole group where a bridle path crosses.
export function reserve(eastern=false) {
  const limit=eastern?-485:-340;
  const stations=[...views.map(v=>[v.x,v.z]),...parkRoe.map(p=>[p.x,p.z])];
  const buckets=new Map(),cell=v=>Math.floor(v/24),id=(i,j)=>i*1024+j;
  function put(x,z,u,v,r) {
    if(Math.min(x,u)>565 || Math.max(x,u)<-780 || Math.min(z,v)>1550 || Math.max(z,v)<limit)return;
    const dx=u-x,dz=v-z,seg={x,z,dx,dz,inv:1/(dx*dx+dz*dz||1),r:r*r};
    for(let i=cell(Math.min(x,u)-r);i<=cell(Math.max(x,u)+r);i++)
      for(let j=cell(Math.min(z,v)-r);j<=cell(Math.max(z,v)+r);j++){
        const key=id(i,j);
        if(!buckets.has(key))buckets.set(key,[]);
        buckets.get(key).push(seg);
      }
  }
  if(eastern) for(let i=1;i<eastBoundary.length;i++)put(...eastBoundary[i-1],...eastBoundary[i],5);
  for(const [path,width] of roads)
    for(let i=1;i<path.length;i++)put(...path[i-1],...path[i],width/2+2.4);
  for(const {a,b} of demesne)if(a[0]>315 || a[0]<-400)put(...a,...b,4.5);
  for(const [a,b,c,d] of [...walls,...landFences])put(a,b,c,d,2.4);
  for(const {x,z} of parkFixtures)put(x,z,x,z,4.5);
  for(const [x,z] of trees)put(x,z,x,z,3.7);
  function clear(x,z){
    // Keep self-sown trees and their understorey behind the lodge fronts.
    // The planted avenue, frame oaks and kitchen gardens have their own survey.
    if(x>gateX-18 && x<gateX+12 && Math.abs(z-gateZ)<42)return false;
    if(nearRide(x,z,2.6))return false;
    if(x>0 && x<268 && z< -160 && z> -418)return false;
    if(!bosquetClear(x,z,4))return false;
    if(x> -293 && x< -199 && z> -96 && z<17)return false; // protect the forcing yard
    if(z< -225 && z> -375 && x> -30 && x<195 && inside(ponyTurf,x,z))return false;
    if(clearVista(x,z) || !wingPlantingClear(x,z) || !palmPlantingClear(x,z))return false;
    const near=buckets.get(id(cell(x),cell(z)));
    if(near)for(const seg of near){
      const a=x-seg.x,b=z-seg.z,t=Math.max(0,Math.min(1,(a*seg.dx+b*seg.dz)*seg.inv));
      if(square(a-t*seg.dx)+square(b-t*seg.dz)<seg.r)return false;
    }
    if(square(x-366)+square(z-1450)<24*24)return false;
    if((x>144 && x<166 && Math.abs(z-111)<7) || square(x-172)+square(z-111)<225)return false;
    if(x< -420 && z>125 && z<295)return false;
    if(x>87 && x<112 && z< -50 && z> -232)return false;
    if(x>275 && z<380 && hillDistance(x,z)<5)return false;
    if(Math.abs(x+51)<18 && Math.abs(z+316)<15)return false;
    if(lots.some(([a,b,w,d])=>Math.abs(x-a)<w/2+4 && Math.abs(z-b)<d/2+4))return false;
    if(stations.some(([a,b])=>square(x-a)+square(z-b)<25))return false;
    return (z<280 || shore(x,z)>3.5) && bank(x,z)>2.6 && canStand(x,z,true);
  }
  return {put,clear};
}

// A windthrow in the far beechwood. Follow the ground under the
// sagging bole, with open splinters and small patches of moss on top.
function fallen(x,z,a,clear,put){
  const c=Math.cos(a),s=Math.sin(a),line=[];
  for(let j=0;j<6;j++){
    const u=x+c*j,v=z+s*j;
    if(!clear(u,v))return false;
    const y=terrain(u,v),r=.27-.019*j;
    line.push(Array.from({length:7},(_,i)=>{
      const t=TAU*i/7,d=r*Math.sin(t),m=j===0?.37*Math.sin(7*t+2.2*i):0;
      return [u-s*d+c*m,y+.52*r+r*Math.cos(t),v+c*d+s*m];
    }));
  }
  surface(39);
  for(let j=0;j<5;j++){
    const u=x+j*c,v=z+j*s;
    put(u,v,u+c,v+s,2.1);
    trees.push([u+.5*c,v+.5*s,.67,'fixture']);
    for(let i=0;i<7;i++){
      const k=(i+1)%7;
      quad(line[j][i],line[j][k],line[j+1][k],line[j+1][i],
        tint(i===0&&j<4?0x657239:0x675338,.8+.12*Math.sin(i+4*j)));
      if(j===4)tri(line[5][i],line[5][k],[u+c,line[5][0][1]-.17,v+s],i%2?0x987451:0x846044);
    }
  }
  return true;
}

export function buildGroves(plantFirst){
  const {put,clear}=reserve(true);
  plantFirst?.({put,clear});
  plantGroups(groveGroups.slice(0,-parkBelts.length),put,clear,false);
  plantBelts({put,clear});
  return {put,clear};
}

export function plantBelts({put,clear}=reserve(true)){
  plantGroups(groveGroups.slice(-parkBelts.length),put,clear,true);
}

function plantGroups(groups,put,clear,extension){
  for(const {x,z,rx,rz,angle,count,kind} of groups){
    const random=randomStream(188201+x*971+z*71),c=Math.cos(angle),s=Math.sin(angle);
    const beechWood=x===15&&z===774,coppice=x===277&&z===579;
    let wantBole=beechWood;
    const choose=list=>list[Math.floor(random()*list.length)];
    // Sheltered standards towards the heart, smaller and more irregular
    // outliers at each end. Coppice grows in runs with openings between.
    for(let i=0,n=0;i<count*6 && n<count;i++){
      const a=random()*TAU,r=Math.sqrt(random())*(.96+.1*Math.cos(3*a)+.07*Math.sin(5*a));
      const u=rx*Math.cos(a)*r,v=rz*Math.sin(a)*r,X=x+c*u-s*v,Z=z+s*u+c*v;
      if(extension && !inside(park,X,Z))continue;
      if(!clear(X,Z))continue;
      if(wantBole&&fallen(X,Z,angle,clear,put)){wantBole=false;continue;}
      const species=beechWood?'beech':coppice?'hornbeam':choose(palettes[kind]);
      const mature=beechWood?26:coppice?11:kind==='fruit'?7:kind==='hornbeam'?13:kind==='wet'?16:kind==='screen'?14:
        kind==='beech'?25:kind==='alder'?22:23;
      const h=mature*(1.12-.37*r*r)*(.73+random()*.43);
      const w=h*(species==='oak'?.031:.021);
      trees.push([X,Z,w+.37]);
      put(X,Z,X,Z,beechWood?6.5:coppice?3.1:extension?Math.max(5,h*.43):4.4);
      estateTree(X,terrain(X,Z),Z,h,w,species);
      n++;
      if(extension){
        // Just the broken edge casts a skirt of low growth. Give the old
        // fruit hedge thorns, and the stream a much lower dogwood margin.
        if((kind==='fruit' || n%4===0) && r>.5){
          const a0=a+angle,p=X+Math.max(6,h*.46)*Math.cos(a0),q=Z+Math.max(6,h*.46)*Math.sin(a0);
          if(inside(park,p,q) && clear(p,q)){
            const stool=kind==='fruit'?'hawthorn':kind==='alder'?'dogwood':choose(['hazel','elder']);
            estateTree(p,terrain(p,q),q,1.3+1.1*random(),.044,stool);
          }
        }
        continue;
      }
      if(beechWood||kind==='fruit'||n%3!==0 || (r<.61 && kind!=='screen'))continue;
      const side=a+angle+.37;
      for(let k=-1;k<=1;k++){
        const b=side+.4*k,p=X+4.8*Math.cos(b),q=Z+4.8*Math.sin(b);
        if(!clear(p,q))continue;
        estateTree(p,terrain(p,q),q,1.4+random()*1.9,.047,kind==='wet'?'dogwood':choose(['elder','hazel','hawthorn']));
      }
    }
  }
  surface(0);
}
