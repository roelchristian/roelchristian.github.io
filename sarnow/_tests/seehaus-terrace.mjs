import assert from 'node:assert/strict';
import {test} from 'node:test';
import {house,toHill,seeDoors,seeEdge,seeSheltered} from '../src/grounds.js';
import {ground,canStand} from '../src/estate.js';
import {estateEntrances} from '../src/estateDoors.js';
import {seeMap} from '../src/seeAccess.js';
import {gardenMask} from '../src/gardenYear.js';
import {placeText} from '../src/placeText.js';
import {seeRooms} from '../src/seePlan.js';
import {upperHouse} from '../src/seeLevels.js';

test('Study V has seven entrances, two private thresholds and clear routes to the lawn',()=>{
  const sites=estateEntrances().filter(d=>d.see);
  assert.equal(sites.length,7);
  assert.equal(sites.filter(d=>d.width===1.4 && d.height===3.3 && d.style==='glass').length,2);
  for(const d of seeDoors.filter(d=>d.east===0))
    for(let v=10.45;v<=13.88;v+=.04) assert(canStand(...toHill(d.south,v)));
  for(const u of [-5,0,5]){
    let y=house.floor-.12;
    for(let v=13.86;v<21;v+=.05) {
      const p=toHill(u,v),h=ground(...p);
      assert(canStand(...p));
      assert(Math.abs(h-y)<.04);
      y=h;
    }
    assert(Math.abs(y-house.floor+.81)<.03);
  }
  for(const u of [5.6,7,9,11,13,18,24]) for(const s of [-1,1]){
    const edge=seeEdge(u);
    assert(!canStand(...toHill(s*u,edge-.23)));
    assert(Math.abs(ground(...toHill(s*u,edge-.76))-house.floor+.12)<1e-6);
  }
  for(const p of [[-9.84,12.29],[-5.73,14.32],[9.85,12.25]])
    assert(!canStand(...toHill(...p)));
});
test('A permanent roof covers breakfast and canvas retracts in rain or cold',()=>{
  const cam=u=>{const [x,z]=toHill(u,12.6);return {x,z};};
  assert(seeSheltered(cam(-8)));
  assert(!seeSheltered(cam(8)));
  const open=(day,temp,rain)=>gardenMask({day,temp,sky:[0,rain,0]},12)&(1<<20);
  assert(open(170,22,0) && !open(170,22,.3) && !open(7,-2,0));
});
test('Both indoor map sizes share the room walls, terrace, stair treads and seven exits',()=>{
  const rects=[],outline=[];
  const ctx={translate(){},rotate(){},beginPath(){},lineTo(x,y){outline.push([x,y]);},fill(){},
    fillRect(...r){rects.push([this.fillStyle,...r]);}};
  seeMap(ctx,{route:'door',wall:'wall',stone:'stone',halo:'floor'},{x:house.x,z:house.z,seeLevel:0});
  assert.equal(rects.filter(([c,,,w,h])=>c==='door' && w===.32 && h===1.16).length,7);
  assert(outline.some(([x,y])=>Math.abs(x+8)<.001 && y===5.25));
  for(const [,,,,label] of [...seeRooms,...upperHouse.rooms]) assert.equal(placeText[label]?.length,2,label);
});
