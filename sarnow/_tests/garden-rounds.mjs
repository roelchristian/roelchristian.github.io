import test from 'node:test';
import assert from 'node:assert/strict';
import {views,terrain,ground,canStand} from '../src/estate.js';
import {lift} from '../src/gradeField.js';
import {houses,roundViews,sheltered} from '../src/gardenRounds.js';
import {gardenRounds,hallSweep,hallHalt} from '../src/parkroads.js';
import {lakeSpan,carriagePoint} from '../src/carriage.js';
import {placeText} from '../src/placeText.js';
import {buildGardenRounds} from '../src/gardenPavilions.js';
import {buildTerraces} from '../src/terraceGarden.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {sceneBlocks} from '../src/mesh.js';

test('Garden arrivals, shelter and walking stations',()=>{
  for(const v of roundViews){
    assert.ok(views.includes(v)&&canStand(v.x,v.z),v.label);
    assert.equal(placeText[v.label].length,2);
  }
  for(const {x,z,d,kind} of houses){
    assert.ok(sheltered(x,z));
    for(let v=1;v<d/2+1;v+=.25)assert.ok(canStand(x,z+v),kind);
    assert.ok(!canStand(x,z+1,true),kind);
  }
  for(const line of gardenRounds)for(const [x,z] of line)
    assert.ok(canStand(x,z),[x,z].join(','));
  const level=x=>ground(x,96.75)+lift(x,96.75);
  assert.ok(Math.abs(level(-143)-level(-182)-6.318)<.02);
});
test('Carriage transfers retain the garden and landing connections',()=>{
  for(const [x,z] of hallSweep)assert.ok(canStand(x,z,true));
  for(const id of ['hall-halt','south-garden','lake-halt','north-terrace']){
    const [start,end]=lakeSpan(id);
    assert.ok(end>start);
    const {x,z}=carriagePoint(end,1);
    if(id==='hall-halt')assert.ok(Math.hypot(x-hallHalt[0],z-hallHalt[1])<.5);
  }
});
test('Base garden and near ornaments have finite vertices',()=>{
  let cells;
  const base=sceneBlocks(()=>{cells=collectExteriors(()=>{
    buildGardenRounds(terrain,terrain);
    buildTerraces();
  })});
  const detail=sceneBlocks(()=>{for(const cell of cells)for(const fn of cell.parts)fn()});
  for(const blocks of [base,detail]){
    assert.ok(blocks.length);
    for(const {data} of blocks){
      const xy=data.xyz;
      for(let i=0;i<data.count*5;i+=5)
        assert.ok(Number.isFinite(xy[i]+xy[i+1]+xy[i+2]));
    }
  }
});
