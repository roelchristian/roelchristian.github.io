import {inFarmyard} from '../src/grounds.js';
import assert from 'node:assert/strict';
import {cropStrips,furrowRuns,pastureViews} from '../src/landPlan.js';
import {worksViews,worksBuildings} from '../src/economyWorksPlan.js';
import {growthViews,growthHomes} from '../src/villageGrowthPlan.js';
import {canStand,views} from '../src/estate.js';
import {matches} from '../src/map.js';
import {placeText} from '../src/placeText.js';

const widths={estate:[],village:[]},species=new Set();
for(const plot of cropStrips()){
  const {x,z,angle,strips,tenure}=plot;
  let end=strips[0].a;
  for(const {w,a,baulk,crop} of strips){
    assert(Math.abs(end-a)<1e-6 && w>baulk);
    end=a+w;
    widths[tenure].push(w);
    species.add(crop);
    for(const run of furrowRuns(plot,a))for(const [u,v] of run)
      assert(Math.abs((u-x)*Math.cos(angle)+(v-z)*Math.sin(angle)-a)<1e-6);
  }
}
assert(species.size>=10);
assert(Math.max(...widths.village)<Math.min(...widths.estate));
for(const {lot:[x,z]} of [...worksBuildings,...growthHomes])assert(inFarmyard(x,z));
for(const v of [...growthViews,...worksViews,...pastureViews]){
  assert(canStand(v.x,v.z),v.label);
  for(const name of [v.label,...placeText[v.label]])assert(matches(name).includes(views.indexOf(v)),name);
}
