import test from 'node:test';
import assert from 'node:assert/strict';
import {villages,districtBlocked} from '../src/districtVillages.js';
import {canStand,terrain} from '../src/estate.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {lowerChurchRoof} from '../src/nahujowice.js';
import {nearNahujChurch,parishChurch} from '../src/nahujParish.js';

const {lots}=villages.find(p=>p.slug==='nahujowice');
const sites=lots.filter(p=>p[4]==='church'||p[4]==='chapel');

test('Direct arrivals at either church request the icon sheets without a visit to Sarnów',()=>{
  for(const [x,z] of sites){
    assert.ok(nearNahujChurch(x,z));
    assert.ok(nearNahujChurch(x-40,z-8));
    assert.ok(!nearNahujChurch(x+120,z));
  }
  assert.ok(!nearNahujChurch(0,0));
});

test('Both timber churches admit pedestrians through the churchyard and west doors',()=>{
  assert.equal(sites.length,2);
  for(const [x,z,w,d,kind,,part] of sites){
    const tower=lots.find(p=>p[4]==='belfry'&&p[6]===part);
    assert.ok(tower[1]>z&&districtBlocked(tower[0],tower[1]));
    if(kind==='chapel')assert.ok(tower[0]<x);
    for(let i=18;i>1;i-=.25)assert.ok(canStand(x,z+i),[part,i]);
    for(const sign of [-1,1]){
      for(let i=1;i>=-2;i-=.25)assert.ok(canStand(x+sign*1.5,z+i),[part,i]);
      assert.ok(districtBlocked(x+sign*w/2,z));
    }
    assert.ok(!canStand(x,z+d/2,true));
    assert.ok(!canStand(x,z));
    assert.ok(!canStand(x,z-d*.2));
    assert.ok(!canStand(x+2,z+d/2));
    assert.ok(!canStand(x+4,z+16));
    assert.ok(canStand(x-18,z)&&!canStand(x-18,z+4));
  }
});

test('Basic has open leaf pairs and a complete screen before detail uploads',()=>{
  let base;
  // Count the new fabric independently of the district's shared drum.
  const cells=collectExteriors(()=>{
    base=localMesh(()=>{
      for(const site of sites){
        const y=terrain(site[0],site[1]);
        parishChurch(site,y,y-1,terrain,lowerChurchRoof,()=>{});
      }
    });
  });
  assert.ok(base.data.count/3<4300);
  const {xyz,bytes,count}=base.data;
  let paintings=0;
  for(let i=0;i<count;i++){
    const [x,y,z]=xyz.subarray(5*i,5*i+3);
    assert.ok(Number.isFinite(x+y+z));
    if(bytes[20*i+19]===60)paintings++;
    for(const [a,b,,d] of sites){
      if(Math.abs(x-a)<.75&&Math.abs(z-b-d/2)<.43)
        assert.ok(y<terrain(a,b)+.18||y>terrain(a,b)+2.3);
    }
  }
  assert.equal(paintings,10*6);
  assert.ok(cells.length>=2);
  let flames=0;
  for(const cell of cells){
    const mesh=localMesh(()=>{for(const fn of [...cell.parts,...cell.finish])fn();});
    assert.ok(mesh.data.count/3<4800);
    const {bytes,count}=mesh.data;
    for(let i=0;i<count;i+=3){
      const k=20*i;
      assert.ok(bytes[k+12]||bytes[k+13]||bytes[k+14]);
      if(bytes[k+19]===62)flames++;
    }
  }
  assert.equal(flames,2*sites.length*7);
});
