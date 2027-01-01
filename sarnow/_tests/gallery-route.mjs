import assert from 'node:assert/strict';
import test from 'node:test';
import {planRoute} from '../src/mapRoutes.js';
import {indoorBounds,palaceRoom} from '../src/indoorMap.js';
import {position,resumePosition} from '../src/tourState.js';
import {storey} from '../src/palaceStairs.js';
import {pavilionEnd} from '../src/palaceThresholds.js';
import {roseAxis} from '../src/roseWalk.js';

const visitor=(x,z,palaceRise=0)=>({x,z,inPalace:true,palaceRise,boats:[],yaw:0,pitch:0,label:'Court'});

test('Both private stair routes fit on the expanded indoor sheet',()=>{
  assert.equal(roseAxis,84);
  for(const side of [-1,1]) {
    const gallery=visitor(side*70,-13.79),cabinet=visitor(side*82.5,-7.88,storey);
    assert.equal(indoorBounds(gallery,false).height,2*pavilionEnd);
    const outward=planRoute(gallery,cabinet),back=planRoute(cabinet,gallery);
    assert.equal(outward.via,'stairs-up');
    assert.equal(back.via,'stairs-down');
    for(const route of [outward,back]) {
      assert.ok(route.points.length>=3);
      assert.ok(Math.abs(side*route.points.at(-1)[0]-88.05)<.01);
    }
  }
});
test('Older visits follow each bay and both pavilion cabinets only once',()=>{
  for(const side of [-1,1]) for(const [x,z,rise,revised] of [[69,-13.79,0,70],[80.5,-7.88,storey,82.5]]) {
    const old=position(visitor(side*x,z,rise),false,false);
    delete old.galleryLength;
    const now=resumePosition(old);
    assert.equal(now?.x,side*revised);
    assert.equal(resumePosition(position(now,false,false)).x,now.x);
    assert.match(palaceRoom(now.x,z,rise),rise?/cabinet/:/gallery/);
  }
});
