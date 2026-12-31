import test from 'node:test';
import assert from 'node:assert/strict';
import {districtRoutes,districtSites,czertyzSites} from '../src/districtPlan.js';
import {villages} from '../src/districtVillages.js';
import {ground,canStand} from '../src/estate.js';

test('Czertyż preserves the village precinct and heights above the Trudnica',()=>{
  const datum=ground(...districtSites.bronica);
  for(const [site,rise] of [[czertyzSites.nadKinskim,70],[czertyzSites.holoka,63]])
    assert.ok(Math.abs(ground(...site)-datum-rise)<1.5);
  const church=villages[0].lots.find(l=>l[4]==='church');
  assert.deepEqual(church.slice(0,2).map(Math.round),[-1518,-1128]);
  const [line,width]=districtRoutes[7];
  assert.equal(width,3.3);
  assert.deepEqual(line[0],districtSites.niedzwiedza);
  assert.ok(districtRoutes[5][0].includes(line.at(-1)));
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],u=a-x,v=b-z,d=Math.hypot(u,v);
    assert.ok(Math.abs(ground(a,b)-ground(x,z))<.06*d);
    for(let t=0;t<d;t+=i<12?.5:5)
      for(const r of [-1,0,1])assert.ok(canStand(x+(t*u+r*v)/d,z+(t*v-r*u)/d,true),String(i));
  }
});
