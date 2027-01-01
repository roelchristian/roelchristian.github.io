import assert from 'node:assert/strict';
import {promenade,esplanadeRail,esplanadeFloor,high,low} from '../src/esplanadePlan.js';
import {canStand,ground} from '../src/estate.js';
import {palaceFloor,westTop,westFoot} from '../src/palaceThresholds.js';
import {loggiaStair,arcadePoint} from '../src/loggiaPlan.js';

function sample(x,z,y=palaceFloor){
  assert.ok(canStand(x,z),'Obstructed promenade at '+[x,z]);
  assert.ok(Math.abs(ground(x,z)-y)<.001,'Level at '+[x,z]);
}
const walk=[[-113,49],...promenade,[113,49]];
for(let i=1;i<walk.length;i++) {
  const [x,z]=walk[i-1],[a,b]=walk[i];
  for(let j=0;j<=250;j++)sample(x+(a-x)*j/250,z+(b-z)*j/250);
}
assert.equal(promenade[2][0]-promenade[1][0],104);
assert.ok(Math.abs((high-low)/Math.SQRT2-12)<1e-7);
for(const side of [-1,1]){
  for(let k=0;k<=96;k++){
    const [u,v]=arcadePoint(k/100);
    sample(side*u,v);
  }
  for(let z=49;z<loggiaStair.top;z+=.1)sample(side*loggiaStair.axis,z);
  sample(side*loggiaStair.axis,loggiaStair.foot+.25,loggiaStair.lower);
  for(let x=10;x<49;x++)assert.ok(esplanadeRail(side*x,18));
  assert.equal(esplanadeFloor(side*60,30),undefined);
}
for(let j=0;j<=14;j++)sample(0,westTop+j*(westFoot-westTop)/14,palaceFloor-.16*j);
console.log('Two loggias, arcade approaches, central terrace and recessed stair passed.');

// WebGL requires a floating-point literal even at a whole-metre landing.
import {meshFragment} from '../src/shaders.js';
assert.match(meshFragment,/bool west=pos\.z>14\.0+ && pos\.z<19\.31/);
