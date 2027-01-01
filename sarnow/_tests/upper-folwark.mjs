import test from 'node:test';
import assert from 'node:assert/strict';
import {barns,wagonLoop,tracks,yardLevel} from '../src/northwestPlan.js';
import {farmAccess,outRoads,outLots,outFences} from '../src/outfarmPlan.js';
import {growthHomes,labourStart,upperStart,labourLane} from '../src/villageGrowthPlan.js';
import {villageRooms} from '../src/villageRoomsPlan.js';
import {heights} from '../src/valleyGrid.js';

test('upper register, farmhand rooms and working doors',()=>{
  assert.equal(upperStart-labourStart,8);
  assert.equal(growthHomes.slice(upperStart,upperStart+14).length,14);
  const room=villageRooms.get('west-cottage');
  assert.equal(room.holding,labourStart+1);
  assert.equal(room.doors.length,1);
  assert.equal(room.levels[0].rooms.length,2);
  for(const {lot} of barns){
    const access=farmAccess.get(lot);
    assert.ok(outLots.includes(lot));
    const side=lot[4]?-1:1;
    assert.ok(!access.blocked(0,side*lot[3]/2,false));
    assert.ok(access.blocked(0,-side*lot[3]/2,false));
  }
});

test('grain circuit joins the farm approach and clears buildings and rails',()=>{
  const [line]=outRoads[0];
  assert.deepEqual(wagonLoop[0],line.at(-1));
  const [x,z]=wagonLoop.at(-1);
  assert.ok(Math.abs((x-line[1][0])*69-(z-line[1][1])*51)<1e-6);
  for(const [path,w] of [...tracks.slice(2),[labourLane,3.35]]){
    for(let j=1;j<path.length;j++){
      const [a,b]=path[j-1],[c,d]=path[j],n=Math.ceil(Math.hypot(c-a,d-b)*2);
      for(let i=0;i<=n;i++){
        const X=a+(c-a)*i/n,Z=b+(d-b)*i/n;
        for(const [u,v,W,D,A=0] of outLots){
          const dx=X-u,dz=Z-v;
          if(Math.abs(dx)>W+D+w||Math.abs(dz)>W+D+w)continue;
          assert.ok(Math.abs(dx*Math.cos(A)+dz*Math.sin(A))>=(W+w)/2 ||
            Math.abs(dz*Math.cos(A)-dx*Math.sin(A))>=(D+w)/2);
        }
        for(const [u,v,p,q] of outFences){
          const L=(p-u)**2+(q-v)**2||1;
          const t=Math.min(1,Math.max(0,((X-u)*(p-u)+(Z-v)*(q-v))/L));
          assert.ok(Math.hypot(X-u-t*(p-u),Z-v-t*(q-v))>w/2);
        }
      }
    }
  }
});

test('bench preserves sills, falls east and rejoins the survey',()=>{
  const y=heights[21][42]/10;
  assert.equal(yardLevel(-825,716,y,y+6),y);
  assert.ok(yardLevel(-789,705,y,y)<yardLevel(-789,727,y,y));
  assert.equal(yardLevel(-789,1007,y,y+15),y+15);
});
