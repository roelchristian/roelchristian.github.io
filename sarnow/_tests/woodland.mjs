import assert from 'node:assert/strict';
import {fringeCover,boundary,treeLine,inWoods,clearCentre,woodedPatch} from '../src/forestPlan.js';
import {fields,meadows} from '../src/landPlan.js';
import {valleyLimit,forestRoads,toEdge,returnDistance,warning,woodView} from '../src/valleyPlan.js';
import {hitsTrunk,sapling,spacing} from '../src/woodland.js';
import {finds,nearby,discoveries} from '../src/forestFinds.js';
import {localMesh} from '../src/mesh.js';
import {buildWayside} from '../src/wayside.js';
import {canStand,views,terrain} from '../src/estate.js';
import {areaTitle,matches,areas,miniFrame,project} from '../src/map.js';
import {travel} from '../src/travel.js';

// Zooming all the way out from any forest road must show the opposite
// side of the valley too, with room below the tree line for the caption.
for(const [road] of forestRoads) for(const w of [86,102,128,168]) {
  const [x,z]=road.at(-1),rider={x,z};
  const local=miniFrame(rider,1120,w);
  assert.deepEqual(project(x,z,local,local.scale),[0,0]);
  const valley=miniFrame(rider,areas.valley.width+80,w);
  for(const [a,b] of boundary) {
    const [u,v]=project(a,b,valley,valley.scale);
    assert.ok(Math.abs(u)<w/2 && v>-w/2 && v<w/2-21);
  }
}
assert.equal(returnDistance,100);
// The former timber line is now an interior contour on Plate I.
import {districtBoundary} from '../src/districtLand.js';
for(const p of districtBoundary)assert.ok(Math.abs(toEdge(...p))<1e-7);
for(const p of treeLine)assert.ok(toEdge(...p)>745);
for(const p of [[1600,-2950],[2350,-2950],[-5000,-5600],[-6200,0],[5400,-1250]])assert.ok(toEdge(...p)>0);
for(const p of [[0,3600],[-12600,0],[7000,-3200]])assert.ok(toEdge(...p)<0);
assert.ok(inWoods(-1900,0) && !inWoods(0,-1900));
for(const poly of [...fields,...meadows]) for(const p of poly) assert.ok(!inWoods(...p));
let dense=0,meadow=0;
for(const s of [-1,1]) for(const t of [-1,1]) {
  assert.ok(!canStand(s<0?-12600:7000,t*valleyLimit,true));
  for(const [u,v] of [[s*2600,t*900],[s*900,t*2600],[s*2190,t*2240]]) {
    let count=0;
    for(let i=0;i<18;i++) for(let j=0;j<18;j++) {
      const a=Math.floor(u/spacing)+i,b=Math.floor(v/spacing)+j;
      const tree=sapling(a,b);
      if(!tree) continue;
      count++;
      assert.ok(inWoods(tree.x,tree.z)||fringeCover(tree.x,tree.z)>0);
      assert.ok(woodedPatch(tree.x,tree.z,80));
      assert.deepEqual(tree,sapling(a,b));
      assert.ok(hitsTrunk(tree.x,tree.z,false) && !canStand(tree.x,tree.z,true));
    }
    if(count>260)dense++;
    if(count<60)meadow++;
  }
}
assert.ok(dense>=3 && meadow>=2,JSON.stringify({dense,meadow}));
// The former perimeter must cut across open country for long stretches.
// A thin line of saplings still counts as cover here.
let open=0,run=0,longest=0;
for(const p of treeLine){
  if(fringeCover(...p))run=0;
  else {open++;longest=Math.max(longest,++run);}
}
assert.ok(open>treeLine.length*.3 && longest>40,JSON.stringify({open,longest}));
// Sample both detached stems and close groups without requiring
// density to decrease with distance from the obsolete perimeter.
const bands=[0,0,0,0];
let isolated=0,groups=0;
for(let k=0;k<treeLine.length;k+=3) {
  const [x,z]=treeLine[k],[a,b]=treeLine[(k+1)%treeLine.length];
  const length=Math.hypot(a-x,b-z);
  for(let n=0;n<bands.length;n++) {
    const d=[15,65,115,160][n];
    const i=Math.floor((x+(z-b)*d/length)/spacing),j=Math.floor((z+(a-x)*d/length)/spacing);
    const t=sapling(i,j);
    if(!t || inWoods(t.x,t.z)) continue;
    bands[n]++;
    assert.deepEqual(sapling(i,j),t);
    assert.ok(hitsTrunk(t.x,t.z,false));
    const size=spacing*16,centre=q=>(Math.floor(q/size)+.5)*size;
    assert.ok(woodedPatch(centre(t.x),centre(t.z),size/Math.SQRT2));
    let others=0;
    for(let u=-1;u<=1;u++) for(let v=-1;v<=1;v++)
      if((u||v) && sapling(i+u,j+v)) others++;
    if(!others) isolated++;
    if(others>=4) groups++;
  }
}
assert.ok(bands.every(n=>n>0),bands.join(','));
assert.ok(isolated && groups,'Expected solitary stems and close groups');
assert.equal(warning(451),0);
assert.equal(warning(450),0);
assert.equal(warning(275),.5);
assert.equal(warning(100),1);
assert.equal(warning(0),1);
for(let i=101;i<=450;i++) assert.ok(warning(i)<warning(i-1));
assert.deepEqual(matches('forest ride'),[views.indexOf(woodView)]);
assert.equal(areaTitle(woodView,215),'Outer woods');
assert.equal(forestRoads.length,6);
assert.equal(finds.length,16);
assert.equal(new Set(finds.map(f=>f.id)).size,16);
assert.equal(finds.filter(f=>f.offset>16).length,4);
const {data}=localMesh(()=>buildWayside(terrain));
assert.ok(data.count>0);
for(let i=0;i<data.count;i++) for(let j=0;j<3;j++) assert.ok(Number.isFinite(data.xyz[i*5+j]));
const book=discoveries();
for(const [index,site] of finds.entries()) {
  const {x:a,z:b,angle,title,offset}=site;
  const approach=(r,side=0)=>[a-r*Math.sin(angle)+side*Math.cos(angle),b+r*Math.cos(angle)+side*Math.sin(angle)];
  assert.ok(inWoods(a,b) && toEdge(a,b)>returnDistance+90);
  assert.ok(finds.every(f=>site===f || Math.hypot(f.x-a,f.z-b)>180));
  assert.equal(nearby(...approach(offset)),site);
  assert.equal(nearby(...approach(offset),16),offset>16?null:site);
  assert.deepEqual(matches(title),[]);
  assert.equal(nearby(a+91,b),null);
  assert.equal(nearby(a+89,b),site);
  for(const mounted of [true,false]) {
    assert.ok(!canStand(a,b,mounted));
    assert.ok(canStand(...approach(offset),mounted));
    // Advance in half-metre steps, allowing a detour around a tree.
    let lanes=[0];
    for(let r=offset-.5;r>=4;r-=.5) {
      const candidates=new Set(lanes.flatMap(x=>[x,x-.5,x+.5]));
      lanes=[...candidates].filter(x=>Math.abs(x)<=4 && canStand(...approach(r,x),mounted));
      assert.ok(lanes.length,'Blocked approach to '+title);
    }
  }
  assert.equal(book.visit(site,17,0),null);
  assert.equal(book.visit(site,16,1).count,index+1);
  assert.equal(book.visit(site,5,2).count,index+1);
  assert.equal(book.visit(site,30,4000).site,site);
  assert.equal(book.visit(site,30,7000),null);
  assert.equal(book.visit(null,Infinity,8000),null);
}
for(const [index,[line]] of forestRoads.entries()) {
  const passed=new Set();
  assert.ok(toEdge(...line.at(-1))>0);
  const [x,z]=line[1],[u,v]=line[2];
  const cam={x,z,yaw:Math.atan2(u-x,z-v),y:0},motion={};
  // The eastern road now terminates at the station, inside the boundary.
  const arrived=()=>index===1?Math.hypot(cam.x-4020,cam.z+12900)<4:Math.hypot(cam.x-line.at(-1)[0],cam.z-line.at(-1)[1])<=returnDistance;
  for(let i=0;i<(index===1?10500:830) && !arrived();i++) {
    travel(cam,.1,{mounted:true,f:1,galloping:true,followRoads:true,still:true},motion);
    passed.add(nearby(cam.x,cam.z,16));
  }
  assert.ok(passed.has(finds[index]),'Road following missed '+finds[index].title);
  assert.ok(arrived(),'Could not finish ride from '+[x,z]);
}
const restored=discoveries([...book.snapshot(),'unknown',finds[0].id]);
const legacy=discoveries(['bell','dial','glass','hive','urn','key']);
assert.equal(legacy.count,6);
assert.equal(legacy.visit(finds[6],5,0).count,7);
assert.equal(restored.count,16);
assert.equal(restored.visit(finds[0],6,0).count,16);
assert.equal(restored.visit(null,Infinity,1),null);
console.log('Woodland coverage, wayside discoveries, trunk collisions, six forest rides and warning distances passed.');

// Survey the intended land-use pattern independently of loaded render cells.
// Percentages exclude small ornamental and orchard trees on the inner plans.
import {inLozy} from '../src/lozy.js';
import {inCzertyz} from '../src/czertyz.js';
import {insideBoundary} from '../src/forestPlan.js';
import {regionEdges} from '../src/regionPlan.js';
for(const [a,b,lo,hi] of [[-3500,3314,32,39],[3314,5150,28,46],
    [5150,7400,27,34.5],[7400,9900,15,25],[9900,12300,16,24],[12300,13600,16,24]]) {
  let n=0,covered=0;
  for(let e=a+9;e<b;e+=21)for(let x=-5990;x<6790;x+=21) {
    if(!insideBoundary(x,-e))continue;
    // Łozy has its own survey in lozy.mjs. Keep the old longitudinal
    // sample, including the entire historical Czertyż ridge.
    if(!inLozy(x,-e)||inCzertyz(x,-e)){
      n++;
      if(inWoods(x,-e))covered++;
    }
    if(e>3450 && fringeCover(x,-e)) {
      const mid=v=>(Math.floor(v/112)+.5)*112;
      assert.ok(woodedPatch(mid(x),mid(-e),112/Math.SQRT2));
    }
  }
  const share=covered*100/n;
  assert.ok(share>=lo && share<=hi,'Woodland from '+a+' to '+b+': '+share);
}
// On an open field, press towards the edge at speed, then step back.
// The visitor should remain beside the same field in either travel mode.
for(const mounted of [false,true]){
  const z=-4220,[x1,z1]=districtBoundary[2],[x2,z2]=districtBoundary[3];
  const edge=x1+(x2-x1)*(z-z1)/(z2-z1),cam={x:edge+8,z,yaw:-Math.PI/2},motion={speed:16};
  for(let i=0;i<100;i++)travel(cam,.1,{f:1,quick:true,mounted,galloping:true,still:true},motion);
  assert.ok(cam.x>=edge&&cam.x<edge+2 && cam.z===z,JSON.stringify(cam));
  const end=cam.x;
  for(let i=0;i<10;i++)travel(cam,.1,{f:-1,mounted,still:true},motion);
  assert.ok(cam.x>end+1);
}
