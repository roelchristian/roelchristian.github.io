import assert from 'node:assert/strict';
import {roomGeometry} from '../src/roomGeometry.js';
import {poseBuffer,poseStud,studPoint,firstJoint,joints} from '../src/studMotion.js';

const seeds=new Set(),all=()=>true,none=()=>false;
const rows=poseBuffer(),moved=[0,0,0];
for(const [id,n] of [['stable',4],['carriage',9],['workhorses',5],['coach',0],['harness',0],['forge',0]]) {
  const {mesh}=roomGeometry(id);
  const {rigs,data}=mesh;
  assert.equal(rigs.length,n);
  assert(!poseStud(rigs,0,false,none,rows));
  if(!n) continue;
  for(const r of rigs) seeds.add(r.seed);
  const rest=new Float32Array(data.bytes.buffer,data.bytes.byteOffset,data.count*5);
  const vertices=[];
  let straw=0,paving=0;
  for(const run of mesh.runs) for(let i=run.start;i<run.end;i++) {
    const tag=data.bytes[i*20+19];
    if(tag===116) paving++;
    if(tag===117) straw++;
    if(tag<firstJoint) continue;
    assert(tag<firstJoint+n*joints);
    const [x,y,z]=rest.subarray(i*5,i*5+3),weight=data.bytes[i*20+15]/127;
    const rig=rigs[Math.floor((tag-firstJoint)/joints)];
    assert(y>rig.base+.09,'Hoof assigned to a moving part');
    vertices.push({x,y,z,weight,tag,run,rig});
  }
  assert(straw && paving && vertices.length>1000*n);
  const peaks=Array(joints).fill(0);
  const times=rigs.map(()=>[]);
  // Sample a full minute, including blinks and the delayed tail switch.
  for(let i=0;i<720;i++) {
    assert(poseStud(rigs,i/12,false,all,rows));
    rigs.forEach((r,j)=>{
      const offset=j*joints*12;
      if(Math.abs(rows[offset+12+2])>.08) times[j].push(i);
    });
    for(let v=i%8;v<vertices.length;v+=8) {
      const {x,y,z,weight,tag,run,rig}=vertices[v];
      studPoint(rows,tag,weight,x,y,z,moved);
      const [a,b,c]=moved;
      for(const bounds of [run,rig.bounds]) {
        if(!(a>=bounds.l && a<=bounds.r && b>=bounds.b && b<=bounds.t && c>=bounds.n && c<=bounds.f))
          assert.fail(id+' culling '+JSON.stringify({tag,moved,bounds}));
      }
      const part=(tag-firstJoint)%joints;
      peaks[part]=Math.max(peaks[part],Math.hypot(a-x,b-y,c-z));
      if(part===2) assert(b>rig.base+1.10,'Muzzle collides with gate');
    }
  }
  assert.equal(new Set(times.map(t=>t.join())).size,n);
  assert(peaks[0]>.003 && peaks[0]<.02 && peaks[2]>.1 && peaks[7]>.23);
  assert(!poseStud(rigs,12,true,all,rows));
  for(const {x,y,z,weight,tag} of vertices) {
    studPoint(rows,tag,weight,x,y,z,moved);
    assert.deepEqual(moved,[x,y,z]);
  }
  console.log(id,n,'horses, maximum excursion in mm',peaks.map(x=>Math.round(x*1000)));
}
assert.equal(seeds.size,18);
