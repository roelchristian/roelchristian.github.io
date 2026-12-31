import test from 'node:test';
import assert from 'node:assert/strict';
import {townViews,townRoads,townBlocked,townLots,streetFurniture} from '../src/drohobyczPlan.js';
import {regionClear,roadX} from '../src/regionPlan.js';

test('Drohobycz stops, belfry passage and station road stay accessible',()=>{
  for(const {slug,x,z} of townViews)assert.ok(!townBlocked(x,z,true)&&regionClear(x,z),slug);
  for(let e=10425;e<=10460;e+=.25)assert.ok(!townBlocked(4318,-e,true));
  for(let e=9910;e<12650;e+=.5)assert.ok(!townBlocked(roadX(-e),-e,true));
});
test('Drohobycz streets leave room to ride on either side of the centre line',()=>{
  for(const [line] of townRoads)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],u=a-x,v=b-z,len=Math.hypot(u,v);
    for(let t=0;t<len;t+=.5)for(const side of [-1,0,1]){
      const p=x+(u*t+v*side)/len,q=z+(v*t-u*side)/len;
      assert.ok(!townBlocked(p,q,true)&&regionClear(p,q),'Obstruction near '+p+', '+q);
    }
  }
});
test('Drohobycz building footprints and street furniture do not overlap',()=>{
  const lots=[...townLots,...streetFurniture].filter(b=>!b.compound);
  for(let i=1;i<lots.length;i++)for(let j=0;j<i;j++){
    const a=lots[i],b=lots[j];
    if(Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.z-b.z)<(a.d+b.d)/2)
      assert.fail(a.kind+' overlaps '+b.kind+' near '+a.x+', '+a.z);
  }
});
