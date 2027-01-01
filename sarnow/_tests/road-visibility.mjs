import {test} from 'node:test';
import assert from 'node:assert/strict';
import {drawRoads,roadBand} from '../src/map.js';
import {growthRoads} from '../src/villageGrowthPlan.js';
import {edgeRoads} from '../src/villageEdgesPlan.js';
import {districtRoutes,nahujRoadStart} from '../src/districtPlan.js';
import {highRoad} from '../src/villagePlan.js';
import {townRoads} from '../src/drohobyczPlan.js';
import {stationRoads} from '../src/stationPlan.js';

test('Both maps retain through traffic and thin local access by function',t=>{
  const key=([x,z],[a,b])=>[x,z,a,b].join(',');
  class Paths {
    keys=[];
    moveTo(z,x) {this.start=[x,-z];}
    lineTo(z,x) {
      if(this.start) this.keys.push(key(this.start,[x,-z]));
      this.start=null;
    }
  }
  const old=Object.getOwnPropertyDescriptors(globalThis);
  for(const [name,value] of [['Path2D',Paths],['document',{documentElement:{dataset:{}}}]]) {
    Object.defineProperty(globalThis,name,{configurable:true,value});
    t.after(()=>{if(old[name]) Object.defineProperty(globalThis,name,old[name]);else delete globalThis[name];});
  }
  const drawn=new Set();
  const ctx={scale(){},translate(){},save(){},restore(){},setLineDash(){},
    stroke(path){for(const k of path.keys) drawn.add(k);}};
  const visible=([line])=>drawn.has(key(line[0],line[1]));
  const lower=growthRoads.slice(4,6),stock=districtRoutes.slice(nahujRoadStart+4,nahujRoadStart+8);
  const entries=edgeRoads.filter(([,width])=>width===2.65);
  assert.ok(entries.length>0);
  assert.equal(stock.length,4);
  for(const mini of [true,false]) {
    const at=(scale,w,h)=>{
      drawn.clear();
      drawRoads(ctx,{x:-516,z:-804},scale,mini,w,h);
    };
    at(.1);
    assert.ok(visible([highRoad]));
    assert.ok(visible(districtRoutes[7]));
    assert.ok(![...entries,...lower,...stock,...stationRoads].some(visible));
    assert.ok(!visible(townRoads[0]));
    at(.6);
    assert.ok([...lower,...stock,...stationRoads].every(visible));
    assert.ok(!entries.some(visible));
    at(3);
    assert.ok(entries.every(visible));
    at(.6,108,108);
    assert.ok(lower.every(visible));
    assert.ok(!stock.some(visible));
    assert.ok(roadBand(.1,mini)<roadBand(.6,mini));
    assert.ok(roadBand(.6,mini)<roadBand(3,mini));
  }
});
