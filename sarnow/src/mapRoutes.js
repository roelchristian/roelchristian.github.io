import {park} from './landPlan.js';
import {inside} from './groundcover.js';
import {gateX,gateZ,halfSpan} from './parkGate.js';
import {westPier} from './westVisits.js';
import {westWalks,westRide} from './westRoutes.js';
import {limeWalkZ} from './towerWalkPlan.js';
import {northLawnWalk,southLawnWalk} from './lakeLawn.js';
import {terraceStep,terraceBlocked} from './terracePlan.js';
import {courtGround,courtWell,courtStairPath,lakeWalk} from './courtPlan.js';
import {esplanadeFloor,promenade,innerEdge} from './esplanadePlan.js';
import {e2Plan,flight,galleryEnd} from './e2Plan.js';
import {loggiaHeight,upperLoggia,loggiaBounds,loggiaStair,arcadePoint,arcadeEnd,arcadeBays,summerTower} from './loggiaPlan.js';
import {pondPath,keeperWalk} from './valleyPlan.js';
import {forestTracks} from './medForest.js';
import {districtRoutes} from './districtPlan.js';
import {roadAt} from './roadFollow.js';
import {CASTLE} from './castlePlan.js';
import {castleStep} from './castleTower.js';
import {flights as railFlights,railSurface,railPlan,activeFlight} from './railFloors.js';
import {townRoads,officeWalks} from './drohobyczPlan.js';
import {stationRoads,platformExit,X as sx,Z as sz} from './stationPlan.js';
import {sideRoads} from './liszniaPlan.js';
import {regionRoutes} from './regionPlan.js';
// Plan only the leg on the visitor's current floor or means of travel.
// Nothing here runs in the draw loop or changes the movement collision rules.
import {canStand,onIsland,fall} from './estate.js';
import {hallAccess} from './seehalle.js';
import {shedFloor} from './boathouse.js';
import {islandDeck,islandPier,islandWalk} from './island.js';
import {boathouseHome,woodlandPier,woodlandDeck} from './landing.js';
import {boatClear,shed} from './rowing.js';
import {roads,guestHalt,courtFootways,kitchenWalks} from './grounds.js';
import {seePier,seeDeck} from './seeWalk.js';
import {alderLink,landingWalk,seeBankWalk,exedraWalk} from './parkWalks.js';
import {parkVehicle} from './parkSurface.js';
import {iceCart,passingBays,lakeAxis,guestSweep,erlenHalt} from './parkroads.js';
import {northPaths,northStair} from './northWalk.js';
import {palm,glassRoom,houses as conservatories,yardKinds} from './glassPlan.js';
import {hillRoads} from './hillWalk.js';
import {bridleway,hillFootpath,woodlandWalk,southernPromenade,spurWalks} from './hillPlan.js';
import {groundFurniture} from './palacePlan.js';
import {cellarPlan} from './cellarPlan.js';
import {doorsByLevel} from './palaceDoors.js';
import {palaceLevel,thresholds} from './palaceAccess.js';
import {openingAt,court,courtOval,gardenAxis,onSalonTerrace} from './palaceThresholds.js';
import {stairWells,runs,flights,storey} from './palaceStairs.js';

const point=p=>[p.x,p.z],distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
import {bookStair,stairLine} from './libraryGallery.js';
import {levels,mainWell,sideWells} from './schemePlan.js';
const flats=[cellarPlan,...levels];
const sheets=new Map();
// Survey metres, with one metre of guard cells around the enlarged wings.
// Build a floor only on the first route request, never when opening the map.
const step=.125,halfWidth=arcadeEnd+1,east=68,west=-(summerTower.z+11+4),offset=11+east;
const W=2*halfWidth/step,H=(east-west)/step;
const pixel=(x,z)=>Math.round((x+halfWidth)/step)+W*Math.round((z+offset)/step);
const world=i=>[(i%W)*step-halfWidth,Math.floor(i/W)*step-offset];

// Rasterise the actual wall, furniture, column and folded-door footprints
// once per floor. The extra margin covers rounding between grid samples.
function floorSheet(level) {
  if(sheets.has(level)) return sheets.get(level);
  const plan=flats[level+1],mask=new Uint8Array(W*H);
  function block(a,b,c,d,pad=.231,square=false) {
    const first=Math.max(0,Math.ceil((b-pad+halfWidth)/step));
    const last=Math.min(W,Math.floor((d+pad+halfWidth)/step)+1);
    const top=Math.max(0,Math.ceil((east-c-pad)/step));
    const end=Math.min(H,Math.floor((east-a+pad)/step)+1);
    for(let i=top;i<end;i++) {
      const e=east-i*step, de=Math.max(0,a-e,e-c);
      for(let j=first;j<last;j++) {
        const x=j*step-halfWidth, ds=Math.max(0,b-x,x-d);
        if(square || de*de+ds*ds<pad*pad) mask[i*W+j]=1;
      }
    }
  }
  if(level>=0) {
    mask.fill(1);
    const fill=(l,t,r,b)=>{
      const from=Math.ceil((halfWidth+l)/step),to=Math.floor((halfWidth+r)/step)+1;
      for(let i=Math.ceil((offset-b)/step);i<=Math.floor((offset-t)/step);i++)mask.fill(0,i*W+from,i*W+to);
    };
    for(const room of plan.rooms)fill(...room);
    if(level<2)for(const [a,b,c,d] of e2Plan(level===1).floors)fill(b,a+11,d,c+11);
    // The walk uses rectangular clearance at the hearths, glazing,
    // furniture and walls. A rounded corner can strand a guided walker.
    for(const [a,b,c,d] of plan.solids)block(a,b,c,d,.231,true);
  } else {
    for(const r of plan.walls)block(...r.slice(0,4));
    for(const r of plan.furniture??groundFurniture)block(...r.slice(0,4));
    for(const [a,b] of plan.columns)block(a,b,a,b,.70);
  }
  if(level>=1)block(...bookStair,.231,true);
  for(const well of level<0?stairWells.slice(1,3):sideWells)block(...well,.231,true);
  if(level===0 || level===1){
    // The state stair's front newels project 37 cm beyond the well.
    const [a,b,c,d]=mainWell;
    block(a,b,c+.14,d,.231,true);
  }
  for(const door of doorsByLevel[level]??[]) {
    if(door.locked)continue;
    const {e,s,east,w,offset,span,swing}=door;
    const a=offset,b=a+swing*(span-.04),lo=Math.min(a,b),hi=Math.max(a,b);
    for(const side of door.hinges) {
      const k=side*(w/2-.032);
      if(east) block(e+k,s+lo,e+k,s+hi,.201);
      else block(e+lo,s+k,e+hi,s+k,.201);
    }
  }
  // Rasterise the furnished wings once per sheet. Limit the per-cell
  // checks to the floor edges, new openings and the two terrace outlines.
  const upper=level===1, wings=upper || level===0 ? e2Plan(upper):null;
  if(wings) for(const group of [wings.walls,wings.furniture,wings.steps,wings.voids])
    for(const rect of group) block(...rect);
  for(let i=0;i<H;i++) {
    const z=i*step-offset,e=-11-z;
    for(let j=0;j<W;j++) {
      const x=j*step-halfWidth,s=Math.abs(x);
      if(level===0 && z>=court.z && z< -42.5 && s<.95) {
        mask[i*W+j]=0;
        continue;
      }
      if(upper && z>=1.99 && s>=47.5) {
        const deck=upperLoggia(x,z);
        if(deck!==undefined) {
          mask[i*W+j]=deck?0:1;
          continue;
        }
      }
      if(level<0 && (s>62 || (s<=13?e< -12 || e>13:s<48?e< -9 || e>10:e< -12 || e>(plan.eastLimit??49))))mask[i*W+j]=1;
    }
  }
  // Keep at most the adjacent pair during a stair transfer (under
  // 4.8 MiB for both masks, including the gallery and terrace extensions).
  if(sheets.size===2)sheets.delete(sheets.keys().next().value);
  sheets.set(level,mask);
  return mask;
}
function visible(a,b,free,interval) {
  const n=Math.ceil(distance(a,b)/interval);
  for(let i=1;i<n;i++) {
    const t=i/n;
    if(!free(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)) return false;
  }
  return true;
}

// Sparse visibility checks straighten long runs without losing door turns.
function simplify(chain,free,interval) {
  const out=[chain[0]];
  for(let i=0;i<chain.length-1;) {
    let end=i+1;
    for(let k=i+2;k<chain.length;k++) {
      if(!visible(chain[i],chain[k],free,interval)) break;
      end=k;
    }
    out.push(chain[end]);
    i=end;
  }
  return out;
}
let queue,prev;
function floorPath(mask,a,b) {
  function near(p) {
    const index=pixel(...p);
    if(mask[index]===0) return index;
    let best=-1,d=.64;
    for(let x=-5;x<=5;x++) for(let z=-5;z<=5;z++) {
      const i=index+x+z*W;
      if(mask[i]===0 && distance(world(i),p)<d) {best=i;d=distance(world(i),p);}
    }
    return best;
  }
  const start=near(a),end=near(b);
  if(start<0 || end<0) return [];
  queue??=new Int32Array(W*H);
  // Encode the four predecessor directions in one byte per cell.
  prev??=new Uint8Array(W*H);
  prev.fill(0);
  prev[start]=5;
  queue[0]=start;
  const dirs=[1,-1,W,-W];
  for(let head=0,tail=1;head<tail && !prev[end];head++) {
    const i=queue[head];
    for(let j=0;j<4;j++) {
      const k=i+dirs[j];
      if(mask[k]===0 && !prev[k]) {prev[k]=j+1;queue[tail++]=k;}
    }
  }
  if(!prev[end]) return [];
  const path=[];
  for(let i=end;i!==start;i-=dirs[prev[i]-1]) path.push(world(i));
  path.push(world(start));
  path.reverse();
  return simplify([a,...path,b],(x,z)=>{
    const u=(x+halfWidth)/step,v=(z+offset)/step;
    const l=Math.floor(u),r=Math.ceil(u),t=Math.floor(v)*W,d=Math.ceil(v)*W;
    return !(mask[l+t] || mask[l+d] || mask[r+t] || mask[r+d]);
  },step*.5);
}

function staircase(index,up) {
  const [,,east,south]=stairWells[index],run=runs[index]+.51;
  const xy=(u,v)=>index?[v,u-11-east]:[5.35-v,u-26.85];
  const mid=([a,b])=>(a+b)/2;
  const lower=mid(flights[index][0]),upper=mid(flights[index][1]);
  const line=[xy(-.56,lower),xy(run,lower),xy(run,upper),xy(-.56,upper)];
  return up?line:line.reverse();
}
function indoors(a,b,level,goal) {
  const mask=floorSheet(level);
  if(level===0) {
    const start=openingAt(...a);
    if(start) {
      const inner=[start.x-(start.depth+.4)*start.dx,start.z-(start.depth+.4)*start.dz];
      const next=indoors(inner,b,level,goal);
      if(next.points.length) next.points.unshift(a);
      return next;
    }
  }
  // Both galleries are continuous upstairs. Include the pavilion
  // flights as alternatives only when a change of storey is needed.
  if(goal!==level) {
    const up=goal>level,choices=[1,2],transfer=level===0 && up || level===1 && !up;
    if(transfer) choices.push(0);
    const stairs=choices.map(i=>staircase(i,up));
    if(level===2 || (level===1 && goal===2))stairs.push(up?stairLine:[...stairLine].reverse());
    if(level>=0&&goal>=0)for(const i of [1,2])stairs.push(staircase(i,up).map(([x,z])=>[x+Math.sign(x)*4.4,z-9.5]));
    if(transfer && (Math.abs(a[0])>=66 || Math.abs(b[0])>=66)) for(const side of [-1,1]) {
      const x=side*(flight.inner+flight.outer)/2;
      const line=[[x,-11-flight.foot-.52],[x,-11-flight.head+.52]];
      stairs.push(up?line:line.reverse());
    }
    const score=line=>distance(a,line[0])+distance(line.at(-1),b);
    for(const line of stairs.sort((l,r)=>score(l)-score(r))) {
      const path=floorPath(mask,a,line[0]);
      if(path.length) return {points:path.concat(line.slice(1)),via:up?'stairs-up':'stairs-down'};
    }
    return {points:[]};
  }
  if(goal===0 && gardenDoors.includes(b)) {
    const path=floorPath(mask,a,[b[0],b[1]-1.45]);
    if(path.length) path.push([b[0],b[1]+.18]);
    return {points:path,via:'exit'};
  }
  if(goal===0 && (b===front || b===terrace)) {
    const path=floorPath(mask,a,[0,b===front?-41.5:1]);
    // Continue through the door plane beyond the waypoint tolerance.
    if(path.length)path.push([b[0],b[1]+(b===front?-.18:.18)]);
    return {points:path,via:'exit'};
  }
  return {points:floorPath(mask,a,b)};
}
const front=point(thresholds[0]),terrace=point(thresholds[1]);
const gardenDoors=thresholds.filter(t=>Math.abs(t.x)===gardenAxis).map(point);
// The salon terraces are cul-de-sacs. Reach the private gardens
// laterally from the level ends of the main terrace.
function gardenSide([x,z]){
  const a=Math.abs(x);
  return a>=66 && a<galleryEnd && z>=-6.99 && z<innerEdge(a)?Math.sign(x):0;
}
function gardenPath(a,b) {
  const below=([x,z])=>x<0 && z>northStair.top;
  const approach=below(a)===below(b)?[]:northPaths[1][0].slice(1,4);
  if(below(a)) approach.reverse();
  const via=[a,...approach,b],points=[a];
  for(let i=1;i<via.length;i++) {
    const leg=local(via[i-1],via[i],canStand,.25);
    if(!leg.length)return [];
    points.push(...leg.slice(1));
  }
  return points;
}


// Small binary heap shared by the road network and local water/foot searches.
function push(heap,id,cost) {
  let i=heap.length;
  while(i>0) {
    const j=(i-1)>>1;
    if(heap[j][1]<=cost) break;
    heap[i]=heap[j];i=j;
  }
  heap[i]=[id,cost];
}
function pop(heap) {
  const first=heap[0],last=heap.pop();
  if(heap.length) {
    let i=0;
    while(2*i+1<heap.length) {
      let j=2*i+1;
      if(j+1<heap.length && heap[j+1][1]<heap[j][1]) j++;
      if(heap[j][1]>=last[1]) break;
      heap[i]=heap[j];i=j;
    }
    heap[i]=last;
  }
  return first[0];
}

// Used for the last few metres to a gate, landing or doorstep. Bound the
// number of visits so a submerged or isolated destination cannot stall a frame.
function local(a,b,free,unit=.65,limit=950,precision=.35) {
  const spacing=Math.min(precision,unit*.35);
  if(visible(a,b,free,spacing)) return [a,b];
  const heap=[],seen=new Set(),nodes=new Map();
  const start={x:0,z:0,p:a,g:0};
  push(heap,start,0);
  while(heap.length && seen.size<limit) {
    const node=pop(heap),{x,z,p,g}=node,k=x+z*4096;
    if(seen.has(k)) continue;
    seen.add(k);
    if(distance(p,b)<unit*4 && visible(p,b,free,spacing)) {
      const result=[b];
      for(let i=node;i;i=i.prev)result.push(i.p);
      return simplify(result.reverse(),free,spacing);
    }
    for(let u=x-1;u<=x+1;u++) for(let v=z-1;v<=z+1;v++) {
      const id=u+4096*v;
      if(seen.has(id)) continue;
      const cost=g+unit*(u!==x&&v!==z?Math.SQRT2:1);
      if(nodes.has(id) && nodes.get(id)<=cost) continue;
      const q=[a[0]+unit*u,a[1]+unit*v];
      if(!nodes.has(id) && !free(...q)) {nodes.set(id,0);continue;}
      if(!visible(p,q,free,spacing)) continue;
      const next={p:q,x:u,z:v,g:cost,prev:node};
      nodes.set(id,cost);
      push(heap,next,cost+1.12*distance(q,b));
    }
  }
  return [];
}

// Keep the surveyed curves, joining intersecting paths and their abutments.
// Build the graph on the first outdoor route only. The island has no land link.
// Only pedestrians can cross the two sets of glass doors. The landings
// meet the two walks immediately in front of and behind the palm house.
const palmLanding=[palm.x+palm.w/2+4.75,palm.z];
const palmCross=[palm.x,palm.z];
const palmPassage=[palmLanding,palmCross,[palm.x-palm.w/2-2.3,palm.z]];
// Gallery aisles connect both end flights to the doors under the dome.
// Give them their own nodes so a visitor can leave by the nearer end.
const galleryAisle=[[palmCross[0],palm.z-39],palmCross,[palmCross[0],palm.z+39]];
const onFoot=new Set([...officeWalks.map(([line])=>line),northLawnWalk,southLawnWalk,iceCart,...westWalks,...courtFootways,...kitchenWalks,alderLink,landingWalk,seeBankWalk,exedraWalk,hillFootpath,...spurWalks,pondPath,keeperWalk,palmPassage,galleryAisle,...northPaths.map(([line])=>line)]);
const ascents=new Set([bridleway,hillFootpath,woodlandWalk,southernPromenade,...spurWalks]);
let network;
function buildRoads() {
  const nodes=[],cells=new Map(),arcades=new Set();
  // Keep gravel walks at either side of the uninterrupted lawn.
  const garden=[[[[0,7.2],[0,20]],3],[[...lakeAxis,[0,342]],1.6]];
  function walk(line) {
    garden.push([line,2]);
    onFoot.add(line);
  }
  garden.push(...officeWalks,[palmPassage,2],[galleryAisle,1.8]);
  walk([[-275,50],[-249,50],[-220,50]]);
  walk([[-249,40],[-249,50],[-249,60]]);
  for(const site of conservatories)if(site.h<2)
    walk([[site.x,site.z-10],[site.x,site.z],[site.x,site.z+10]]);

  // The porch apron and pier are surfaced separately from the gravel walks.
  walk([guestHalt,alderLink.at(-1),exedraWalk[0]]);
  walk([landingWalk.at(-1),point(seePier)]);
  walk([[-39.7,314.2],[-39.7,326.6]]);
  walk([[-35,309.4],[-35,313.8],point(shed)]);
  walk([[-23,320],[-23,321],[-23,333.6],[-16.5,333.6],[-16.5,325]]);
  walk(promenade);
  for(const sign of [-1,1]) {
    const cross=limeWalkZ;
    walk([[0,20],[sign*19.5,20],[sign*19.5,cross],[0,cross]]);
    // Approach each court along its vaulted gate, keeping the turn to
    // the roof stair clear of the wall at the far end of the passage.
    const gate=sign*courtWell.gate;
    const [u,v]=courtStairPath[0];
    walk([[gate,courtOval.z+courtOval.rz*Math.sqrt(1-(gate/courtOval.rx)**2)],
      [gate,v],[gate,(courtWell.back+courtWell.front)/2]]);
    walk([[gate,v],[sign*u,v]]);
    const axis=sign*loggiaStair.axis,z=(loggiaBounds.back+loggiaBounds.front)/2;
    const arcade=[[sign*loggiaBounds.inner,z],[axis,z],[sign*arcadePoint(0)[0],z]];
    for(let i=0;i<arcadeBays;i++) {
      const [a,b]=arcadePoint(i/arcadeBays);
      arcade.push([sign*a,b]);
    }
    arcades.add(arcade);
    walk(arcade);
    walk([[axis,z],[axis,loggiaStair.foot]]);
  }
  // A rider can leave the bridleway for a garden destination. Through
  // traffic favours the carriage drive, even beside a broad promenade.
  const gardenLines=new Set(garden.map(([line])=>line));
  for(const [points,width] of [...roads,...hillRoads,...garden,...regionRoutes,...districtRoutes,...sideRoads,...townRoads,...stationRoads,...forestTracks]) {
    if(passingBays.has(points)) continue;
    const ascent=ascents.has(points);
    const walk=(ascent && points!==bridleway)||gardenLines.has(points)||(points!==westRide && parkVehicle(points,width)===false);
    let last;
    function append(p) {
      // Survey stations are at most four metres apart. Keep each stair
      // on the walking graph and let riders reach its landings by the drives.
      const footOnly=onFoot.has(points)||terraceStep(...p)!==undefined;
      const [x,z]=p,node={id:nodes.length,p,width,points,walk,footOnly,edges:[]};
      nodes.push(node);
      function join(other) {
        const d=distance(other.p,p);
        node.edges.push([other,d]);
        other.edges.push([node,d]);
      }
      if(last) join(last);
      last=node;
      const cell=Math.floor(x/5)+Math.floor(z/5)*65536;
      for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) {
        const near=cells.get(cell+i*65536+j);
        if(!near) continue;
        for(const other of near) if(other.points!==points) {
          // The arcade runs into a closed pavilion. Nearby walks below
          // the parapet have no connection except at the loggia steps.
          if(arcades.has(points) && Math.abs(x)>loggiaStair.axis ||
             arcades.has(other.points) && Math.abs(other.p[0])>loggiaStair.axis)continue;
          // The woodland path and ride share exact stones at forks.
          // Mere proximity on a hairpin can put them metres apart in height.
          const limit=ascent && ascents.has(other.points) ? .01 : Math.min(4.5,Math.max(2.35,(width+other.width)/2));
          if(distance(other.p,p)>limit)continue;
          // The chapel loop comes within joining distance of the flight
          // below it. Connect across the landing only, clear of the kerb.
          if(Math.abs(x)<90 && z>90 && z<180 &&
             !visible(p,other.p,(u,v)=>!terraceBlocked(u,v),.12))continue;
          join(other);
        }
      }
      if(!cells.has(cell))cells.set(cell,[]);
      cells.get(cell).push(node);
    }
    append(points[0]);
    for(let i=1;i<points.length;i++) {
      const a=points[i-1],b=points[i],n=Math.ceil(distance(a,b)/4);
      for(let j=1;j<n;j++) append([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);
      append(b);
    }
  }
  // A handful of door aprons are separate from the road network. Reach
  // them through a checked last leg instead of snapping to a dead component.
  const linked=new Set([nodes[0]]);
  for(const node of linked) for(const [other] of node.edges) linked.add(other);
  return nodes.filter(node=>linked.has(node)).map((node,id)=>{node.id=id;return node;});
}
// Map-guided rides follow their own chosen branch. Round a junction
// only if every chord clears the mounted collision envelope. Keep the
// two end approaches intact for doors and boarding points.
export function ridingLine(path,free) {
  if(path.length<3) return path;
  const line=[path[0]];
  for(let i=1;i<path.length-1;i++) {
    const p=path[i],[x,z]=p,[a,b]=path[i-1],[c,d]=path[i+1];
    const l=Math.hypot(a-x,b-z),r=Math.hypot(c-x,d-z);
    if(Math.min(l,r)<1.5) { line.push(p); continue; }
    const u=(a-x)/l,v=(b-z)/l,w=(c-x)/r,h=(d-z)/r;
    const turn=Math.acos(Math.max(-1,Math.min(1,-u*w-v*h)));
    if(turn<.15 || turn>2.15) { line.push(p); continue; }
    // A tangent arc spreads the change of heading evenly. Its greatest
    // lateral offset from the nearer arm is radius * (1 - cos(turn/2)).
    const half=turn/2,tangent=Math.tan(half);
    const radius=Math.min(.44*Math.min(l,r)/tangent,6/tangent,.72/(1-Math.cos(half)));
    const reach=radius*tangent,sign=Math.sign(v*w-u*h);
    const cx=x+u*reach+sign*v*radius,cz=z+v*reach-sign*u*radius;
    const n=Math.ceil(turn/.21),start=line.length;
    for(let j=0;j<=n;j++) {
      const angle=turn*j/n,along=radius*Math.sin(angle),normal=sign*radius*Math.cos(angle);
      const q=[cx-v*normal-u*along,cz+u*normal-v*along];
      if(!free(...q) || (j && !visible(line.at(-1),q,free,.12))) {
        line.length=start;
        line.push(p);
        break;
      }
      line.push(q);
    }
  }
  line.push(path.at(-1));
  return line;
}
// A junction in the road survey can fall on a stair cheek or a gatepost.
// Keep the survey on either side and route the short obstructed span on foot.
function clearFootway(path,free){
  const out=[path[0]];
  for(let i=1;i<path.length;i++){
    const a=out.at(-1),b=path[i];
    // Only the inner gardens and service courts share these narrow crossings.
    if(Math.min(a[0],b[0])>270||Math.max(a[0],b[0])<0||
       Math.min(a[1],b[1])>260||Math.max(a[1],b[1])< -350){
      out.push(b);continue;
    }
    if(i<path.length-1&&!free(...b))continue;
    if(visible(a,b,free,.28)){out.push(b);continue;}
    const bypass=local(a,b,free,.85,1800,.12);
    if(!bypass.length)return [];
    out.push(...bypass.slice(1));
  }
  return out;
}
const gateApproach={x:gateX-5,z:gateZ};
function byRoad(a,b,ride) {
  const approachingGate=b[0]===gateApproach.x && b[1]===gateZ;
  const free=(x,z)=>canStand(x,z,ride);
  // Preserve a straight bearing over the full length of the northern arm,
  // even when both endpoints fall between network survey stations.
  if(!ride && a[1]===palm.z && b[1]===palm.z && Math.max(a[0],b[0])<=-5.4 &&
    Math.min(a[0],b[0])>=palmPassage.at(-1)[0] && visible(a,b,free,.1)) return [a,b];
  if(distance(a,b)<30 && visible(a,b,free,.4)) {
    if(!ride) return [a,b];
    const start=roadAt(...a),end=roadAt(...b);
    // Keep direct access to open fields and yards. Between two roads only
    // take a straight line if the entire chord stays on the road surface.
    if(!start || !end || visible(a,b,(x,z)=>!!roadAt(x,z),.5)) return [a,b];
  }
  const nodes=network??=buildRoads();
  function approach(p,other) {
    const room=!ride && glassRoom(...p);
    // Use the central passage in each service building, then the
    // door facing the destination. The nearest node can lie across a wall.
    if(room && yardKinds.includes(room.key)) {
      const turn=[room.x,room.z+(room.key==='gardener'||room.key==='stove'?1.5:0)];
      if(visible(p,turn,free,.1)) {
        const targets=nodes.filter(n=>distance(n.p,turn)<10 && distance(n.p,turn)>1.9)
          .sort((a,b)=>distance(a.p,other)-distance(b.p,other));
        for(const node of targets) if(visible(turn,node.p,free,.1)) return {node,path:[p,turn,node.p]};
      }
    }
    const near=[];
    let max=Infinity;
    for(const node of nodes) {
      if(ride && node.footOnly) continue;
      const d=(node.p[0]-p[0])**2+(node.p[1]-p[1])**2;
      if(d>=max) continue;
      near.push({node,d});
      near.sort((l,r)=>l.d-r.d);
      if(near.length>12) near.pop();
      if(near.length===12) max=near[11].d;
    }
    for(const {node} of near) {
      if(distance(p,node.p)<.00001) return {node,path:[p]};
      if(visible(p,node.p,free,.18)) return {node,path:[p,node.p]};
    }
    const node=near[0].node;
    return {node,path:local(p,node.p,free)};
  }
  const start=approach(a,b),end=approach(b,a);
  const best=new Float64Array(nodes.length).fill(Infinity),before=new Int32Array(nodes.length).fill(-1);
  const heap=[],visited=new Uint8Array(nodes.length);
  best[start.node.id]=0;
  push(heap,start.node,0);
  while(heap.length) {
    const node=pop(heap);
    if(visited[node.id])continue;
    visited[node.id]=1;
    if(node===end.node) {
      if(!start.path.length || !end.path.length) break;
      // Coalesce straight sections once, rather than stroking hundreds
      // of collinear segments each time the minimap follows the rider.
      const path=[];
      for(let id=node.id;id>=0;id=before[id]) {
        const p=nodes[id].p,l=path.length;
        if(l && distance(p,path[l-1])<.001)continue;
        if(l>=2 && distance(p,path[l-2])+.000001>=distance(p,path[l-1])+distance(path[l-1],path[l-2])) path.pop();
        path.push(p);
      }
      const result=[...start.path.slice(0,-1),...path.reverse(),...end.path.reverse().slice(1)];
      // Joining an aisle between survey stations can insert a short
      // out-and-back at either end. Drop only the collinear overlap.
      if(ride || glassRoom(...a) || glassRoom(...b)) {
        for(const start of [true,false]) {
          if(result.length<3) break;
          const [p,q,r]=start?result:result.slice(-3);
          if(Math.abs((p[0]-q[0])*(q[1]-r[1])-(p[1]-q[1])*(q[0]-r[0]))<1e-7 &&
             (!ride || visible(p,r,free,.12)))
            result.splice(start?1:-2,1);
        }
      }
      return ride?ridingLine(result,free):clearFootway(result,free);
    }
    for(const [other,d] of node.edges) {
      if(ride && other.footOnly) continue;
      const width=Math.min(node.width,other.width);
      // Keep walkers under the gallery rather than in the carriage pull-in.
      const pullIn=!ride && node.points===guestSweep && other.points===guestSweep;
      // Prefer the outside roads to leaving through the very gate we
      // are about to enter. Keep isolated tracks connected to the graph.
      const detour=approachingGate && inside(park,...other.p) ? 50 : 1;
      const g=best[node.id]+d*detour*(pullIn?2:ride && (node.walk||other.walk)?4:ride && width<2.4?width<1.7?4:1.8:1);
      if(g>=best[other.id])continue;
      before[other.id]=node.id;best[other.id]=g;
      push(heap,other,g+distance(other.p,end.node.p));
    }
  }
  return distance(a,b)<130?local(a,b,free):[];
}
function island(p) {
  return islandDeck(...p)!==null || onIsland(...p);
}
// The public passage is also the shortest route from the train.
// Use the actual door centres where a coarse road grid clips a jamb.
function stationPassage([x,z]){
  const u=x-sx,v=z-sz;
  if(Math.abs(u)>23.5||Math.abs(v)>5.65)return null;
  const at=(a,b)=>[sx+a,sz+b];
  if(u< -8.2){
    const office=[at(-15.7,-2.25),at(-15.7,-.57)];
    const path=[at(-11.99,0),at(-11.99,5.2),at(0,5.2),at(0,0)];
    if(v< -1.32)path.unshift(...office);
    const start=local([x,z],path[0],canStand,.24,2300);
    if(!start.length)return null;
    return [...start.slice(1),...path.slice(1)];
  }
  if(u>8.1){
    const start=local([x,z],at(u,0),canStand,.22,1300);
    if(start.length)return [...start.slice(1),at(0,0)];
  }
  if(visible([x,z],at(0,0),canStand,.08))return [at(0,0)];
  return null;
}
// Build a route out to the street, retaining the storey at each landing.
// Flat searches cannot cross an open stairwell. Only the flight itself
// links successive floors.
function staffPath(p){
  let rise=p.railRise||0;
  const x=p.x-sx,z=p.z-sz;
  if(x< -71||x>27||z< -7||z>44)return;
  const floor=railPlan(x,z,rise),stair=activeFlight(x,z,rise);
  if(!floor&&!stair&&!rise)return;
  const path=[point(p)],at=(u,v)=>[sx+u,sz+v];
  function across(u,v){
    const free=(a,b)=>typeof railSurface(a,b,rise,false,true)==='number';
    const run=local(path.at(-1),at(u,v),free,.18,6000);
    if(!run.length)return false;
    path.push(...run.slice(1));
    return true;
  }
  function descend(f){
    path.push(at(f.x,f.a+Math.sign(f.a-f.b)*.72));
    rise=f.lo;
  }
  if(stair)descend(stair);
  if(x> -40){
    const f=railFlights[x<0?0:1];
    if(!stair){
      if(!across(f.x,-4.28))return [];
      descend(f);
    }
  }else{
    const service=z<20;
    for(const f of service?[railFlights[2]]:[railFlights[4],railFlights[3]]){
      if(rise<f.hi-.1)continue;
      if(!across(f.x,f.b+Math.sign(f.b-f.a)*.72))return [];
      descend(f);
    }
    if(!across(-58,service?5.5:33.15))return [];
    path.push(at(-58,service?7.6:31.3));
  }
  return path;
}
// The first and third flights overlap in plan. Use the visitor's height
// to choose the next landing, then follow the turns down to the court.
function leaveRoof({x,z,courtRise}) {
  const sign=x<0?-1:1;
  let start=courtStairPath.length,best=Infinity;
  if(z<lakeWalk.back) for(let i=1;i<courtStairPath.length;i++) {
    const [a,b,h]=courtStairPath[i-1],[u,v,k]=courtStairPath[i];
    const t=Math.max(0,Math.min(1,((sign*x-a)*(u-a)+(z-b)*(v-b))/((u-a)**2+(v-b)**2)));
    const d=Math.hypot(a+(u-a)*t-sign*x,b+(v-b)*t-z,h+(k-h)*t-courtRise);
    if(d<best) {best=d;start=i;}
  }
  const points=[[x,z]];
  for(let i=start-1;i>=0;i--) {
    const [u,v]=courtStairPath[i];
    points.push([sign*u,v]);
  }
  return points;
}
function leg(camera,target) {
  const a=point(camera),b=point(target);
  if(camera.courtRise) return {points:leaveRoof(camera),via:'stairs-down'};
  if(camera.inCastle) {
    const {x,z}=CASTLE,level=camera.castleLevel;
    const free=(u,v)=>castleStep({inCastle:true,castleLevel:level},u,v)===true;
    const points=local(a,level?[x-.79,z+.54]:[x+4.92,z],free,.13,5500);
    if(points.length) points.push(level?[x-.79,z+1.04]:[x+5.45,z]);
    return {points,via:level?'stairs-down':'exit'};
  }
  const startGate=!camera.inPalace && onSalonTerrace(...a);
  const endGate=!target.inPalace && onSalonTerrace(...b);
  const gate=x=>gardenDoors.find(([u])=>u*x>0);
  if(startGate) {
    if(endGate && a[0]*b[0]>0)return {points:[a,b]};
    return {points:[a,gate(a[0])],via:'entrance'};
  }
  const fromGarden=!camera.inPalace && gardenSide(a),toGarden=!endGate && !target.inPalace && gardenSide(b);
  const landing=s=>({x:s*64,z:4.8});
  if(fromGarden){
    if(fromGarden===toGarden)return {points:gardenPath(a,b)};
    const exit=landing(fromGarden),path=gardenPath(a,point(exit));
    if(!path.length)return {points:[]};
    const rest=leg(exit,target);
    return rest.points.length?{...rest,points:path.concat(rest.points.slice(1))}:rest;
  }
  if(toGarden){
    const entry=landing(toGarden),first=leg(camera,entry);
    if(first.via || !first.points.length)return first;
    const path=gardenPath(point(entry),b);
    return {points:path.length?first.points.concat(path.slice(1)):[]};
  }
  const door=camera.inPalace && endGate?gate(b[0]):(camera.inPalace?b:a)[1]>-10?terrace:front;
  if(camera.inPalace)
    return indoors(a,target.inPalace?b:door,palaceLevel(camera.palaceRise),target.inPalace?palaceLevel(target.palaceRise):0);
  if(camera.boat) {
    const boat=camera.boat;
    const guest=seeDeck(...b)!==null || target.label==='Lake house' || target.slug==='seehaus-walk' || target.slug==='erlenloggia';
    const dock=target.slug===westPier.slug || target.label===westPier.label ? [westPier.x,westPier.launchZ]
      :guest?[seePier.x,seePier.z-4.8]:woodlandDeck(...b)!==null ? [woodlandPier.x,woodlandPier.z-4.8]
      : island(b)?[islandPier.x,islandPier.z-4.6]:boat.inside?[boathouseHome.x,shed.launchZ]:[0,347.5];
    const from=point(boat),free=(x,z)=>boatClear(boat,x,z);
    if(boat.inside && (dock[1]===shed.launchZ || boat.z<339)) {
      const turn=[boathouseHome.x,354];
      if(!visible(from,dock,free,.35) && visible(from,turn,free,.35) && visible(turn,dock,free,.35))
        return {via:'land',points:[from,turn,dock]};
    }
    // The island masks both home berths. Check the open channel south
    // of its tip before spending the local search budget on the shore.
    if(Math.min(boat.z,dock[1])<380 && Math.max(boat.z,dock[1])>640) {
      const turn=[14,500];
      // The returning veranda masks a straight course to the house.
      // Leave the inlet first, then round the obelisk in open water.
      if(boat.inside){
        const fairway=[boathouseHome.x,354];
        const [near,far]=boat.z<380?[fairway,turn]:[turn,fairway];
        if(visible(from,near,free,.35) && visible(near,far,free,.35) && visible(far,dock,free,.35))
          return {via:'land',points:[from,near,far,dock]};
      }
      if(visible(from,turn,free,.35) && visible(turn,dock,free,.35))
        return {via:'land',points:[from,turn,dock]};
    }
    return {via:'land',points:local(from,dock,free,2.5,1800)};
  }
  if(island(a)) {
    const dest=island(b)?b:point(islandPier),via=island(b)?null:'board';
    // Follow the narrow ridge in either direction without searching the whole island.
    if(a[0]>-73 || dest[0]>-73) {
      const line=[point(islandPier),...islandWalk];
      const nearest=p=>line.reduce((i,q,j)=>distance(p,q)<distance(p,line[i])?j:i,0);
      const i=nearest(a),j=nearest(dest);
      const spine=i<=j?line.slice(i,j+1):line.slice(j,i+1).reverse();
      const points=[a];
      for(const p of [...spine,dest]) {
        const leg=local(points.at(-1),p,canStand,.4);
        if(!leg.length)return {points:[]};
        points.push(...leg.slice(1));
      }
      return {points,via};
    }
    return {points:local(a,dest,canStand,.5),via};
  }
  const ride=!!camera.mounted;
  if(ride && !target.inPalace) {
    // Leave the horse before entering a vaulted passage or climbing
    // the raised promenade. Navigation resumes on foot at the halt.
    const approach=courtGround(...b)?[0,courtOval.z+courtOval.rz]:
      loggiaHeight(...b)!==undefined?[Math.sign(b[0])*loggiaStair.axis,loggiaStair.foot+4]:
      esplanadeFloor(...b)!==undefined?[0,22]:null;
    if(approach) return {via:'dismount',points:byRoad(a,approach,true)};
  }
  if(ride && target.slug==='swiss-shelter') {
    // The viewpoint is inside the shelter. Leave the horse at the
    // nearest fork, where the same station starts the last walk.
    const stones=new Set(woodlandWalk.map(p=>p.join(',')));
    let fork;
    for(const p of bridleway) if(stones.has(p.join(',')) &&
      (!fork || distance(p,b)<distance(fork,b))) fork=p;
    if(fork) return {via:'dismount',points:byRoad(a,fork,true)};
  }
  if(ride && (seeDeck(...b)!==null || target.slug==='seehaus-walk' || target.slug==='erlenloggia'))
    return {via:'dismount',points:byRoad(a,target.slug==='erlenloggia'?erlenHalt:guestHalt,true)};
  if(ride && target.slug===westPier.slug)
    return {via:'dismount',points:byRoad(a,westWalks[5].at(-1),true)};
  if(ride && woodlandDeck(...b)!==null)
    return {via:'dismount',points:byRoad(a,[woodlandPier.x,633],true)};
  if(ride && (target.slug==="ticket-hall" || target.slug==="platform" || target.stationRoom || target.train))
    return {via:"dismount",points:byRoad(a,[4020,-12900],true)};
  const pavilion=p=>hallAccess(...p)===true || shedFloor(...p)!==null;
  if(ride && pavilion(b)) return {via:'dismount',points:byRoad(a,hallAccess(...b)?[-23,317]:[-35,307],true)};
  if(!ride && pavilion(a) && pavilion(b)) {
    const link=[[-35,313.8],[-31.6,313.8],[-31.6,319],[-28,319],
      [-28,320],[-27,320],[-27,321],[-23,321]];
    // A visitor already on the narrow south finger need not walk
    // back to the workshop to reach the gallery.
    const work=hallAccess(...a)===true?b:a;
    if(work[0]>-32 && work[1]>314.2)link.splice(0,2);
    if(hallAccess(...a)===true)link.reverse();
    if((hallAccess(...a)===true)!==(hallAccess(...b)===true)){
      const pts=[a];
      for(const p of [...link,b]){
        const segment=local(pts.at(-1),p,canStand,.18,1300);
        if(!segment.length)return {points:[]};
        pts.push(...segment.slice(1));
      }
      return {points:pts};
    }
  }
  if(island(b)) {
    const ready=pavilion(a) && (camera.shedReady??camera.boats?.some(q=>q.inside && q.home));
    return {via:'board',points:ready?leg(camera,shed).points:byRoad(a,[0,342],ride)};
  }
  if(target.inPalace || endGate) {
    const path=byRoad(a,door===front?[0,courtOval.z+courtOval.rz]:[0,7.2],ride);
    if(path.length)path.push(door);
    return {via:'entrance',points:path};
  }
  const staffOut=staffPath(camera),staffIn=staffPath(target);
  if(staffOut||staffIn){
    if(staffOut?.length===0||staffIn?.length===0)return {points:[]};
    const first=staffOut||[a],last=staffIn||[b];
    // A shared landing shortens transfers within one house.
    if(staffOut&&staffIn&&distance(first.at(-1),last.at(-1))<.01){
      while(first.length>1&&last.length>1&&distance(first.at(-2),last.at(-2))<.01){
        first.pop();last.pop();
      }
      return {points:first.concat(last.reverse().slice(1)),railway:true};
    }
    const outside=([x,z])=>({x,z});
    const middle=leg(staffOut?outside(first.at(-1)):camera,staffIn?outside(last.at(-1)):target);
    if(!middle.points.length)return middle;
    return {...middle,railway:true,points:[...first.slice(0,-1),...middle.points,...last.reverse().slice(1)]};
  }
  const leave=stationPassage(a),enter=stationPassage(b);
  if(leave&&enter&&visible(a,b,canStand,.08))return {points:[a,b]};
  if(leave||enter){
    const front=leave?[a,...leave]:[],back=enter?[...enter].reverse().concat([b]):[];
    const out=platformExit(...a),into=platformExit(...b);
    const bridge=leave&&enter?[]:out?[a,...out]:into?[...into].reverse().concat([b]):
      byRoad(front.at(-1)??a,back[0]??b,false);
    if(!bridge.length&&!(leave&&enter))return {points:[]};
    // Remove retraced stretches where the parcels passage joins the front entrance.
    const points=[];
    for(const p of [...front,...bridge,...back]){
      while(points.length>=2){
        const q=points.at(-2),r=points.at(-1);
        if(Math.abs((r[0]-q[0])*(p[1]-r[1])-(r[1]-q[1])*(p[0]-r[0]))>.00001)break;
        points.pop();
      }
      if(!points.length||distance(points.at(-1),p)>.001)points.push(p);
    }
    return {points};
  }
  const from=platformExit(...a),to=platformExit(...b);
  if(from||to){
    // Transfers use the direct platform walk, without doubling back via the hall.
    if(from&&to){from.pop();to.pop();}
    const first=from?[a,...from]:[],last=to?[...to].reverse().concat([b]):[];
    const middle=from&&to?[]:byRoad(first.at(-1)??a,last[0]??b,false);
    if(!middle.length&&!(from&&to))return {points:[]};
    const points=[...first,...middle,...last];
    return {points:points.filter((p,i)=>!i||distance(p,points[i-1])>.001)};
  }
  return {points:byRoad(a,b,ride)};
}
function courtArrival(camera,target) {
  if(target.label!=='Court' || inside(park,camera.x,camera.z)) return leg(camera,target);
  // Preserve transfers and station exits. At the sill itself continue
  // forwards, even if the visitor is already between the gate leaves.
  const near=camera.x>=gateApproach.x && camera.x<gateX && Math.abs(camera.z-gateZ)<halfSpan-1;
  const approach=near?{points:[point(camera)]}:leg(camera,gateApproach);
  if(approach.via || !approach.points.length) return approach;
  const drive=leg({x:gateX+3,z:gateZ,mounted:camera.mounted},target);
  if(!drive.points.length) return drive;
  return {...drive,railway:approach.railway,points:[...approach.points,[gateX,gateZ],...drive.points]};
}

export function planRoute(camera,target) {
  if(target.crossing && !camera.boat && Math.hypot(camera.x,camera.z-339.88)<2){
    const {points}=leg({ ...camera,boat:{x:0,z:347.5,inside:false}},target);
    return {target,points:points.length?[[camera.x,camera.z],...points]:[],via:'board',mode:'walk'};
  }
  const reach=target.promenade;
  if(reach && !!camera.mounted===!!target.mounted && !camera.boat && Math.hypot(camera.x-reach[0][0],camera.z-reach[0][1])<4.1)
    return {target,points:[[camera.x,camera.z],...reach.slice(1)],via:null,mode:camera.mounted?'ride':'walk'};
  const {points,via=null,railway}=courtArrival(camera,target);
  return {target,points,railway,via:points.length?via:'bearing',mode:camera.boat?'boat':camera.mounted?'ride':'walk'};
}
