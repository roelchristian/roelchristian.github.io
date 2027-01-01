import {lift} from '../src/gradeField.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenNames,gardenPlaces} from '../src/gardenPlaces.js';
import {views,terrain,canStand,shore,trees,treeWithin} from '../src/estate.js';
import {visibleViews,matches} from '../src/map.js';
import {woodlandPromenades,lakeCircuit} from '../src/parkroads.js';
import {parkSurface,parkVehicle} from '../src/parkSurface.js';
import {buildParkCollection,specimens} from '../src/parkCollection.js';
import {breakfast,croquet} from '../src/playLawn.js';
import {buildHouseGardens} from '../src/houseGardens.js';
import {buildLakeWalks} from '../src/lakeWalks.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {gardenMask} from '../src/gardenYear.js';
import {sceneBlocks,localMesh} from '../src/mesh.js';

test('Garden additions fit the static vertex budget and leave the garden arrivals open',()=>{
  let blocks;
  const cells=collectExteriors(()=>{blocks=sceneBlocks(()=>{
    buildHouseGardens();buildLakeWalks();buildParkCollection();
  });});
  let close=0;
  for(const cell of cells){
    const mesh=localMesh(()=>{for(const draw of cell.parts)draw();});
    assert.ok(Number.isFinite(mesh.radius));
    close+=mesh.data.count;
  }
  assert.ok(cells.length>=3 && close>0 && close<1800);
  for(const [u,v] of [[-7,641],[-240,488],[3,632],[291,536],[118,46],[96,96],[0,0]]){
    for(const r of [1,2.5,8,36]){
      const expected=trees.some(([x,z])=>(x-u)**2+(z-v)**2<r*r);
      assert.equal(treeWithin(u,v,r),expected);
    }
  }
  assert.equal(specimens.length,18);
  assert.ok(blocks.every(b=>Number.isFinite(b.radius)));
  const n=blocks.reduce((sum,b)=>sum+b.data.count,0);
  console.log({staticTriangles:n/3,nearTriangles:close/3});
  assert.ok(n>20000 && n<44000 && n+close<46734,n);

  // Test the actual calendar tags packed into the service and hoop meshes.
  const [bx,bz]=breakfast,[cx,cz]=croquet;
  const dry={day:180,temp:18,sky:[0,0,0]},rain={...dry,sky:[0,1,0]};
  const noon=gardenMask({...dry,temp:24},12),morning=gardenMask(dry,9),wet=gardenMask(rain,9),night=gardenMask(dry,21);
  const found=new Set();
  for(const {data} of blocks){
    const {xyz,bytes,count}=data;
    for(let i=0;i<count;i++){
      const tag=bytes[i*20+15]-256;
      if(bytes[i*20+19]!==24 || tag> -64 || tag< -94)continue;
      const x=xyz[i*5],z=xyz[i*5+2];
      if(Math.abs(x-bx-.86)<1.7 && Math.abs(z-bz+.99)<1.7 && xyz[i*5+1]>23){
        const bit=1<<(-64-tag);
        assert.ok((bit&noon) && !(bit&morning) && !(bit&wet) && !(bit&night));
        found.add('shade');
        continue;
      }
      if(Math.abs(x-bx)<.65 && Math.abs(z-bz)<.65)found.add('porcelain');
      else if(Math.abs(x-cx+10)<.1 && Math.abs(z-cz+6)<.1)found.add('hoop');
      else continue;
      const bit=1<<(-64-tag);
      assert.ok((bit&morning) && !(bit&wet) && !(bit&night));
    }
  }
  assert.equal(found.size,3);
  for(const v of gardenPlaces){
    const i=views.indexOf(v);
    assert.ok(i>=0 && canStand(v.x,v.z),v.label);
    for(const q of [v.label,...gardenNames[v.label]])assert.ok(matches(q).includes(i),q);
    assert.ok(visibleViews(v,160,180).includes(i));
    assert.ok(!visibleViews(v,5000,5000).includes(i));
  }
});
test('Pedestrian diversions rejoin the lakeside drive above water',()=>{
  let length=0;
  for(const path of woodlandPromenades){
    assert.ok(lakeCircuit.includes(path[0]) && lakeCircuit.includes(path.at(-1)));
    assert.equal(parkSurface(path),'garden');
    assert.equal(parkVehicle(path),false);
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i],d=Math.hypot(x-u,z-v);
      length+=d;
      const steps=Math.ceil(d*2);
      let last=terrain(x,z);
      for(let j=1;j<=steps;j++){
        const a=x+(u-x)*j/steps,b=z+(v-z)*j/steps,h=terrain(a,b);
        assert.ok(shore(a,b)>2 && canStand(a,b),[a,b].join(','));
        assert.ok(Math.abs(h-last)*steps<.13*d);
        last=h;
      }
    }
  }
  assert.ok(length>1010 && length<1040);
});

test('The breakfast furniture sits level and the croquet green drains towards the west',()=>{
  const [bx,bz]=breakfast,[cx,cz,w,d]=croquet;
  for(let x=bx-3.5;x<=bx+3.5;x+=.5)for(let z=bz-2.5;z<=bz+2.5;z+=.5)
    assert.ok(Math.abs(terrain(x,z)-21.11)<1e-6);
  for(let x=cx-w/2;x<=cx+w/2;x+=.5)for(let z=cz-d/2;z<=cz+d/2;z+=.5){
    assert.ok(Math.abs(terrain(x,z)+lift(x,z)-(23.58-.002*(z-cz)))<1e-6,[x,z].join(','));
    assert.ok(canStand(x,z),[x,z].join(','));
  }
});
