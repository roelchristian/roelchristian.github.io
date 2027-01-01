import assert from 'node:assert/strict';
import {miniFrame,miniPlacement,project} from '../src/map.js';

// Verify world alignment as the camera moves, including a change of zoom
// within one background and a wide survey where the arrow is off-centre.
const w=156,h=148;
for(const span of [215,390,1120,5100,7400]) {
  const initial=miniFrame({x:2150,z:-1300},span,w);
  const cache={...initial,w:w*1.5,h:h*1.5};
  const same=miniPlacement(cache,initial,w,h);
  assert.deepEqual(same,[-cache.w/2,-cache.h/2,cache.w,cache.h]);
  for(let i=-20;i<=20;i++) {
    const camera={x:2150+i*.732,z:-1300-i*.86};
    const current=miniFrame(camera,span+i*.17,w);
    const [left,top,width,height]=miniPlacement(cache,current,w,h);
    assert.ok(left< -w/2 && top< -h/2 && left+width>w/2 && top+height>h/2);
    for(const {x,z} of [camera,{x:2131,z:-1306}]) {
      const [u,v]=project(x,z,initial,initial.scale);
      const [a,b]=project(x,z,current,current.scale);
      assert.ok(Math.abs(left+width*(u/cache.w+.5)-a)<1e-8);
      assert.ok(Math.abs(top+height*(v/cache.h+.5)-b)<1e-8);
    }
  }
  assert.equal(miniPlacement({...cache,scale:null},initial,w,h),null);
  assert.equal(miniPlacement(cache,{...initial,scale:initial.scale*1.2},w,h),null);
  assert.equal(miniPlacement(cache,{...initial,x:initial.x+h/initial.scale},w,h),null);
  assert.equal(miniPlacement(cache,{...initial,z:initial.z-w/initial.scale},w,h),null);
}

// Simulate a fast ride from the gardens to the shore. Every frame must
// carry enough paper to cover the canvas, even during automatic zoom.
let cache={},rebuilds=0;
for(let i=0;i<900;i++) {
  const camera={x:6*Math.sin(i*.005),z:73+i*.31};
  const frame=miniFrame(camera,215+175*Math.min(1,Math.max(0,(camera.z-115)/200)),w);
  if(!miniPlacement(cache,frame,w,h)) {
    cache={...frame,w:1.5*w,h:1.5*h};
    rebuilds++;
  }
  assert.ok(miniPlacement(cache,frame,w,h));
}
assert.ok(rebuilds>1 && rebuilds<24);
console.log('Minimap alignment, margins, zoom and riding passed.',rebuilds,'backgrounds for 900 frames.');

// The world layer is independent of heading and palette. Sample the
// same surveyed land in overview and neighbourhood tiles.
import {mapLandTile,surveyOutline,areaTitle} from '../src/map.js';
import {inWoods,insideBoundary,eastLimit,southLimit,valleyLimit,toEdge} from '../src/forestPlan.js';
import {northernField} from '../src/landUse.js';
import {fieldTint} from '../src/regionPlan.js';
import {districtFieldTint} from '../src/districtFields.js';
const first=mapLandTile(2,12,32);
assert.equal(first, mapLandTile(2,12,32));
assert.equal(first.byteLength,256);
const counts=[0,0,0];
for(let a=-5;a<9;a++) for(let b=-5;b<23;b++) {
  const t=mapLandTile(a,b,64);
  for(let j=0;j<16;j+=3) for(let i=0;i<16;i+=3) {
    const x=(a*16+j+.5)*64,z=-(b*16+i+.5)*64;
    if(x< -valleyLimit || x>southLimit || z>valleyLimit || z< -eastLimit) continue;
    const code=inWoods(x,z)?1:districtFieldTint(x,z)||(z<=-5140?fieldTint(x,z):northernField(x,z))?2:0;
    assert.equal(t[j*16+i],code);
    counts[code]++;
  }
}
assert(counts.every(n=>n>0));
assert.notEqual(first,mapLandTile(2,12,32));
assert.deepEqual(first,mapLandTile(2,12,32));
const outline=surveyOutline();
// The northern railway extension reaches the eastern limit at a single vertex.
assert.deepEqual(outline.filter(p=>p[1]===-eastLimit),[[-630,-eastLimit]]);
for(const p of outline) assert(Math.abs(toEdge(...p))<.01,p);
function mapped(x,z) {
  let inside=false;
  for(let i=0;i<outline.length;i++) {
    const [a,b]=outline[i], [c,d]=outline.at(i-1);
    if((b>z)!==(d>z) && x<a+(c-a)*(z-b)/(d-b)) inside=!inside;
  }
  return inside;
}
// In particular, the old estate edge must not close the eastern outlet.
for(const p of [[250,-3300],[590,-6300],[3310,-6300],[4020,-12900],[2600,-6300],
  [-1400,-6300],[5200,-6300],[0,-4900],[4500,-13400],[-1800,3000]]) {
  assert.equal(mapped(...p),insideBoundary(...p),p);
}
for(const [x,z,name] of [[680,-5500,'Kopania'],[590,-6300,'Dubiena'],
  [810,-6200,'Hryniowiec'],[3310,-6300,'Tersewiszcze']]) {
  assert.equal(areaTitle({x,z},215),name);
}
console.log('Regional land-use tiles, bounded eviction, survey outline and wood names passed.');

// A single perron on the palm-house axis, shared by the outdoor sheet
// and indoor inset. On both changeover days all 24 tubs change sides.
import {gardenFrontage,indoorMap} from '../src/indoorMap.js';
import {perron,landingDepth,fittings,palm} from '../src/glassPlan.js';
import {orangeTubs,esplanadeSeats} from '../src/garden-detail.js';
for(const [day,out] of [[134,false],[135,true],[278,true],[279,false]]) {
  const visitor={x:palm.x,z:palm.z,travelWeather:()=>({day})};
  const slabs=[],circles=[];
  const ctx={save(){},restore(){},scale(){},translate(){},beginPath(){},fill(){},stroke(){},
    fillRect(...p){slabs.push(p);},arc(x,z){circles.push([-x,z]);}};
  gardenFrontage(ctx,{},visitor,.7);
  assert.deepEqual(slabs,[[18.6,perron.x,10.8,landingDepth],[20.8,perron.x+landingDepth,6.4,.8]]);
  slabs.length=0;
  indoorMap(ctx,visitor,{},8,true);
  const drawn=(x,z)=>circles.some(([a,b])=>a===z && b===x);
  for(const [x,z] of orangeTubs) assert.equal(drawn(x,z),out);
  for(const {x,z,kind} of fittings) if(kind==='tub') assert.equal(drawn(x,z),!out);
  for(const [x,z] of esplanadeSeats)
    assert(slabs.some(([u,v,a,b])=>u===-z-1.15 && v===x-.29 && a===2.3 && b===.58));
}

// Modest changes in magnification can reuse the padded paper. The caller
// independently checks that no detail boundary has been crossed.
assert.ok(miniPlacement({x:0,z:0,scale:1,w:240,h:240},{x:0,z:0,scale:1.08},156,148));
