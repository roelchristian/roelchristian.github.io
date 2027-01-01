import {courtOval} from '../src/palaceThresholds.js';
import {medStops} from '../src/medPlan.js';
import {nahujSites,districtSites,northSites,northForecourts,luzekSites} from '../src/districtPlan.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {boardingPoints,carriagePoint,journeyLength} from '../src/carriage.js';

test('Carriage follows a continuous tangent through the drive, fork and inn turn',()=>{
  // Check the displacement as well as the view. Averaging the heading
  // alone can hide a sudden sideways change in the passenger's path.
  const step=.05;
  for(const [start,end] of [[0,326],[boardingPoints[6]-50,boardingPoints[6]+18],[boardingPoints[6]+76,boardingPoints[6]+116]]) {
    let a=carriagePoint(start,1),b=carriagePoint(start+step,1);
    for(let s=start+2*step;s<=end;s+=step) {
      const c=carriagePoint(s,1);
      const acceleration=Math.hypot(c.x-2*b.x+a.x,c.z-2*b.z+a.z)/(step*step);
      assert.ok(acceleration<.21,'Lateral jolt at '+s);
      const stride=Math.hypot(c.x-b.x,c.z-b.z)/step;
      assert.ok(stride>.97 && stride<1.03,'Irregular progress at '+s);
      a=b;
      b=c;
    }
  }
});

test('Outbound and return carriages share a tangent and every boarding point',()=>{
  for(let s=0;s<journeyLength;s+=.75) {
    const p=carriagePoint(s,1),q=carriagePoint(s,-1);
    assert.equal(p.x,q.x);
    assert.equal(p.z,q.z);
    assert.ok(Math.abs(Math.cos(p.heading-q.heading)+1)<1e-10,'Misaligned return at '+s);
  }
  const stops=[[courtOval.rx*Math.sin(Math.PI/16),courtOval.z+courtOval.rz*Math.cos(Math.PI/16)],[25,-4500],[1810,-6320],[3911.698355,-9600],
    [4380,-10550],[4020,-12900],[-653.162143,-159.244028],...Object.values(districtSites),northSites.wola,northSites.dobrowlany,northSites.nowoszyce,northSites.prusy,northSites.dublany,northSites.kranzberg,...Object.values(northForecourts),...medStops,...Object.values(luzekSites),nahujSites.wyzne,nahujSites.sloboda,[1040,817],[2190,917],[910,767]];
  assert.equal(stops.length,boardingPoints.length);
  for(const [i,s] of boardingPoints.entries()) {
    const {x,z}=carriagePoint(s,1);
    assert.ok(Math.hypot(x-stops[i][0],z-stops[i][1])<1e-6,'Shifted stop '+i);
  }
});

test('Palace boarding follows the portico, the oval lawn and the straight avenue',()=>{
  let gate,head;
  for(let s=0;s<=300;s+=.25) {
    const {x,z}=carriagePoint(s,1);
    assert.ok(Math.hypot(x/36,(z-courtOval.z)/22)>1,'Insufficient coach clearance at '+[x,z]);
    if(z<=-118.5 && gate===undefined)gate=s;
    if(z<=-227.5){head=s;break;}
    if(gate!==undefined)assert.ok(Math.abs(x)<.1,'Drive misses the lime avenue at '+[x,z]);
  }
  assert.ok(gate>90 && Math.abs(head-gate-109)<.5);
});
