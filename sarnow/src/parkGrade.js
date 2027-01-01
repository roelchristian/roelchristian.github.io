import {westRoads,westCoach,westLane,westRide,westWalks,ravineApproach} from './westRoutes.js';
import {ravineBridge} from './westBridge.js';
import {highRide,lakeRide as woodlandRide} from './landPlan.js';
import {outRoads,bereznicaTracks} from './outfarmPlan.js';
import {timberApproach} from './parkroads.js';
import {hillDistance} from './hillPlan.js';
import {lakeFootBanks} from './lakeFoot.js';
import {brookWalks,footBridge} from './erlenBrookPlan.js';
import {inletPaths} from './inletWalk.js';
import {rideTurf} from './lakeRide.js';
import {hallSweep,contourRound,gardenRounds,northernTrails} from './parkroads.js';
// Finished sections are in metres above the lake. The terrace lift is
// already in the renderer and carriage camera, so take it out exactly once.
import {seeSite} from './seeWalk.js';
import {lift} from './gradeField.js';
import {courtGateZ,courtGrade} from './palaceThresholds.js';
import {towerWalks} from './towerWalkPlan.js';
import {pleasureCircuit,orchardLink,lakeCircuit,lakeCoach,woodlandPromenades,lowerWalk,limeDrive,inlandArc,terraceLinks,grottoWalk,southWalk,southCrossing,northDrive,southDrive,millRoad,millLink,guestHalt,guestSweep,erlenSweep,prospectSweep} from './parkroads.js';
import {arrivalBend,eastDrive,northEastDrive,northWoodDrive} from './eastPark.js';
import {roads,seeBranch,stableApproach} from './grounds.js';
import {outerWalks,highSeat,woodSeat,highWalk,woodReturn,fruitWalk,meadowWalk,alderLink,exedraWalk,returnSweep,ponyRide} from './parkWalks.js';

const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const cell=(x,z)=>Math.floor(x/16)*256+Math.floor(z/16);
const grid=new Map();
const pavilionBank=woodlandPromenades[1].slice();
const westernLines=new Set([ravineApproach,...westRoads.map(([line])=>line)]);
const pathLines=new Set(northernTrails.map(([line])=>line));
// Broad, irregular lobes fade to zero with a horizontal tangent. Keep
// the fen, old fruit trees, farm entrances and the two long views clear.
function swell(x,z,a,b,rx,rz){
  const t=1-((x-a)/rx)**2-((z-b)/rz)**2;
  return t>0?t*t:0;
}
// World elevations on the 181 m axis. The first and last 25 m ease
// quadratically into the level head and court. Include the lime walks,
// tapering the side banks before the approach to the stable clock.
function limeRise(x,z,h){
  const d=courtGateZ-z,side=Math.abs(x);
  if(d<=0 || d>=239 || side>=50)return h;
  const drop=d<25?d*d/50:d<=156?d-12.5:d<181?156-(181-d)**2/50:156;
  // Shallow turf grips outside the gravel, rising gently to the inner trees.
  const grip=.067*ease((side-3.5)/1.6)*ease((8-side)/2.9);
  const rise=.045*ease((side-8)/5)*ease((17-side)/4);
  const cross=(.014*Math.min(side,3.5)+grip-rise)*ease(d/12)*ease((181-d)/12);
  const y=courtGrade+lift(0,courtGateZ)-4.5*drop/156-cross;
  const width=25-12*ease((d-181)/24);
  const bank=width+(x>0?17:25);
  return h+(y-lift(x,z)-h)*ease((bank-side)/(bank-width))*ease((239-d)/46);
}
function meadow(x,z,h){
  // A shallow swale below the lodge pasture, a dry oak knoll and two
  // uneven shoulders round the glade. Leave the formal rise untouched.
  if(x< -290){
    if(z<0)h+=.53*swell(x,z,-366,-298,62,63)-.36*swell(x,z,-419,-164,55,58);
    else if(z>495)h+=.62*swell(x,z,-557,746,59,74)-.28*swell(x,z,-559,611,51,55);
    else h-=.23*swell(x,z,-365,128,49,52);
  }
  if(z< -253 && z> -431){
    return h+.68*swell(x,z,-206,-309,68,49)
      +.47*swell(x,z,36,-336,51,45)
      +.127*swell(x,z,88,-276,21,23)
      -.32*swell(x,z,116,-304,55,43)
      +.55*swell(x,z,120,-399,74,31);
  }
  // Draw the southern contour back into the meadow before the cove.
  if(z>668 && z<770 && x>221 && x<325)
    h-=.85*swell(x,z,273,718,51,49);
  if(z>707 && x> -121 && x<390){
    return h-.86*swell(x,z,193,898,102,59)
      +1.12*swell(x,z,45,923,101,63)
      +.92*swell(x,z,-64,853,53,50)
      +.85*swell(x,z,-65,796,45,43)
      -.98*swell(x,z,65,761,39,25)
      +1.3*swell(x,z,309,787,76,51);
  }
  // Bed the six stone treads below their upper noses.
  if(z>627 && z<633 && Math.abs(x-190)<1.6)
    h-=.12*ease((1.6-Math.abs(x-190))/.72)*ease((z-627)/.76)*ease((632.67-z)/.58);
  if(z>625 && z<638 && x>169 && x<193){
    const edge=((x-181)/11)**2+((z-631)/6)**2;
    return h+(1.35+.018*(z-631)-h)*ease((1-edge)/.91)*ease((633-z)/2);
  }
  return h;
}

// Limit the uphill and downhill envelopes independently. The midpoint
// balances excavation and fill. Hold shared junctions at their surveyed
// levels and round the changes of gradient with a short binomial filter.
function form(line,width,bank,grade,at,from=0,to=Infinity,fade=8,crown=.017,farm=false){
  const points=[];
  let run=0;
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],u=line[i][0]-x,v=line[i][1]-z;
    const d=Math.hypot(u,v),n=Math.ceil(d/4);
    for(let j=0;j<n;j++){
      const s=run+d*j/n;
      if(s>=from && s<to)points.push({x:x+u*j/n,z:z+v*j/n,s});
    }
    run+=d;
  }
  if(run<=to)points.push({x:line.at(-1)[0],z:line.at(-1)[1],s:run});
  const a=points[0],b=points.at(-1);
  for(const p of points){
    p.y=at(p.x,p.z);
    // Fit the mill lane through the same saddle as the north drive.
    if(line===millRoad)p.y=Math.min(p.y,9.75+.077*Math.abs(13-p.s));
    p.lo=p.hi=p.y;
    p.weight=fade===0?1:ease(Math.min(p.s-a.s,b.s-p.s)/fade);
    // Carry the descending high path unchanged through the grass fork.
    if(line===woodReturn)p.weight*=ease((b.s-p.s-4)/46);
  }
  for(const dir of [1,-1]){
    for(let i=1;i<points.length;i++){
      const j=dir>0?i:points.length-1-i,p=points[j],q=points[j-dir];
      const rise=grade*Math.abs(q.s-p.s);
      p.lo=Math.min(p.lo,q.lo+rise);
      p.hi=Math.max(p.hi,q.hi-rise);
    }
  }
  // On a short tie between fixed levels the mean grade is unavoidable.
  // Avoid any residual step at the lower end when the two envelopes meet.
  if(westernLines.has(line)||lakeCoach.includes(line)||rideTurf.has(line)||width===2.45)
    grade=Math.max(grade,Math.abs(b.y-a.y)/(b.s-a.s));
  for(const p of points){
    const da=(p.s-a.s)*grade,db=(b.s-p.s)*grade;
    p.h=Math.max(a.y-da,b.y-db,Math.min(a.y+da,b.y+db,(p.lo+p.hi)/2));
  }
  // Pin the intermediate crossings to the previously graded drive.
  // The timber lane also meets the level apron outside the forester’s house.
  if(line===westRide||line===westWalks[4]||line===westLane||line===westWalks[3]){
    const [u,v,target]=line===westRide?[-92,1402]:line===westWalks[4]?[42,1463]:
      line===westLane?[-274,1415,54]:[178,1545,62.4];
    const tie=points.find(p=>Math.abs(p.x-u)<.01&&Math.abs(p.z-v)<.01);
    const y=target??tie.y;
    for(const p of points){
      const limit=grade*Math.max(0,Math.abs(tie.s-p.s)-(target===undefined?5:0));
      p.h=Math.max(y-limit,Math.min(y+limit,p.h));
    }
  }
  // Let walkers reach level gravel before turning along the lake.
  if(line===grottoWalk)for(const p of points)
    p.h=Math.min(p.h,b.y+.094*Math.max(0,b.s-p.s-2));
  // Fit the axial and oblique seats to a gently graded shoulder. The
  // path runs behind the two benches, three metres uphill of the seats.
  if(line===highWalk){
    const behind=([x,z])=>points.reduce((a,b)=>
      Math.hypot(a.x-x,a.z-z-3)<Math.hypot(b.x-x,b.z-z-3)?a:b);
    const first=behind(highSeat),second=behind(woodSeat);
    const fork=behind([45.3,736.5]),cove=behind([273,715]);
    for(const p of points){
      p.h=Math.max(p.h,19.52-grade*Math.abs(p.s-first.s),
        9.46-grade*Math.abs(p.s-fork.s),cove.y+.03-grade*Math.abs(p.s-cove.s));
      p.h=Math.min(p.h,24.69+grade*Math.abs(p.s-second.s));
      // Ease the last twelve metres into the existing shore road.
      p.h=Math.min(p.h,b.y+.071*Math.min(12,b.s-p.s)+grade*Math.max(0,b.s-p.s-12));
    }
  }
  for(let pass=0;pass<5;pass++){
    let prev=a.h;
    for(let i=1;i<points.length-1;i++){
      const p=points[i],q=points[i+1],d=p.s-points[i-1].s;
      const next=(p.h+prev+(q.h-prev)*d/(q.s-points[i-1].s))/2;
      prev=p.h;p.h=next;
    }
  }
  // A shared endpoint already has the exact road level. A second fade
  // would reinstate the underlying bank at the ends of the new paths.
  if(westernLines.has(line)||outerWalks.some(([walk])=>line===walk) || line===southDrive || gardenRounds.includes(line) || line===hallSweep)
    for(const p of points)if(line!==southDrive || b.s-p.s<12)p.weight=1;
  // A single tangent joins the downhill edge of the carriageway to
  // the shore path. Keep the turn out of the formal avenue level.
  if(line===southWalk){
    const crossing=points.find(p=>Math.hypot(p.x-southCrossing[0],p.z-southCrossing[1])<.01);
    for(const p of points) {
      // The upper end meets the 15.5 m terrace at the end of its lawn.
      // Keep the approach on the same grade as the crossing, without
      // borrowing the elevation of the old shoulder under the garden.
      if(p.s<=crossing.s){
        p.h=15.5+(crossing.y-15.5)*p.s/crossing.s;
        p.weight=1;
      }else{
        const fraction=(p.s-crossing.s)/(b.s-crossing.s);
        p.h=b.y+(crossing.y-b.y)*(1-fraction);
      }
    }
  }
  // Join each last tread to the carriage halt at an even gradient.
  // Relieve the bank clear of the wheel tracks.
  const terrace=terraceLinks.indexOf(line);
  if(terrace>=0){
    const level=towerWalks[terrace].flights.at(-1).lower;
    for(const p of points){
      p.h=level+(b.y-level)*p.s/b.s;
      p.weight=ease((b.s-p.s)/3);
    }
  }
  // Hold the dismount point on the porch datum. The return lane climbs
  // to the through drive, while the footpath stays on the lower shelf.
  if(line===guestSweep || line===exedraWalk || line===alderLink){
    const level=seeSite.floor-.81;
    if(line===guestSweep){
      const stop=points.reduce((p,q)=>Math.abs(q.x-guestHalt[0])<Math.abs(p.x-guestHalt[0])?q:p);
      for(const p of points){
        const t=p.s-stop.s;
        p.h=level+(t<0?(level-a.y)/stop.s:(b.y-level)/(b.s-stop.s))*t;
        p.weight=ease(Math.min(p.s,b.s-p.s)/3);
      }
    }else if(line===exedraWalk){
      for(const p of points){
        p.h=level+(b.y-level)*ease((p.s-17)/(b.s-17));
        p.weight=ease(Math.min(p.s,b.s-p.s)/2);
      }
    }else{
      for(const p of points)p.h=a.y+(level-a.y)*Math.min(1,p.s/23);
    }
  }
  // Ease the fall from the stable fork. The two carriage tracks
  // share the same platform until their wheelways separate.
  if(line===returnSweep){
    const ramp=10;
    for(const p of points){
      const d=p.s;
      const run=d<ramp?d*d/(2*ramp):d>b.s-ramp?b.s-ramp-(b.s-d)**2/(2*ramp):d-ramp/2;
      p.h=a.y+(b.y-a.y)*run/(b.s-ramp);
      p.weight=ease((b.s-d)/8);
    }
  }
  const radius=width/2;
  for(let i=1;i<points.length;i++){
    const p=points[i-1],q=points[i],u=q.x-p.x,v=q.z-p.z;
    if(u*u+v*v<1e-8)continue;
    const seg={p,q,u,v,k:1/(u*u+v*v)};
    const r=radius+(line===seeBranch&&(p.z<60||p.x> -187)?14:bank);
    for(let x=Math.floor((Math.min(p.x,q.x)-r)/16);x<=Math.floor((Math.max(p.x,q.x)+r)/16);x++)
      for(let z=Math.floor((Math.min(p.z,q.z)-r)/16);z<=Math.floor((Math.max(p.z,q.z)+r)/16);z++){
        const id=x*256+z;
        if(!grid.has(id))grid.set(id,[]);
        const layers=grid.get(id);
        if(layers.at(-1)?.line!==line)layers.push({line,radius,bank,crown,farm,segments:[]});
        layers.at(-1).segments.push(seg);
      }
  }
}

export function setParkGrades(base){
  grid.clear();
  const at=(x,z)=>parkGrade(x,z,base(x,z))+lift(x,z);
  // Fit the winding road up to its tangent. The formal straight has
  // its own profile, independent of the length of the northern loop.
  const arrival=roads[0][0];
  const head=arrival.indexOf(arrivalBend.at(-1));
  form([...limeDrive,...arrival.slice(1,head+1)],6,22,.071,at,66,Infinity,15);
  form(seeBranch,4.5,54,.068,at,0,Infinity,10);
  form(stableApproach,5,10,.07,at,0,Infinity,6);
  form(orchardLink,4.4,12,.059,at,0,Infinity,2);
  form(eastDrive,4.8,14,.073,at,0,Infinity,16);
  form(northEastDrive,4.2,13,.074,at,0,Infinity,12);
  form(northWoodDrive,4,20,.061,at,0,Infinity,5);
  // Hold each crossing at the finished height of the woodland drive.
  const timberNodes=[[-364,602],[-488,500],[-476,312]].map(([x,z])=>
    timberApproach.findIndex(([u,v])=>Math.hypot(x-u,z-v)<.01));
  for(let i=1;i<timberNodes.length;i++)
    form(timberApproach.slice(timberNodes[i-1],timberNodes[i]+1),5.4,11,.069,at,0,Infinity,3);
  form(returnSweep,4.7,9,.07,at);
  form(inlandArc,3.8,17,.067,at,0,414,12);
  form(southDrive,3.8,15,.067,at);
  // Ease the footpath below the new carriage halt as it leaves the bank.
  const cove=lakeCircuit.filter(([x,z])=>x>=102 && x<=180 && z>=267 && z<=374);
  form(cove,2.45,5,.073,at,0,Infinity,4,.009);
  form(northDrive,3.8,15,.067,at);
  for(const link of terraceLinks) form(link,2.35,5,.09,at,0,Infinity,3,.008);
  form(lowerWalk,2.4,9,.076,at,0,Infinity,5,.007);
  form(millRoad,4.4,10,.077,at,0,208,10);
  // Take the steepest pitches out of the long return, grading in
  // finished metres before tying the mill path to the common bend.
  form(grottoWalk,2,6,.088,at,0,Infinity,6,.014);



  form(southWalk,2.1,9,.072,at,0,Infinity,4,.014);
  // Where the two footpaths skirt the drive below the grotto, retain
  // a gentle continuous grade for the full width of the carriage.
  const shoulder=inlandArc.filter(([x,z])=>x< -47&&x> -109&&z<250);
  form(shoulder,3.8,5,.075,at,0,Infinity,7);
  form(millLink,1.8,4,.075,at,0,Infinity,.5);
  form(highWalk,1.85,21,.068,at,0,Infinity,.5);
  form(woodReturn,1.6,14,.064,at,0,Infinity,3,.009);
  // Keep the pull-offs on the same easy grade as the through road.
  for(const bay of [erlenSweep,prospectSweep])form(bay,5.2,6,.074,at,0,Infinity,5);
  form(guestSweep,4.5,2.5,.074,at,0,Infinity,4,.01);
  form(exedraWalk,1.7,2.3,.074,at,0,Infinity,3,.006);
  form(alderLink,2.3,2.5,.073,at,0,Infinity,3,.006);
  for(const line of rideTurf)form(line,2.8,12,.076,at,0,Infinity,4,.007);
  // Set the paths in the finished slopes. Keep the bridge deck and both
  // sills at their surveyed levels and leave the brook itself undisturbed.
  const brook=brookWalks[0],bridge=brook.findIndex(([x,z])=>x===footBridge[0]&&z===footBridge[1]);
  for(const line of [brook.slice(0,bridge),brook.slice(bridge+1)])
    form(line,1.35,2,.06,at,0,Infinity,4,.007);
  for(const line of [...woodlandPromenades,...lakeFootBanks])
    form(line,1.8,4,.058,at,0,Infinity,4,.009);
  // The two old gravel approaches connect the bank paths at different
  // heights. Ease them between fixed stations, clear of the bridge deck.
  const approach=lakeCircuit.filter(([x,z])=>x>=-103 && x<=-30 && z>720);
  const inlet=lakeCircuit.filter(([x,z])=>x>=539 && z>=549 && z<586);
  form(approach,2.45,2,.06,at,0,Infinity,1,.008);
  form(inlet,2.45,3,.06,at,0,Infinity,1,.008);
  const fork=inletPaths[0][0];
  for(const reach of [fork.slice(13,19),fork.slice(20)])
    form(reach,1.56,2.2,.058,at,0,Infinity,1.8,.008);
  // The Seehaus bypass has a narrow verge beside the two lay-bys.
  for(const reach of lakeCoach)form(reach,4,reach===lakeCoach[1]?7:19,reach===lakeCoach[1]?.072:.057,at,0,Infinity,2);
  for(const line of [fruitWalk,meadowWalk,ponyRide])
    form(line,line===ponyRide?3:1.6,9,.078,at,0,Infinity,8,.008);
  for(const [line,width] of outerWalks) form(line,width,15,.072,at,0,Infinity,1.5,.007);
  form(hallSweep,3.9,11,.058,at);
  for(const [i,line] of gardenRounds.entries()){
    if(i===5||hallSweep.includes(line[0]))continue;
    const length=line.slice(1).reduce((m,[x,z],k)=>m+Math.hypot(x-line[k][0],z-line[k][1]),0);
    const average=Math.abs(at(...line[0])-at(...line.at(-1)))/length;
    form(line,1.9,i===12||line===contourRound?13:6,Math.max(.053,average+.004),at,0,Infinity,3,.006);
  }
  form(grottoWalk,2,5,.088,at,0,Infinity,1,.009);
  // Ease the mown paths after the broad turf shoulders of the drives.
  for(const [line,width] of northernTrails)form(line,width,5,.075,at,0,Infinity,5,.006);
  // Regrade the five stretches where the new walks cut across the coach road.
  // Carry the Seehaus drive from the bridge sill through the pull-in.
  const ring=pleasureCircuit;
  for(const [u,v,radius] of [[-367,311,60],[-175,610,60],[101,713,23],[555,526,60],[327,441,39]]){
    const part=ring.filter(([x,z])=>Math.hypot(x-u,z-v)<radius);
    form(part,3.8,5,.079,at,0,Infinity,0,.01);
  }
  const entry=ring.indexOf(guestSweep[0]),exit=ring.indexOf(guestSweep.at(-1));
  const bay=[...ring.slice(entry-3,entry),...guestSweep,...ring.slice(exit+1,exit+9)];
  form(bay,4.5,4,.079,at,0,Infinity,4,.01);
  // Grade up to the abutments but never across the channel. The two
  // footpaths share the north sill. Grade the drive first and retain
  // its camber under subsequent crossings.
  form(westCoach,4.4,20,.054,at,0,Infinity,3,.012);
  const apron=(x,z)=>Math.abs(x+114)<10.1 && Math.abs(z-905)<3.7?ravineBridge.level:at(x,z);
  for(const [i,line] of westWalks.entries()){
    if(i===7||i===8)continue;
    form(i===0?ravineApproach:line,westRoads[i+3][1],i<3?3:8,
      i<3?.105:.072,i<3?apron:at,0,Infinity,2,.006);
  }
  // Reconcile the shore promenade with the new pavilion approach.
  form(pavilionBank,1.6,9,.056,at,0,Infinity,0,.006);
  form(westRide,2.9,14,.078,at,0,Infinity,4,.009);
  form(westLane,3.8,12,.064,at,0,Infinity,3,.012);
  // Retain an even bridle surface through the high meadow.
  form(highRide.filter(([x,z])=>z>=1046&&x<=-194),3.1,17,.079,at,0,Infinity,0,.008);
  form(highRide.filter(([,z])=>z>1110&&z<1330),3.1,8,.085,at,0,Infinity,9,.008);
  form(woodlandRide.filter(([,z])=>z<570),2.15,5,.115,at,0,Infinity,4,.006);
  // Join the farm road above the inlet. The sheepfold and hay tracks
  // take their starting levels from the finished parent road.
  form(outRoads[2][0].slice(0,8),4,9,.086,at,0,Infinity,0,.006,true);
  for(const i of [2,3,5]){
    const [line,width]=bereznicaTracks[i];
    form(line,width,8,.079,at,0,Infinity,0,.005,true);
  }
}

export function parkGrade(x,z,h,gardenDrive=false){
  if(x< -695 || x>700 || (x>635 && (z<460||z>550)) || z< -453 || z>1960)return h;
  if(!gardenDrive)h=limeRise(x,z,meadow(x,z,h));
  const layers=grid.get(cell(x,z));
  if(!layers)return h;
  const liftY=lift(x,z);
  let shoulder=1,protect=1;
  for(const {line,radius,bank,segments,crown,farm} of layers){
    if(gardenDrive && line!==seeBranch)continue;
    let nearest=(radius+(gardenDrive?5:bank))**2,weight=0,y=0;
    for(const {p,q,u,v,k} of segments){
      const a=x-p.x,b=z-p.z,t=Math.max(0,Math.min(1,(a*u+b*v)*k));
      const d=(a-t*u)**2+(b-t*v)**2;
      if(d>=nearest)continue;
      nearest=d;
      weight=p.weight+t*(q.weight-p.weight);
      if(gardenDrive)weight=ease((p.s+t*(q.s-p.s)-5)/10);
      y=p.h+t*(q.h-p.h);
    }
    // Let the existing bank promenade retain its own camber below the fork.
    // Feather the contour path into the surveyed ascent at both forks.
    if(line===contourRound)weight*=ease((hillDistance(x,z)-1.8)/4);
    if(line===highWalk && z<644)weight*=ease((z-641)/3);
    if(line===southDrive && x>325 && z>0 && z<100)weight*=ease((354.7-x)/8.8);
    if(line===southWalk)weight*=ease((Math.abs(z-southCrossing[1])-1.8)/1.7)*ease((x-3)/7);
    // Keep the crossing level, feathering the bank towards the two turns.
    if(line===pavilionBank)weight*=.92-.46*ease((72-x)/8)-.35*ease((x-85)/17);
    if(!weight)continue;
    const d=Math.sqrt(nearest);
    // Blend in the existing carriage camber under each crossing.
    if(line===seeBranch||line===northEastDrive)
      shoulder=Math.min(shoulder,.63+.37*ease((d-radius)/8));
    if(shoulder<1&&pathLines.has(line))weight*=shoulder;
    if(protect<1)weight*=protect;
    if(line===westRide && z<1120)protect*=ease((d-2)/7);
    if(line===westCoach)protect=ease(d/2.5);
    // Across the fork, grade the cart track and both spurs on a shared
    // plane so changing the nearest centreline cannot introduce a step.
    if(farm && x>530 && x<660 && z>455 && z<530){
      const ramp=6.44+.078*(x-554)+.061*(524-z);
      const blend=ease((660-x+24*ease((498-z)/11))/37)*ease((530-z)/6)*ease((x-530)/10)*ease((z-455)/15);
      y+=(ramp-y)*blend;
    }
    const cross=crown*Math.min(d,radius);
    // The two lawns already ease into the oblique carriage crossing.
    // Keep the full road camber, without stretching its near-level
    // section over the two slopes and forcing a steeper ramp beyond.
    // Carry the Seehaus bank down the leat walk. Its former short
    // verge put a steep lip just below the northern carriage halt.
    const verge=gardenDrive?5:line===returnSweep?2+7*ease((39-x)/15):line===seeBranch ? 14+40*ease((z-120)/7)*ease((x+346)/28)*ease((-247-x)/28) :
      line===inlandArc && z<243 ? bank-13*ease((15-Math.abs(x))/10) : bank;
    h+=(y-liftY-cross-h)*weight*ease((radius+verge-d)/verge);
  }
  return h;
}
