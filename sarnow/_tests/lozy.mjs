import assert from 'node:assert/strict';
import test from 'node:test';
import {districtRivers,districtRoutes,luzekSites,luzekRoadStart} from '../src/districtPlan.js';
import {inLozy,lozyBoundary,bankDistance} from '../src/lozy.js';
import {fringeCover,inWoods} from '../src/forestPlan.js';
import {sapling} from '../src/woodland.js';
import {districtFieldTint,districtPlots,districtFieldBlocked} from '../src/districtFields.js';
import {districtClearance} from '../src/districtLand.js';

test('Łozy reaches the forest road but leaves the three settled centres open',()=>{
  assert.deepEqual(lozyBoundary[0],lozyBoundary.at(-1));
  assert.ok(inLozy(-3930,-1960));
  const spur=districtRoutes[luzekRoadStart][0];
  assert.ok(spur.filter(p=>inLozy(...p)).length>10);
  for(const [x,z] of Object.values(luzekSites)){
    assert.ok(!inLozy(x,z));
    for(let i=-200;i<=200;i+=20)for(let j=-200;j<=200;j+=20)
      assert.equal(fringeCover(x+i,z+j),0);
  }
  for(const [line] of districtRoutes.slice(luzekRoadStart))for(const [x,z] of line){
    assert.equal(fringeCover(x,z),0);
    assert.ok(!districtFieldBlocked(x,z,true));
  }
});

test('Both headwaters retain wet margins with alder breaks and open meadows',()=>{
  for(const i of [4,6]){
    const [line,width]=districtRivers[i];
    let alders=0;
    for(const [x,z] of line){
      if(z< -4400)break;
      assert.ok(Math.abs(bankDistance(x,z)+width/2)<.01);
      assert.ok(districtFieldTint(x,z));
      for(let j=-3;j<=3;j++){
        const t=sapling(Math.floor(x/7)+j,Math.floor(z/7));
        if(t?.species==='alder'){
          assert.ok(!districtClearance(t.x,t.z,4));
          alders++;
        }
      }
    }
    assert.ok(alders>10);
  }
  const plots=districtPlots.filter(p=>p.minX>-6600&&p.maxX< -4250&&p.minZ> -4000&&p.maxZ<0);
  assert.ok(plots.length>=25);
  for(const kind of ['grain','meadow','garden'])assert.ok(plots.some(p=>p.kind===kind));
});

test('Łozy is predominantly wooded while the inhabited northern terraces stay open',()=>{
  let wood=0,covered=0,fields=0,open=0;
  for(let x=-6700;x< -3100;x+=30)for(let z=-3790;z<600;z+=30){
    if(inLozy(x,z)){
      wood++;
      if(inWoods(x,z))covered++;
    }else if(x< -4700){
      fields++;
      if(!inWoods(x,z))open++;
    }
  }
  // A 30 m sample square covers 900 m². Verify the mapped extent
  // independently of the roads and watercourses cut through the canopy.
  assert.ok(wood*900>2.8e6&&wood*900<4.1e6);
  assert.ok(covered>.92*wood);
  assert.ok(open>.72*fields);
});
