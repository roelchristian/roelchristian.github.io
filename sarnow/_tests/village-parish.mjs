import test from 'node:test';
import assert from 'node:assert/strict';
import {lakeSpan,carriagePoint} from '../src/carriage.js';
import {views,canStand,wadeDepth} from '../src/estate.js';
import {gardenTransfer,gardenTransfers} from '../src/gardenPlaces.js';
import {placeText} from '../src/placeText.js';
import {areas,areaTitle} from '../src/map.js';
import {workerViews,workerLots,workerRoads} from '../src/villageWorkersPlan.js';
import {settlementViews} from '../src/villageGrowthPlan.js';
import {buildVillageWorkers} from '../src/villageWorkers.js';
import {buildVillageFields} from '../src/villageFields.js';
import {fieldRoads} from '../src/villageFieldsPlan.js';
import {roads,villageLots} from '../src/grounds.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {localMesh} from '../src/mesh.js';

// Only the first three floats are coordinates. The last eight bytes
// encode material, colour and normal data and can look like NaNs.
function finite({count,xyz}){
  for(let i=0;i<count;i++)assert(Number.isFinite(xyz[5*i]+xyz[5*i+1]+xyz[5*i+2]));
}

test('parish map and transfers use the same entrances and dry approaches',()=>{
  const frame=areas.village;
  for(const v of [...workerViews,...settlementViews]){
    assert(frame.ids.includes(views.indexOf(v)),v.label);
    assert(Math.abs(frame.x-v.x)<frame.height/2 && Math.abs(frame.z-v.z)<frame.width/2,v.label);
    assert.equal(areaTitle(v,170),v.label);
    assert.equal(placeText[v.label].length,2);
  }
  for(const kind of ['upper-halt','lower-halt','millers-halt','grooms-halt','cottages-halt']){
    const v=views.find(v=>v.label===gardenTransfers[kind]);
    assert.equal(gardenTransfer(v),kind);
    const [a,b]=lakeSpan(kind),halt=carriagePoint(b,1);
    assert(b>a && Math.hypot(v.x-halt.x,v.z-halt.z)<.01,kind);
    for(let s=a;s<=b;s+=2){
      const {x,z,heading}=carriagePoint(s,1),back=carriagePoint(s,-1);
      assert(Math.cos(heading-back.heading)<-.999 && canStand(x,z,true) && wadeDepth(x,z)==null,kind+' '+[x,z]);
    }
  }
});
test('farm and mill additions have mapped paths, solid footprints and deferred details',()=>{
  for(const lot of workerLots)assert(villageLots.includes(lot)&&!canStand(lot[0],lot[1]),lot.join());
  for(const road of [...workerRoads,...fieldRoads])assert(roads.includes(road));
  let cells;
  const {count,xyz}=localMesh(()=>{cells=collectExteriors(()=>{buildVillageWorkers();buildVillageFields();});}).data;
  console.log('workers and gardens',count/3,'triangles,',cells.length,'detail cells');
  assert(count>0&&count/3<23000&&cells.length>10);
  finite({count,xyz});
  for(const cell of cells){
    const mesh=localMesh(()=>{for(const part of [...cell.parts,...cell.finish])part();}).data;
    assert(mesh.count<30000);finite(mesh);
  }
});
