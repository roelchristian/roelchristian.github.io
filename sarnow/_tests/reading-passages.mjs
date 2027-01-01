import test from 'node:test';
import assert from 'node:assert/strict';
import {palaceDestinations} from '../src/mapRooms.js';
import {planRoute} from '../src/mapRoutes.js';
import {palaceStep} from '../src/palaceAccess.js';
import {travel} from '../src/travel.js';
import {position,resumePosition} from '../src/tourState.js';

const room=name=>palaceDestinations.find(v=>v.label===name);
test('Gallery map arrival and saved visits accept walking input in both directions',()=>{
  const c={...room('Library gallery'),boats:[],gallery:true};
  const saved=position(c,false,false);
  const visitor=resumePosition(JSON.parse(JSON.stringify(saved)));
  assert.ok(visitor?.inPalace);
  assert.equal(visitor.gallery,false);
  for(const v of [c,visitor]) {
    const start=v.x;
    for(const f of [1,-1]) {
      for(let j=0;j<20;j++)travel(v,.05,{f,touch:true},{});
      if(f===1)assert.ok(v.x<start-2);
    }
    assert.ok(Math.abs(v.x-start)<.01);
  }
});
for(const [start,end] of [['Library','Map room'],['Library gallery','Law'],['Library gallery','Theology'],['Library','Little room']]){
  test(start+' to '+end+' and back without leaving the book rooms',()=>{
    for(const [a,b] of [[start,end],[end,start]]) {
      const c={...room(a)},route=planRoute(c,room(b));
      assert.ok(route.points.length>=2);
      for(let i=1;i<route.points.length;i++){
        const [x,z]=route.points[i-1],[u,v]=route.points[i];
        const count=Math.ceil(Math.hypot(u-x,v-z)/.06);
        for(let j=1;j<=count;j++){
          const X=x+(u-x)*j/count,Z=z+(v-z)*j/count;
          assert.ok(Z> -11.5,'diversion into corridor at '+[X,Z]);
          assert.ok(palaceStep(c,X,Z),'blocked at '+[X,Z]);
          assert.equal(c.palaceRise,room(b).palaceRise);
        }
      }
    }
  });
}
