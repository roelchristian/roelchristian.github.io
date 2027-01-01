import {strict as assert} from 'node:assert';
import {canStand,ground,terrain,views} from '../src/estate.js';
import {storeBays,storeDepth} from '../src/annexPlan.js';
import {farmRoads,workLots} from '../src/farmPlan.js';
import {stations} from '../src/domesticPlan.js';
import {outbuilding} from '../src/buildings.js';
import {buildings} from '../src/grounds.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {localMesh} from '../src/mesh.js';

const arrival=views.find(v=>v.slug==='household-court');
assert(canStand(arrival.x,arrival.z));
for(const b of storeBays){
  for(let d=-2;d<=3.15;d+=.1)for(const u of [-.84,0,.84]) {
    const x=b.face-b.sign*d,z=b.z+u;
    assert(canStand(x,z),'store approach '+[x,z]);
    if(d>.1)assert(!canStand(x,z,true));
    assert(Math.abs(ground(x,z)-terrain(b.x,b.z))<.07);
  }
  assert(!canStand(b.face-b.sign*(storeDepth-.5),b.z));
  for(const u of [-1,1])assert(!canStand(b.face-b.sign,b.z+u*1.7));
}
for(const [,x,z] of [...workLots,...stations])
  if(x>=80 && x<=120 && z< -74 && z> -148)assert(!canStand(x,z),'missing obstacle '+[x,z]);
for(const [path] of farmRoads){
  if(!path.every(([x,z])=>x>89 && x<116 && z< -108 && z>=-155))continue;
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,b]=path[i],n=Math.ceil(Math.hypot(a-x,b-z)*10);
    for(let j=0;j<=n;j++)assert(canStand(x+(a-x)*j/n,z+(b-z)*j/n),'handcart path '+path[i]);
  }
}
for(let z=-151;z<=-110;z+=.25)for(const x of [97,98,99,100])assert(canStand(x,z,true),'turning space '+[x,z]);

// Check the actual mesh for masonry or joinery across either door.
const lot=buildings.find(([id])=>id==='annexe');
let base;
const cells=collectExteriors(()=>{base=localMesh(()=>outbuilding(lot));});
const detail=localMesh(()=>{for(const c of cells)for(const f of [...c.parts,...c.finish])f();});
const floor=terrain(101,-100.5);
for(const {data} of [base,detail]){
  const a=data.xyz;
  for(let i=0;i<data.count*5;i+=15){
    for(const k of [0,5,10])assert(Number.isFinite(a[i+k]+a[i+k+1]+a[i+k+2]));
    for(const {face,z,sign} of storeBays){
      const X=[0,5,10].map(k=>(face-a[i+k])*sign);
      const Y=[1,6,11].map(k=>a[i+k]-floor);
      const Z=[2,7,12].map(k=>a[i+k]-z);
      assert(Math.min(...X)>3.5 || Math.max(...X)<-.3 || Math.min(...Y)>2.42 || Math.max(...Y)<.13 ||
        Math.min(...Z)>1.12 || Math.max(...Z)<-1.12,'gate obstruction '+[X,Y,Z]);
    }
  }
}
console.log('Household court: approaches, stock, cart routes, mounted access, base and detail geometry passed');
