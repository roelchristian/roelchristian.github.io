import test from 'node:test';
import assert from 'node:assert/strict';
import {forestViews,forestTracks,forestLots,buildMedForest,medForestBlocked} from '../src/medForest.js';
import {terrain,canStand} from '../src/estate.js';
import {medClearing} from '../src/medHoldings.js';
import {watercourse} from '../src/valleyWater.js';
import {localMesh} from '../src/mesh.js';
import {sapling} from '../src/woodland.js';

test('All four forest rides reach their working places without entering a field building, stream or trunk',()=>{
  assert.deepEqual(forestViews.map(v=>v.label),['Czertyż','Hryniowiec','Górny Las','Krasny Las']);
  for(const {x,z,label} of forestViews)assert.ok(canStand(x,z,true),label);
  for(const [x,z] of forestLots)assert.ok(!canStand(x,z));
  for(const [line] of forestTracks){
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[u,v]=line[i];
      for(let j=0;j<=32;j++){
        const x=a+j*(u-a)/32,z=b+j*(v-b)/32;
        assert.ok(canStand(x,z,true)&&!medClearing(x,z,1.25)&&!medForestBlocked(x,z),x+','+z);
        assert.ok((watercourse(x,z)?.edge??Infinity)>1.25);
      }
    }
    const [a,b]=line.at(-1);
    let stools=0;
    for(let i=-6;i<=6;i++)for(let j=-5;j<=5;j++){
      const tree=sapling(Math.floor(a/7)+i,Math.floor(b/7)+j);
      if(tree?.species==='stump')stools++;
    }
    assert.ok(stools>0,'Cut compartment at '+[a,b]);
  }
});
test('Forestry details fit a small fixed geometry allocation',()=>{
  const {count,xyz}=localMesh(()=>buildMedForest(terrain)).data;
  assert.ok(count>0&&count<4200*3);
  for(let j=0;j<count*5;j+=5)assert.ok(Number.isFinite(xyz[j]+xyz[j+1]+xyz[j+2]));
});
