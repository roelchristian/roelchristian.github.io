import test from 'node:test';
import assert from 'node:assert/strict';
import {heights} from '../src/valleyGrid.js';
import {surveyHeight as h} from '../src/valleyRelief.js';

test('valley grades meet across the survey grid without overshooting spot heights',()=>{
  const step=.001;
  for(let i=0;i<=64;i++) for(let j=0;j<=64;j++){
    const x=(i-32)*70,z=(j-32)*70,y=h(x,z);
    assert.ok(Math.abs(y-heights[i][j]/10)<1e-9);
    for(const [a,b] of [[step,0],[0,step]]) {
      assert.ok(Math.abs(h(x+a,z+b)+h(x-a,z-b)-2*y)/step<.0001);
    }
    if(i===64 || j===64) continue;
    const corners=[y,h(x+70,z),h(x,z+70),h(x+70,z+70)];
    for(const u of [10,35,60]) for(const v of [10,35,60]) {
      const level=h(x+u,z+v);
      assert.ok(level>=Math.min(...corners)-1e-9 && level<=Math.max(...corners)+1e-9);
    }
  }
});
