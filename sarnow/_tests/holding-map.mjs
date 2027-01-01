import assert from 'node:assert/strict';
import {test} from 'node:test';
import {areas,matches,suggestPlaces,visibleViews} from '../src/map.js';
import {views} from '../src/estate.js';
import {outViews} from '../src/outfarmPlan.js';
import {holdingAreas} from '../src/holdingPlan.js';
import {holdingRoads} from '../src/holdingRoads.js';
import {surfacedRoads} from '../src/grounds.js';

test('Farm areas and names lead to the same mapped gates in all three languages',()=>{
  const home=views.find(v=>v.label==='Home farm');
  const places=[home,...outViews];
  const ids=visibleViews(areas.estate,3600,3100);
  assert.equal(places.length,holdingAreas.length);
  for(const [farm,v] of places.entries()){
    const i=views.indexOf(v);
    assert(ids.includes(i),v.label);
    const area=holdingAreas[farm]+' ha';
    assert.equal(suggestPlaces(area)[0],i);
    assert(matches(area).includes(i));
    const names=farm?['outfarm','folwark filialny','Vorwerk']:['principal farm','folwark główny','Hauptgut'];
    for(const name of names)assert(suggestPlaces(name).includes(i),name+' · '+v.label);
  }
  for(const route of holdingRoads)assert(surfacedRoads.includes(route));
});
