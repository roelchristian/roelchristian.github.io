import assert from 'node:assert/strict';
import {test} from 'node:test';
import {holdingViews,holdings,villageRooms} from '../src/villageRoomsPlan.js';
import {yardPlans} from '../src/yardPlan.js';
import {areas} from '../src/map.js';
import {placeText} from '../src/placeText.js';
import {serviceDoors,serviceDoor} from '../src/servicePlan.js';
import {canStand,wadeDepth,views} from '../src/estate.js';
import {dependencies,yardRoads} from '../src/villageYardsPlan.js';
import {roads} from '../src/grounds.js';
import {buildVillageYards} from '../src/villageYards.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';

test('each village business has its own exterior entrance, translation and household yard',()=>{
  assert.equal(holdingViews.length,12);
  for(const v of holdingViews){
    const plan=villageRooms.get(v.slug);
    assert.equal(holdings.get(v.lot),plan);
    assert(!yardPlans.has(plan.id),plan.id);
    assert.equal(serviceDoors.filter(d=>d.service===plan.id).length,1,plan.id);
    assert(areas.village.ids.includes(views.indexOf(v)),v.label);
    assert(canStand(v.x,v.z),v.label);
    assert(dependencies.some(d=>d.id===plan.holding),plan.id);
    for(const name of [v.label,...plan.levels[0].rooms.map(r=>r.name)])
      assert.equal(placeText[name]?.length,2,name);
    const d=plan.doors[0];
    assert.equal(serviceDoor({x:d.x+d.dx*.72,z:d.z+d.dz*.72,service:null}),d);
  }
});
test('open-fronted dependencies are reachable and defer small fittings',()=>{
  assert.equal(yardRoads.length,61);
  for(const road of yardRoads){
    assert(roads.includes(road));
    const [line]=road;
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[u,v]=line[i],steps=Math.ceil(Math.hypot(x-u,z-v)*2);
      for(let j=0;j<=steps;j++){
        const a=x+(u-x)*j/steps,b=z+(v-z)*j/steps;
        assert(canStand(a,b)&&wadeDepth(a,b)==null,[a,b].join());
      }
    }
  }
  let cells;
  const {count}=localMesh(()=>{cells=collectExteriors(buildVillageYards);}).data;
  assert(count>0&&count/3<8000);
  assert(cells.length>=46);
});
