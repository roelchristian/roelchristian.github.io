import {storey} from '../src/palaceStairs.js';
import assert from 'node:assert/strict';
import {palaceDestinations} from '../src/mapRooms.js';
import {e2Height,e2Room} from '../src/e2Plan.js';
import {palaceStep} from '../src/palaceAccess.js';
import {planRoute} from '../src/mapRoutes.js';
import {buildHouseChapel} from '../src/houseChapel.js';
import {localMesh} from '../src/mesh.js';
import {palaceFloor} from '../src/palaceThresholds.js';

const dest=name=>palaceDestinations.find(d=>d.label===name);
function walk(points,from=0,to=0){
  for(const reverse of [false,true]){
    const path=reverse?[...points].reverse():points;
    const camera={inPalace:true,palaceRise:reverse?to:from};
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z;
      const n=Math.ceil(Math.hypot(dx,dz)*20);
      for(let j=1;j<=n;j++)
        assert.ok(palaceStep(camera,x+j*dx/n,z+j*dz/n),'blocked '+[x+j*dx/n,z+j*dz/n]);
    }
    assert.equal(camera.palaceRise,reverse?from:to);
  }
}
const sacristy=dest('Sacristy'),nave=dest('House chapel');
const route=planRoute(sacristy,nave).points;
assert.ok(route.length>1 && route.every(([x])=>x<98.86),'direct sacristy door');
walk(route);
const distance=route.reduce((d,[x,z],i)=>i?d+Math.hypot(x-route[i-1][0],z-route[i-1][1]):0,0);
console.log('Sacristy to chapel marker',distance.toFixed(2),'m');
walk([[94.705,14],[96.95,14],[96.95,21.1],[94.705,21.1]],0,.28);
walk([[101,18],[101,34],[94.705,34],[94.705,21.1]],0,.28);
walk([[101,17.5],[96.95,17.5],[96.95,21.1],[94.705,21.1]],0,.28);
assert.equal(e2Room(94.705,22.4)[3],'House chapel');
assert.equal(e2Room(94,4)[3],'Flower pantry');
walk([[101,18],[101,38.55]]);
assert.equal(e2Height(94.705,19.5),null);
assert.equal(e2Height(94.705,19),null);
assert.equal(e2Room(101,28)[3],'Loggia passage');
for(const {x,z,label} of [sacristy,nave,dest('Chaplain’s sitting room'),dest('Chaplain’s bedroom')]){
  assert.equal(e2Height(x,z),0);
  assert.equal(e2Room(x,z)[3],label);
}
for(const [fine,max] of [[false,false],[true,false],[true,true]]){
  const {data}=localMesh(()=>buildHouseChapel(fine,max));
  const {xyz,count}=data;
  assert.ok(count>0 && count<3*6200);
  for(let i=0;i<count*5;i+=5){
    assert.ok(xyz[i]>=90.54 && xyz[i]<=103.22);
    assert.ok(xyz[i+1]>=palaceFloor-.01 && xyz[i+1]<=palaceFloor+storey+5.6);
    assert.ok(xyz[i+2]>=9.1 && xyz[i+2]<=38.5);
  }
}

const tribune=dest('Chapel tribune'),oratory=dest('Oratory');
for(const z of [20,24,28,32,34.95]){
  assert.equal(e2Height(94.705,z,true),null);
  assert.equal(e2Room(94.705,z,true),null);
}
assert.equal(e2Height(94.705,35.1,true),null);
assert.equal(e2Height(94.705,35.5,true),storey);
walk([[101,36.7],[94.705,36.7],[94.705,35.5]],storey,storey);
assert.equal(e2Room(oratory.x,oratory.z)[3],'Sacristy');
for(const room of [oratory,dest('Boudoir'),dest('Embroidery room'),dest('Oriental cabinet')]){
  const path=planRoute(room,tribune).points;
  assert.ok(path.length>1,room.label);
  walk(path,storey,storey);
}

// Probe the actual floor mesh independently of the routing mask.
const {buildE2Interior}=await import('../src/e2Wings.js');
const {data:{xyz,count}}=localMesh(buildE2Interior);
assert.ok(count/3<=57000);
function horizontalFaces(x,z){
  const heights=[];
  for(let i=0;i<count*5;i+=15){
    const y=xyz[i+1];
    if(y!==xyz[i+6] || y!==xyz[i+11])continue;
    const signs=[0,5,10].map(j=>{
      const a=i+j,b=i+(j+5)%15;
      return (xyz[b]-xyz[a])*(z-xyz[a+2])-(xyz[b+2]-xyz[a+2])*(x-xyz[a]);
    });
    if(signs.every(k=>k>=0)||signs.every(k=>k<=0))heights.push(y-palaceFloor);
  }
  return heights;
}
for(const z of [21.4,26.7,30.3,34.6]){
  const ys=horizontalFaces(93.6,z);
  assert.ok(!ys.some(h=>h>4.8 && h<5.5),'slab in nave at '+z);
  assert.ok(ys.some(h=>h>10.9 && h<11));
}
assert.ok(horizontalFaces(93.6,37).some(h=>Math.abs(h-storey)<.001));
