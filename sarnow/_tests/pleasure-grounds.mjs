import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenNames,gardenPlaces} from '../src/gardenPlaces.js';
import {views,terrain,canStand,shore} from '../src/estate.js';
import {visibleViews,matches} from '../src/map.js';
import {woodlandPromenades,lakeCircuit} from '../src/parkroads.js';
import {parkSurface,parkVehicle} from '../src/parkSurface.js';
import {buildParkCollection,specimens} from '../src/parkCollection.js';
import {buildHouseGardens} from '../src/houseGardens.js';
import {buildLakeWalks} from '../src/lakeWalks.js';
import {sceneBlocks} from '../src/mesh.js';

test('Garden additions fit the static vertex budget and leave all four arrivals open',()=>{
  const blocks=sceneBlocks(()=>{buildHouseGardens();buildLakeWalks();buildParkCollection();});
  assert.equal(specimens.length,18);
  assert.ok(blocks.every(b=>Number.isFinite(b.radius)));
  const n=blocks.reduce((sum,b)=>sum+b.data.count,0);
  assert.ok(n>20000 && n<56000,n);
  for(const v of gardenPlaces){
    const i=views.indexOf(v);
    assert.ok(i>=0 && canStand(v.x,v.z),v.label);
    for(const q of [v.label,...gardenNames[v.label]])assert.ok(matches(q).includes(i),q);
    assert.ok(visibleViews(v,160,180).includes(i));
    assert.ok(!visibleViews(v,5000,5000).includes(i));
  }
});
test('Pedestrian diversions rejoin the lakeside drive above water',()=>{
  let length=0;
  for(const path of woodlandPromenades){
    assert.ok(lakeCircuit.includes(path[0]) && lakeCircuit.includes(path.at(-1)));
    assert.equal(parkSurface(path),'garden');
    assert.equal(parkVehicle(path),false);
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i],d=Math.hypot(x-u,z-v);
      length+=d;
      const steps=Math.ceil(d*2);
      let last=terrain(x,z);
      for(let j=1;j<=steps;j++){
        const a=x+(u-x)*j/steps,b=z+(v-z)*j/steps,h=terrain(a,b);
        assert.ok(shore(a,b)>2 && canStand(a,b),[a,b].join(','));
        assert.ok(Math.abs(h-last)*steps<.13*d);
        last=h;
      }
    }
  }
  assert.ok(length>400 && length<500);
});
