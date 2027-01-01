import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mapSeason,mapSeasonKey} from '../src/map.js';
import {presets} from '../src/seasons.js';

const key=(day,cover=0)=>mapSeasonKey({travelWeather:()=>({day,cycle:[0,0,0,cover]})});
test('Inset responds to calendar and accumulated snow, ignoring tiny variations',()=>{
  assert.equal(key(15,.5),key(15,.501));
  assert.notEqual(key(15,.5),key(15,.6));
  assert.notEqual(key(15),key(16));
});
for(const dark of [false,true])test('Map vegetation and harvest, dark = '+dark,()=>{
  const sheet=(day,snow)=>mapSeason(key(day,snow),dark);
  const year=Object.values(presets).map(day=>sheet(day));
  for(const ink of ['wood','lawn','hedge'])
    assert.equal(new Set(year.map(p=>p[ink])).size,4);
  const bare=sheet(15),covered=sheet(15,1);
  for(const ink of ['wood','lawn','arable','rose'])assert.notEqual(bare[ink],covered[ink]);
  for(const ink of ['route','halo','house','water','ice'])assert.equal(bare[ink],covered[ink]);
  assert.equal(sheet(205).farms.oats,sheet(220).farms.oats);
  assert.notEqual(sheet(205).farms.barley,sheet(220).farms.barley);
  assert.notEqual(sheet(220).farms.wheat,sheet(300).farms.wheat);
});
