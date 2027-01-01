import assert from 'node:assert/strict';
import {test} from 'node:test';
import {serviceDoors,serviceOnFoot,servicePassage,serviceGrade} from '../src/servicePlan.js';
import {ground,terrain,canStand} from '../src/estate.js';
import {position,resumePosition} from '../src/tourState.js';
import {liszniaLeaves} from "../src/liszniaLeaves.js";
import {travel,eyeHeight} from '../src/travel.js';

test('Service ranges, village, inn and mill can be entered and left on foot in one continuous stride',()=>{
  for(const d of serviceDoors) for(const touch of [false,true]) {
    const {x,z,dx,dz,service}=d, yaw=Math.atan2(-dx,dz);
    const c={x:x+1.27*dx,z:z+1.27*dz,yaw,pitch:-.11,service:null,boats:[],label:'Court'};
    const motion={pace:0,phase:0,depth:0};
    const distance=()=>(c.x-x)*dx+(c.z-z)*dz;
    c.y=ground(c.x,c.z)+eyeHeight(false);
    assert(serviceOnFoot(c.x,c.z),service);
    assert(Math.abs(ground(x,z)-serviceGrade(service,terrain))<1e-6,service);
    for(const f of [1,-1]) {
      let changes=0, savedInside=false, savedOutside=false;
      for(let i=0;i<100 && distance()*f> -1.23;i++) {
        const last=c.service;
        travel(c,1/60,{f,touch},motion);
        if(last!==c.service) changes++;
        assert.equal(c.yaw,yaw);
        assert.equal(c.pitch,-.11);
        assert.equal(c.service,distance()<=0?service:null);
        if(Math.abs(distance())<.21 && (c.service?!savedInside:!savedOutside)) {
          const restored=resumePosition(position(c,false,false));
          assert(restored,service+' cannot resume in doorway');
          assert.equal(restored.service,c.service);
          if(c.service) savedInside=true; else savedOutside=true;
        }
      }
      assert(savedInside && savedOutside && changes===1 && distance()*f<=-1.23,JSON.stringify(d));
    }
  }
});

test('Jambs, mounted movement and upper storeys remain protected at service doors',()=>{
  for(const {x,z,dx,dz,width,service} of serviceDoors) {
    assert.equal(servicePassage({},x+.5*width*dz,z-.5*width*dx),null,service);
    assert.equal(servicePassage({service,serviceRise:3},x,z),null,service);
    assert(!canStand(x,z,true),service);
  }
});

test('Lisznia, the road keeper’s house, the posting inn and both sawmill doors fit the walkable apertures',()=>{
  const doors=liszniaLeaves(terrain);
  assert.equal(doors.length,8);
  for(const {x,y,z,dx,dz,width} of doors) {
    assert.equal(dx*dx+dz*dz,1);
    assert(Math.abs(ground(x,z)-y)<.08);
    for(let i=-20;i<=20;i++) for(const t of [-.3,0,.3])
      assert(canStand(x+i*dx/10+t*dz,z+i*dz/10-t*dx));
    for(const s of [-1,1]) {
      const t=s*(width/2+.08);
      assert(!canStand(x+t*dz,z-t*dx));
    }
  }
});
