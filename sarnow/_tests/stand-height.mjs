import test from 'node:test';
import assert from 'node:assert/strict';
import {sapling,hitsTrunk,standGrowth} from '../src/woodland.js';

test('mature stands, understorey and forest-edge regeneration share the same stem survey',()=>{
  const base={fir:25,beech:22,oak:19,hornbeam:15,birch:16,alder:17,spruce:26};
  const inner=[],outer=[],south=[],leaders=[],under=[];
  for(let i=-467;i<467;i+=4) for(let j=-467;j<467;j+=4) {
    const t=sapling(i,j);
    if(!t || t.species==='stump') continue;
    const {species,x,z,scale}=t,h=scale*base[species];
    assert.ok(h>2 && h<42);
    if(Math.hypot(x,z)<2150) inner.push(h);
    else (x>2000?south:outer).push(h);
    if(species==='fir' || species==='beech') leaders.push(h);
    if(species==='hornbeam') under.push(h);
    if((i+j)%64===2) {
      assert.deepEqual(t,sapling(i,j));
      assert.ok(hitsTrunk(x,z,true));
      assert.ok(Math.abs(standGrowth(x+.1,z)-standGrowth(x,z))<.01);
    }
  }
  const median=a=>a.sort((x,y)=>x-y)[a.length>>1];
  assert.ok(median(outer)>median(inner)+1);
  assert.ok(median(south)>median(outer)+.5);
  assert.ok(median(leaders)>median(under)+7);
  assert.ok(leaders.some(h=>h>39) && leaders.filter(h=>h>39).length<leaders.length*.02);
  assert.ok(under.some(h=>h<8));
});
