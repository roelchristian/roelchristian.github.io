import assert from 'node:assert/strict';
import {insetExit,travelSpan,followHeading,miniFrame,miniPlacement,project} from '../src/map.js';

const c={x:0,z:0};
assert.equal(travelSpan(c,false),130);
assert.equal(travelSpan({x:-667,z:-134},false),170);
assert.equal(travelSpan({...c,boat:{speed:4}},false),475);
assert.equal(travelSpan({...c,mounted:true,pace:1},false),309);
assert.equal(travelSpan({...c,mounted:true,pace:3},false),537);
for(const [room,metres] of [['Library',34],['Great Saloon',34],['Passage',24],['17 · Józef’s bedroom',16]]) {
  assert.equal(travelSpan({...c,inPalace:true},false,'First floor',room),metres);
}
const start=followHeading(null,Math.PI-.02,0);
const next=followHeading(start,.02-Math.PI,.016);
assert(next<start && next>start-.04,'Smooth over the ±π seam');
assert.equal(followHeading(start,Math.PI-.021,.016),start);

// A complete turn at the trot leaves the paper in place. The inset
// rotates and crops without drawing any additional estate geometry.
for(const w of [76,108,160]) {
  let cache={},draws=0;
  for(let i=0;i<360;i++) {
    const yaw=i*Math.PI/180;
    const turn=followHeading(null,yaw,.016);
    const cos=Math.cos(turn),sin=Math.sin(turn),span=309;
    const centre=miniFrame(c,span,w);
    centre.x-=cos*.145*span;
    centre.z+=sin*.145*span;
    const [u,v]=project(c.x,c.z,centre,centre.scale);
    assert(Math.abs(cos*u-sin*v)<1e-6 && Math.abs(sin*u+cos*v-.145*w)<1e-6);
    const extent=w*Math.SQRT2;
    if(!miniPlacement(cache,centre,extent,extent)) {
      cache={...centre,w:w*1.9,h:w*1.9};
      draws++;
    }
    const [x,y,width,height]=miniPlacement(cache,centre,extent,extent);
    assert(x<=-extent/2 && y<=-extent/2 && x+width>=extent/2 && y+height>=extent/2);
  }
  assert(draws<5);
}
console.log('Adaptive map spans, compass seam and rotating crop passed.');

// A bend can lead out of the frame in the opposite direction to the terminus.
const bent=[[0,10],[18,10],[18,-80],[-140,80]];
assert.deepEqual(insetExit(bent,(x,y)=>[x,y],40,36),[18,-36,-Math.PI/2]);
assert.deepEqual(insetExit(bent,(x,y)=>[-y,x],40,36),[40,18,0]);
assert.equal(insetExit([],()=>{},40,36),undefined);
assert.equal(insetExit([[0,0],[1,2]],(x,y)=>[x,y],40,36),undefined);
