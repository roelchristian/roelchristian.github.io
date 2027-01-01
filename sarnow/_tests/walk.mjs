import {e2Inside} from '../src/e2Plan.js';
import {loggiaBounds} from '../src/loggiaPlan.js';
import {palaceFloor,westFoot,pavilionEnd,gardenAxis,galleryWest} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {project,heading} from '../src/map.js';
import {buildPark} from '../src/park.js';
import {buildPalace} from '../src/palace.js';
import {batches} from '../src/mesh.js';
import {ground,terrain,canStand,views,trees} from '../src/estate.js';

// Positive X is south and positive Z is west. Map headings must agree
// with forward motion in both ground and aerial views.
for(const view of views) {
  assert.deepEqual(project(view.x,view.z,view,1),[0,0]);
  const [u,v]=project(view.x+Math.sin(view.yaw),view.z-Math.cos(view.yaw),view,1);
  const [dx,dy]=heading(view.yaw);
  assert.ok(Math.hypot(dx-u,dy-v)<1e-10);
}
assert.deepEqual(project(1,2,{x:0,z:0},3),[-6,3]);

buildPark();
for(const [x,z,r] of trees) {
  const s=Math.abs(x);
  if(s>pavilionEnd)continue;
  const {inner,outer,back,front}=loggiaBounds;
  const inside=e2Inside(x,z) || s>52 && s<66 && z> -77 && z<2 || s>inner && s<outer && z>back && z<front;
  assert.ok(!inside || r<.3,'Planting inside gallery, pavilion or loggia at '+[x,z]);
}
buildPalace();
assert.ok(batches.size>0);
for(const block of batches.values()) {
  assert.ok(Number.isFinite(block.radius));
  assert.equal(block.data.count%3,0);
}
for(const v of views.filter(v=>!v.y)) assert.ok(canStand(v.x,v.z),v.label);
assert.equal(ground(0,7),palaceFloor);
assert.equal(ground(0,335),.94);
assert.ok(!canStand(0,-10));       // centre range
assert.ok(!canStand(54,-40));      // extended wing
assert.ok(!canStand(12,18));      // balustrade
assert.ok(!canStand(0,60));        // fountain
assert.ok(!canStand(0,355));      // beyond pier
assert.ok(!canStand(-5,336));      // off pier

// Trace both sides of the oval, then use the corresponding cascade stair.
// The pool and water steps close the former straight walk to the landing.
import {lift} from '../src/gradeField.js';
assert.ok(!canStand(0,133) && !canStand(0,164));
for(const side of [-1,1]){
  const arc=(z,a,b)=>Array.from({length:129},(_,i)=>{
    const t=i*Math.PI/128;
    return [side*a*Math.sin(t),z-b*Math.cos(t)];
  });
  const path=[[0,7],...arc(60,6,6),...arc(133,12,9),[0,152],[side*12,152],[side*12,176],[0,176],[0,341]];
  let previous=palaceFloor+lift(0,7);
  for(let j=1;j<path.length;j++){
    const [u,v]=path[j-1],[a,b]=path[j],n=Math.ceil(Math.hypot(a-u,b-v)*8);
    for(let i=1;i<=n;i++){
      const x=u+(a-u)*i/n,z=v+(b-v)*i/n;
      assert.ok(canStand(x,z),'Blocked at '+x+', '+z);
      const height=ground(x,z)+lift(x,z);
      assert.ok(Math.abs(previous-height)<.36,'Step at '+[x,z]);
      previous=height;
    }
  }
}
console.log('Estate geometry, map bearings, viewpoints, boundaries and terrace-to-pier route passed.');

// Plate XVIII roads and terrace steps. Test their centrelines at 20 cm
// intervals, including both passages through the kitchen court.
import {roads,toHill,fromHill,buildings} from '../src/grounds.js';
for(const [i,[path]] of roads.entries()) {
  let last=ground(...path[0]);
  for(let j=1;j<path.length;j++) {
    const [a,b]=path[j-1],[u,v]=path[j];
    const n=Math.max(1,Math.ceil(Math.hypot(a-u,b-v)*5));
    for(let k=0;k<=n;k++) {
      const x=a+(u-a)*k/n,z=b+(v-b)*k/n;
      assert.ok(canStand(x,z),'Blocked road '+i+' at '+x+', '+z);
      const height=ground(x,z);
      assert.ok(Math.abs(last-height)<.21,'Abrupt step on road '+i+' at '+x+', '+z);
      last=height;
    }
  }
}
import {yardKinds} from '../src/glassPlan.js';
for(const [name,x,z] of buildings) assert.equal(canStand(x,z),yardKinds.includes(name),name);
for(const side of [-1,1]) {
  const p=toHill(0,side*8);
  assert.ok(canStand(...p));
  assert.ok(Math.abs(fromHill(...p)[1]-side*8)<1e-9);
  assert.ok(!canStand(...toHill(15*side,0)));
}
assert.ok(canStand(67,-37.5));
for(let x=101;x<129.5;x+=.1)assert.ok(canStand(x,-69.25),'Annexe walk at '+x);
assert.ok(canStand(81.125,-48.6));
console.log(roads.length+' road traces, covered ways, house walls and loggias passed.');

// Plate XVI and the lake circuit measured on XXVII.
import {lakeCircuit,pleasureCircuit,northDrive,southDrive} from '../src/parkroads.js';
import {bridges} from '../src/waterways.js';
import {farmBuildings} from '../src/farmPlan.js';
import {millBuildings} from '../src/mill.js';
import {lodges} from '../src/grounds.js';
import {fountainRadius,apronRadius} from '../src/fountain.js';
assert.deepEqual(lakeCircuit[0],lakeCircuit.at(-1));
const length=lakeCircuit.slice(1).reduce((s,[x,z],i)=>
  s+Math.hypot(x-lakeCircuit[i][0],z-lakeCircuit[i][1]),0);
assert.equal(Math.round(length),2074);
assert.deepEqual(pleasureCircuit[0],pleasureCircuit.at(-1));
for(const drive of [northDrive,southDrive]) {
  const [x,z]=drive.at(-1);
  assert.ok(pleasureCircuit.some(([a,b])=>a===x && b===z));
}
for(const line of [northDrive,southDrive,pleasureCircuit]) {
  const levels=[];
  for(let i=1,run=0;i<line.length;i++) {
    const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z,span=Math.hypot(dx,dz);
    for(;run<span;run++) {
      const a=x+dx*run/span,b=z+dz*run/span,h=ground(a,b);
      assert.ok(canStand(a,b,true),'Carriage clearance at '+[a,b]);
      if(levels.length>=12) assert.ok(Math.abs(h-levels.at(-12))<1.32,'Carriage grade at '+[a,b]);
      levels.push(h);
    }
    run-=span;
  }
}
for(const [i,[x,z,dx,dz,w,level=0]] of bridges.entries()) {
  assert.ok(canStand(x,z));
  // Plate XXVIII crowns the park arch 1.96 m above the stream.
  assert.equal(ground(x,z),level+([1.27,.97,.85+.24][i]??(i===6?1.96:i===7?.73:.85)));
  const rail=i===1?3.575:w/2;
  assert.ok(!canStand(x-dz*rail,z+dx*rail));
}
for(const [x,z] of [...farmBuildings,...millBuildings,...lodges]) assert.ok(!canStand(x,z));
assert.ok(canStand(-6,341) && !canStand(-8,341));
assert.ok(canStand(111,189) && !canStand(172,111));
assert.ok(canStand(-442.73,232.58) && !canStand(-450,230.33));
assert.ok(!canStand(-390,285) && !canStand(-108,704));
assert.ok(!canStand(fountainRadius,60) && canStand(fountainRadius+.4,60));
// Walk both edges and the centre of the new paving, including the four
// diagonal gaps where the original rectangular beds met the stonework.
for(let i=0;i<360;i++) {
  const a=i*Math.PI/180;
  for(const r of [fountainRadius+.32,5.5,apronRadius,7.15]) {
    const x=r*Math.cos(a),z=60+r*Math.sin(a);
    assert.ok(canStand(x,z),'Fountain walk at '+i+' degrees, radius '+r);
    assert.equal(ground(x,z),ground(0,60));
  }
}
for(const side of [-1,1]) {
  for(let x=5;x<48.9;x+=.1) {
    assert.ok(canStand(side*x,60),'Garden cross-walk at '+side*x);
  }
  for(const z of [34,68]) assert.ok(!canStand(side*16,z));
}
console.log(Math.round(length)+' m lake circuit, crossings, outbuildings and fountain passed.');

// Plates IV, XI and XXX. Join the high road to the palace drive. The
// bridge centres, unguarded banks and the gate are separate test points.
import {village,highRoad,churchLots} from '../src/villagePlan.js';
import {approachRoads} from '../src/approach.js';
import {limeDrive} from '../src/parkroads.js';
import {houseLots} from '../src/houses.js';
import {civicLots} from '../src/civic.js';
import {millPaths} from '../src/mill.js';
const drive=approachRoads[0][0];
assert.ok(highRoad.some(p=>Math.hypot(p[0]-drive[0][0],p[1]-drive[0][1])<.01));
assert.ok(Math.hypot(...drive.at(-1).map((v,i)=>v-limeDrive[0][i]))<.01);
assert.ok(Math.abs(ground(-467,-35.6)+6.5)<.05);
for(const [point,height] of [[[557,601],-9.69],[[694,654],-10.92]]) {
  assert.ok(canStand(...village(...point)));
  assert.ok(Math.abs(ground(...village(...point))-height)<.01);
}
assert.ok(!canStand(...village(510,599)));
assert.ok(canStand(...village(629,545))); // covered passage
assert.ok(canStand(...millPaths[0][0].at(-1))); // open board in the byre
for(const [x,z] of [...churchLots,...houseLots,...civicLots]) assert.ok(!canStand(x,z));
console.log('Village lots, churchyards, street, bridges, inn passage, mill path and gate passed.');

// Plates XLV–XLVII. The old return is open. Keep the new east end
// polygonal so that the walk can pass close to the sanctuary.
assert.ok(!canStand(25,-31));
assert.ok(canStand(31,-31));
for(const [x,z] of [[84,147],[84,141],[84,132.25],[78.2,137],[122,136],[79,151],[117,126]])
  assert.ok(!canStand(x,z),'Missing chapel grounds obstacle at '+x+', '+z);
for(const [x,z] of [[80,133],[84,148.6],[78.2,134.5],[122,126],[122,146],[84,112]])
  assert.ok(canStand(x,z),'Blocked chapel approach at '+x+', '+z);
for(let x=49;x<=192;x+=.125) assert.ok(canStand(x,85.5),'Blocked lime walk at '+x);
for(let z=85.5;z<=153;z+=.125)assert.ok(canStand(192,z),'Blocked rose walk at '+z);
assert.equal(views[9].label,'Chapel');
console.log('Carriage court, rose walk, chapel, sacristy and rectory passed.');

// XXIX and XXX. Spot heights are in metres above sea level.
// The outer turn follows the new pavilion. The stair rises inside the court.
// The upper terrace includes the former rose garden. Check the new enclosure separately.
import {cartRoad} from '../src/grounds.js';
import {stableLots} from '../src/stableDetails.js';
for(const [x,z,h] of [[0,7,370.96],[25,58,368.3],[-pavilionEnd-3,5,368.72],[-86,4.8,370.96],[-111,-112,366],
    [-115,-254,364],[-60,-157,367.1],[0,-75,370.65],[153,-75,371.08],[87,-165,369.5],
    [58,-224,369.2],[88,-276,371.2],[88,91,368.3],[192,130,368.72],[150,-172,370.2],
    [208,-44,372.3],[178,-312,373]]) {
  assert.ok(Math.abs(348+ground(x,z)-h)<.051,'Level at '+x+', '+z);
}
for(const [x,z] of stableLots) assert.ok(!canStand(x,z));
for(const x of [-36,0,36]) {
  assert.equal(ground(x,westFoot),20.72);
  // The north end now extends to the outside of the enlarged beds.
  assert.equal(ground(x,20.5),20.3);
}
// The last stretch of the avenue climbs steadily into the level court.
for(let z=-138;z< -63;z+=.25) {
  const slope=(terrain(0,z+.25)-terrain(0,z))*4;
  assert(slope>=0 && slope<.08,'Approach slope at '+z);
}
assert(canStand(-1.65,32)); // west front view
// On both sides the open walk should meet the grass without a step.
for(const sign of [-1,1]) {
  assert(!canStand(sign*(loggiaBounds.outer-2),8));
  assert.equal(ground(sign*loggiaBounds.outer,49),palaceFloor);
  for(let z=-1.59;z<=4.8;z+=.1) {
    assert(canStand(sign*gardenAxis,z),'Blocked gallery landing at '+[sign*gardenAxis,z]);
    assert(Math.abs(ground(sign*gardenAxis,z)-ground(sign*gardenAxis,z-.1))<.015);
  }
  for(let x=67;x<=(sign<0?70.55:72);x+=.1) {
    assert(canStand(sign*x,5));
    assert(Math.abs(ground(sign*x,5)-ground(sign*(x-.1),5))<.05);
  }
}
// Six more risers, at the original going, take up the extra height.
assert.equal(westFoot,19.25);
for(let i=0;i<=14;i++) {
  const z=14+i*.375;
  assert(canStand(0,z));
  assert(Math.abs(ground(0,z)-(22.96-i*.16))<1e-8);
}
for(const [x,z] of [[-52,-49],[52,-49],[67,-37.5],[78.5,-33],[80,-59]]) {
  assert.equal(ground(x,z),palaceFloor);
}
assert.equal(ground(0,-49),palaceFloor-.28);
let distance=0;
for(let j=1;j<cartRoad.length;j++) {
  const [x,z]=cartRoad[j-1], [u,v]=cartRoad[j];
  const span=Math.hypot(u-x,v-z);
  distance+=span;
  for(let k=0;k<=Math.ceil(span*5);k++) {
    const t=k/Math.ceil(span*5);
    assert.ok(canStand(x+(u-x)*t,z+(v-z)*t),'Obstructed cart road');
  }
}
assert.equal(Math.round(distance),419);
console.log('Plate XXIX levels, yard obstacles, west steps and 419 m cart road passed.');

// The west-bank pull-in is separate from the through lane. Cross the
// gravel apron on foot and climb the porch from the new dismount point.
import {forecourt,house,guestHalt} from '../src/grounds.js';
import {guestSweep} from '../src/parkroads.js';
assert.deepEqual(guestHalt,toHill(0,-17.5));
for(const p of [guestSweep[0],guestSweep.at(-1)])assert.ok(pleasureCircuit.includes(p));
// The upper edge meets the masonry. The lower apron is clear for alighting.
for(const point of forecourt[0].slice(2))assert.ok(canStand(...point));
for(let d=12.75;d<=17.5;d+=.125) {
  const p=toHill(0,-d);
  assert.ok(canStand(...p));
  assert.ok(Math.abs(ground(...p)-(house.floor-.81))<.05);
}
console.log('Seehaus pull-in, through lane and gravel apron passed.');

// XXV: the boarding steps are reached from the T, not from open water.
// A horse in the shallows cannot cross the mooring posts or ropes.
import {hall,deckEdge} from '../src/seehalle.js';
import {wadeDepth} from '../src/estate.js';
for(const [z,y] of [[312,1.53],[318,.94],[343.24,.758],[343.6,.576]]) {
  assert.ok(canStand(0,z));
  assert.ok(Math.abs(ground(0,z)-y)<1e-8);
  assert.equal(wadeDepth(0,z),null);
}
assert.ok(!canStand(0,343.85) && !canStand(1.59,320,true));
for(const sign of [-1,1]) {
  assert.ok(!canStand(sign*3.68,342.84));
  assert.ok(canStand(sign*3.68,341.55));
}
for(const u of [-3,-2,0,2,3]) {
  const x=hall.x+u,edge=hall.z+deckEdge(u);
  assert.ok(edge>=hall.z+9 && edge<=hall.z+10);
  assert.ok(canStand(x,edge-.56) && !canStand(x,edge-.20));
  assert.equal(ground(x,edge-.56),hall.floor);
  assert.equal(wadeDepth(x,edge-.56),null);
}
for(const wing of [-1,1]) {
  assert.ok(canStand(...toHill(wing*3.32,10)));
  assert.ok(!canStand(...toHill(wing*1.66,10)));
}
assert.ok(ground(...toHill(-7.42,-11))>house.floor-.5);
console.log('Landing ramp, boarding treads, Seehalle extension and Seehaus entrances passed.');

// The orchard is a through walk between the two lanes, even after
// registering all orchard trunks, equipment and both folded gates.
import {fruitRows,workLots} from '../src/farmPlan.js';
assert.equal(new Set(fruitRows.map(([x,z])=>x+','+z)).size,81);
for(const kind of ['apple','pear']) assert.ok(fruitRows.some(row=>row[2]===kind));
for(const [x,z] of fruitRows) assert.ok(!canStand(x,z),'Missing fruit tree at '+[x,z]);
for(const [kind,x,z] of workLots) assert.ok(!canStand(x,z),kind);
for(let x=142;x<=206;x+=.25) for(const dz of [-.4,0,.4])
  assert.ok(canStand(x,-197+dz,true),'Mounted access at '+[x,-197+dz]);

// The old riding range is now turf. The new gate, yard and orchard
// remain usable after all trees, domestic equipment and walls are built.
import {paddockView,paddockRails,paddockHorses} from '../src/paddockPlan.js';
assert.ok(views.includes(paddockView));
for(const [x,z] of [[61,-94.2],[61,-123],[43,-87],[91,-103],[117,-75],[153,-115.3]])
  assert.ok(canStand(x,z,true),'Open lawn or yard blocked at '+[x,z]);
for(const [x,z,a,b] of paddockRails)
  assert.ok(!canStand((x+a)/2,(z+b)/2,true),'Paddock rail missing');
for(const [x,z] of paddockHorses) assert.ok(!canStand(x,z));
