import assert from 'node:assert/strict';
import {privateRoomAt,privateLightGLSL,privateShading} from '../src/jozefLight.js';
import {firstPlan,firstRooms} from '../src/palaceFirst.js';
import {palaceRoom} from '../src/indoorMap.js';
import {storey} from '../src/palaceStairs.js';
import {palaceLight,windowLights} from '../src/illumination.js';

// Shader geometry must describe the same rooms as the plan; in particular,
// the former study and the new L-shaped service lobby must not turn back
// into their old identities when day turns to night.
const privateIDs=[15,16,17,18,26,35];
for(const [e,s,id] of firstRooms.filter(q=>privateIDs.includes(+q[2]))) {
  assert.equal(privateRoomAt(e,s),+id);
  assert(palaceRoom(s,-11-e,storey).startsWith(id+' ·'));
}
for(const [e,s,id] of [
  [-1.6,-60,17],[-4.7,-59.2,17],[-10,-56,16],
  [-4.8,-56.46,18],[-2.5,-55.2,35],[-2.6,-57,35],
  [3.2,-59,15],[-9,-50.1,26],[-3.1,-51.9,26],
  [0,-55.1,0],[5.1,-58.4,0],[-4.7,-26.4,0],[17.23,-59.13,0]
]) {
  assert.equal(privateRoomAt(e,s),id,'Private lighting at '+[e,s]);
  if(id) assert(palaceRoom(s,-11-e,storey).startsWith(id+' ·'),'Floor plan at '+[e,s]);
}
assert(privateLightGLSL.includes('int privateRoom(vec2 es)'));
assert(privateShading.includes('int chamber=privateRoom(es)'));

// Keep the whole bedroom lit under a common evening schedule on both
// faces of the corner, and give the former lake saloon its own schedule.
const bedroom=[],study=[],saloon=[];
for(const [e,s,axis] of firstPlan.windows) {
  const id=palaceLight(s,-11-e,true);
  if(axis==='W' && e===-12 && s<-54.04 || axis==='N' && s===-62 && e<.1) bedroom.push(id);
  if(axis==='N' && s===-62 && e>.1 && e<4.79) study.push(id);
  if(axis==='W' && e===-12 && s>-54.04 && s<-48) saloon.push(id);
}
assert.deepEqual(bedroom,[21,21,21,21,21]);
// The upper gallery now covers the former north-facing study window.
assert.deepEqual(study,[]);
assert.equal(palaceLight(-58.01,-11-2.47,true),52);
assert.deepEqual(saloon,[53]);
const dusk=windowLights({hour:21,dusk:1});
for(const id of [21,52,53]) assert(dusk[3*id]>0);
assert(windowLights({hour:13,dusk:0}).every(v=>v===0));
console.log('Private suite lighting, room boundaries and the occupied casements agree with the floor plan.');
