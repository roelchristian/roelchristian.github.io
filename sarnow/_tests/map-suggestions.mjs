import assert from 'node:assert/strict';
import test from 'node:test';
import {suggestPlaces,matches} from '../src/map.js';
import {destinations} from '../src/mapNav.js';

const results=query=>suggestPlaces(query).map(i=>destinations[i]);
const first=query=>results(query)[0]?.label;

test('exact labels, aliases and reordered prefixes lead to the intended destination',()=>{
  for(const [query,label] of [
    ['  belWEDER ','Belweder'],['Belvedere','Island Belvedere'],
    ['main ga par','Main park gate'],['brama głów','Main park gate'],
    ['station droh','Drohobycz station'],['station','Drohobycz station'],
    ['mlyn dol','Lower mill'],['Jozef stud','Józef’s study and books'],
    ['Schlafz Jozef','Józef’s bedroom'],['Stacja Dublany–Kranzberg','Dublany–Kranzberg station'],
    ['Sarnau','Parterre'],['Pałac','Parterre'],['Schloss','Parterre'],
    ['Wielkie Jezioro','Landing'],['Bibliothek','Library'],['map room','Map room']
  ]) assert.equal(first(query),label,query);
  for(const query of ['inn','park','Sarnów','Library','Belweder']) {
    const ids=suggestPlaces(query);
    assert.deepEqual([...new Set(ids)],ids);
  }
  // Avoid incidental fragments such as "inn" in "Glinna".
  assert(!results('inn').some(d=>d.label==='Glinna–Nawarya'));
});

test('a single typo can recover a named destination without broadening short or numbered searches',()=>{
  for(const q of ['belwedre','Belweeder','Belwder','Belweder','belwederx']) assert.equal(first(q),'Belweder',q);
  assert.equal(first('Sarnwo'),'Parterre');
  assert.equal(first('Jozef bedrooom'),'Józef’s bedroom');
  for(const q of ['','  ','zx','no such place','Zimmer 9999','Zimmer 18A']) assert.deepEqual(suggestPlaces(q),[]);
  for(const [q,n] of [['Room 1','1'],['Zimmer 18','18'],['Pokój 18','18']]) {
    const rooms=results(q);
    assert(rooms.length && rooms.every(r=>r.number===n),q);
  }
});

test('aerial filters and historic plate references preserve the original map ordering',()=>{
  for(const q of ['XXIX','Plate 29','Droga kołowa','Aerial','Z lotu ptaka','Luftansicht'])
    assert.deepEqual(suggestPlaces(q),matches(q),q);
});

test('compact room numbers and hash prefixes reach the same rooms in every language',()=>{
  const expected=suggestPlaces('Room 18');
  assert.ok(expected.length);
  for(const q of ['#18','Pokój18','Zimmer18','Room #18','pokoj 18'])
    assert.deepEqual(suggestPlaces(q),expected,q);
});

test('visible name words precede prefixes found only in translation',()=>{
  const park=results('park').map(v=>v.label);
  assert.ok(park.includes('Sarnów demesne'));
  for(const label of ['Main park gate','Deer park','Eastern park']){
    assert.ok(park.includes(label));
    assert.ok(park.indexOf(label)<park.indexOf('Sarnów demesne'));
  }
});
