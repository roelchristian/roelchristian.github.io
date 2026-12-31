import assert from 'node:assert/strict';
import {test} from 'node:test';
import {estateEntrances,estateDoors,swing,doorwayView} from '../src/estateDoors.js';
import {serviceDoors} from '../src/servicePlan.js';
import {churchPortals} from '../src/churchPlan.js';

const sites=estateEntrances();
test('Exterior leaves open in both directions, protect the sweep and close again',()=>{
  assert.equal(sites.filter(d=>d.service).length,serviceDoors.length);
  assert.equal(sites.filter(d=>d.parish).length,churchPortals.length);
  assert.equal(sites.filter(d=>d.see).length,5);
  for(const d of sites){
    assert(Number.isFinite(d.x+d.z+d.y+d.width+d.height));
    assert(Math.abs(Math.hypot(d.dx,d.dz)-1)<1e-6);
    const a=t=>swing(d,d.x+t*d.dx,d.z+t*d.dz);
    for(const side of [-1,1]){
      assert.equal(a(side*10),0);
      assert.equal(a(side*.1),1);
      assert.equal(swing(d,d.x+side*10*d.dx,d.z+side*10*d.dz,false,1),0);
      assert(Array.from({length:70},(_,i)=>a(side*i*.1)).some(f=>f>0&&f<1));
    }
    const sweep=(d.outward?1:-1)*d.width/(d.single?1:2);
    assert.equal(a(sweep),1);
    if(d.service) assert.equal(doorwayView({...d,y:d.insideY+1.65}).service,d.service);
  }
});
test('Seehaus French lights and frames follow the same rotation on approach and retreat',()=>{
  const d=sites.find(d=>d.see && d.style==='glass');
  const poses=[];
  const render=estateDoors(m=>assert(m.data.count>0),(_,pose)=>poses.push(Array.from(pose)));
  const visible=b=>Math.abs((b.l+b.r)/2-d.x)<.01 && Math.abs((b.f+b.n)/2-d.z)<.01;
  for(const t of [7,2.4,.2,-.8,-3,-7]){
    const camera={x:d.x+d.dx*t,y:d.y+1.65,z:d.z+d.dz*t};
    poses.length=0;
    render(camera,visible,false);
    render(camera,visible,false,true);
    assert.equal(poses.length,4);
    assert.deepEqual(poses.slice(0,2),poses.slice(2));
    const normal=Math.abs(poses[0][0]*d.dx+poses[0][2]*d.dz);
    if(Math.abs(t)>6)assert(normal<1e-5);
    if(Math.abs(t)<1)assert(normal>.99);
  }
});
