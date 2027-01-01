import assert from 'node:assert/strict';
import {views,canStand,palaceWalks} from '../src/estate.js';
import {areas,matches} from '../src/map.js';
import {planRoute} from '../src/mapRoutes.js';
import {courtStairPath,courtStep,lakeWalk} from '../src/courtPlan.js';
import {gardenWings} from '../src/estateWingsMap.js';
import {arcadePoint,loggiaStair} from '../src/loggiaPlan.js';
import {terraceOutline} from '../src/esplanadePlan.js';

const court=views.find(v=>v.label==='Court');
const esplanade=palaceWalks.find(v=>v.slug==='esplanade');
const paths=[],rects=[];
gardenWings((...r)=>rects.push(r),points=>paths.push(points),{},4,true);
assert(paths.includes(terraceOutline));
function check(points,free) {
  assert(points.length>1);
  for(let i=1;i<points.length;i++) {
    const [x,z]=points[i-1],[u,v]=points[i];
    const n=Math.ceil(Math.hypot(u-x,v-z)/.15);
    for(let j=1;j<=n;j++) {
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
      assert(free(a,b),'Blocked route at '+[a,b]);
    }
  }
}
for(const destination of palaceWalks) {
  const id=views.indexOf(destination);
  assert(areas.palace.ids.includes(id));
  assert(matches(destination.label).includes(id));
  assert(canStand(destination.x,destination.z));
  const {points,via}=planRoute(court,destination);
  assert.equal(via,null,destination.label);
  check(points,canStand);
  const mounted=planRoute({...court,mounted:true},destination);
  assert.equal(mounted.via,'dismount');
  assert(canStand(...mounted.points.at(-1),true));
}
for(const sign of [-1,1]) {
  assert(rects.some(([x,z,w,d])=>x+w/2===sign*31 && z+d/2===-23));
  const target=palaceWalks.find(v=>v.x===sign*loggiaStair.axis);
  check(planRoute(esplanade,target).points,canStand);
  const [x,z]=arcadePoint(.85);
  check(planRoute(target,{x:sign*x,z}).points,canStand);
  // Each repeated plan position belongs to a different flight.
  for(const [u,z,courtRise] of [...courtStairPath.slice(1),[23,-2.86,lakeWalk.height]]) {
    const camera={x:sign*u,z,courtRise};
    const {points,via}=planRoute(camera,court);
    assert.equal(via,'stairs-down');
    check(points,(a,b)=>courtStep(camera,a,b)??canStand(a,b));
    assert.equal(camera.courtRise,0);
    assert.deepEqual(points.at(-1),[sign*courtStairPath[0][0],courtStairPath[0][1]]);
  }
}
console.log('Esplanade and court pins, full terrace outlines, both arcades and roof descents passed.');
