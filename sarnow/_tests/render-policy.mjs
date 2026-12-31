import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {profiles} from '../src/quality.js';
import {quantiles,gpuClock,accounting} from '../src/instruments.js';
import {readAtlas} from '../src/texturePacks.js';
import {stops} from '../src/benchmark.js';
import {views} from '../src/estate.js';
import {parsePreferences} from '../src/preferences.js';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const names=html.match(/const modules=\[(.*?)\];/)[1].replaceAll("'","").split(',');
assert.equal(names.length,new Set(names).size,'Duplicate module in release map');
for(const f of readdirSync(new URL('../src/',import.meta.url)).filter(f=>f.endsWith('.js')))
  assert(names.includes(f.slice(0,-3)),f+' must be included in the release map');
assert.equal(new Set([...html.matchAll(/\.css\?v=([\w-]+)/g)].map(x=>x[1])).size,1);
for(const p of profiles){
  assert.equal(parsePreferences(JSON.stringify({detail:p.name})).detail,p.name);
  assert(p.dpr<=3 && p.shadow<=4096 && p.peak<=500000 && p.af<=8);
}
for(const stop of stops) assert(['State staircase','Library','Józef'].includes(stop)||views.some(v=>v.label===stop));
assert.deepEqual(quantiles([12,10,32,16,35]),[16,35,35]);
const timer=gpuClock({getExtension:()=>null});
timer.begin();assert.equal(timer.end(),undefined);
const a=accounting(),key={};
a.buffer(key,1048576);a.image(key,2097152);
assert.deepEqual(a.read(),{geometryMB:1,textureMB:2});
a.buffer(key,0);assert.equal(a.read().geometryMB,0);
assert.equal(readAtlas(new ArrayBuffer(104)),undefined);
import {shadowPatch} from '../src/visibility.js';
const patch=shadowPatch([0,0,0],[0,.6,.8],2048,[[10,0,5,5]]);
assert(patch.test({l:7,r:14,b:-2,t:3,n:4,f:6}));
assert(!patch.test({l:30,r:40,b:0,t:1,n:5,f:6}));
assert(patch.rect[2]*patch.rect[3]<2048**2*.01);
assert(!shadowPatch([0,0,0],[0,1,0],2048,[[0,0,0,3]]));
