import assert from 'node:assert/strict';
import {cropStrips,fields,meadows} from '../src/landPlan.js';
import {farmBuildings,farmExit,farmRoads} from '../src/farmPlan.js';
import {farmyards,villageLots} from '../src/grounds.js';
import {inside} from '../src/groundcover.js';
import {canStand,terrain} from '../src/estate.js';

const plots=cropStrips();
assert.deepEqual(plots.map(p=>p.points),fields);
const parcels=[...fields,...meadows];
function clear(x,z){
  assert(!parcels.some(p=>inside(p,x,z)),`Cultivation at ${x},${z}`);
}
// Check corners and midpoints including a five metre verge outside
// the occupied plots. The texture's individual roof cut-outs can hide
// encroachments that remain visible on the survey.
for(const [x,z,w,d,a=0] of [...villageLots,...farmBuildings,
    ...farmyards.map(({x,z,w,d,a})=>[x,z,w,d,a])]){
  const c=Math.cos(a),s=Math.sin(a);
  for(const u of [-w/2-5,0,w/2+5])for(const v of [-d/2-5,0,d/2+5])
    clear(x+u*c-v*s,z+u*s+v*c);
}
for(let x=-352;x<=-272;x+=4)for(let z=-731;z<=-618;z+=4)clear(x,z);
for(let x=-84;x<=-4;x+=4)for(let z=-593;z<=-472;z+=4)clear(x,z);
for(const [x,z] of [[50,-612],[40,-950]])
  assert.equal(plots.find(p=>inside(p.points,x,z))?.tenure,'estate');

const [track]=farmRoads.find(([line])=>line[0]===farmExit.at(-1));
for(let i=1;i<track.length;i++){
  const [x,z]=track[i-1],[a,b]=track[i],length=Math.hypot(a-x,b-z);
  const n=Math.ceil(length);
  let h=terrain(x,z);
  for(let j=1;j<=n;j++){
    const u=x+(a-x)*j/n,v=z+(b-z)*j/n,y=terrain(u,v);
    clear(u,v);
    assert(canStand(u,v,true));
    assert(Math.abs(y-h)*n/length<.08);
    h=y;
  }
}
