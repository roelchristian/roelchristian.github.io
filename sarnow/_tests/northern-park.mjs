import test from 'node:test';
import assert from 'node:assert/strict';
import {northEastDrive,northWoodDrive,northEastHalt,northWoodHalt,eastDrive,northernLimit,eastBoundary} from '../src/eastPark.js';
import {parkRoads,pleasureRoads,pleasureCircuit,millRoad} from '../src/parkroads.js';
import {gateBlocked,gateX,gateZ,wicketCentre,gateScreens} from '../src/parkGate.js';
import {porters,lodges} from '../src/lodgePlan.js';
import {boundaryBlocked} from '../src/demesne.js';
import {approachRoads} from '../src/approach.js';

test('Northern park area and both carriage diversions',()=>{
  const former=[[-310,1050],[-268,884],[-354,606],[-355,377],[-414,207],[-488,11],[-467,-85],[-461,-132],...eastBoundary.slice(0,9)];
  const edge=[...northernLimit,eastBoundary[8],...former.reverse()];
  const area=Math.abs(edge.slice(1).reduce((sum,[x,z],i)=>sum+edge[i][0]*z-edge[i][1]*x,0))/2;
  assert.ok(Math.abs(area-400000)<100, String(area));
  for(const [trunk,branch,halt] of [[eastDrive,northEastDrive,northEastHalt],[pleasureCircuit,northWoodDrive,northWoodHalt]]){
    const at=([u,v])=>trunk.findIndex(([x,z])=>Math.hypot(x-u,z-v)<.01);
    assert.ok(at(branch[0])>=0 && at(branch[0])<at(branch.at(-1)));
    assert.ok(branch.includes(halt)&&pleasureRoads.has(branch));
    assert.equal(parkRoads.filter(([p])=>p===branch).length,1);
  }
});
test('Village traffic branches before the gate and clears the enclosure',()=>{
  assert.ok(approachRoads[0][0].includes(millRoad.at(-1)));
  assert.ok(millRoad.at(-1)[0]<gateX-40);
  for(const drive of [millRoad,northEastDrive,northWoodDrive]){
    for(let j=1;j<drive.length;j++){
      const [x,z]=drive[j-1],dx=drive[j][0]-x,dz=drive[j][1]-z;
      const n=Math.ceil(Math.hypot(dx,dz)*2);
      for(let i=0;i<=n;i++)assert.equal(boundaryBlocked(x+dx*i/n,z+dz*i/n,true),false);
    }
  }
});
test('The porter lodges terminate the screens and both wickets admit pedestrians',()=>{
  assert.equal(lodges[0][1]-lodges[1][1]+13,78);
  for(const {x,z,sign} of porters){
    assert.deepEqual(gateScreens[sign<0?0:1].at(-1),[x-7.5,z-sign*6.5]);
    for(let i=-2;i<3;i+=.1)assert.equal(gateBlocked(gateX+i,gateZ+sign*wicketCentre),false);
    assert.equal(gateBlocked(gateX,gateZ+sign*wicketCentre,true),true);
  }
});
