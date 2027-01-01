import {summerTower} from '../src/loggiaPlan.js';
import assert from 'node:assert/strict';
import {localMesh,sceneBlocks} from '../src/mesh.js';
import {buildFinials,buildStandard} from '../src/palaceFinials.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import {courtHeight,lakeWalk} from '../src/courtPlan.js';

function vertices(build) {
  const {count,xyz,bytes}=localMesh(build).data;
  return Array.from({length:count},(_,i)=>{
    const [x,y,z]=xyz.subarray(i*5,i*5+3);
    assert(Number.isFinite(x+y+z));
    const k=i*20;
    assert(bytes[k+12]||bytes[k+13]||bytes[k+14],'zero-area triangle');
    const colour=(bytes[k+16]<<16)|(bytes[k+17]<<8)|bytes[k+18];
    return {x,y:y-palaceFloor,z,colour};
  });
}
const highest=v=>Math.max(...v.map(p=>p.y));
const near=(a,b)=>assert(Math.abs(a-b)<.0001,a+' differs from '+b);
const fixed=vertices(buildFinials);
for(const s of [-1,1]) near(highest(fixed.filter(p=>s*p.x>130)),26.6);
near(highest(fixed),32);
assert(fixed.some(p=>p.x< -130 && p.colour===0xfff3da));
assert(fixed.some(p=>p.x< -130 && p.colour===0xad2334));
const fittings=fixed.filter(p=>p.y<lakeWalk.height+2.7);
assert(fittings.length);
for(const {x,z} of fittings) {
  assert.equal(courtHeight(x,z,lakeWalk.height),null);
  assert(z<lakeWalk.back+.25);
}
assert(sceneBlocks(buildFinials).every(b=>b.radius<64*64));
const moving=(a,w,t,up)=>vertices(()=>buildStandard(a,w,t,up));
for(const a of [0,Math.PI/2,Math.PI,3.9,-.65]) {
  const vane=moving(a,9,0,false);
  assert(vane.length<=3*25);
  const projection=[];
  for(const {x,y,z} of vane) {
    near((x-140)*Math.sin(a)-(z-summerTower.z)*Math.cos(a),0);
    projection.push((x-140)*Math.cos(a)+(z-summerTower.z)*Math.sin(a));
    assert(y>25.5 && y<26.38);
  }
  near(Math.max(...projection),2.17);
  near(Math.min(...projection),-.9);
  const cloth=(wind,phase)=>{
    const v=moving(a,wind,phase,true);
    assert(v.length<=3*200);
    assert.deepEqual(v.filter(p=>p.x>130),vane);
    const flag=v.filter(p=>p.x<=130);
    assert(flag.some(p=>p.colour===0xfff3da));
    assert(flag.some(p=>p.colour===0xeac064));
    assert(flag.some(p=>p.colour===0xad2334));
    for(const {x,y,z} of flag) {
      assert(Math.hypot(x,z+21)<4 && y>26.9 && y<31.61);
      assert(x*Math.cos(a)+(z+21)*Math.sin(a)>0);
    }
    return flag;
  };
  const flat=cloth(40,0),wave=cloth(40,1),calm=cloth(0,0);
  assert.notDeepEqual(flat,wave);
  const reach=flag=>Math.max(...flag.map(p=>Math.hypot(p.x,p.z+21)));
  assert(reach(calm)<1 && reach(flat)>3.6);
}
console.log('Paired finials, vane alignment, standard animation, roof walk clearances and mesh bounds passed.');
