import assert from 'node:assert/strict';
import {lakeCircuit,landingJunction} from '../src/parkroads.js';
import {terrain,lakeMargin} from '../src/estate.js';
import {lift} from '../src/gradeField.js';
import {roads} from '../src/grounds.js';
import {spitSeat,southernSeat} from '../src/parkSeats.js';
import {veteranTrees} from '../src/parkSpecimens.js';
import {openProspect} from '../src/pleasureGround.js';
import {gardenMask} from '../src/gardenYear.js';

function foot(x,z,[a,b],[u,v]){
  const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
  return [Math.hypot(x-a-dx*t,z-b-dz*t),t];
}

assert.equal(veteranTrees.length,8);
for(const {x,z,kind} of veteranTrees){
  for(const [line,width] of roads){
    const r=width/2+2;
    for(let j=1;j<line.length;j++){
      const a=line[j-1],b=line[j];
      if(x+r<Math.min(a[0],b[0])||x-r>Math.max(a[0],b[0])||
         z+r<Math.min(a[1],b[1])||z-r>Math.max(a[1],b[1]))continue;
      assert(foot(x,z,a,b)[0]>r,kind+' impinges on a walk');
    }
  }
}
// Measure from the fixed landing, independent of the shifting start
// of the southern return through the pleasure grounds.
const origin=lakeCircuit.findIndex(([x,z])=>Math.hypot(x-landingJunction[0],z-landingJunction[1])<.01);
assert(origin>0);
const lead=lakeCircuit.slice(1,origin+1).reduce((s,[x,z],i)=>
  s+Math.hypot(x-lakeCircuit[i][0],z-lakeCircuit[i][1]),0);
for(const [station,seat] of [[2209,spitSeat],[2459,southernSeat]]){
  const {x,z,c,s}=seat;
  let nearest=Infinity,chainage=0,length=0;
  for(let j=1;j<lakeCircuit.length;j++){
    const a=lakeCircuit[j-1],b=lakeCircuit[j],l=Math.hypot(a[0]-b[0],a[1]-b[1]);
    const [d,t]=foot(x,z,a,b);
    if(d<nearest){nearest=d;chainage=length+l*t;}
    length+=l;
  }
  assert(Math.abs(chainage-lead-station)<1);
  assert(nearest>(seat===spitSeat?3.8:2.45)/2+Math.hypot(1.29,.68),'Bench projects over gravel');
  if(seat===southernSeat)for(const [line,width] of roads)for(let i=1;i<line.length;i++)
    assert(foot(x,z,line[i-1],line[i])[0]>width/2+1.46,'Seat projects onto a parallel route');
  // Keep a continuous prospect over the brow of the lawn. A submerged
  // point behind the visible bank does not count towards the open water.
  const eye=terrain(x,z)+lift(x,z)+1.17;
  if(seat===southernSeat)for(let d=1;d<60;d++)assert(openProspect(x-d*s,z+d*c));
  let horizon=-Infinity,reach=0,best=0;
  for(let d=1;d<390;d+=2){
    const X=x-d*s,Z=z+d*c,y=terrain(X,Z)+lift(X,Z);
    if(-eye/d>horizon && lakeMargin(X,Z)>1)reach+=2;
    else reach=0;
    best=Math.max(best,reach);
    horizon=Math.max(horizon,(Math.max(0,y)-eye)/d);
  }
  assert(best>=24,'Missing water prospect at '+station);
  console.log(station,'m, visible water',best,'m');
}
const meadow=day=>gardenMask({day,sky:[0,0,0],temp:15},12)&4095;
assert.equal(meadow(15),0);
assert.equal(meadow(119),7<<9);
assert.equal(meadow(156),7);
assert.equal(meadow(166),8|6);
assert.equal(meadow(168),64|6);
assert.equal(meadow(180),512|16|4);
assert.equal(meadow(207),7<<9);
assert.equal(meadow(309),0);
