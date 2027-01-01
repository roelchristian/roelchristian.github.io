import assert from 'node:assert/strict';
import {test} from 'node:test';
import {CASTLE,towerFloors} from '../src/castlePlan.js';
import {enterCastleStair,walkCastleStair} from '../src/castleTower.js';
import {position,resumePosition} from '../src/tourState.js';
import {eyeHeight} from '../src/travel.js';
import {obeliskView} from '../src/belweder.js';

test('a suspended mobile visit resumes on the same winding stair in either direction',()=>{
  const eye=eyeHeight(false);
  for(let level=0;level<towerFloors.length;level++) for(const dir of [-1,1]) {
    if(towerFloors[level+dir]==null) continue;
    const c={label:'Belweder',inCastle:true,castleLevel:level,boats:[],
      x:CASTLE.x+.68*dir,z:CASTLE.z+.74,y:CASTLE.y+towerFloors[level]+eye,yaw:3,pitch:0};
    assert(enterCastleStair(c,0,.11));
    walkCastleStair(c,1.83,eye);
    const saved=JSON.parse(JSON.stringify(position(c,false,false)));
    const resumed=resumePosition(saved);
    for(const key of ['x','y','z','yaw','pitch']) assert.equal(resumed[key],c[key]);
    const prior=resumePosition({...saved,summitX:undefined,x:784+.68*dir,z:-273+.74});
    for(const key of ['x','y','z','yaw','pitch']) assert(Math.abs(prior[key]-c[key])<1e-8);
    walkCastleStair(resumed,2,eye);
    assert.equal(resumed.castleLevel,level+dir);
    assert.equal(resumed.stair,null);
    assert.equal(resumePosition({...saved,castleFlight:{dx:0,dz:8,time:1}}),undefined);
  }
});

test('the obelisk bookmark turns with the terrace, a new visit to the old crest stays there',()=>{
  const bookmark={label:'Belweder',x:772.522,z:-285.69045,yaw:3.095612,pitch:-.82,riding:false,survey:false};
  const moved=resumePosition(bookmark),pose=obeliskView();
  assert(Math.hypot(moved.x-pose.x,moved.z-pose.z)<.001);
  assert(Math.abs(Math.sin(moved.yaw-pose.yaw))<.00001);
  const shoulder=resumePosition(position({...bookmark,boats:[]},false,false));
  assert.equal(shoulder.x,bookmark.x);
  assert.equal(shoulder.z,bookmark.z);
});
