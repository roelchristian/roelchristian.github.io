import assert from 'node:assert/strict';
import {privateRoomAt,privateLightGLSL,privateShading} from '../src/jozefLight.js';
import {levels,roomAt} from '../src/schemePlan.js';
import {palaceLight,windowLights} from '../src/illumination.js';

// The current survey places the apartment in the southern lake pavilion.
for(const [e,s,id,name] of [
  [-10,63,17,'bedroom'],[-4,64,18,'dressing room'],[-4,63,80,'closet'],[-4,54,35,'anteroom'],
  [-3,57,15,'study and books'],[-9,54,26,'private saloon']
]) {
  assert.equal(privateRoomAt(e,s),id);
  assert.equal(roomAt(s,-11-e,1)[5],'Józef’s '+name);
}
for(const [e,s] of [[-3,60],[1,55],[-4,-26.4],[17.23,-59.13]])
  assert.equal(privateRoomAt(e,s),0);
assert(privateLightGLSL.includes('int privateRoom(vec2 es)'));
assert(privateShading.includes('int chamber=privateRoom(es)'));

// Keep the whole bedroom lit under a common evening schedule on both
// faces of the corner, and give the former lake saloon its own schedule.
const bedroom=[],saloon=[];
for(const [e,s] of levels[1].windows) {
  if(e>=-5 || s<52 || s>66) continue;
  (s>=59?bedroom:saloon).push(palaceLight(s,-11-e,true));
}
assert.deepEqual(bedroom,[21,21,21,21]);
assert.deepEqual(saloon,[53,53]);
const dusk=windowLights({hour:21,dusk:1});
for(const id of [21,52,53]) assert(dusk[3*id]>0);
assert(windowLights({hour:13,dusk:0}).every(v=>v===0));
console.log('Private suite lighting, room boundaries and the occupied casements agree with the floor plan.');
