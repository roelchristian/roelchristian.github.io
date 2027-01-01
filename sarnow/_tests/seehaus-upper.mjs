import assert from 'node:assert/strict';
import {test} from 'node:test';
import {upperHouse} from '../src/seeLevels.js';
import {toHill} from '../src/grounds.js';
import {seeClear,seeRoom} from '../src/seeAccess.js';

test('Both upper suites have three independent routes to the lake rooms',()=>{
  for(const s of [-1,1]) {
    for(const [y,name] of [[7.4,'Guest bedroom'],[15.64,'Sitting room'],[22.52,'Guest bedroom']]) {
      for(let i=0;i<=80;i++) {
        const e=11.9-i*.10;
        assert(seeClear(...toHill(s*y,10.4-e),1),[e,s*y].join(','));
      }
      const [x,z]=toHill(s*y,10.4-3.9);
      assert.equal(seeRoom({x,z,seeLevel:1}),name);
    }
    for(const y of [7.47,10.18,13.87,16.75,20.45,23.19])
      assert(!seeClear(...toHill(s*y,10.4-.55),1));
    assert(!seeClear(...toHill(s*11.15,10.4-8),1));
  }
  assert.equal(upperHouse.rooms.filter(r=>r[4]==='Guest bedroom').length,4);
});

test('No upper furniture crosses the new walls, doorways or other furniture',()=>{
  const {walls,furniture}=upperHouse;
  for(const [i,[a,b,c,d]] of furniture.entries()) {
    if(a===17.1&&c===20.68) continue; // stair void
    for(const [u,v,w,t] of [...walls,...furniture.slice(i+1)])
      assert(a>=w || c<=u || b>=t || d<=v,JSON.stringify([[a,b,c,d],[u,v,w,t]]));
  }
});
