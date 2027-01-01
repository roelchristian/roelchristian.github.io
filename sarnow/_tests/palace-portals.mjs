import assert from 'node:assert/strict';
import {localMesh} from '../src/mesh.js';
import {portals as thresholds,palaceFloor,gardenAxis,pavilionAxis} from '../src/palaceThresholds.js';
import {buildLoggias} from '../src/palaceLoggias.js';
import {storey} from '../src/palaceStairs.js';
import {loggiaDoors} from '../src/loggiaPlan.js';
import {buildPalace} from '../src/palace.js';
import {buildInterior,buildPanes} from '../src/palaceInterior.js';
import {palacePortals} from '../src/palacePortals.js';

// The full walking width must be clear through the exterior plaster,
// inner lining and fixed glazing, including the deep terrace reveal.
for(const build of [buildPalace,buildInterior,buildPanes,buildLoggias]) {
  const {data:{xyz,count}}=localMesh(build);
  for(let i=0;i<count*5;i+=15) {
    const top=Math.max(xyz[i+1],xyz[i+6],xyz[i+11]);
    const bottom=Math.min(xyz[i+1],xyz[i+6],xyz[i+11]);
    const l=Math.min(xyz[i],xyz[i+5],xyz[i+10]),r=Math.max(xyz[i],xyz[i+5],xyz[i+10]);
    const n=Math.min(xyz[i+2],xyz[i+7],xyz[i+12]),f=Math.max(xyz[i+2],xyz[i+7],xyz[i+12]);
    // The folded French windows must leave both reveals clear of
    // glass, panelling, cornice bands and furniture down to the sill.
    if(bottom<palaceFloor+storey+2.6 && top>palaceFloor+storey+.06 && n<3.77 && f>-.15) {
      for(const [,x] of loggiaDoors) {
        assert(l>=x+.45 || r<=x-.45,build.name+' crosses terrace doorway at '+x);
        if(f>3.06)assert(l>=Math.max(x,54.48*Math.sign(x))+.45 || r<=Math.min(x,54.48*Math.sign(x))-.45,
          build.name+' crosses terrace return at '+[l,r,n,f]);
      }
    }
    if(bottom>palaceFloor+2.8 || top<palaceFloor+.06) continue;
    for(const {width,x,z,dx,dz,depth,court} of thresholds) {
      // Include ankle-height clearance across the whole court threshold.
      if(!court && top<palaceFloor+1.08) continue;
      const w=width/2-.29;
      if(r<x+(dx===0?-w:dx<0?-.32:-depth) || l>x+(dx===0?w:dx<0?depth:.32)) continue;
      if(f<z+(dz===0?-w:dz<0?-.32:-depth) || n>z+(dz===0?w:dz<0?depth:.32)) continue;
      assert.fail(build.name+' obstructs the opening at '+[x,z]);
    }
  }
}

let poses=[];
const doors=palacePortals(({data:{bytes,count}})=>{
  assert(count>0);
  for(let i=0;i<count*20;i+=20) assert(bytes[i+12] || bytes[i+13] || bytes[i+14]);
},(_,matrix)=>{
  assert.equal(matrix[13],Math.fround(palaceFloor));
  poses.push([...matrix]);
});
assert.deepEqual(thresholds.filter(p=>p.garden).map(p=>p.x).sort((a,b)=>a-b),[-pavilionAxis,-gardenAxis,gardenAxis,pavilionAxis]);
for(const {x,z,dx,dz,terrace,garden} of thresholds) for(const sign of [-1,1]) {
  function leaves(distance,still=false) {
    poses=[];
    const args=[x+distance*dx,z+distance*dz,still,0,
      box=>box.l<x && box.r>x && box.n<z && box.f>z];
    doors(...args);
    assert.equal(poses.length,2);
    const frame=poses;
    poses=[];
    doors.glass(...args);
    // Glazing follows both leaves at the terrace and the four garden exits.
    assert.deepEqual(poses,(terrace || garden)?frame:[]);
    return frame.map(m=>-(m[0]*dx+m[2]*dz));
  }
  let last=0;
  for(let i=60;i>=0;i--) {
    const [left,right]=leaves(i*sign/10);
    if(i===60) assert(Math.abs(left)<1e-6);
    assert(left===right && left>=last && left-last<.13);
    last=left;
  }
  assert.equal(last,1);
  for(const d of [-.45,.6,.25,1.52,.65,0]) assert.deepEqual(leaves(sign*d),[1,1]);
  for(const d of [8,4,3,1,.4,0,-.8,-1,-3,-1,2]) assert.deepEqual(leaves(sign*d,true),[1,1]);
}
console.log(thresholds.length,'palace portals clear in both directions, paired leaves and garden and terrace glazing aligned.');
