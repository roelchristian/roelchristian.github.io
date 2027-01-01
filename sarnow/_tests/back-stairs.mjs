import {palaceFloor} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {views} from '../src/estate.js';
import {eyeHeight,travel} from '../src/travel.js';
import {position,resumePosition} from '../src/tourState.js';
import {indoorTitle,palaceRoom} from '../src/indoorMap.js';
import {palaceDoor} from '../src/palaceAccess.js';
import {storey} from '../src/palaceStairs.js';
import {atticRise,cellarRise} from '../src/backStairPlan.js';

const levels=[cellarRise,0,storey,atticRise];
const titles=['Cellars','Ground floor','First floor','Second floor'];
for(const side of [-1,1]) for(const quick of [false,true]) {
  let c={...views[0],boats:[],inPalace:true,x:side*55.1,z:-22.8,palaceRise:cellarRise};
  function move(e,s) {
    const dx=s*side-c.x,dz=-11-e-c.z;
    c.yaw=Math.atan2(dx,-dz);
    travel(c,Math.hypot(dx,dz)/(quick?8.5:2.65),{f:1,quick},{});
  }
  function walk(e,s,rise) {
    move(e,s);
    assert(Math.hypot(c.x-s*side,c.z+11+e)<1e-6,'Stopped at '+[-11-c.z,c.x]+' towards '+[e,s*side]);
    assert(Math.abs(c.palaceRise-rise)<1e-6);
    assert(Math.abs(c.y-palaceFloor-eyeHeight(false)-rise)<1e-6);
    if(rise!==0) assert.equal(palaceDoor(c),null);
    // Reload on each flight, each intermediate landing and every storey.
    const saved=resumePosition(position(c,false,false));
    assert.equal(saved?.palaceRise,c.palaceRise);
    assert(Math.abs(saved.y-c.y)<1e-6);
    c=saved;
  }
  function floor(i) {
    walk(11.8,58.71,levels[i]);
    assert.equal(indoorTitle(c),titles[i]);
    assert.equal(palaceRoom(c.x,c.z,c.palaceRise),side<0?'B · North back stair':'C · South back stair');
    walk(11.8,55.1,levels[i]);
  }

  floor(0);
  // At the foot the outer return is a store. At the head the inner
  // flight has a guard instead of an onward stair.
  for(const up of [true,false]) {
    const end=up?0:3;
    walk(11.8,up?59.76:57.55,levels[end]);
    move(7,up?59.76:57.55);
    assert(-11-c.z>10.53);
    assert.equal(c.palaceRise,levels[end]);
    for(const i of up?[0,1,2]:[2,1,0]) {
      const low=levels[i],high=levels[i+1],quarter=(high-low)/4;
      const start=up?57.55:59.76,finish=up?59.76:57.55;
      const sign=up?1:-1,from=up?low:high,to=up?high:low;
      walk(11.8,start,from);
      walk(8.31,start,from+sign*quarter);
      // No cutting across the rails or snapping to a different flight.
      move(8.31,finish);
      assert(up?Math.abs(c.x)<58.58:Math.abs(c.x)>58.73);
      assert(Math.abs(c.palaceRise-from-sign*quarter)<1e-6);
      walk(8.31,start,from+sign*quarter);
      walk(5.55,start,low+2*quarter);
      walk(5.55,finish,low+2*quarter);
      walk(8.31,finish,to-sign*quarter);
      walk(11.8,finish,to);
      floor(up?i+1:i);
    }
  }
}
console.log('B and C, all four floors, landing guards, rail collisions and saved positions passed.');
