import {lakeFootBanks} from './lakeFoot.js';
import {CASTLE,castleRelief} from './castlePlan.js';
// Set out a longitudinal section once, before building the ground mesh.
// Only the road bed and its banks are graded. The centreline still decides
// the position of the gravel, planting clearances, map and riding guide.
import {woodlandPromenades,grottoWalk,limeDrive,lakeCircuit,millRoad,timberApproach,southLane,southWalk,leatWalk,millWalk,
  inlandArc,northDrive,southDrive,millLink,landingJunction,millJunction} from './parkroads.js';
import {southRoad,timberRoad,fieldLane,pondLink,pondDrive,brookRide} from './valleyPlan.js';
import {highRide} from './landPlan.js';
import {fieldTracks} from './bereznicaPlan.js';
import {bereznicaTracks,hillTracks,outRoads,outCentres} from './outfarmPlan.js';

import {eastDrive,eastService,northEastDrive,northWoodDrive} from './eastPark.js';
import {outerCart} from './approach.js';
const arcBed=new Map(),spurBed=new Map();
const cells=new Map(),walks=new Map(),gateGrid=new Map();
const key=(x,z)=>Math.floor(x/32)*256+Math.floor(z/32);
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
function grade(line,radius,limit,survey,margin,yard,timber=false) {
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
  // Hold the circuit down at the landing, where a high bank to the
  // south would otherwise lift the ramp during longitudinal smoothing.
  const landing=closed && stations.find(p=>p.x===landingJunction[0] && p.z===landingJunction[1]);
  for(const p of stations) {
    if(landing) {
      const dist=Math.abs(p.s-landing.s);
      const away=Math.min(dist,length-dist);
      p.ceiling=3.61+limit*Math.max(0,away-3);
      p.h=Math.min(p.h,p.ceiling);
    }
    p.low=p.high=p.h;
  }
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
    // Integrate the triangular filter over metres of road. Survey
    // stations bunch up at bends and bridge ends, so weighting each
    // point equally created false humps. Wrap spans, never the shared
    // endpoint twice. Both height and kernel are linear on each span.
    let sum=0,total=0;
    for(const dir of [-1,1]) {
      let j=i,w=20;
      while(w>0) {
        if(j+dir<0 || j+dir>count) {
          if(!closed) break;
          j=dir>0?0:count;
        }
        const a=stations[j],b=stations[j+=dir];
        const span=Math.abs(a.s-b.s);
        if(!span) continue;
        const run=Math.min(w,span),end=w-run;
        const h=(a.low+a.high)*.5;
        const k=h+((b.low+b.high)*.5-h)*run/span;
        sum+=run*((2*w+end)*h+(w+2*end)*k)/6;
        total+=run*(w+end)/2;
        w=end;
      }
    }
    // Retain the original abutments, stream beds and junctions.
    const water=margin(p.x,p.z);
    // A two-metre brook leaves nine metres of dry ground between the water
    // and the far end of the cross-sill. Keep that full approach level.
    const clearance=!closed && (p.x< -900 || p.x>600)?10:7;
    p.weight=ease((water-clearance)/(closed?7:16))*(closed?1:ease(Math.min(p.s,length-p.s)/32));
    p.bank=Math.min(14,Math.max(4,water-radius-3));
    p.y=landing?Math.min(sum/total,p.ceiling):sum/total;
    // Carry the shelf to the forest boundary. A slight crown sheds rain
    // to the verges. Leave the undisturbed stretches of level wood alone.
    if(timber) {
      const slope=(survey(p.x+3,p.z)-survey(p.x-3,p.z))/6;
      p.cut=slope;
      p.drain=ease((p.z-950)/24);
      if(p.z<=950) continue;
      const rise=Math.abs(p.y-p.h);
      p.weight=ease((water-7)/16)*Math.max(ease((Math.abs(slope)-.025)/.075),
        ease(rise/.16),1-ease((p.z-950)/40));
    }
  }
  // Hold the island sightline below the Seehaus and meet the south
  // walk at its finished grade. Stations follow the inland arc in metres
  // from the ice-house junction. Ease the crest over the summer walk.
  if(line===inlandArc) {
    const start=stations[0];
    const tie=bed(cells.get(key(start.x,start.z)),start.x,start.z,start.h);
    const profile=[[0,tie],[80,16.1],[97,16.5],[111,16.32],
      [129,15.12],[178,10.78],[185,10.17],[191,10.25],[220,11.8],[260,12],
      [279,11.45],[351,5.48],[372,4.96],[400,4.64]];
    let i=1;
    for(const p of stations) {
      while(i<profile.length && p.s>profile[i][0]) i++;
      if(i===profile.length) break;
      const [s,y]=profile[i-1],[end,h]=profile[i];
      const t=(p.s-s)/(end-s);
      p.y=y+(h-y)*t;
      p.weight=1;
    }
  }
  // Bring both spurs down to the finished surface of the circuit.
  if(line===northDrive || line===southDrive) {
    const first=stations.at(-1),run=p=>length-p.s;
    const end=stations.find(p=>run(p)<(line===northDrive?124:74));
    const startLevel=bed(arcBed.get(key(first.x,first.z)),first.x,first.z,first.h);
    const endLevel=end.h+(end.y-end.h)*end.weight;
    for(const p of stations) {
      const t=run(p)/run(end);
      if(t>=1) continue;
      p.y=startLevel+t*(endLevel-startLevel);
      p.weight=1;
    }
  }
  // The new guest sweep meets the northern spur on a level landing.
  // Spread its descent over the first bend to avoid a steep lip where
  // the former feathered approach joined the narrow carriage track.
  if(line===northDrive) {
    const foot=stations.find(p=>p.s>=48);
    const head=stations[0].h, end=foot.h+foot.weight*(foot.y-foot.h);
    for(const p of stations) {
      if(p.s>=foot.s)break;
      p.y=head+(end-head)*p.s/foot.s;
      p.weight=1;
    }
  }
  // A common level at the crossing above the mill. Cut the old
  // mill road back on both sides to the descending carriage grade.
  if(line===millRoad) for(const p of stations) {
    const run=Math.hypot(p.x+203.8,p.z-236.3);
    p.y=Math.min(p.y,9.24+.078*(Math.hypot(run,6)-6));
  }
  // The Zalesie and pond forks lie partway up a graded carriage road. Match
  // its finished level at the mouth, then carry the fall to the bend.
  if(line===outRoads[1][0]) {
    const first=stations[0],end=stations.at(-1);
    const start=bed(cells.get(key(first.x,first.z)),first.x,first.z,first.h);
    // Finish descending before reaching the flat Zalesie yard.
    const run=stations.find(q=>q.x<=471).s;
    for(const q of stations) {
      q.y=start+(end.h-start)*Math.min(1,q.s/run);
      q.weight=1;
    }
  }
  if(line===outerCart) {
    const a=stations.find(p=>p.s>=length-50),b=stations.at(-1);
    const tie=bed(cells.get(key(b.x,b.z)),b.x,b.z,b.h);
    for(const p of stations)if(p.s>=a.s){
      p.y=a.y+(tie-a.y)*(p.s-a.s)/(length-a.s);
      p.weight=1;
    }
  }
  // Tie the final timber sill to the Wood Brook ride on both banks.
  // Follow the chainage through the upstream bend, not the projection
  // of the plank line across the neighbouring slope.
  if(line===brookRide){
    const origin=stations.reduce((best,p)=>Math.hypot(p.x-1532.136,p.z-357.405)<Math.hypot(best.x-1532.136,best.z-357.405)?p:best);
    const run=origin.s+Math.hypot(1532.136-origin.x,357.405-origin.z)*Math.sign(1532.136-origin.x);
    const foot=survey(1532.136+6.202,357.405+7.845);
    for(const dir of [-1,1]){
      const end=stations.reduce((best,p)=>Math.abs(p.s-run-dir*92)<Math.abs(best.s-run-dir*92)?p:best);
      const rise=end.h+(end.y-end.h)*end.weight-foot;
      for(const p of stations){
        const d=(p.s-run)*dir;
        if(d<4||d>Math.abs(end.s-run))continue;
        p.y=foot+rise*(d-10)/(Math.abs(end.s-run)-10);
        p.weight=ease((d-4)/3);
      }
    }
  }
  if(line===fieldLane) {
    // Fit the last bend into the old crossroad at its surveyed level,
    // spreading the descent across the last two field lengths.
    const start=stations.find(p=>p.s>=length-185),end=stations.at(-1);
    for(const p of stations) if(p.s>=start.s) {
      p.y=start.y+(end.h-start.y)*(p.s-start.s)/(length-start.s);
      p.weight=1;
    }
  }
  if(line===pondLink || line===fieldLane) {
    const first=stations[0],last=stations.find(q=>q.s>=24);
    const level=bed(cells.get(key(first.x,first.z)),first.x,first.z,first.h);
    const end=last.h+(last.y-last.h)*last.weight;
    for(const q of stations) {
      if(q.s>last.s) break;
      q.y=level+(end-level)*q.s/last.s;
      q.weight=1;
    }
  }
  // Set the inside wheel and the leading pair on the same surface as
  // they turn from the pond lane and the Bereźnica fields onto the pass.
  if(line===pondDrive || line.at(-1)===fieldTracks[0][0].at(-1)) {
    const level=bed(cells.get(key(x,z)),x,z,stations.at(-1).h);
    const start=stations.find(p=>p.s>=length-95);
    for(const p of stations) if(p.s>=start.s) {
      p.y=level+(start.y-level)*(length-p.s)/(length-start.s);
      p.weight=1;
    }
  }
  // The guest coach returns across the farm road beyond the woodland
  // bridge. Tie the two beds together before indexing the farm road,
  // so the nearest segment cannot change the height under an axle.
  if(line===outRoads[2][0]){
    for(const p of stations){
      const gap=p.s;
      if(gap>=12)continue;
      const weight=ease((12-gap)/8);
      const level=bed(cells.get(key(p.x,p.z)),p.x,p.z,p.h);
      p.y+=(level-p.y)*weight;
      p.weight+=(1-p.weight)*weight;
    }
  }
  // Keep the cutting and the shore in separate layers. On a path
  // between two banks, a nearest-road switch would introduce a step.
  const grid=line===inlandArc?arcBed:line===northDrive || line===southDrive?spurBed:cells;
  indexBed(grid,stations,radius,yard);
}

// Fit the shore and brook walks to the existing slopes. Split local rises
// between cut and fill and stop the shoulders short of the water.
function gradeBankWalk(line,survey,margin){
  const stations=line.map(([x,z])=>({
    x,z,y:bed(cells.get(key(x,z)),x,z,survey(x,z)),
    bank:Math.max(.65,Math.min(5,margin(x,z)-2.2)),weight:1,crown:.016
  }));
  for(let pass=0;pass<4;pass++){
    const heights=stations.map(p=>p.y);
    for(let i=1;i<stations.length-1;i++)
      stations[i].y=(heights[i-1]+2*heights[i]+heights[i+1])/4;
  }
  for(let pass=0;pass<2;pass++){
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1],b=stations[i],rise=.095*Math.hypot(b.x-a.x,b.z-a.z);
      b.y=Math.max(a.y-rise,Math.min(a.y+rise,b.y));
    }
    stations.reverse();
  }
  indexBed(walks,stations,.93);
}

function indexBed(grid,stations,radius,yard) {
  for(let i=1;i<stations.length;i++) {
    const a=stations[i-1],b=stations[i],dx=b.x-a.x,dz=b.z-a.z;
    if((!a.weight && !b.weight) || dx*dx+dz*dz<1e-8) continue;
    const r=radius+Math.max(a.bank,b.bank);
    const seg={a,b,dx,dz,radius,yard,reach:r*r,k:1/(dx*dx+dz*dz)};
    for(let u=Math.floor((Math.min(a.x,b.x)-r)/32);u<=Math.floor((Math.max(a.x,b.x)+r)/32);u++)
      for(let v=Math.floor((Math.min(a.z,b.z)-r)/32);v<=Math.floor((Math.max(a.z,b.z)+r)/32);v++) {
        const id=u*256+v;
        if(!grid.has(id)) grid.set(id,[]);
        grid.get(id).push(seg);
      }
  }
}
// Tie paths to the finished road surface at each end. Interpolate in
// metres travelled, keeping the straight bridge approaches untouched.
function gradeWalk(line,first,last,survey,shoulder=null) {
  const stations=[];
  let length=0;
  for(const [x,z] of line) {
    const prev=stations.at(-1);
    if(prev) length+=Math.hypot(x-prev.x,z-prev.z);
    stations.push({x,z,s:length});
  }
  const a=stations[first],b=stations[last];
  const at=p=>shoulder===0 ? gradedRoad(p.x,p.z,survey(p.x,p.z)) : bed(cells.get(key(p.x,p.z)),p.x,p.z,survey(p.x,p.z));
  const lo=at(a),hi=at(b);
  for(const p of stations) {
    const t=(p.s-a.s)/(b.s-a.s);
    p.weight=ease((p.s-a.s)/8)*ease((b.s-p.s)/6);
    p.y=lo+(hi-lo)*t;
    p.bank=10;
    if(shoulder!==null) {
      // A shallow convex profile across the south shoulder, an even
      // fall to the grotto. The rolled gravel drains to grass swales.
      p.y+=shoulder*Math.sin(t*Math.PI);
      p.weight=1;
      p.bank=15;
      p.crown=.024*ease(Math.min(p.s,length-p.s)/6);
    }
  }
  indexBed(walks,stations,shoulder===null?1.3:1.12);
}

// Ease the rise inside the gates without disturbing the gate sill or
// either lodge. Keep a slight camber out to the cut edge of the gravel.
function gateGrade() {
  const stations=[];
  for(const [x,z] of limeDrive) {
    if(x< -465 || x> -378) continue;
    const run=x+459;
    stations.push({x,z,y:-6.5+Math.max(0,run)*.071,
      weight:ease((run+5)/5)*(1-ease((run-38)/36)),bank:6,crown:.018});
  }
  indexBed(gateGrid,stations,3);
}

export function setGrades(survey,margin) {
  cells.clear();arcBed.clear();spurBed.clear();walks.clear();gateGrid.clear();
  grade(lakeCircuit,1.98,.085,survey,margin);
  for(const drive of [inlandArc,northDrive,southDrive]) grade(drive,1.98,.083,survey,margin);
  grade(eastDrive,2.05,.078,survey,margin);
  grade(northEastDrive,2.1,.078,survey,margin);
  grade(northWoodDrive,2,.08,survey,margin);
  grade(eastService,2.1,.085,survey,margin);
  grade(millRoad,2.3,.085,survey,margin);
  grade([...timberApproach.slice().reverse(),...timberRoad.slice(1)],2.8,.083,survey,margin,outCentres[4],true);
  // Keep the fork low enough to reach the Zalesie gate with a team.
  const forkLevel=survey(...outCentres[1])+10.5;
  const southSurvey=(x,z)=>Math.min(survey(x,z),forkLevel+.09*Math.hypot(x-526,z+449));
  grade([...southLane,...southRoad.slice(1,southRoad.findIndex(([x])=>x>1290))],2.2,.093,southSurvey,margin);
  // The carriage road rounds the outer spur, leaving the steeper
  // descent to the timber bridge for the bridleway.
  grade(southRoad.slice(southRoad.findIndex(([x])=>x>=1310)),2.2,.08,survey,margin);
  const approach=fieldTracks[0][0];
  grade(approach.slice(approach.findIndex(([x])=>x>=1090)),2.1,.085,survey,margin);
  grade(brookRide,1.65,.098,survey,margin);
  // Ease the steep pitch in the Wólka ride between the woodcutters'
  // shelter and the upper fork. Leave the shelter and both junctions alone.
  grade(highRide.filter(([,z])=>z>1100&&z<1390),1.7,.09,survey,margin);
  // The southern fork must already have its finished height when
  // the public cart road is joined to it.
  grade(outerCart,2.4,.084,survey,margin);
  grade(fieldLane,2,.083,survey,margin);
  grade(pondDrive,2.05,.083,survey,margin);
  grade(pondLink,2.05,.065,survey,margin);
  for(const i of [1,2,5]) grade(outRoads[i][0],2.1,.09,survey,margin,outCentres[i]);
  // Carry the finished gravel level up the two short tracks to the
  // hayricks and sheepfold, limiting their slope across the hillside.
  for(const [line,width] of hillTracks.slice(2,4)){
    const [a,b]=line[0],[u,v]=line.at(-1);
    const start=bed(cells.get(key(a,b)),a,b,survey(a,b));
    const slope=Math.max(-.085,Math.min(.085,(survey(u,v)-start)/Math.hypot(u-a,v-b)));
    indexBed(cells,line.map(([x,z])=>({x,z,y:start+slope*Math.hypot(x-a,z-b),
      weight:1,bank:12})),width/2);
  }
  gateGrade();
  for(const line of woodlandPromenades) gradeBankWalk(line,survey,margin);
  for(const line of lakeFootBanks)gradeBankWalk(line,survey,margin);
  // Ease the short descent from Bereźnica to the wooded brook.
  gradeBankWalk(bereznicaTracks[4][0],survey,margin);
  gradeWalk(southWalk,0,southWalk.length-1,survey,1.255);
  const turn=grottoWalk.findIndex(([x,z])=>x===millLink[0][0] && z===millLink[0][1]);
  for(const section of [grottoWalk.slice(0,turn+1),grottoWalk.slice(turn)])
    gradeWalk(section,0,section.length-1,survey,0);
  const lane=leatWalk.findIndex(([x,z])=>x===millJunction[0] && z===millJunction[1]);
  gradeWalk(leatWalk,0,lane,survey);
  gradeWalk(leatWalk,lane,leatWalk.findIndex(([,z])=>z<162),survey);
  gradeWalk(millWalk,0,millWalk.length-1,survey);
}

function roadGap(strip,x,z) {
  let gap=5;
  if(strip) for(const {a,dx,dz,k,radius} of strip) {
    const u=x-a.x,v=z-a.z,t=Math.min(1,Math.max(0,(u*dx+v*dz)*k));
    gap=Math.min(gap,Math.hypot(u-t*dx,v-t*dz)-radius);
  }
  return gap;
}

export function roadGrade(x,z,h) {
  const level=gradedRoad(x,z,h);
  // On leaving the public cart road take the rise over the whole
  // cottage approach, and ease into the middle court by the smithy.
  if(z< -420 && z> -482 && x< -328 && x> -375) {
    const offset=x+355+.2*(z+420);
    const w=ease(Math.min((17-Math.abs(offset))/12,(-z-420)/4,(z+482)/8));
    return level+(3+.095*(-420-z)-level)*w;
  }
  if(z< -488 && z> -509 && Math.abs(x+190)<14) {
    const w=ease(Math.min((14-Math.abs(x+190))/9,(-z-488)/7,(z+509)/9));
    return level+(16.28+.059*(z+488)-level)*w;
  }
  // The field road is lower than the loading floor. Begin the
  // descent at the last store so that loaded carts can take the fork.
  if(z< -685 && z> -753 && Math.abs(x+188)<17) {
    const w=ease(Math.min((17-Math.abs(x+188))/10,(-z-685)/10,(z+753)/6));
    const crossfall=(x+183)*(x< -183?.075:.057)*ease((-z-713)/25);
    return level+(11+.072*(750+z)+crossfall-level)*w;
  }
  // Keep the verge below the west gable of the smithy.
  if(x> -170 && x< -138 && z> -518 && z< -496) {
    const edge=Math.max(Math.abs(x+154)-9.25,z+504.5);
    return h+(level-h)*ease(edge/6);
  }
  // Stop the bank of the new lane short of the forcing-house foundation.
  if(x>249 && x<273 && z> -186 && z< -142) {
    const edge=Math.max(Math.abs(x-261)-4.25,Math.abs(z+164)-16);
    return h+(level-h)*ease(edge/5);
  }
  // The two graded shoulders overlap here. Restore an even descent to
  // the terrace between the centre lines, easing off at both junctions.
  if(z>722 && z<750 && Math.abs(x+7)<8) {
    const t=(1-ease((Math.abs(x+7)-1.2)/6.8))*ease((z-722)/3)*(1-ease((z-747)/3));
    return level+t*(3.5+.19*Math.max(0,z-725)-level);
  }
  // Match the gravel at the final plank without grading the deck.
  if(x<187 || x>193 || z<625 || z>634)return level;
  const t=ease((z-625)/2.75)*(1-ease((z-630)/4))*(1-ease((Math.abs(x-190)-.95)/2));
  return level+t*(.62+.137*(z-627.75)-level);
}
function gradedRoad(x,z,h) {
  const id=key(x,z);
  // Preserve the carriageway through junctions. Feather the footpath
  // earthworks out across its verge rather than into the wheel tracks.
  const road=cells.get(id),path=walks.get(id);
  let level=bed(road,x,z,h);
  const local=x> -255 && x<194 && z> -97 && z<348;
  const arc=local&&arcBed.get(id),spur=local&&spurBed.get(id);
  const clearance=arc || spur?roadGap(road,x,z):5;
  if(arc && clearance>0) level+=(bed(arc,x,z,level)-level)*ease(clearance/5);
  if(spur && clearance>0) level+=(bed(spur,x,z,level)-level)*ease(clearance/5);
  // Blend over the mill road at the fork, even where its centreline is nearer.
  if(x< -365 && x> -480) level=bed(gateGrid.get(id),x,z,level);
  if(Math.abs(x-CASTLE.x)<47 && Math.abs(z-CASTLE.z)<49) return castleRelief(x,z,level);
  // Below the resting place the straight ramp takes precedence over
  // the feathered bank of the circuit running across its head.
  if(z>290 && z<316 && Math.abs(x)<10)
    level+=(h-level)*ease((z-290)/2)*(1-ease((Math.abs(x)-3)/7));
  if(!path) return level;
  const walk=bed(path,x,z,level);
  if((!road && !arc && !spur) || walk===level) return walk;
  // The mill footpath ends against this path. Its first few metres have
  // zero formation weight, so avoid carving the natural bank through
  // the middle of the walk at the junction.
  const dx=x-millLink[0][0],dz=z-millLink[0][1];
  if(dx*dx+dz*dz<121) {
    const influence=ease((11-Math.hypot(dx,dz))/7)*ease((dx+dz*.22+1.5)/1.5);
    level+=(walk-level)*influence;
  }
  const gap=arc || spur?Math.min(clearance,roadGap(arc,x,z),roadGap(spur,x,z)):roadGap(road,x,z);
  // Shorten the verge transition where the descending south walk crosses the drive.
  const verge=arc?5-2.5*ease((20-Math.abs(x-36))/6):5;
  return level+(walk-level)*ease(gap/verge);
}

// The outer meadow normally samples at 24 m. Split only tiles close
// enough to contain the graded bed or its drainage channel.
export function nearBed(x,z,r) {
  const grid=z>930 || x>1350?cells:walks;
  const cell=grid.get(key(x,z));
  if(!cell) return false;
  for(const {a,dx,dz,k} of cell) {
    const u=x-a.x,v=z-a.z,t=Math.min(1,Math.max(0,(u*dx+v*dz)*k));
    if((u-t*dx)**2+(v-t*dz)**2<(r+8)**2) return true;
  }
  return false;
}
function bed(cell,x,z,h) {
  if(!cell) return h;
  let best=Infinity,level,weight,farm;
  for(const {a,b,dx,dz,k,radius,yard,reach} of cell) {
    const u=x-a.x,v=z-a.z,t=Math.min(1,Math.max(0,(u*dx+v*dz)*k));
    const d=(u-t*dx)**2+(v-t*dz)**2;
    if(d>=best || d>=reach) continue;
    best=d;farm=yard;
    level=a.y+(b.y-a.y)*t;
    if(a.crown!==undefined) {
      const across=Math.sqrt(d),crown=a.crown+t*(b.crown-a.crown);
      // Roll the gravel into a shallow grass swale beside each edge.
      level-=crown*(Math.min(across,radius)+2*ease(1-Math.abs(across-radius-.55)/.7));
    }
    if(a.cut!==undefined) {
      const across=Math.sqrt(d),slope=a.cut+(b.cut-a.cut)*t;
      // Ease the change of camber and taper the uphill drain through
      // reversals of crossfall so it cannot jump from bank to bank.
      const drain=a.drain+(b.drain-a.drain)*t;
      const ditch=ease(1-Math.abs(across-4.4)/1.35);
      const uphill=ease((u-t*dx)*slope/.12);
      level-=drain*(.022*Math.min(across,radius)+.22*ditch*uphill);
    }
    weight=(a.weight+(b.weight-a.weight)*t)*(1-ease((Math.sqrt(d)-radius)/(a.bank+(b.bank-a.bank)*t)));
  }
  if(best===Infinity) return h;
  if(farm) {
    const gap=Math.max(Math.abs(x-farm[0])-56,Math.abs(z-farm[1])-77);
    weight*=ease(gap/16);
  }
  return h+(level-h)*weight;
}
