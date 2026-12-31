import assert from 'node:assert/strict';
import {matches} from '../src/map.js';
import {destinations,navigation,roomMatches} from '../src/mapNav.js';
import {storey} from '../src/palaceStairs.js';

for(const [term,name] of [['Bibliothek','Library'],['archive','Family archive'],['map-room','Map room'],
  ['Jozef bedroom','Józef’s bedroom'],['gabinet map','Map room'],['Józef','Józef’s private saloon']]) {
  assert(matches(term).some(i=>destinations[i].label===name),term);
}
assert(roomMatches('Zimmer 1').length);
assert(roomMatches('Zimmer 1').every(i=>destinations[i].number==='1'));
const room=q=>destinations[roomMatches(q)[0]];
const camera={...room('Jozef bedroom')},status={},stop={};
const nav=navigation(camera,status,stop);
nav.start(room('archive'));
nav.refresh();
assert.equal(camera.mapRoute.via,'stairs-down');
assert(!status.hidden && !stop.hidden);
const route=camera.mapRoute;
camera.palaceRise=storey/2;
nav.refresh();
assert.equal(camera.mapRoute,route);
stop.onclick();
assert(!camera.mapRoute && status.hidden && stop.hidden);
Object.assign(camera,room('archive'));
nav.start(room('archive'));
nav.refresh();
assert(!camera.mapRoute && status.hidden);
console.log('Multilingual search, exact room numbers, directions, half-landing and route dismissal passed.');
