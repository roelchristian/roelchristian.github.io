import assert from 'node:assert/strict';
import {t,setLanguage} from '../src/i18n.js';
import {controlText} from '../src/controlText.js';
import {placeText} from '../src/placeText.js';
import {tourText} from '../src/tourText.js';
import {parsePreferences} from '../src/preferences.js';
import {matches} from '../src/map.js';
import {views} from '../src/estate.js';
import {finds} from '../src/forestFinds.js';
import {dateLabel} from '../src/seasons.js';

const doc=new EventTarget();
doc.documentElement={lang:'en'};
globalThis.document=doc;
let changes=0;
doc.addEventListener('sarnowlanguage',()=>changes++);
for(const table of [controlText,placeText,tourText]) {
  for(const [key,pair] of Object.entries(table)) {
    assert.equal(pair.length,2,key);
    assert.ok(pair.every(text=>typeof text==='string' && text.trim()),key);
  }
}
assert.deepEqual(parsePreferences('{"language":"xx"}'),{});
assert.deepEqual(parsePreferences('{"language":"pl","pads":true}'),{language:'pl',pads:true});
for(const [lang,label,date] of [['pl','Ustawienia','7 sierpnia'],['de','Einstellungen','7. August'],['en','Settings','7 August']]) {
  setLanguage(lang);
  setLanguage(lang);
  assert.equal(doc.documentElement.lang,lang);
  assert.equal(t('Settings'),label);
  assert.equal(t(dateLabel(219)),date);
  assert.equal(t('Sarnów'),lang==='de'?'Sarnau':'Sarnów');
  assert.equal(t('Wólka Sarnowska'),lang==='de'?'Sarnauer Wólka':'Wólka Sarnowska');
  assert.equal(matches('Sarnau')[0],0);
  for(const [source,german,polish=source] of [['Lwów','Lemberg'],['Bolechowce–Nowa Wieś','Bolechowce–Neudorf','Bolechowce-Neudorf'],
    ['Miasto Szczerzec','Stadt Szczerzec']]) {
    assert.equal(t(source),lang==='de'?german:lang==='pl'?polish:source);
    assert.equal(views[matches(german)[0]].label,source);
    assert.equal(views[matches(source)[0]].label,source);
  }
  assert.equal(t('Drohobycz – Stryj – Lwów'),lang==='de'?'Drohobycz – Stryj – Lemberg':'Drohobycz – Stryj – Lwów');
  assert.equal(views[matches('Bolechowce-Nowa Wies')[0]].label,'Bolechowce–Nowa Wieś');
  assert.equal(views[matches('Bolechowce Neudorf')[0]].label,'Bolechowce–Nowa Wieś');
  if(lang==='pl') {
    assert.equal(t('Galicia ·'),'Galicya ·');
    assert.equal(views[matches('Stacja Dublany-Kranzberg')[0]].label,'Dublany–Kranzberg station');
    assert.equal(t('Gaje Wyżne'),'Gaje wyżne');
    assert.equal(t('Łużek Dolny'),'Łużek dolny');
    assert.equal(t('Jasienica Solna'),'Jasienica solna');
    assert.equal(t('Wola Jakubowa'),'Wola Jakubowa');
    assert.equal(t('Dublany–Kranzberg station'),'Stacya Dublany-Kranzberg');
  }
  if(lang==='de') {
    assert.equal(t('Sarnów park'),'Sarnauer Schlosspark');
    assert.match(t('Sarnowski chapel'),/Sarnowski/);
    for(const table of [controlText,placeText,tourText])
      for(const [,de] of Object.values(table)) assert.doesNotMatch(de,/Sarnów|Wólka Sarnowska/);
  }
  if(lang!=='en') {
    for(let i=1;i<=365;i++) assert.notEqual(t(dateLabel(i)),dateLabel(i));
    for(const site of finds) for(const s of [site.title,site.line]) assert.notEqual(t(s),s);
    for(const s of ['Day 24 min · Season 4 h','Lake ice · Rowing closed',
      'Walk · Change to Brisk','Release Shift for Walk','The horse walks through water']) {
      assert.notEqual(t(s),s);
      assert.doesNotMatch(t(s),/undefined/);
    }
  }
  for(const [i,view] of views.entries()) {
    assert.ok(placeText[view.label],view.label);
    assert.equal(matches(t(view.label))[0],i,view.label);
  }
}
assert.equal(changes,3);
console.log('Language switching, settings, dates, journal and trilingual destination search passed.');
