import assert from 'node:assert/strict';
import test from 'node:test';
import {medChannels} from '../src/valleyWater.js';
import {medBridges,medDeck} from '../src/medWater.js';
import {terrain,ground,canStand} from '../src/estate.js';

test('Medweżanka falls through the forest, with tributaries joined at matching levels',()=>{
  const [[main],...tributaries]=medChannels;
  assert.equal(tributaries.length,2);
  for(const [line] of tributaries)
    assert.ok(main.some(p=>p.every((n,i)=>Math.abs(n-line.at(-1)[i])<1e-6)));
  for(const [line] of medChannels)for(const [i,[x,z,h]] of line.entries()){
    if(i)assert.ok(h<line[i-1][2]);
    assert.ok(terrain(x,z)<h-.05,[x,z]);
  }
});

test('All three Medweżanka bridge seats and the ramps carry a team in either direction',()=>{
  assert.equal(medBridges.length,3);
  for(const [x,z,u,v,w,y] of medBridges){
    assert.ok(medDeck(x,z)&&!medDeck(x-v*w,z+u*w));
    assert.equal(ground(x,z),y+.85);
    for(const s of [-1,1]){
      assert.ok(Math.abs(terrain(x+10*u*s,z+10*v*s)-y-.62)<.01);
      const at=d=>ground(x+s*d*u,z+s*d*v);
      let peak=0;
      for(let d=0;d<=(z< -1000?155:48);d++){
        peak=Math.max(peak,Math.abs(at(d+6)-at(d-6))/12);
        if(d<=10)assert.ok(canStand(x+s*d*u,z+s*d*v,true));
      }
      console.log('Bridge and approach grade',x,z,s,peak);
      assert.ok(peak<.12);
    }
  }
});
