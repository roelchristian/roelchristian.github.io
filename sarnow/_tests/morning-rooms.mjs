import assert from 'node:assert/strict';
import {levels,floorClear} from '../src/schemePlan.js';
const p=levels[0];
const overlaps=([a,b,c,d],[l,t,r,h])=>Math.min(c,r)>Math.max(a,l)+.001&&Math.min(d,h)>Math.max(b,t)+.001;
const suite=p.furniture.filter(a=>overlaps(a,[-13,59,.5,66])||overlaps(a,[23,13,31,29.25]));
for(const a of suite){
 assert.equal(p.furniture.filter(b=>overlaps(a,b)).length,1,a.join());
 assert.ok(!p.walls.some(b=>overlaps(a,b)),a.join());
 for(const [e,s,axis,w,,code] of p.openings)if(code!=='-'){
  const r=w/2;
  assert.ok(!overlaps(a,axis==='E'?[e-r,s,e+r,s+r+.04]:[e,s-r,e+r+.04,s+r]),'swing '+a.join());
 }
}
for(const name of ['Breakfast room','Lake tea room','Court tea room']){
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
 assert.ok(clearance>=.5,at.join());
}
walk('breakfast', [21.5,17.5],[24.68,17.5],[24.68,15.12],[25.54,15.12],[25.54,14.54],[29.42,14.54],[29.42,20.26],[28.03,20.26],[28.03,20.67],[26.17,20.67],[26.17,20.34],[24.68,20.34],[24.68,17.5]);
walk('connecting door',[27,20.66],[27,25.625],[21.5,25.625]);
walk('court tea service',[24.65,25.625],[24.65,27.43],[26.95,27.43],[26.95,23.97]);
walk('lake entry',[1.8,62.5],[-1.39,62.5],[-1.39,61.23],[-6.1,61.23],[-6.1,62.5],[-8.36,62.5]);
walk('pantry door',[-5.32,55.5],[-5.32,57.09],[-6.1,57.09],[-6.1,61.23],[-3.55,61.23]);
walk('reading desk',[-6.1,64.41],[-1.45,64.41],[-1.45,62.5]);
assert.equal(suite.filter(([l,t,r,b])=>l>23&&b<22&&Math.abs(Math.min(r-l,b-t)-.51)<.001&&Math.abs(Math.max(r-l,b-t)-.55)<.001).length,8);
for(const [e,s] of [[27,17.5],[28.46,25.625],[-9.75,62.5],[-2.92,62.5]])
  assert.ok(p.lights.some(([x,y])=>x===e&&y===s));
