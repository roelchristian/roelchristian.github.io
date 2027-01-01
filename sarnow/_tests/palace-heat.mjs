import test from 'node:test';
import assert from 'node:assert/strict';
import {palaceTemperature} from '../src/palaceHeat.js';
import {storey} from '../src/palaceStairs.js';
import {cellarRise,atticRise} from '../src/backStairPlan.js';

function room(e,s,rise=storey) {
  return {x:s,z:-11-e,palaceRise:rise,inPalace:true};
}

test('tiled stoves, shut apartments and the daily firing of the state rooms',()=>{
  const bedroom=room(-5.14,-59.58),guest=room(5.87,-24.45);
  const boudoir=room(-9.05,51.12),saloon=room(-6.23,0);
  const temp=(camera,hour=16)=>palaceTemperature(camera,-5,60*hour);
  assert.equal(temp(boudoir),19);
  assert.equal(temp(bedroom),16);
  assert.equal(temp(room(-9.35,-56.93)),18);
  assert.equal(temp(guest),10);
  assert.equal(temp(saloon),17);
  assert.ok(temp(bedroom,5)<temp(bedroom));
  assert.ok(temp(saloon,8)<temp(saloon,16)-4);
  assert.ok(temp(room(-5.21,-15.3,0))>temp(room(-6.51,-59.17,0)));
});

test('outdoor thermometer, buffered cellar and unheated roof space',()=>{
  assert.equal(palaceTemperature({inPalace:false},-28),-28);
  const temp=rise=>palaceTemperature(room(0,0,rise),-28);
  assert.ok(temp(atticRise)<0 && temp(cellarRise)>0);
  const study=room(2.47,-58.01);
  assert.ok(palaceTemperature(study,-28)<palaceTemperature(study,-5));
  assert.equal(palaceTemperature(study,30),palaceTemperature(room(5.87,-24.45),30));
});

test('the winter drawing room and occupied nursery are warmer than the guest rooms',()=>{
  const heated=(e,s)=>palaceTemperature(room(e,s),-5,16*60);
  assert.equal(heated(-2.95,44),19);
  assert.equal(heated(44.25,57.79),19);
  assert.equal(heated(44.25,-52.41),10);
});
