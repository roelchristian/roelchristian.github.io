import assert from 'node:assert/strict';
import {levels,floorClear} from '../src/schemePlan.js';
const p=levels[0];
const overlaps=([a,b,c,d],[l,t,r,h])=>Math.min(c,r)>Math.max(a,l)+.001&&Math.min(d,h)>Math.max(b,t)+.001;
const suite=p.furniture.filter(a=>overlaps(a,[-13,39,.5,59]));
for(const a of suite){
 assert.equal(p.furniture.filter(b=>overlaps(a,b)).length,1,a.join());
 assert.ok(!p.walls.some(b=>overlaps(a,b)),a.join());
 for(const [e,s,axis,w,,code] of p.openings)if(code!=='-'){
  const r=w/2;
  assert.ok(!overlaps(a,axis==='E'?[e-r,s,e+r,s+r+.04]:[e,s-r,e+r+.04,s+r]),'swing '+a.join());
 }
}
for(const name of ['Family dining room','Pantry']){
 const [e,s]=p.labels.find(q=>q[3]===name);
 assert.ok(floorClear(s,-11-e,p));
}
function walk(name,...pts){
 let clearance=10,at;
 for(let i=1;i<pts.length;i++){
  const [e,s]=pts[i-1],[x,z]=pts[i],n=Math.ceil(Math.hypot(x-e,z-s)*20);
  for(let j=0;j<=n;j++){
   const a=e+(x-e)*j/n,b=s+(z-s)*j/n;
   for(const [l,t,r,d] of p.solids){
    const dist=Math.max(l-a,a-r,t-b,b-d);
    if(dist<clearance){clearance=dist;at=[a,b,l,t,r,d]}
   }
  }
 }
 console.log(name,(2*clearance).toFixed(2));
 assert.ok(clearance>=.4,at.join());
}
walk('card room',[-6,37.9],[-6,41.1]);
walk('passage',[1.5,43.5],[-1.48,43.5]);
walk('round table',[-1.48,43.5],[-1.48,46.1],[-9.3,46.1],[-9.3,41.1],[-1.48,41.1],[-1.48,43.5]);
walk('pantry',[2,55.5],[-3.62,55.5],[-3.62,50],[-2.38,50],[-2.38,46.1]);
assert.equal(suite.filter(([l,t,r,b])=>t>39&&b<48&&r-l<.65&&b-t<.65).length,12);
