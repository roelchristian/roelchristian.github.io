import assert from 'node:assert/strict';
import {drawMammal} from '../src/mammalModels.js';
import {paintBird} from '../src/birdModels.js';

// Texture coordinates are attached to the rest mesh and stay fixed during
// flight, grazing and head turns. Both backends emit the same triangles.
for(const kind of ['roe','boar','hare','fox','cat','dog','drake','hen','swan','buzzard']) {
  const bird=['drake','hen','swan','buzzard'].includes(kind);
  const pose={kind,x:0,y:0,z:0,yaw:.5,phase:1,alert:0,time:4,speed:0,seed:0};
  const draw=(a,lod,tri)=>bird?paintBird(a,lod,tri):drawMammal(tri,a,lod);
  for(const lod of [0,1,2]) {
    let map,rest;
    for(const a of [pose,{...pose,alert:1,phase:3,speed:8,flight:1,flap:.8}]) {
      let plain=0,stream=0;
      draw(a,lod,()=>plain++);
      function triangle(){stream++;}
      triangle.indexed=(v,faces,end,m)=>{
        if(map) {
          assert.equal(m,map);
          assert.deepEqual(m.uv,rest);
        } else {
          map=m;
          rest=m.uv.slice();
        }
        assert.equal(m.uv.length,v.length/3);
        assert(new Set(m.uv).size>12);
        for(let i=0;i<end;i+=4) {
          for(let j=i;j<i+3;j++) assert(faces[j]%3===0 && faces[j]<v.length);
          stream++;
        }
      };
      draw(a,lod,triangle);
      assert.equal(plain,stream);
      assert.equal(!!map,lod!==2);
    }
  }
}
