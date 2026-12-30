import assert from 'node:assert/strict';
import {branchFan,rootFlare,shoot,botanicalRender,clearPlants} from '../src/botany.js';
import {woodlandDetail} from '../src/forestRender.js';
import {localMesh,treeWind} from '../src/mesh.js';

const widths={};
for(const name of ['oak','beech','chestnut','hornbeam','birch','willow','spruce','fir','lime']) {
  const {xyz,bytes,count}=localMesh(()=>treeWind(name,0,16,()=>branchFan(name,[0,8,0],0,1,76))).data;
  let wood=0,leaves=0,bottom=8,top=8;
  widths[name]=0;
  for(let i=0;i<count;i+=3) {
    const k=i*20,paint=bytes[k+19];
    assert.ok(bytes[k+12] || bytes[k+13] || bytes[k+14],name+' has a collapsed branch face');
    if(paint===39) wood++;
    else {
      assert.equal(paint,name==='fir'||name==='spruce'?69:76);
      leaves++;
    }
    for(let j=i*5;j<i*5+15;j+=5) {
      assert.ok(Number.isFinite(xyz[j]+xyz[j+1]+xyz[j+2]));
      widths[name]=Math.max(widths[name],xyz[j]);
      bottom=Math.min(bottom,xyz[j+1]);top=Math.max(top,xyz[j+1]);
    }
  }
  assert.ok(wood>=90 && leaves>=48);
  if(name==='willow') assert.ok(bottom<6);
  if(name==='hornbeam') assert.ok(top>9);
}
assert.ok(widths.oak>widths.hornbeam);
const {xyz,count}=localMesh(()=>treeWind('oak',0,16,()=>rootFlare())).data;
assert.ok(count/3>=100 && xyz.some((v,i)=>i%5===1 && v<0));
for(const kind of ['oak','beech','hornbeam','fir'])
  assert.ok(localMesh(()=>woodlandDetail(kind)).data.count/3*49<=84000);

clearPlants();
shoot('oak',[0,8,-15],16,.45,1.25,76);
shoot('oak',[0,8,15],16,-.45,1.25,78);
let data,updates=0;
const gl={createBuffer(){return {};},bindBuffer(){},bufferData(){},enableVertexAttribArray(){},
  vertexAttribDivisor(){},vertexAttribPointer(i,n,type,normal,stride,offset){
    assert.equal(stride,32);assert.equal(offset,i===4?16:0);
  },bufferSubData(t,o,a,start,n){data=a.slice(start,n);updates++;},bindVertexArray(){},
  drawArraysInstanced(mode,start,count,n){assert.equal(n,1);}
};
const draw=botanicalRender(gl,b=>b.count=b.data.count,gl,()=>0,woodlandDetail);
draw(0,0,b=>b.n<0);
assert.equal(data.length,8);
assert.equal(data[7],76);
assert.equal(data[5],1.25);
assert.equal(data[6],1/16);
assert.ok(Math.abs(data[4]-.45)<.001);
draw(0,0,b=>b.n<0,.03);
assert.equal(updates,1);
draw(0,0,b=>b.f>0,Math.PI);
assert.equal(data[7],78);
console.log('Branch structure, species, wind origin, shedding and camera turn passed.');

// A tilt should not replace the supporting shoots directly overhead.
clearPlants();
shoot('lime',[0,13,-8],18,.2,0,72);
const close=botanicalRender(gl,b=>b.count=b.data.count,gl,()=>0,woodlandDetail);
close(0,0,()=>true);
const overhead=data;
const initial=updates;
close(0,0,()=>false,0,1.4);
assert.equal(updates,initial+1);
assert.deepEqual(data,overhead);
