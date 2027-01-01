import assert from 'node:assert/strict';
import {roads,roadMaterial,roadMask,finish,gardenLink} from '../src/grounds.js';
import {limeDrive,lakePromenade,millRoad,orchardRoad} from '../src/parkroads.js';
import {approachRoads} from '../src/approach.js';
import {highRoad,villageRoads} from '../src/villagePlan.js';
import {timberRoad,upperRoad,lowerRoad} from '../src/valleyPlan.js';
import {hillRoads} from '../src/hillWalk.js';

// Width alone cannot tell the farm lane from the drive, or the market
// from a turning court. Test the surveyed routes used by both renderers.
const material=line=>roadMaterial(roads.find(([points])=>points===line));
for(const line of [approachRoads[0][0],limeDrive]) assert.equal(material(line),finish.drive);
for(const line of [highRoad,upperRoad,lowerRoad]) assert.equal(material(line),finish.village);
for(const line of [timberRoad,orchardRoad,millRoad,approachRoads[4][0]])
  assert.equal(material(line),finish.carriage);
for(const line of [lakePromenade,gardenLink]) assert.equal(material(line),finish.foot);
assert.equal(roadMaterial(hillRoads[0]),finish.carriage);
for(const walk of hillRoads.slice(1)) assert.equal(roadMaterial(walk),finish.foot);
for(const route of villageRoads) assert.equal(roadMaterial(route),route[1]<2.5?finish.foot:finish.village);
assert.ok(finish.foot<finish.carriage && finish.carriage<finish.village && finish.village<finish.drive);

// At a feathered edge bilinear sampling must preserve the surface,
// even when the neighbouring pixel contains nothing but grass.
const pixels=new Uint8ClampedArray([
  finish.drive,0,0,127, finish.village,0,0,85,
  finish.carriage,0,0,0, finish.foot,0,0,222
]);
const ctx={
  setTransform(){},fillRect(){},beginPath(){},lineTo(){},stroke(){},ellipse(){},arc(x,z,r){assert.ok(Number.isFinite(x+z) && r>0);},fill(){},
  getImageData(){return {data:pixels};}
};
globalThis.document={createElement:()=>({getContext:()=>ctx})};
try {
  const coverage=roadMask(2);
  const hardware=roadMask(2,1600,-190,172,true);
  const cpu=roadMask(2,1600,-190,172,'software');
  assert.deepEqual([...coverage],[127,85,0,222]);
  assert.deepEqual([...hardware],[127,127,85,58,0,0,222,0]);
  assert.deepEqual(cpu.cover,coverage);
  assert.deepEqual([...cpu.finish],[255,174,110,0]);
} finally {
  delete globalThis.document;
}

// Access rights follow the survey even on wide promenades and passing bays.
import {privateWalks,coalLane,seeBranch,stableApproach} from '../src/grounds.js';
import {pleasureRoads,passingBays} from '../src/parkroads.js';
import {parkSurface,parkVehicle,parkCode} from '../src/parkSurface.js';
assert.ok(seeBranch.includes(coalLane[0]));
import {eastDrive} from '../src/eastPark.js';
assert.ok(eastDrive.includes(stableApproach[0]));
assert.ok(Math.hypot(...stableApproach[0].map((a,i)=>a-limeDrive.at(-1)[i]))>25);
for(const line of [...privateWalks,lakePromenade,...passingBays]) assert.equal(parkVehicle(line),false);
for(const line of [...pleasureRoads,stableApproach,limeDrive,coalLane]) assert.equal(parkVehicle(line),true);
for(const line of [...pleasureRoads,...passingBays]) assert.equal(parkSurface(line),'stone');
const styles=new Map();
for(const [line] of roads) if(parkSurface(line)) styles.set(parkSurface(line),parkCode(line));
assert.equal(styles.get('grass'),0);
assert.equal(new Set(styles.values()).size,7);

import {roseCentre,roseGate,roseEnd} from '../src/roseWalk.js';
import {surfacedRoads} from '../src/grounds.js';
const stripAt=(x,z)=>surfacedRoads.find(([[[a,b]]])=>a===x && b===z)[0];
assert.equal(parkSurface(stripAt(roseCentre,roseGate+1.55)),'garden');
assert.equal(parkSurface(stripAt(roseCentre,roseEnd-1.55)),'flags');
assert.equal(parkSurface(stripAt(105.125,-61.52)),'brick');
