import assert from 'node:assert/strict';
import test from 'node:test';
import {planRoute} from '../src/mapRoutes.js';
import {indoorBounds,palaceRoom} from '../src/indoorMap.js';
import {position,resumePosition} from '../src/tourState.js';
import {storey} from '../src/palaceStairs.js';
import {summerOctagon} from '../src/loggiaPlan.js';
import {roseAxis} from '../src/roseWalk.js';

const visitor=(x,z,palaceRise=0)=>({x,z,inPalace:true,palaceRise,boats:[],yaw:0,pitch:0,label:'Court'});

test('Both private stair routes fit on the expanded indoor sheet',()=>{
  assert.equal(roseAxis,84);
  for(const side of [-1,1]) {
    const gallery=visitor(side*76,-13.79),cabinet=visitor(side*101,1.6,storey);
    const bounds=indoorBounds(gallery,false);
    for(const [x,z] of summerOctagon) {
      assert(Math.abs(side*x-bounds.x)<bounds.height/2);
      assert(Math.abs(z-bounds.z)<bounds.width/2);
    }
    const outward=planRoute(gallery,cabinet),back=planRoute(cabinet,gallery);
    assert.equal(outward.via,'stairs-up');
    assert.equal(back.via,'stairs-down');
    for(const route of [outward,back]) {
      assert.ok(route.points.length>=3);
      assert.ok(Math.abs(side*route.points.at(-1)[0]-109.05)<.01);
    }
  }
});
test('Older visits follow each bay and both pavilion cabinets only once',()=>{
  for(const side of [-1,1]) for(const [x,z,rise,revised] of [[69,-13.79,0,76],[80.5,-7.88,storey,99.5]]) {
    const old=position(visitor(side*x,z,rise),false,false);
    delete old.galleryLength;
    const now=resumePosition(old);
    assert.equal(now?.x,side*revised);
    assert.equal(resumePosition(position(now,false,false)).x,now.x);
    assert.match(palaceRoom(now.x,now.z,rise),rise?/cabinet/:/gallery/);
  }
});

import {palaceStep} from '../src/palaceAccess.js';
import {palaceDestinations} from '../src/mapRooms.js';
test('Upper guest promenade stays clear of the private apartments in both directions',()=>{
  const saloon=palaceDestinations.find(p=>p.label==='Great saloon');
  const rooms=palaceDestinations.filter(p=>p.label.endsWith('lake bedroom'));
  assert.equal(rooms.length,2);
  for(const room of rooms) for(const [a,b] of [[room,saloon],[saloon,room]]) {
    const {points,via}=planRoute(a,b),walker={...a};
    assert.equal(via,null);
    assert.deepEqual(points.at(-1),[b.x,b.z]);
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(u-x,v-z)*12);
      for(let j=0;j<=n;j++){
        const s=x+(u-x)*j/n,t=z+(v-z)*j/n;
        assert.ok(palaceStep(walker,s,t),'blocked at '+[s,t]);
        assert.equal(walker.palaceRise,storey);
        assert.doesNotMatch(palaceRoom(s,t,storey),/Józef|Countess|Family dining|Guest’s dressing|Serving pantry|Władysław|maid/);
      }
    }
  }
});
test('The previous 16 m galleries and their landings migrate once',()=>{
  for(const side of [-1,1])for(const [x,z,h,next] of [[70,-13.79,0,76],[82.5,-7.88,storey,99.5],[88.05,-9.9,storey/2,109.05]]) {
    const old={...position(visitor(x*side,z,h),false,false),galleryLength:16};
    const now=resumePosition(old);
    assert.ok(Math.abs(now?.x-next*side)<.001);
    assert.equal(resumePosition(position(now,false,false)).x,now.x);
  }
});
