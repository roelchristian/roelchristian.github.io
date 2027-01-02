import {roadWeather,obstruction} from './roadHazards.js';
import {snowResistance,slipperyGround} from './lakeIce.js';
import {westCoach,chaletHalt} from './westRoutes.js';
import {hallSweep,hallHalt} from './parkroads.js';
import {settlementViews} from './villageGrowthPlan.js';
import {millersHalt,millersLane,groomsHalt,groomsLane} from './villageWorkersPlan.js';
import {lift} from './gradeField.js';
import {courtGateZ,courtOval} from './palaceThresholds.js';
import {placeText} from './placeText.js';
import {medBridges} from './medWater.js';
import {medNames} from './medPlan.js';
import {southernNames,districtCoach,districtStops,villageStops,measureCoach} from './districtCoach.js';
import {hillBridges} from './belwederDrainage.js';
import {bridges} from './waterways.js';
import {gardenTransfers} from './gardenPlaces.js';
import {glasshouseHalt,northGardenHalt,gardenHalt,chapelHalt,lawnHalt,seeBranch,cartRoad,farmRoute} from './grounds.js';
import {northernCross,southernCross} from './lakeLawn.js';
import {timberApproach,millRoad,millCourt,guestHalt,guestSweep,inlandArc,northTerraceHalt,southTerraceHalt,lakeCrossing,lakeHalt,erlenHalt,erlenSweep,prospectHalt,prospectSweep,northDrive,southDrive,lakeCoach,pleasureCircuit,southLane,farmLane,orchardLink,orchardRoad,householdLane,stableHalt} from './parkroads.js';
import {crossingAt,villageNear,nahujStreet} from './districtLand.js';
// The carriage follows the same survey lines as the riding surface. Round
// the junction just east of the well, rather than doubling back to its pin.
import {coachTurn,outerCart} from './approach.js';
import {roadRoutes} from './roadRoutes.js';
import {highRoad,villageRoads} from './villagePlan.js';
import {eastDrive,eastHalt,northEastDrive,northEastHalt,northWoodDrive,northWoodHalt} from './eastPark.js';
import {officeLane,quartersLane} from './economyWorksPlan.js';
import {upperRoad,valleyRoads} from './valleyPlan.js';
import {farmExit,farmRoads} from './farmPlan.js';
import {lowerRoad,southRoad,pondDrive,pondLink} from './valleyPlan.js';
import {regionalRoad} from './regionPlan.js';

// Leave the oval on a circular tangent and finish dead straight between
// the open gate leaves. The shared arc (R 8.23 m) meets the avenue axis
// 1.68 m before the sill. The next station is the gate itself on every trip.
const {rx,rz,z:cz}=courtOval;
const sweep=Array.from({length:46},(_,i)=>{
  const a=i*Math.PI/48;
  return [rx*Math.sin(a),cz+rz*Math.cos(a)];
});
const [sx,sz]=sweep.at(-1);
const slope=Math.atan2(rz*rz*sx,rx*rx*(cz-sz));
const radius=sx/(1-Math.sin(slope)),centreZ=sz-radius*Math.cos(slope);
for(let i=1;i<=14;i++){
  const a=(Math.PI/2-slope)*(1-i/14);
  sweep.push([radius*(1-Math.cos(a)),centreZ+radius*Math.sin(a)]);
}
// Use the other half of the oval for departures towards the stables.
// Stop three chords along the oval, clear of the portico axis. Trips
// taking the opposite half pass through the centre without doubling back.
const haltIndex=3;
const departure=[...sweep.slice(1,haltIndex+1).reverse(),...sweep.map(([x,z])=>[-x,z])];
const drive=[...roadRoutes[1].points.slice(0,-1),...sweep.slice(haltIndex).reverse()];

const line=[...drive.slice(17).reverse(),...coachTurn,
  ...highRoad.slice(10),...lowerRoad.slice(1)];
for(const p of regionalRoad) {
  if(p[1]<line.at(-1)[1]) line.push(p);
}
// Round long survey chords on the open road. A quadratic tangent at
// both ends cuts at most 0.8 m inside each bend. Keep all six stops,
// the two bridge decks and the short chords of the gravel turns fixed.
const stopZ=[-4500,-6320,-9600,-10550,-12900];
const route=[];
for(let i=0;i<line.length;i++) {
  const p=line[i],[x,z]=p;
  if(!i || i===line.length-1 || stopZ.includes(z) || Math.abs(z+3800)<22) {
    route.push(p);
    continue;
  }
  const [a,b]=line[i-1],[c,d]=line[i+1];
  const l=Math.hypot(a-x,b-z),r=Math.hypot(c-x,d-z);
  if(Math.min(l,r)<5) { route.push(p); continue; }
  const u=(a-x)/l,v=(b-z)/l,w=(c-x)/r,h=(d-z)/r;
  const angle=Math.hypot(u+w,v+h);
  if(angle<.075) { route.push(p); continue; }
  const run=Math.min(.45*l,.45*r,14,3.2/angle);
  const n=Math.ceil(run*2);
  for(let j=0;j<=n;j++) {
    const t=j/n,back=run*(1-t)**2,next=run*t*t;
    route.push([x+u*back+w*next,z+v*back+h*next]);
  }
}
const chain=[0];
for(let i=1;i<route.length;i++) {
  const [x,z]=route[i-1],[a,b]=route[i];
  chain.push(chain[i-1]+Math.hypot(x-a,z-b));
}
const parkRamp=chain[route.indexOf(coachTurn[0])];
export const stages=[0,...stopZ.map(z=>chain[route.findIndex(p=>p[1]===z)])];
export const carriageLength=stages[1],journeyLength=stages.at(-1);
export const boardingRadius=26;

// The village inn is a request stop on the existing drive. Its ID is
// appended so the six established stage IDs remain stable on the map.
// Project the inn onto the road so any change in the palace sweep
// changes the journey length without moving the boarding point.
function innDistance() {
  let best=Infinity,stop=0;
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],dx=route[i][0]-x,dz=route[i][1]-z;
    const u=-653.162143-x,v=-159.244028-z;
    const t=Math.max(0,Math.min(1,(u*dx+v*dz)/(dx*dx+dz*dz||1)));
    const separation=(u-t*dx)**2+(v-t*dz)**2;
    if(separation<best) {
      best=separation;
      stop=chain[i-1]+t*(chain[i]-chain[i-1]);
    }
  }
  return stop;
}
export const boardingPoints=[...stages,innDistance()];
// Each short chord changes direction instantaneously at its ends. Spread
// that change over the length of the carriage, with zero curvature where
// the easing rejoins the straight. Keep the survey chainage for all stops.
const reach=1.55;
const turns=new Float64Array(2*chain.length);
for(let i=1;i<chain.length-1;i++) {
  for(let k=0;k<2;k++) {
    turns[2*i+k]=(route[i+1][k]-route[i][k])/(chain[i+1]-chain[i])-
      (route[i][k]-route[i-1][k])/(chain[i]-chain[i-1]);
  }
}
const lakeBase=2**26;
const stops=boardingPoints.map(s=>centre(s,false));
const orderedStops=[...boardingPoints].sort((a,b)=>a-b);
const anchors=[];
for(const [i,s] of boardingPoints.entries()) {
  const [x,z]=centre(s,true);
  if(x!==stops[i][0] || z!==stops[i][1]) anchors.push([s,stops[i][0]-x,stops[i][1]-z]);
}

boardingPoints.push(...villageStops);
// At the two church stops and the near field the working frontage is on
// the right. Draw up on the opposite verge, clear of the visitor's view.
const leftVerge=new Set([9,27,29].map(i=>boardingPoints[i]));
stops.push(...districtStops);
const district=districtCoach(route,stops,boardingPoints,pondConnection);
export const coachSpan=district.span;

// Keep the excursion in its own chainage, so a parked coach, the map and
// the post-road estimator can all sample different journeys concurrently.
// Only measure the loop once, when it is first selected.
const pondBase=2**27;
let excursion,pondTrip;
function junction(line,p) {
  const i=line.findIndex(([x,z])=>Math.hypot(x-p[0],z-p[1])<.01);
  if(i<0) throw Error('Disconnected carriage road at '+p);
  return i;
}
function pondApproach(){
  return [...departure,...cartRoad,...southLane.slice(1),
    ...southRoad.slice(1,junction(southRoad,pondDrive[0]))];
}
function pondTurns(){
  return [orchardLink[0],cartRoad.at(-1),pondDrive[0]];
}
function pondConnection(){
  return {path:[...pondApproach(),...pondDrive.slice(0,junction(pondDrive,pondLink[0])),...pondLink],
    turns:[...pondTurns(),pondLink[0],pondLink.at(-1)]};
}
function longSpan(){
  if(!pondTrip){
    const approach=pondApproach();
    const road=[...approach,...pondDrive,
      ...southRoad.slice(junction(southRoad,pondDrive[0]),junction(southRoad,pondDrive.at(-1))).reverse(),
      ...approach.reverse()];
    const turns=[...pondTurns(),pondDrive.at(-1)];
    pondTrip=measureCoach(road,pondBase,[drive.at(-1)],turns);
  }
  return [pondBase,pondTrip.end];
}
// The guest excursion shares the first section of the northern drive.
// Keep the lake tour independent and measure the guest trip on demand.
const guestBase=2**28;
let guestTrip;
const guestStation=index=>guestTrip.halts.find(h=>h.index===index).s;
// Measure the short southern branch only if the visitor asks to arrive by
// carriage. Keep both dismounts on the through drive and off the rose walk.
const gardenBase=2**29;
let gardenTrip;
function gardenSpan(kind){
  if(!gardenTrip){
    const join=southDrive.at(-1);
    const road=[...departure,...cartRoad.slice(0,junction(cartRoad,southDrive[0])),
      ...southDrive.slice(0,-1),...inlandArc.slice(junction(inlandArc,join),inlandArc.indexOf(northTerraceHalt)+1)];
    const start=junction(road,hallSweep[0]),finish=junction(road,hallSweep.at(-1));
    road.splice(start,finish-start+1,...hallSweep);
    gardenTrip=measureCoach(road,gardenBase,[drive.at(-1),gardenHalt,chapelHalt,southTerraceHalt,lakeHalt,northTerraceHalt,lawnHalt,hallHalt],
      [southDrive[0],road[junction(road,join)]]);
  }
  const index=['south-garden','south-chapel','south-terrace','lake-halt','north-terrace','lawn-halt','hall-halt'].indexOf(kind)+1;
  return [gardenBase,gardenTrip.halts.find(h=>h.index===index).s];
}
// Reserve separate intervals for the eastern circuit and the three
// agricultural transfers. Map previews never displace a parked coach.
const eastBase=2**30,spacing=65536,localTrips=[];
// These destinations use the existing one-way palace transfer and return.
const parishRides=['upper-halt','lower-halt','millers-halt','grooms-halt','cottages-halt'];
// The two village stops sit on long survey chords, between road vertices.
function toFrontage(line,label){
  const {x,z}=settlementViews.find(v=>v.label===label);
  const end=line.findIndex(([a,b],i)=>{
    if(!i)return false;
    const [u,v]=line[i-1];
    return Math.hypot(x-u,z-v)+Math.hypot(a-x,b-z)-Math.hypot(a-u,b-v)<.001;
  });
  if(end<0)throw Error('Missing frontage for '+label);
  return [...line.slice(0,end),[x,z]];
}
const branches=['east','farm-halt','office-halt','workers-halt','stable-halt','household-halt','mill-halt','farm-court-halt',...parishRides,'meadow-halt'];
const grandBase=lakeBase+65536;
let grandTrip,northTrip;
const northBase=grandBase+65536,westBase=northBase+65536;
let westTrip;
// Leave the dam on the wood drive. Return by the timber road, avoiding
// the mill yard and the sharp reverse turn at the lakeside footpath.
function northernSpan(kind){
  if(!northTrip){
    const at=junction,branch=drive[at(drive,seeBranch[0])];
    const ring=pleasureCircuit.slice(0,-1),head=northDrive.at(-1);
    const dam=ring[at(ring,[-476,312])],wood=ring[at(ring,northWoodDrive[0])];
    const crossing=northWoodDrive[at(northWoodDrive,[-364,602])];
    const stem=[...seeBranch.slice(0,at(seeBranch,northDrive[0])),...northDrive.slice(0,-1),
      ...ring.slice(at(ring,head)),...ring.slice(0,at(ring,dam)+1)];
    const road=[...drive.slice(at(drive,branch)+1).reverse(),...stem,
      ...ring.slice(at(ring,dam)+1,at(ring,wood)),...northWoodDrive.slice(0,at(northWoodDrive,crossing)),
      ...timberApproach.slice(at(timberApproach,crossing),at(timberApproach,dam)),...stem.reverse(),
      ...drive.slice(at(drive,eastDrive[0])+1,at(drive,branch)).reverse(),...meadowReturn()];
    // The nursery approach joins the ring before its wrap point.
    const turns=[branch,northDrive[0],head,wood,dam,crossing,eastDrive[0],eastDrive.at(-1),
      northEastDrive[0],northEastDrive.at(-1)];
    northernBranch(road,northEastDrive);
    northTrip=measureCoach(road,northBase,[drive.at(-1),northWoodHalt,northEastHalt,eastHalt],turns);
  }
  const stop=kind==='wood-halt'?1:0;
  return [northBase,stop?northTrip.halts.find(h=>h.index===stop).s:northTrip.end];
}
// Take the longer drives only on the grand circuit. The short outings
// and the approach to the counting room keep their surveyed lengths.
function northernBranch(road,branch){
  const start=junction(road,branch[0]),end=junction(road,branch.at(-1));
  road.splice(start,end-start+1,...branch);
}
function meadowReturn(){
  // End the pleasure circuit on the original drive, before the allée.
  return [...eastDrive,...drive.slice(junction(drive,eastDrive.at(-1))+1)];
}
function easternSpan(kind){
  const id=branches.indexOf(kind==='east-halt'?'east':kind);
  const base=eastBase+id*spacing;
  let trip=localTrips[id];
  if(!trip){
    let road,forks,halts=[];
    if(kind==='meadow-halt'){
      // A direct call at the meadow does not require a tour of the wood.
      const start=eastDrive[0],fork=northEastDrive[0];
      road=[...drive.slice(junction(drive,start)+1).reverse(),
        ...eastDrive.slice(0,junction(eastDrive,fork)),...northEastDrive.slice(0,junction(northEastDrive,northEastHalt)+1)];
      forks=[start,fork];
    }else if(id===0){
      const [start]=eastDrive;
      road=[...drive.slice(junction(drive,start)+1).reverse(),...meadowReturn()];
      forks=[start,eastDrive.at(-1)];
      halts=[eastHalt];
    }else if(kind==='upper-halt'||kind==='millers-halt'){
      // Leave the park over its own bridge. The mill carts turn off
      // west of the forge, well before the road climbs into the orchards.
      road=[...drive].reverse();
      forks=[];
      if(kind==='upper-halt'){
        road.push(...highRoad.slice(1,9).reverse(),...toFrontage(upperRoad,'Upper Sarnów'));
      }else{
        const lane=villageRoads[14][0];
        road.push(...highRoad.slice(1,9).reverse(),...lane.slice(0,junction(lane,millersLane[0])),
          ...millersLane.slice(0,junction(millersLane,millersHalt)+1));
        forks.push(lane[0],millersLane[0]);
      }
    }else if(kind==='lower-halt'){
      road=[...drive.slice(17).reverse(),...coachTurn,...highRoad.slice(10,-1),...toFrontage(lowerRoad,'Lower Sarnów')];
      forks=[];
    }else if(kind==='grooms-halt'){
      road=[...departure,...farmRoute.slice(0,junction(farmRoute,groomsLane[0])),...groomsLane.slice(0,junction(groomsLane,groomsHalt)+1)];
      forks=[orchardLink[0],cartRoad.at(-1),farmLane.at(-1),groomsLane[0]];
    }else if(kind==='cottages-halt'){
      const [lane]=farmRoads.find(([p])=>p[0][0]===-355 && p[0][1]===-420);
      const gate=outerCart[junction(outerCart,[-190,-486])];
      road=[...departure,...farmRoute.slice(0,junction(farmRoute,gate)),...outerCart.slice(junction(outerCart,lane[0])+1,junction(outerCart,gate)+1).reverse(),
        ...lane.slice(0,junction(lane,[-344,-558])+1)];
      forks=[orchardLink[0],cartRoad.at(-1),farmLane.at(-1),lane[0]];
    }else if(kind==='mill-halt'){
      // Approach from the north drive. The public mill lane remains open
      // to the village without carrying grain carts through the park.
      const entry=seeBranch[0],fork=millCourt[0];
      road=[...drive.slice(junction(drive,entry)+1).reverse(),
        ...seeBranch.slice(1,junction(seeBranch,northDrive[0])),
        ...northDrive.slice(0,junction(northDrive,millRoad[0])),
        ...millRoad.slice(0,junction(millRoad,fork)),
        ...millCourt.slice(0,junction(millCourt,[-466,118])+1)];
      forks=[entry,northDrive[0],millRoad[0],fork];
    }else if(kind==='stable-halt' || kind==='household-halt'){
      // Share the surveyed carriage approach. Stop before the harness
      // crossings so a waiting vehicle leaves the work lanes clear.
      const spur=kind==='stable-halt'?orchardRoad:householdLane;
      road=[...departure,...cartRoad.slice(0,junction(cartRoad,spur[0])),...spur];
      forks=[spur[0]];
    }else{
      const gate=farmLane.at(-1);
      forks=[orchardLink[0],cartRoad.at(-1),gate];
      if(kind==='farm-court-halt'){
        const end=junction(farmRoute,[215,-365]);
        road=[...departure,...farmRoute.slice(0,end+1)];
        forks.pop();
      }else if(id===2){
        road=[...departure,...farmRoute.slice(0,junction(farmRoute,officeLane[0])),...officeLane.slice(0,4)];
        forks.push(officeLane[0]);
      }else{
        road=[...departure,...farmRoute];
        forks.push(farmRoute[junction(farmRoute,[-190,-486])]);
        if(id===3){
          const field=valleyRoads[4][0];
          road.push(...farmExit.slice(1),...field.slice(junction(field,quartersLane.at(-1))+1,
            junction(field,farmExit.at(-1))).reverse(),...quartersLane.slice(2).reverse());
          forks.push(farmExit.at(-1),quartersLane.at(-1));
        }
      }
    }
    trip=localTrips[id]=measureCoach(road,base,[drive.at(-1),...halts],forks);
  }
  return [base,kind==='east-halt'?trip.halts[1].s:trip.end];
}
export function lakeSpan(kind=true){
  if(kind==='north'||kind==='wood-halt')return northernSpan(kind);
  if(kind==='east-halt'||branches.includes(kind))return easternSpan(kind);
  const guest=kind==='guest'||kind==='north-garden'||kind==='glasshouse-halt';
  const upperWood=kind==='west'||kind==='chalet-halt';
  if(!guest && !upperWood && gardenTransfers[kind])return gardenSpan(kind);
  if(kind==='pond') return longSpan();
  const grand=kind==='grand';
  if(upperWood?!westTrip:guest?!guestTrip:grand?!grandTrip:!excursion){
    const at=junction;
    const south=southDrive.at(-1),north=northDrive.at(-1);
    // Omit the 290 m inland arc between the branches. Both halts retain
    // their own pull-offs, passed in reverse on the longer eastern outing.
    const ring=pleasureCircuit.slice(0,-1);
    const lap=[...ring.slice(at(ring,north)),...ring.slice(0,at(ring,south)+1)];
    // Visiting coaches pass the Erlenloggia without taking its halt.
    // Return by the southern shore so the pair never has to back up.
    if(!guest)northernBranch(lap,northWoodDrive);
    for(const bay of guest?[guestSweep]:[erlenSweep,prospectSweep]){
      const entry=at(lap,bay[0]),exit=at(lap,bay.at(-1));
      lap.splice(entry,exit-entry+1,...bay);
    }
    if(!guest)for(const reach of lakeCoach)northernBranch(lap,reach);
    // The coach passes the forester’s lane first, then rounds the chalet.
    if(upperWood)northernBranch(lap,westCoach.slice().reverse());
    const branch=drive[at(drive,seeBranch[0])];
    const western=[...departure,...cartRoad.slice(0,at(cartRoad,southDrive[0])),
      ...southDrive.slice(0,-1),...lap.reverse(),...northDrive.slice(0,-1).reverse(),
      ...seeBranch.slice(1,at(seeBranch,northDrive[0])).reverse(),branch];
    // Round the actual points retained from the circuit. The drive ends
    // share their coordinates, but were removed when splicing the lap.
    const forks=[southDrive[0],lap[0],lap.at(-1),northDrive[0],branch];
    if(!guest)forks.push(northWoodDrive[0],northWoodDrive.at(-1));
    const halts=[drive.at(-1),erlenHalt,prospectHalt];
    if(grand){
      const join=at(drive,eastDrive[0]);
      const road=[...western,...drive.slice(join+1,at(drive,branch)).reverse(),...meadowReturn()];
      northernBranch(road,northEastDrive);
      grandTrip=measureCoach(road,grandBase,[...halts,eastHalt,northWoodHalt,northEastHalt],
        [...forks,eastDrive[0],eastDrive.at(-1),northEastDrive[0],northEastDrive.at(-1)]);
    }else{
      const road=[...western,...drive.slice(at(drive,branch)+1)].reverse();
      if(upperWood)westTrip=measureCoach(road,westBase,[drive.at(-1),chaletHalt],
        [...forks,westCoach[0],westCoach.at(-1)]);
      else if(guest)guestTrip=measureCoach(road,guestBase,
        [drive.at(-1),guestHalt,northGardenHalt,glasshouseHalt],forks);
      else excursion=measureCoach(road,lakeBase,halts,forks);
    }
  }
  if(guest) {
    const halt=kind==='glasshouse-halt'?3:kind==='north-garden'?2:null;
    return [guestBase,halt?guestStation(halt):guestTrip.end];
  }
  if(upperWood)return [westBase,kind==='chalet-halt'?westTrip.halts.find(h=>h.index===1).s:westTrip.end];
  return grand?[grandBase,grandTrip.end]:[lakeBase,excursion.end];
}
const tripAt=s=>s>eastBase-128?localTrips[Math.floor((s-eastBase+128)/spacing)]:s>gardenBase-128?gardenTrip:s>guestBase-128?guestTrip:s>pondBase-128?pondTrip:s>westBase-128?westTrip:s>northBase-128?northTrip:s>grandBase-128?grandTrip:s>lakeBase-128?excursion:district.trip(s);
function centre(s,round) {
  if(s>lakeBase-128)return tripAt(s).sample(s);
  if(s>32000)return district.sample(s);
  if(s<=0) return route[0];
  if(s>=journeyLength) return route.at(-1);
  let i=0,j=chain.length-1;
  while(j-i>1) {
    const k=(i+j)>>1;
    if(chain[k]>s) j=k; else i=k;
  }
  const [x,z]=route[i],[a,b]=route[j], t=(s-chain[i])/(chain[j]-chain[i]);
  let u=x+(a-x)*t,v=z+(b-z)*t;
  if(round) {
    // Integrated parabolic kernel. Adjacent easements can overlap even
    // where the junction was drawn with very short survey chords.
    while(i>0 && chain[i-1]>s-reach) i--;
    for(;i<chain.length && chain[i]<s+reach;i++) {
      const q=1-Math.abs(s-chain[i])/reach;
      if(q<=0) continue;
      const w=reach*q*q*q*(4-q)/16;
      u+=w*turns[2*i];
      v+=w*turns[2*i+1];
    }
  }
  return [u,v];
}
function along(s) {
  // Ease the small residual offset back to zero at a stopping place.
  const p=centre(s,true);
  for(const [at,dx,dz] of anchors) {
    const t=(s-at)/4.6;
    if(Math.abs(t)>=1) continue;
    const w=(1-t*t)**3;
    p[0]+=w*dx;
    p[1]+=w*dz;
  }
  return p;
}
export function carriagePoint(s,dir) {
  if(s<32000)s=Math.max(0,Math.min(journeyLength,s));
  // A centred four-metre chord gives the same tangent on the return leg.
  const [x,z]=along(s),[a,b]=along(s-dir*2),[u,v]=along(s+dir*2);
  return {x,z,heading:Math.atan2(u-a,b-v)};
}

const prompts={
  en:['Auto','Follow','Board carriage','Hold forward to proceed','More','Next stop','Continue to','Call carriage'],
  pl:['Auto','Prowadź','Wsiądź do powozu','Przytrzymaj kierunek jazdy','Więcej','Następny postój','Jedź dalej do','Przywołaj powóz'],
  de:['Auto','Folgen','Einsteigen','Vorwärts gedrückt halten','Mehr','Nächster Halt','Weiter nach','Kutsche rufen']
};
const words={
  en:{coach:'Carriage',close:'Close carriage destinations',paces:['Walk','Trot','Brisk trot'],to:['Carriage to the palace','Carriage to the monastery','To Lisznia','To Drohobycz outskirts','To the Rynek','To the station','To the inn'],
    stops:['Palace','St Elijah’s','Lisznia','Drohobycz outskirts','Rynek','Station','Inn'],
    pause:'Pause',resume:'Resume',alight:'Alight',time:'Time',speed:'Time multiplier'},
  pl:{coach:'Powóz',close:'Zamknij wybór przystanku',paces:['Stęp','Kłus','Żwawy kłus'],to:['Powozem do pałacu','Powozem do klasztoru','Do Liszni','Na przedmieścia Drohobycza','Na Rynek','Na dworzec','Do karczmy'],
    stops:['Pałac','Klasztor św. Eliasza','Lisznia','Przedmieścia Drohobycza','Rynek','Dworzec','Karczma'],
    pause:'Postój',resume:'Dalej',alight:'Wysiądź',time:'Czas',speed:'Mnożnik czasu'},
  de:{coach:'Kutsche',close:'Zielauswahl schließen',paces:['Schritt','Trab','Flotter Trab'],to:['Kutsche zum Schloss','Kutsche zum Kloster','Nach Lisznia','Zum Stadtrand von Drohobycz','Zum Marktplatz','Zum Bahnhof','Zum Gasthaus'],
    stops:['Schloss','Eliaskloster','Lisznia','Stadtrand Drohobycz','Marktplatz','Bahnhof','Gasthaus'],
    pause:'Halt',resume:'Weiter',alight:'Aussteigen',time:'Zeit',speed:'Zeitraffer'}
};
const villages=['Niedźwiedza','Uniatycze','Nahujowice','Jasienica Solna','Bronica','Wola Jakubowa','Dobrowlany','Nowoszyce','Prusy','Dublany','Kranzberg'];
const parish=['Łużek Dolny','Broniczary','Kawna'];
for(const [lang,w] of Object.entries(words)){
  const labels=[...villages,'Dobrowlany station','Dublany–Kranzberg station',...medNames,...parish,...southernNames];
  const names=labels.map(key=>lang==='en'?key:(placeText[key]?.[lang==='pl'?0:1]??key));
  w.stops.push(...names);
  w.to.push(...names);
}
const rates=[1,3,8,16];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Survey the centre line in the direction of travel. A short, centred
// baseline spans both axles, a longer one measures the pull on the team.
export function roadLoad(s,dir,ground) {
  const height=d=>{
    const [x,z]=along(s+dir*d);
    return ground(x,z)+lift(x,z);
  };
  const grade=(height(9)-height(-3))/12;
  const [x,z]=along(s);
  // Keep the team at a walk until the hind wheels clear the bend.
  // Centring the curvature sample prevents an early surge at the apex.
  const before=carriagePoint(s-dir*4,dir),after=carriagePoint(s+dir*4,dir);
  const bend=wrap(after.heading-before.heading);
  // Walk the pair across the three lake decks. Include the approach
  // before the leading horses reach the boards and the rear axle clears.
  let approach=Infinity;
  const onLake=(s>=lakeBase-16 && s<pondBase) || (s>=guestBase-16 && s<gardenBase);
  if(onLake) for(let i=0;i<3;i++) {
    const [a,b]=bridges[i];
    approach=Math.min(approach,(x-a)**2+(z-b)**2);
  }
  // Keep the pair at a walk past the mounting block.
  const lakeDeck=approach<=18**2 || (onLake &&
    ((x-erlenHalt[0])**2+(z-erlenHalt[1])**2<13**2 ||
     (x-prospectHalt[0])**2+(z-prospectHalt[1])**2<16**2));
  // A collected trot through the bays, then a walk across the arch.
  let scenicLimit=approach<49**2 ? 1.62+Math.max(0,Math.sqrt(approach)-18)*.102 : Infinity;
  // Collect the pair over the open lawn. Keep a walk through the grille
  // until the hind wheels have cleared it in either direction.
  if(Math.abs(x)<8 && z>courtGateZ-64 && z<courtGateZ+17)
    scenicLimit=Math.min(scenicLimit,1.62+.075*Math.max(0,Math.abs(z-courtGateZ)-9));
  // Ease down before the pair reach either promenade in both directions.
  if((onLake || (s>=gardenBase && s<eastBase)) && z>185 && z<266 && Math.abs(x)<145){
    const gap=Math.min(Math.hypot(x,z-lakeCrossing[1]),
      Math.hypot(x-northernCross[0],z-northernCross[1]),Math.hypot(x-southernCross[0],z-southernCross[1]));
    scenicLimit=Math.min(scenicLimit,1.62+Math.max(0,gap-10)*.12);
  }
  // The ridge road and Sambor highway pass the same eastings as the
  // post-road bridge and Lisznia, several kilometres to their north.
  // The wooded pass and the post road share the same plank crossings
  // as walkers. Slow the lead pair before the first axle meets a deck.
  const brookDeck=x> -460 && x<3250 && z> -2350 && z<1460 &&
    hillBridges.some(([a,b])=>(x-a)**2+(z-b)**2<19**2);
  const parishRide=s>=eastBase+branches.indexOf('upper-halt')*spacing-16 && s<eastBase+branches.indexOf('meadow-halt')*spacing-16;
  const bridge=(parishRide&&(Math.hypot(x+638,z+156)<20 || Math.hypot(x+611,z+222)<20))||brookDeck||(s>=guestBase && Math.hypot(x-guestHalt[0],z-guestHalt[1])<38)||lakeDeck||(x< -1650&&z<0&&medBridges.some(([a,b])=>(x-a)**2+(z-b)**2<18**2))||!!crossingAt(x,z)||(Math.abs(x-55)<40&&Math.abs(z+3800)<19) || (s>parkRamp-32 && s<parkRamp+15);
  const town=parishRide || (z< -350 && z> -1710 && x> -550 && x<85 && s<32000) || (x< -1350&&x> -1850&&z< -145&&z> -2130)||nahujStreet(x,z)||villageNear(x,z,145)||Math.abs(z+10550)<115 || z< -12800 || (Math.abs(x-1810)<180 && Math.abs(z+6320)<115) ||
    (x< -510 && z> -350) || (Math.abs(x)<41&&z>=-109&&z<0) || (s>=lakeBase-16 && Math.abs(x)<60 && z<0) || Math.abs(z+9600)<85;
  const lane=s>32000&&s<lakeBase-128?district.trip(s)?.woodland:null;
  const woodland=!!lane&&s>=lane[0]&&s<=lane[1];
  return {x,z,grade,bend,bridge,town,woodland,scenicLimit};
}

const paces=[1.62,3.92,4.85];
export function roadSpeed(load,pace,weather,hazard=roadWeather(weather)) {
  const {grade,bend,bridge,town}=load;
  const wet=weather?.wet??0, snow=snowResistance(weather);
  const grip=(1-(.22+.085*pace)*slipperyGround(weather))*(1-.14*wet-(weather?.temp<0 ? .19*wet : 0))*(1-snow*(load.woodland ? .70 : .56));
  // Gravity assists on slight falls. On steeper ones the pair must
  // hold the carriage back in the breeching.
  const effort=grade>=0?1/(1+6*grade):1+Math.min(.055,-grade*2)/(1+Math.max(0,-grade-.03)*10);
  const descent=4.95/(1+Math.max(0,-grade-.027)*11);
  const corner=Math.max(1.22,Math.sqrt(3.6/(Math.abs(bend)+.012)));
  const limit=bridge?1.62:town?2.67:load.woodland?3.15:5.1;
  // Settled wetness already includes rain and snowmelt runoff. Soft ruts
  // on the unmade ridge lane demand an easier pace, especially on grades.
  const drag=load.woodland?wet*(.28+Math.min(.19,Math.abs(grade)*3)):0;
  // Fixed coach itineraries cannot steer round the deepest ruts.
  const patch=hazard && !bridge && load.x!==undefined?obstruction(load.x,load.z,hazard):0;
  return (1-.91*patch)*Math.min(paces[pace]*effort,descent,corner,limit,load.scenicLimit??Infinity)*grip*(1-drag);
}

// With a pivoted forecarriage the pole leads the body into a bend.
// Measure both tangents across the wheelbase, including the approach of
// the pair. The headings are unwrapped before interpolation at due south.
function alignment(s,dir) {
  const pos=carriagePoint(s,dir);
  // The two adjacent four-metre chords share the passenger position.
  const [a,b]=along(s-dir*4),[x,z]=along(s+dir*4);
  const incoming=a===pos.x && b===pos.z ? pos.heading : Math.atan2(pos.x-a,b-pos.z);
  const outgoing=x===pos.x && z===pos.z ? pos.heading : Math.atan2(x-pos.x,pos.z-z);
  const bend=wrap(outgoing-incoming);
  pos.steer=Math.atan(.545*bend); // 2.18 m between axles / 4 m baseline
  pos.steer=Math.max(-.48,Math.min(.48,pos.steer));
  // The axle midpoint is .62 m behind the passenger on a 2.18 m wheelbase.
  pos.heading-=(.62/2.18)*pos.steer;
  return pos;
}

// The same irregularity reaches the hind wheel a wheelbase later. Keep
// this in road metres so a return journey retraces the same uneven spots.
function rut(s) {
  return .013*Math.sin(1.91*s+.64*Math.sin(.49*s))+
    .008*Math.sin(3.55*s)+.005*Math.sin(6.17*s+Math.sin(.23*s));
}
function suspension(c,dt) {
  const amplitude=Math.min(1,c.velocity*.35)*(c.load.bridge?.42:c.load.town?.72:1);
  const fore=rut(c.s+c.dir*.47)*amplitude,rear=rut(c.s-c.dir*1.71)*amplitude;
  // Damped heave and pitch. A check on the reins dips the box. The
  // outside spring takes more load as the carriage enters the turn.
  const heave=.78*fore+.22*rear+.004*amplitude*Math.sin(c.phase*2);
  const pitch=(fore-rear)/2.18+.009*c.accel;
  // Use this physics step's curvature, not the steering angle left by
  // the last display frame, which can be metres behind at 16×.
  const roll=.032*c.velocity*c.velocity*c.load.bend/8;
  c.heaveV+=(100*(heave-c.heave)-12*c.heaveV)*dt;
  c.pitchV+=(81*(pitch-c.nose)-11*c.pitchV)*dt;
  c.rollV+=(64*(roll-c.bank)-10*c.rollV)*dt;
  c.heave+=c.heaveV*dt;
  c.nose+=c.pitchV*dt;
  c.bank+=c.rollV*dt;
}
// Bridge deck joints can step up 6.5 cm in one frame. Let each axle ride
// a cubic B-spline over metre samples, preserving a constant grade exactly.
// The two wheel contacts share eight slots (128 bytes) per occupied coach.
function axleHeight(c,s,ground) {
  const samples=c.axleSamples??=new Float64Array(16).fill(NaN);
  const i=Math.floor(s),t=s-i,u=1-t;
  for(let n=i-1;n<=i+2;n++) {
    const slot=n&7;
    if(samples[slot]!==n) {
      samples[slot]=n;
      const [x,z]=along(n);
      samples[slot+8]=ground(x,z)+lift(x,z);
    }
  }
  return (u*u*u*samples[8+((i-1)&7)]+(4-6*t*t+3*t*t*t)*samples[8+(i&7)]+
    (4-6*u*u+3*u*u*u)*samples[8+((i+1)&7)]+t*t*t*samples[8+((i+2)&7)])/6;
}
function advance(c,seconds,ground,weather,throttle=1) {
  // Cache a metre-by-metre braking horizon including the rear axle.
  // On wet descents leave more room for the pair to check the load.
  const horizon=26,hazard=roadWeather(weather);
  const survey=()=>{
    const cell=c.dir*Math.floor(c.dir*c.s);
    if(cell!==c.cell) {
      const start=cell;
      if(!c.section || cell-c.cell!==c.dir) {
        c.section=Array.from({length:horizon+1},(_,i)=>roadLoad(start+i*c.dir,c.dir,ground));
      } else {
        c.section.shift();
        c.section.push(roadLoad(start+horizon*c.dir,c.dir,ground));
      }
      c.cell=cell;
    }
    // Interpolate between survey marks in the direction of travel. Keep
    // discrete restrictions in force until the axle clears the boundary.
    const a=c.section[0],b=c.section[1],f=(c.s-cell)*c.dir;
    const load=c.load??={};
    load.x=a.x+f*(b.x-a.x);load.z=a.z+f*(b.z-a.z);
    load.grade=a.grade+f*(b.grade-a.grade);
    load.bend=a.bend+f*(b.bend-a.bend);
    load.town=a.town||b.town;
    load.bridge=a.bridge||b.bridge;
    load.woodland=a.woodland||b.woodland;
  };
  if(c.accel===undefined) Object.assign(c,{accel:0,stride:1.7,pull:0,
    heave:0,nose:0,bank:0,heaveV:0,pitchV:0,rollV:0,steer:0});
  survey();
  const grip=Math.max(.55,1-.32*slipperyGround(weather)-.15*(weather?.wet??0)-.40*snowResistance(weather));
  while(seconds>0 && c.s!==c.target) {
    const dt=Math.min(seconds,.05);
    const left=Math.abs(c.target-c.s);
    const grade=Math.min(.12,Math.max(-.12,c.load.grade));
    const brake=Math.max(.38,.72*grip+2.2*Math.min(0,grade));
    // Allow for the half-second response of the team before the halt.
    const lag=brake*.55;
    const halt=Math.max(.035,Math.sqrt(2*brake*left+lag*lag)-lag);
    let goal=Math.min(roadSpeed(c.load,c.pace,weather,hazard),halt);
    for(let i=1;i<=horizon && i<left;i++) {
      const limit=roadSpeed(c.section[i],c.pace,weather,hazard);
      goal=Math.min(goal,Math.sqrt(limit*limit+2*brake*Math.max(0,i-(c.s-c.cell)*c.dir-1.5)));
    }
    goal*=Math.max(0,throttle);
    const urgent=throttle<0;
    const effort=grip*Math.max(.22,.65-2.8*grade)/(1+.07*c.velocity);
    const demand=Math.max(urgent?-2.3:-1.45*brake,Math.min(effort,(goal-c.velocity)*3));
    // Take up the traces progressively. Keep an immediate manual check.
    c.accel+=(demand-c.accel)*(1-Math.exp(-dt*(urgent?16:6)));
    const v=Math.max(0,c.velocity+c.accel*dt);
    c.pull=Math.min(1,Math.max(0,-c.accel*.82-3*grade)*Math.min(1,v*2));
    const ds=Math.min(left,(v+c.velocity)*.5*dt);
    c.s=ds>=left?c.target:c.s+ds*c.dir;
    c.velocity=c.s===c.target||(!goal&&v<.01)?0:v;
    if(!c.velocity) c.accel=0;
    const trot=Math.max(0,Math.min(1,(v-1.7)/1.4));
    c.stride=(1.25+.29*v+.38*trot)*(1-.65*Math.abs(grade)-.14*(1-grip));
    c.phase=(c.phase+ds*2*Math.PI/c.stride)%(2*Math.PI);
    suspension(c,dt);
    seconds-=dt;
    survey();
  }
}

// Keep the selected multiplier separate from the pace of the team.
// Reuse the braking survey to ease time down before the coach turns,
// then restore it gradually after the rear wheels have cleared the bend.
function passageRate(c,selected,dt) {
  const left=Math.abs(c.target-c.s);
  let limit=Math.min(selected,Math.sqrt(1+10*Math.max(0,left-12)));
  if(c.section && limit>1) {
    const offset=(c.s-c.cell)*c.dir;
    for(let i=0;i<c.section.length && i<=left+1;i++) {
      const {town,bridge,bend,grade}=c.section[i];
      const distance=Math.max(0,i-offset-4);
      // Cap apparent yaw on tight turns and slow the view over steep grades.
      const local=Math.min(bridge?3:town?8:16,1.25/Math.max(.075,Math.abs(bend)),
        .65/Math.max(.04,Math.abs(grade)));
      limit=Math.min(limit,Math.sqrt(local*local+10*distance));
    }
  }
  const previous=c.driveRate??1;
  c.driveRate=Math.max(1,previous+Math.max(-26*dt,Math.min(8*dt,limit-previous)));
  return c.driveRate;
}

// The passenger chooses a terminus, not a succession of individual legs.
// The team remains on the road when the passenger gets out for a walk.
export function carriageControls(camera,ground,language,sync,optIn=false) {
  const panel=document.createElement('div');
  panel.className='context-action';
  panel.id='carriage';
  panel.setAttribute('role','group');
  panel.hidden=true;
  const button=(name='',parent=panel)=>{
    const b=document.createElement('button');
    b.className=name;
    b.type='button';
    parent.append(b);
    return b;
  };
  const distance=document.createElement('small');
  panel.append(distance);
  const back=button('carriage-destination'),pauseButton=button('coach-pause'),speed=button('coach-speed'),leave=button('coach-alight'),onward=button('carriage-destination');
  const gaits=optIn?[]:paces.map((_,i)=>{
    const b=button();
    b.onclick=()=>changePace(i-pace);
    return b;
  });
  const gait=button('coach-gait'),mode=document.createElement('div');
  mode.className='coach-mode route-modes';
  mode.setAttribute('role','group');
  panel.append(mode);
  const follow=button('coach-follow',mode),auto=button('coach-auto',mode);
  const more=button('coach-more'),next=button('coach-next');
  const rejoin=button('carriage-destination');
  const lake=button('carriage-destination');
  lake.onclick=()=>departTo(0,automatic,true,true);
  const pond=button('carriage-destination');
  pond.onclick=()=>departTo(0,automatic,true,'pond');
  const guest=button('carriage-destination');
  guest.onclick=()=>departTo(0,automatic,true,'guest');
  const parkButtons=['lake-halt','east','north','grand','west','chalet-halt','stable-halt','household-halt','farm-court-halt','farm-halt','office-halt','workers-halt','mill-halt',...parishRides].map(kind=>{
    const b=button('carriage-destination');
    b.onclick=()=>departTo(0,automatic,true,kind);
    return {b,kind};
  });
  const lakeName=(kind,dir=1)=>dir<0&&gardenTransfers[kind]?local().stops[0]:kind==='west'?({pl:'Przejażdżka po parku zachodnim',de:'Westparkrundfahrt'}[language()]||'Western park circuit'):kind==='north'?({pl:'Przejażdżka po parku północnym',de:'Nordparkrundfahrt'}[language()]||'Northern park circuit'):kind==='grand'?({en:'Lake and eastern park',pl:'Jezioro i park wschodni',de:'See und Ostpark'}[language()]||'Lake and eastern park'):kind==='east'?({en:'Eastern park circuit',pl:'Przejażdżka po parku wschodnim',de:'Ostparkrundfahrt'}[language()]||'Eastern park circuit'):gardenTransfers[kind]?
    placeText[gardenTransfers[kind]][language()==='pl'?0:language()==='de'?1:-1]??gardenTransfers[kind]:
    kind==='guest'?({pl:'Dom nad jeziorem',de:'Seehaus',en:'Lake house'}[language()]||'Lake house'):kind==='pond'?({pl:'Wokół Stawu Długiego',de:'Rundfahrt zum Langen Teich',en:'Long Pond circuit'})[language()]||'Long Pond circuit': ({pl:'Wokół jeziora',de:'Seerundfahrt',en:'Great Lake circuit'})[language()]||'Great Lake circuit';
  const places=boardingPoints.map((_,i)=>{
    const b=button('carriage-destination');
    b.onclick=()=>departTo(i,automatic,true);
    return b;
  });
  const close=button('carriage-close');
  close.textContent='×';
  close.onclick=cancel;
  panel.onkeydown=e=>{
    if(e.key==='Escape' && choosing()) cancel();
  };
  document.body.append(panel);
  const board=document.createElement('button');
  board.id='coach-board';
  board.className='context-action';
  board.setAttribute('aria-keyshortcuts','E');
  board.hidden=true;
  board.onclick=()=>canResume()?resume():choose();
  document.body.append(board);
  const pref='sarnow.coach.v1';
  let pace=1,automatic=true;
  try {
    const saved=JSON.parse(localStorage.getItem(pref));
    if(typeof saved?.auto==='boolean') automatic=saved.auto;
    if(Number.isInteger(saved?.pace) && paces[saved.pace]) pace=saved.pace;
  } catch {}
  function remember(){
    try {localStorage.setItem(pref,JSON.stringify({pace,auto:automatic}));} catch {}
  }
  let stop=-1,choice=0,last='',blocked=false,expanded=false,parking=null,drawnAt=0,summon=null;
  const near=(x,z)=>(camera.x-x)**2+(camera.z-z)**2<boardingRadius**2;
  const locked=()=>blocked||camera.carriage||camera.stair||camera.water||camera.footOnly;
  const nearby=()=>locked()?-1:stops.findIndex(([x,z])=>near(x,z));
  const canResume=()=>!!(parking&&!locked()&&near(parking.x,parking.z));
  const available=()=>nearby()>=0||canResume();
  const choosing=()=>!camera.carriage&&!panel.hidden;
  function choose() {
    if(!available()) return false;
    stop=nearby();
    board.hidden=true;
    labels();
    panel.hidden=false;
    (canResume()?rejoin:back)?.focus?.({preventScroll:true});
    return true;
  }
  function cancel() {
    if(choosing()) panel.hidden=true;
  }
  const local=()=>words[language()]??words.en;
  const copy=()=>prompts[language()]??prompts.en;
  function labels(){
    const c=camera.carriage;
    const halt=(c?.lake===true || c?.lake==='grand' || c?.lake==='north') && tripAt(c.s)?.halts.find(h=>h.index && h.s>c.s);
    const canHalt=halt && c.s<halt.s-5 && c.target>halt.s;
    const key=[canHalt?halt.index:0,language(),stop,choice,pace,camera.paceLimited,!!c,c?.lake,parking?.lake,c?.index,c?.paused,automatic,expanded,parking?.index,canResume()].join('/');
    if(last===key) return;
    last=key;
    const w=local(),p=copy();
    panel.className='context-action '+(c?'driving':'choosing');
    for(const {b,kind} of parkButtons){
      b.hidden=!!c || stop!==0;
      b.textContent=lakeName(kind);
    }
    guest.textContent=lakeName('guest');
    guest.hidden=pond.hidden=lake.hidden=!!c || stop!==0;
    lake.textContent=lakeName();
    pond.textContent=lakeName('pond');
    panel.setAttribute('aria-label',c?w.coach+' · '+(c.lake?lakeName(c.lake,c.dir):w.to[c.index]):w.coach);
    close.hidden=!!c;
    close.title=w.close;
    close.setAttribute('aria-label',w.close);
    rejoin.hidden=!!c||!canResume();
    if(!rejoin.hidden) rejoin.textContent=p[6]+' · '+(parking.lake==='guest'&&parking.s>=guestStation(1)?local().stops[0]:parking.lake?lakeName(parking.lake,parking.dir):w.stops[parking.index]);
    // Keep the two nearest connections first, with through destinations below.
    const [previous,following]=stop>=7
      ?[[0,11],[2,28],[27,28],[9,8],[7,14],
         [11,13],[18,12],[11,17],[14,12],[19,17],[19,14],[13,12],[17,16],
         [22,23],[7,20],[20,23],[20,22],
         [26,11],[7,26],[25,24],
         [9,28],[9,8],[31,30],[29,9],[29,30]][stop-7]
      :[stop===0?1:stop===6?0:stop-1,stop===6?1:stop===0||stop===5?-1:stop+1];
    for(const [b,i] of [[back,previous],[onward,following]]){
      b.hidden=!!c||stop<0||!w.stops[i];
      b.textContent=(optIn?w.stops[i]:w.to[i])||'';
      b.onclick=()=>{if(!b.hidden&&nearby()===stop) departTo(i,automatic,true);};
    }
    gaits.forEach((b,i)=>{
      b.hidden=!c;
      b.disabled=i>=paceCount();
      b.textContent=w.paces[i];
      b.setAttribute('aria-pressed',String(i===pace));
    });
    places.forEach((b,i)=>{
      b.hidden=!!c||i===stop||i===previous||i===following||stop<0;
      b.textContent=optIn?w.stops[i]:w.to[i];
      b.title=w.to[i];
    });
    distance.hidden=pauseButton.hidden=more.hidden=gait.hidden=!c;
    speed.hidden=leave.hidden=!c||(optIn&&!expanded);
    next.hidden=!c||!expanded||(!!c.lake&&!canHalt);
    if(!optIn) gait.hidden=more.hidden=true;
    pauseButton.setAttribute('data-paused',String(!!c?.paused));
    pauseButton.title=c?.paused?w.resume:w.pause;
    pauseButton.setAttribute('aria-label',pauseButton.title);
    gait.textContent=w.paces[pace];
    if(c) c.paceLabel=gait.textContent;
    mode.setAttribute('aria-label',w.coach+' · '+p[1]+' / '+p[0]);
    follow.textContent=p[1];
    follow.title=p[3];
    auto.textContent=p[0];
    follow.setAttribute('aria-pressed',String(!automatic));
    auto.setAttribute('aria-pressed',String(automatic));
    more.textContent=expanded?'−':'…';
    more.setAttribute('aria-label',p[4]);
    more.setAttribute('aria-expanded',String(expanded));
    speed.textContent=rates[choice]+'×';
    speed.setAttribute('aria-label',w.speed+' '+rates[choice]+'×');
    leave.textContent=w.alight;
    const stopIndex=canHalt&&c.lake==='north'?[0,4,5,3][halt.index]:halt?.index;
    next.textContent=canHalt&&stopIndex===4?
      ({en:'Stop at North wood',pl:'Postój przy lesie północnym',de:'Halt am Nordholz'}[language()]||'North wood'):
      canHalt&&stopIndex===5?
      ({en:'Stop at North meadow',pl:'Postój przy łące północnej',de:'Halt an der Nordwiese'}[language()]||'North meadow'):
      canHalt&&stopIndex===3?
      ({en:'Stop at the counting room',pl:'Postój przy starej kancelarii',de:'Halt am alten Rentamt'}[language()]||'Counting room'):
      canHalt&&stopIndex===2?
      ({en:'Stop at Palace prospect',pl:'Postój przy widoku na pałac',de:'Halt am Schlossblick'}[language()]||'Palace prospect'):
      canHalt?({en:'Stop at Alder bridge',pl:'Postój przy moście olszowym',de:'Halt an der Erlenbrücke'}[language()]||'Erlenbrücke'):p[5];
    drawnAt=0;
  }
  function exit(retain=true,arrived=false){
    panel.hidden=true;
    if(!retain) {parking=null;summon=null;camera.waitingCoach=null;}
    const c=camera.carriage;
    if(!c) return;
    const {s,index,auto,dir,heading}=c;
    // At a transfer the coach waits by the walk for the return
    // journey. Use the same road in reverse, even after a walk.
    const returnTrip=retain && arrived && dir>0 && gardenTransfers[c.lake];
    parking=returnTrip?{s,terminus:lakeSpan(c.lake)[0],lake:c.lake,index,auto,dir:-1,heading:heading+Math.PI,x:camera.x,z:camera.z}:
      arrived||!retain?null:{s,terminus:c.terminus,lake:c.lake,index,auto,dir,heading,x:camera.x,z:camera.z};
    if(parking) parking.from=c.from;
    camera.carriage=null;
    panel.className='context-action';
    camera.y=ground(camera.x,camera.z)+1.69;
    sync();
    document.dispatchEvent?.(new CustomEvent('coachend',{detail:{arrived,index,auto,discard:!retain}}));
  }
  function boardAt(s,index,auto,resumed,lake=false){
    let target=boardingPoints[index];
    const from=resumed?parking.from:boardingPoints.indexOf(s);
    if(!Number.isInteger(index)||target===undefined||(!lake&&s===target)) return false;
    if(!resumed){
      if(lake && (s!==0 || index!==0)) return false;
      [s,target]=lake?lakeSpan(lake):coachSpan(boardingPoints.indexOf(s),index);
    } else if(tripAt(s))target=parking.terminus;
    const dir=Math.sign(target-s);
    automatic=auto;
    expanded=false;
    parking=null;
    summon=null;
    camera.waitingCoach=null;
    board.hidden=true;
    camera.carriage={s,origin:s,from,index,auto,lake,pace,velocity:0,target,terminus:target,dir,heading:carriagePoint(s,dir).heading,
      phase:0,slope:0,rate:auto?rates[choice]:1,paused:false,cyclePace:()=>changePace(1)};
    if(lake==='guest' && s<guestStation(1))camera.carriage.target=guestStation(1);
    camera.yaw=camera.carriage.heading;
    camera.pitch=-.22;
    camera.stride=camera.wake=camera.pace=0;
    sync();
    panel.hidden=false;
    last='';
    step(0,true,false,false);
    remember();
    document.dispatchEvent?.(new CustomEvent('coachstart',{detail:{index,auto,resumed,lake}}));
    return true;
  }
  function departTo(index,auto=automatic,connections=false,lake=false){
    stop=nearby();
    if(stop<0||!boardAt(boardingPoints[stop],index,auto,false,lake)) return false;
    camera.carriage.connections=connections;
    return true;
  }
  function resume(){
    return canResume()&&boardAt(parking.s,parking.index,parking.auto,true,parking.lake);
  }
  // Keep only chainage and identifiers. Rebuild the road and its heading
  // before resuming, and reject saves from a road that has been realigned.
  function snapshot(){
    const c=camera.carriage || parking;
    if(!c)return;
    const {from,s,index,auto,lake,dir,target,terminus}=c;
    return {from,s,index,auto,lake,dir,target,terminus,choice,parked:!camera.carriage,
      x:parking?.x??camera.x,z:parking?.z??camera.z};
  }
  function restore(saved){
    if(!saved || camera.carriage)return false;
    const {from,s,index,auto,lake,dir,target,terminus,x,z,parked}=saved;
    if(![from,index].every(i=>Number.isInteger(i)&&i>=0&&i<boardingPoints.length) ||
       ![x,z,s,terminus].every(Number.isFinite) || typeof auto!=='boolean' ||
       ![-1,1].includes(dir) || typeof parked!=='boolean' ||
       (lake && (index!==0 || from!==0 || ![true,'guest','grand','east','north','pond',...Object.keys(gardenTransfers)].includes(lake))))return false;
    const [a,b]=lake?lakeSpan(lake):coachSpan(from,index);
    if(s<Math.min(a,b) || s>Math.max(a,b) || (terminus-s)*dir<=0 ||
       (terminus!==b && !(lake && dir<0 && terminus===a)))return false;
    const point=carriagePoint(s,dir);
    if(Math.hypot(x-point.x,z-point.z)>.5 || (!parked && Math.hypot(camera.x-x,camera.z-z)>.5))return false;
    parking={from,s,terminus,lake,index,auto,dir,heading:point.heading,x,z};
    if(parked)return true;
    const {yaw,pitch}=camera;
    if(Number.isInteger(saved.choice)&&rates[saved.choice])choice=saved.choice;
    if(!boardAt(s,index,auto,true,lake)){parking=null;return false;}
    const c=camera.carriage;
    if(Number.isFinite(target) && (target-s)*dir>0 && (terminus-target)*dir>=0 &&
       (target===terminus || (tripAt(s)?.halts.map(h=>h.s)??orderedStops).includes(target)))c.target=target;
    camera.yaw=yaw;
    camera.pitch=pitch;
    pause();
    return true;
  }
  function interact(){
    if(camera.carriage) {exit();return true;}
    if(canResume()) return resume();
    return choose();
  }
  const paceCount=()=>camera.paceLimited?2:paces.length;
  function refreshPace() {
    pace=Math.min(pace,paceCount()-1);
    if(camera.carriage) camera.carriage.pace=pace;
    labels();
  }
  function changePace(delta) {
    const count=paceCount();
    pace=(pace+delta+count)%count;
    refreshPace();
    remember();
  }
  function pause(){
    const c=camera.carriage;
    if(!c) return;
    c.paused=!c.paused;
    c.rate=c.paused?0:optIn?(c.driveRate??1):c.auto?rates[choice]:1;
    labels();
  }
  function setAuto(auto){
    automatic=!!auto;
    if(camera.carriage) camera.carriage.auto=automatic;
    else if(canResume()) parking.auto=automatic;
    remember();
    labels();
  }
  pauseButton.onclick=pause;
  gait.onclick=()=>changePace(1);
  more.onclick=()=>{expanded=!expanded;labels();};
  follow.onclick=()=>setAuto(false);
  auto.onclick=()=>setAuto(true);
  speed.onclick=()=>{
    choice=(choice+1)%rates.length;
    labels();
  };
  leave.onclick=()=>exit();
  rejoin.onclick=resume;
  next.onclick=()=>{
    const c=camera.carriage;
    // Keep the original terminus and bring the team to rest at the next stop.
    const ahead=(tripAt(c.s)?.halts.map(h=>h.s)??orderedStops).filter(s=>(s-c.s)*c.dir>0);
    c.target=c.dir>0?ahead[0]:ahead.at(-1);
    expanded=false;
    labels();
  };
  function request(){
    if(camera.carriage) return false;
    parking=null;
    summon={s:65,target:0,dir:-1,velocity:0,pace:1,phase:0};
    return true;
  }
  function waiting(dt,held,weather){
    if(summon&&!held){
      advance(summon,dt,ground,weather);
      if(summon.s===0) summon=null;
    }
    const i=nearby(),resumeHere=canResume();
    if(!optIn&&i>=0&&!choosing()) choose();
    if(choosing()&&((stop!==i)||(i===-1&&!resumeHere))) cancel();
    if(choosing()) labels();
    const prompt=!held&&!choosing()&&!camera.mapRoute&&(i>=0||resumeHere)&&!(i===0&&summon);
    if(board.hidden===prompt) board.hidden=!prompt;
    if(prompt) {
      const text=resumeHere?copy()[6]+' · '+(parking.lake==='guest'&&parking.s>=guestStation(1)?local().stops[0]:parking.lake?lakeName(parking.lake,parking.dir):local().stops[parking.index]):copy()[2];
      if(board.textContent!==text) board.textContent=text;
    }
    if(locked()) {camera.waitingCoach=null;return;}
    // Draw only the nearest team, using the same VAO as the moving coach.
    let nearest=90**2,s,dir;
    const consider=(x,z,u,d)=>{
      const r=(camera.x-x)**2+(camera.z-z)**2;
      if(r<nearest){nearest=r;s=u;dir=d;}
    };
    if(parking) consider(parking.x,parking.z,parking.s,parking.dir);
    if(summon) consider(...along(summon.s),summon.s,-1);
    for(let j=0;j<stops.length;j++){
      if(j===0&&summon || parking&&Math.abs(parking.s-boardingPoints[j])<boardingRadius) continue;
      consider(...stops[j],boardingPoints[j],j===stages.length-1?-1:1);
    }
    if(s===undefined){camera.waitingCoach=null;return;}
    const moving=summon&&s===summon.s;
    const key=s+':'+dir;
    if(camera.waitingCoach?.key!==key){
      const pos=alignment(s,dir);
      const offset=leftVerge.has(s)?-1.6:1.6;
      pos.x+=Math.cos(pos.heading)*offset;
      pos.z+=Math.sin(pos.heading)*offset;
      camera.waitingCoach={...pos,key,y:ground(pos.x,pos.z),slope:roadLoad(s,dir,ground).grade,
        stride:moving?summon.stride:1.7,pull:moving?summon.pull:0,velocity:moving?summon.velocity:0,phase:moving?summon.phase:0,wheel:moving?65-s:0,motion:moving?Math.min(1,summon.velocity/1.5):0,bob:0};
    }
  }
  function step(dt,still,unavailable,held,weather,forward=0) {
    const c=camera.carriage;
    blocked=unavailable;
    if(!c) {
      waiting(dt,held,weather);
      return false;
    }
    if(!c.paused&&!held&&c.auto&&Math.abs(forward)>.24) setAuto(false);
    c.rate=c.paused||held?0:optIn?passageRate(c,rates[choice],dt):rates[choice];
    advance(c,dt*c.rate,ground,weather,c.auto?1:Math.abs(forward)<.09?0:Math.min(1,forward));
    if(!c.auto&&!c.velocity&&forward<=.09&&!c.paused&&!held) c.driveRate=c.rate=1;
    const {x,z,heading,steer}=alignment(c.s,c.dir);
    c.steer=steer;
    camera.yaw+=wrap(heading-c.heading);
    c.heading=heading;
    camera.x=x;
    camera.z=z;
    // Interpolate the driver's seat between the actual wheel contacts.
    // Sampling in road metres avoids time lag downhill and at high rates.
    const fore=axleHeight(c,c.s+.47*c.dir,ground);
    const rear=axleHeight(c,c.s-1.71*c.dir,ground);
    c.slope=(fore-rear)/2.18;
    // Axles follow the full grade. The eye gains the local rise once,
    // in the same projection as the rest of the estate.
    const base=fore-.47*c.slope-lift(x,z);
    // Filter road vibration at accelerated time to avoid aliasing.
    const scale=still?0:1/Math.sqrt(Math.max(1,c.rate||c.lastRate||1));
    if(c.rate) c.lastRate=c.rate;
    c.wheel=Math.abs(c.s-c.origin);
    c.motion=still?0:Math.min(1,c.velocity/1.5);
    c.bob=scale*c.heave;
    c.rock=scale*c.nose;
    c.roll=scale*c.bank;
    const tilt=still?0:.68*Math.atan(c.slope)+.42*c.rock;
    camera.pitch+=tilt-(c.lastTilt??0);
    c.lastTilt=tilt;
    camera.y=base+2.34+c.bob;
    labels();
    drawnAt-=dt;
    if(drawnAt<=0){
      drawnAt=.22;
      const remaining=Math.abs(c.target-c.s);
      const d=remaining>=1000?(remaining/1000).toFixed(2)+' km':Math.ceil(remaining)+' m';
      const grade=Math.round(c.load.grade*100);
      const separator=['de','pl'].includes(language())?',':'.';
      // Spread grade samples over several frames instead of extrapolating
      // a single sharp bend to the entire distance to the terminus.
      if(!c.profile||c.until!==c.target){
        c.profile=[];
        c.until=c.target;
        c.interval=Math.max(1,Math.abs(c.target-c.origin)/64);
      }
      const profile=c.profile;
      for(let j=0;j<6&&profile.length<64;j++){
        profile.push(roadLoad(c.origin+c.dir*(profile.length+.5)*c.interval,c.dir,ground));
      }
      const first=Math.floor(c.wheel/c.interval);
      let seconds=0;
      for(let i=first;i<profile.length;i++)seconds+=1/roadSpeed(profile[i],c.pace,weather);
      const minutes=Math.ceil(remaining*(profile.length>first?seconds/(profile.length-first):1/roadSpeed(c.load,c.pace,weather))/60);
      const destination=tripAt(c.s)?.halts.find(h=>h.s===c.target)?.index;
      const northStop=c.lake==='north'&&['','North wood','North meadow','Eastern park'][destination];
      const name=northStop?(placeText[northStop]?.[language()==='pl'?0:language()==='de'?1:-1]??northStop):
        c.lake==='guest'&&c.target===c.terminus?local().stops[0]:
        c.lake==='grand'&&destination===4?({en:'North wood',pl:'Las północny',de:'Nordholz'}[language()]||'North wood'):
        c.lake==='grand'&&destination===5?({en:'North meadow',pl:'Łąka północna',de:'Nordwiese'}[language()]||'North meadow'):
        c.lake==='grand'&&destination===3?({en:'Counting room',pl:'Stara kancelaria',de:'Altes Rentamt'}[language()]||'Counting room'):
        (c.lake===true||c.lake==='grand')&&destination===2?
        ({en:'Palace prospect',pl:'Widok na pałac',de:'Schlossblick'}[language()]||'Palace prospect'):
        (c.lake===true||c.lake==='grand')&&c.target!==c.terminus?({en:'Alder bridge',pl:'Most olszowy',de:'Erlenbrücke'}[language()]||'Erlenbrücke'):c.lake?lakeName(c.lake,c.dir):local().stops[destination??boardingPoints.indexOf(c.target)];
      const detail=expanded||!optIn?[(c.rate?c.velocity*3.6:0).toFixed(1)+' km/h',(grade>0?'+':'')+grade+'%']:
        !c.auto&&!c.paused&&!c.velocity?[copy()[3]]:[minutes+' min'];
      const readout=name+' · '+[d,...detail].join(' · ').replaceAll('.',separator);
      if(distance.textContent!==readout) distance.textContent=readout;
    }
    if(c.target===c.s){
      camera.yaw=tripAt(c.s)?c.heading:c.target===0?Math.PI:c.target===journeyLength?0:-Math.PI/2;
      camera.pitch=c.target===journeyLength?.135:c.target===stages[4]?.29:.045;
      exit(true,c.target===c.terminus);
      if(c.connections&&optIn&&c.target===c.terminus&&!parking) choose();
    }
    return true;
  }
  return {refreshPace,step,exit,choose,available,choosing,cancel,snapshot,restore,departTo,interact,changePace,setAuto,pause,request,resume,parked:()=>parking};
}
