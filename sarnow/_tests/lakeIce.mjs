import assert from 'node:assert/strict';
import {estateClock} from '../src/daylight.js';
import {resumeClock} from '../src/tourState.js';
import {climateChoices} from '../src/weather.js';
import {boardBoat,boardingDock,createBoat,moorAtIsland,returnBoat,stepBoat} from '../src/rowing.js';
import {islandPier} from '../src/island.js';
import {canStand,lakeMargin} from '../src/estate.js';

let now=0;
function winter(severity='Extreme',seasonDays=10) {
  const c=estateClock(new URLSearchParams('time=12:00&lapse=3600&date=12-28'),()=>now);
  c.configure({severity,variability:'Off',seasonDays});
  return c;
}
const c=winter();
const advance=hours=>{ now+=hours*1000; c.tick(); };
assert.ok(c.weather.temp<0 && c.weather.ice>0 && !c.weather.frozen);
let last=c.weather.ice,closures=0,openings=0,closed=false;
for(let i=0;i<24*15;i++) {
  advance(1);
  const {ice,frozen}=c.weather;
  assert.ok(Math.abs(ice-last)<.09,'No jump across midnight or the turn of the year');
  if(frozen!==closed) {
    if(frozen) {closures++; assert.ok(ice>=.36);}
    else {openings++; assert.ok(ice<=.2);}
    closed=frozen;
  }
  last=ice;
}
assert.equal(closures,1);
assert.equal(openings,1);
assert.equal(last,0);
for(const length of climateChoices.seasonDays) {
  const mild=winter('Mild',length),severe=winter('Extreme',length);
  for(const clock of [mild,severe]) clock.setDay(15);
  assert.equal(mild.weather.frozen,false);
  assert.ok(severe.weather.frozen && severe.weather.ice>mild.weather.ice);
  severe.setDay(180);
  assert.equal(severe.weather.ice,0);
  assert.equal(severe.weather.frozen,false);
}
const typical=winter('Typical');
typical.setDay(39);
assert.ok(!typical.weather.frozen && typical.weather.temp<0);
const harsh=winter('Harsh');
harsh.setDay(39);
assert.ok(harsh.weather.frozen && harsh.weather.ice<1);
const deep=winter();
deep.setDay(46);
assert.equal(deep.weather.ice,1);
deep.setDay(84);
assert.ok(deep.weather.temp>0 && deep.weather.frozen);
deep.setHidden(true);
advance(120);
deep.tick();
assert.equal(deep.day,84);
deep.setHidden(false);
const saved=deep.snapshot();
const restored=winter();
resumeClock(restored,JSON.parse(JSON.stringify(saved)));
assert.deepEqual(restored.weather,deep.weather);
assert.ok(lakeMargin(-9,343)<lakeMargin(-9,371));
assert.equal(lakeMargin(-100,440),0);
for(const inside of [false,true]) {
  const boat=createBoat(inside);
  assert.equal(boardBoat(boat,true),false);
  stepBoat(boat,1,1);
  assert.deepEqual(boat,createBoat(inside));
  assert.equal(boardBoat(boat,false),true);
  stepBoat(boat,2,1);
  const dock=returnBoat(boat);
  assert.equal(dock.label,inside?'Boathouse':'Landing');
  assert.ok(canStand(dock.x,dock.z));
  assert.deepEqual(boat,createBoat(inside));
  moorAtIsland(boat);
  assert.equal(boardingDock(boat,islandPier.x,islandPier.z).label,'Island');
  assert.equal(boardBoat(boat,true),false);
  assert.equal(returnBoat(boat),dock);
}
console.log('Gradual ice, thaw, clock continuity, berth closure and island return passed.');
