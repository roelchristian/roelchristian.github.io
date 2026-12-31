import test from 'node:test';
import assert from 'node:assert/strict';
import {districtBuildings,districtBlocked,luzekViews,villages} from '../src/districtVillages.js';
import {districtClearance} from '../src/districtLand.js';
import {districtYards,yardBlocked} from '../src/districtYards.js';
import {luzekSites} from '../src/districtPlan.js';

test('Łużek Dolny has its school and St George’s southern belfry, with the two hamlets sharing its parish',()=>{
  assert.deepEqual(luzekViews.map(v=>v.slug),['luzek','broniczary','kawna']);
  let households=0;
  for(const view of luzekViews){
    const v=villages.find(v=>v.slug===view.slug);
    assert.deepEqual([v.x,v.z],luzekSites[view.slug]);
    assert.ok(!districtBlocked(v.x,v.z)&&!yardBlocked(v.x,v.z));
    const kind=k=>v.lots.filter(l=>l[4]===k);
    assert.ok(kind('barn').length&&kind('granary').length&&kind('byre').length);
    assert.ok(v.trees.length&&v.stooks.length&&districtYards.find(y=>y.slug===v.slug).beds.length);
    for(const k of ['church','belfry','school'])assert.equal(kind(k).length,view.slug==='luzek'?1:0);
    if(view.slug==='luzek'){
      const [x,z]=kind('church')[0],[a,b]=kind('belfry')[0];
      assert.ok(a>x&&Math.abs(b-z)<5);
      assert.ok(kind('house').length>=28);
    }else households+=kind('house').length;
    for(const [x,z,w,d] of v.lots){
      assert.ok(districtBuildings.some(([a,b,W,D])=>a===x&&b===z&&w===W&&d===D));
      assert.ok(districtBlocked(x,z)&&!districtClearance(x,z,Math.hypot(w,d)*.5+2));
      for(const [a,b,W,D] of v.lots){
        if(a===x&&b===z)continue;
        assert.ok(Math.abs(x-a)>=(w+W)/2+3||Math.abs(z-b)>=(d+D)/2+3);
      }
    }
  }
  assert.ok(households>=30&&households<=40);
});
