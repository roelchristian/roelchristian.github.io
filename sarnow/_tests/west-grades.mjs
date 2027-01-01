import test from 'node:test';
import assert from 'node:assert/strict';
import {ground,canStand,wadeDepth} from '../src/estate.js';
import {westRoads,westCoach,westLane,westRide} from '../src/westRoutes.js';
import {lakeCoach,lakeRide} from '../src/parkroads.js';
import {parkVehicle} from '../src/parkSurface.js';

test('Western junctions join the lake circuits and keep coaches off the high ride',()=>{
  for(const [line,ring] of [[westCoach,lakeCoach.flat()],[westRide,lakeRide]]){
    for(const [x,z] of [line[0],line.at(-1)])assert.ok(ring.some(([u,v])=>x===u&&z===v));
  }
  assert.equal(parkVehicle(westCoach),true);
  assert.equal(parkVehicle(westLane),true);
  assert.equal(parkVehicle(westRide),false);
  assert.equal(canStand(-114,905,true),false);
});

test('Western grades and access on the finished travel surface',()=>{
  for(const [i,[line]] of westRoads.entries()){
    let peak=0,y=ground(...line[0]);
    for(let j=1;j<line.length;j++){
      const [x,z]=line[j-1],[u,v]=line[j],d=Math.hypot(u-x,v-z),n=Math.ceil(d);
      for(let k=1;k<=n;k++){
        const a=x+(u-x)*k/n,b=z+(v-z)*k/n,h=ground(a,b);
        assert.ok(canStand(a,b,i<3)&&wadeDepth(a,b)===null,'Obstruction at '+a+', '+b);
        peak=Math.max(peak,Math.abs(h-y)*n/d);
        y=h;
      }
    }
    const limit=[.055,.085,.09][i]??.145;
    assert.ok(peak<=limit,'Western route '+i+' peak '+peak+' exceeds '+limit);
  }
});

import {westPier,westVisits} from '../src/westVisits.js';
import {lakeSpan,carriagePoint} from '../src/carriage.js';
import {planRoute} from '../src/mapRoutes.js';
import {createBoat,boardBoat,boardingDock,leaveBoat,boatClear} from '../src/rowing.js';
import {position,resumePosition} from '../src/tourState.js';
import {chalet,westHeight,westStep} from '../src/westHousePlan.js';

test('Western destinations, through coach and cottage halt',()=>{
  for(const v of westVisits)assert.ok(canStand(v.x,v.z),v.slug);
  const [a,b]=lakeSpan('west'),[c,d]=lakeSpan('chalet-halt');
  assert.ok(a===c&&a<d&&d<b);
  const halt=carriagePoint(d,1),court=carriagePoint(b,1);
  assert.ok(Math.hypot(190-halt.x,1577-halt.z)<.25);
  assert.ok(Math.hypot(court.x,court.z+52)<.25);
});

test('Row to the western stage, reboard there and recover the cottage upper landing',()=>{
  const boat=createBoat();
  assert.ok(boardBoat(boat));
  const {points,via}=planRoute({...boat,boat},westPier);
  assert.equal(via,'land');
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i];
    for(let j=0;j<=500;j++)assert.ok(boatClear(boat,x+(u-x)*j/500,z+(v-z)*j/500));
  }
  [boat.x,boat.z]=points.at(-1);
  assert.equal(leaveBoat(boat),westPier);
  assert.equal(boardingDock(boat,80,661),westPier);
  assert.ok(boardBoat(boat));
  const camera={...westVisits[0],x:178,z:1564,y:chalet.y+chalet.sill+4.69,boats:[createBoat(),createBoat(true)]};
  assert.ok(westStep(camera,camera.x,camera.z));
  const restored=resumePosition(position(camera,false,false));
  assert.ok(restored&&Math.abs(restored.y-westHeight(camera)-1.69)<.01);
});

import {localMesh} from '../src/mesh.js';
import {buildWestHouses} from '../src/westHouses.js';
import {buildWestLandscape} from '../src/westLandscape.js';
import {terrain} from '../src/estate.js';
test('Western Basic geometry is finite and remains within its local budget',()=>{
  const {data:{count,xyz}}=localMesh(()=>{buildWestHouses();buildWestLandscape(terrain);});
  assert.ok(count>0 && count<75000 && xyz.every(Number.isFinite));
  assert.ok(!canStand(-277,1476) && canStand(-277,1458));
});
