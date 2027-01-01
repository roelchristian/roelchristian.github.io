import test from 'node:test';
import assert from 'node:assert/strict';
import {nahujPlots,districtFruit,districtFieldBlocked,buildDistrictFields} from '../src/districtFields.js';
import {districtClearance,districtWet} from '../src/districtLand.js';
import {villages} from '../src/districtVillages.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {localMesh} from '../src/mesh.js';
import {drying,stubble,sheaves} from '../src/harvestSeason.js';

test('The open holdings reflect the 1885 division of land by area, excluding state forest',()=>{
  const units={grain:2162,grass:466,pasture:434},areas={grain:0,grass:0,pasture:0};
  let total=0;
  for(const p of nahujPlots){
    const ha=Math.abs(p.points.reduce((sum,[x,z],i)=>{
      const [u,v]=p.points[(i+1)%4];
      return sum+x*v-z*u;
    },0))/20000;
    areas[p.pasture?'pasture':p.kind==='grain'?'grain':'grass']+=ha;
    total+=ha;
  }
  for(const k of Object.keys(units))assert.ok(Math.abs(areas[k]/total-units[k]/3062)<.012,k);
  assert.ok(nahujPlots.filter(p=>p.pasture&&p.depth<60).length>=15);
  assert.ok(nahujPlots.filter(p=>!p.pasture&&p.kind==='meadow'&&p.depth<60).length>=15);
});

test('New orchard rows and water meadows leave farm buildings and stock lanes open',()=>{
  const orchard=districtFruit.filter(([x,z])=>x>2450&&x<3100&&z>0&&z<750);
  assert.ok(orchard.length>=12);
  for(const [x,z] of orchard){
    assert.ok(districtFieldBlocked(x,z)&&!districtClearance(x,z,10));
  }
  for(const p of nahujPlots.filter(p=>p.depth<60)){
    for(const [x,z] of p.points)assert.ok(!districtWet(x,z)&&!districtClearance(x,z,15));
    for(const [x,z,w,d] of villages[2].lots){
      if(x+w/2<p.minX||x-w/2>p.maxX||z+d/2<p.minZ||z-d/2>p.maxZ)continue;
      // Separating axis of a convex field and a rectangular footprint.
      assert.ok(p.points.some(([a,b],i)=>{
        const [u,v]=p.points[(i+1)%4],dx=u-a,dz=v-b;
        return dx*(z-b)-dz*(x-a)<-(Math.abs(dx)*d+Math.abs(dz)*w)*.5;
      }),[x,z]);
    }
  }
});

test('Hay and sheaves retain Basic silhouettes while windrows and stubble use bounded cells',()=>{
  let mesh;
  const cells=collectExteriors(()=>{mesh=localMesh(()=>buildDistrictFields(()=>0));});
  const local=cells.filter(c=>c.l>2400&&c.n>0&&c.f<4600);
  assert.ok(local.length>=80&&local.length<160);
  const materials=data=>{
    const found=new Set(),{xyz,bytes,count}=data;
    for(let i=0;i<count;i+=3){
      const x=xyz[5*i],z=xyz[5*i+2];
      assert.ok(Number.isFinite(x+z+xyz[5*i+1]));
      if(x>2400&&z>0&&z<4600)found.add(bytes[i*20+19]);
    }
    return found;
  };
  const basic=materials(mesh.data);
  assert.ok(basic.has(drying)&&basic.has(sheaves));
  const fine=localMesh(()=>{for(const c of local)for(const part of c.parts)part();});
  const detail=materials(fine.data);
  assert.ok(detail.has(stubble)&&detail.has(drying)&&detail.has(72));
  assert.ok(fine.data.count<3*12000);
});
