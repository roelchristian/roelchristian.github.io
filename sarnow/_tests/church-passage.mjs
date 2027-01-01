import assert from 'node:assert/strict';
import {test} from 'node:test';
import {churchPortals,churchOnFoot,churchPassage} from '../src/churchPlan.js';
import {churchLeaves} from '../src/churchLeaves.js';
import {travel,eyeHeight} from '../src/travel.js';
import {ground,terrain} from '../src/estate.js';
import {position,resumePosition} from '../src/tourState.js';
import {localMesh} from '../src/mesh.js';
import {buildChurches} from '../src/churches.js';
import {buildChapel} from '../src/chapel-detail.js';
import {buildFamilyChapel} from '../src/familyChapel.js';
import {buildFuneraryInterior} from '../src/funeraryChapel.js';
import {funeralSite} from '../src/churchPlan.js';

test('All three parish and funerary chapel entrances admit continuous foot travel and reload on both sides',()=>{
  for(const {x,z,dz,parish,clear,approach} of churchPortals) for(const touch of [false,true]) {
    const yaw=dz>0?0:Math.PI, start=z+dz*1.38;
    const c={x,z:start,y:ground(x,start)+eyeHeight(false),yaw,pitch:.16,
      label:'Chapel',boats:[],inChurch:false,parish:null};
    assert(churchOnFoot(x,z+dz*(approach-.1)));
    assert.equal(churchPassage(c,x+clear+.1,z),null);
    assert.equal(churchPassage({...c,loft:true},x,z),null);
    assert.equal(churchPassage({...c,belfry:true},x,z),null);
    const motion={};
    for(const f of [1,-1]) {
      let changes=0;
      for(let i=0;i<90;i++) {
        const inside=c.inChurch, previous=c.z;
        travel(c,1/60,{f,touch},motion);
        if(inside!==c.inChurch) changes++;
        assert.equal(c.yaw,yaw);
        assert.equal(c.pitch,.16);
        assert(Math.abs(c.z-previous)<.08);
        const d=(c.z-z)*dz;
        assert.equal(c.parish,d<=0?parish:null);
        if(Math.abs(d)<.5) {
          const saved=resumePosition(position(c,false,false));
          assert(saved,parish.label+' '+d);
          assert.equal(saved.parish,c.parish);
        }
        if(d*f< -1.25) break;
      }
      assert.equal(changes,1,parish.label);
      assert((c.z-z)*dz*f< -1.25,parish.label);
    }
  }
});

test('No permanent wall, glass, apron or hardware obstructs a swinging church door',()=>{
  const leaves=churchLeaves();
  assert.equal(leaves.length,3);
  assert.equal(new Set(churchPortals.map(p=>p.parish)).size,3);
  for(const build of [()=>buildChurches(()=>{}),buildChapel,buildFamilyChapel,
    ()=>buildFuneraryInterior(funeralSite(terrain))]) {
    const {data:{count,xyz}}=localMesh(build);
    for(const {x,y,z,width,height} of leaves) {
      for(let i=0;i<count*5;i+=15) {
        const overlaps=(j,lo,hi)=>Math.min(xyz[j],xyz[j+5],xyz[j+10])<hi &&
          Math.max(xyz[j],xyz[j+5],xyz[j+10])>lo;
        if(!overlaps(i,x-.4*width,x+.4*width)||!overlaps(i+2,z-1.2,z+1.2)) continue;
        assert(!overlaps(i+1,y+.125,y+height-.02),'Blocked portal at '+[x,z]);
      }
    }
  }
});
