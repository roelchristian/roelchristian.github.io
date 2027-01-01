import assert from 'node:assert/strict';
import {roomWindows} from '../src/roomSun.js';
import {daylight} from '../src/daylight.js';
import {groundPlan} from '../src/palacePlan.js';
import {firstPlan} from '../src/palaceFirst.js';
import {lightMap} from '../src/palaceInterior.js';
import {villageRooms} from '../src/villageRoomsPlan.js';

const apertures=roomWindows();
for(const id of [...villageRooms.keys(),'see','see-upper','annexe','mill','latin','greek','chapel','funeral','inn']) {
  let total=0;
  for(let m=0;m<1440;m+=30) {
    const {sun}=daylight(m,172);
    const rows=apertures(id,sun);
    assert(rows.length<=48*12);
    assert.equal(rows.length%12,0);
    total+=rows.length;
    for(let i=0;i<rows.length;i+=12) {
      const [x,z,b,t,nx,nz,r,,lo,hi,d]=rows.subarray(i,i+12);
      assert(Number.isFinite(x+z) && b<t && r>0 && lo<hi && d>0,id);
      assert(Math.abs(Math.hypot(nx,nz)-1)<1e-6);
      assert(sun[0]*nx+sun[2]*nz>.08499);
    }
  }
  assert(total>0,id);
}
assert.equal(apertures('vault',[1,0,0]).length,0);
assert.equal(apertures('crypt',[1,0,0]).length,0);
assert.equal(apertures('latin',[0,.6,.8]).length,0);
assert.equal(apertures('latin',[.8,.6,0]).length,6*12);
for(const plan of [groundPlan,firstPlan]) {
  const map=lightMap(plan);
  const sky=(e,s)=>map[(Math.floor(7*(e+15))+512*Math.floor(7*(s+64)))*4+2];
  for(const [e,s,side] of plan.windows) {
    const [a,b]={E:[-1,0],W:[1,0],N:[0,1],S:[0,-1]}[side];
    assert(sky(e+a,s+b)>sky(e+2*a,s+2*b),[e,s,side].join());
  }
}
