import assert from 'node:assert/strict';
import {levels,floorClear} from '../src/schemePlan.js';
const p=levels[0];
const overlaps=([a,b,c,d],[l,t,r,h])=>Math.min(c,r)>Math.max(a,l)+.001&&Math.min(d,h)>Math.max(b,t)+.001;
const suite=p.furniture.filter(a=>overlaps(a,[-11,17,.5,39]));
for(const a of suite){
 assert.equal(p.furniture.filter(b=>overlaps(a,b)).length,1,a.join());
 assert.ok(!p.walls.some(b=>overlaps(a,b)),a.join());
 for(const [e,s,axis,w,,code] of p.openings)if(code!=='-'){
  const r=w/2;
  assert.ok(!overlaps(a,axis==='E'?[e-r,s,e+r,s+r+.04]:[e,s-r,e+r+.04,s+r]),'swing '+a.join());
 }
}
for(const name of ['Family parlour','Card room']){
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
walk('enfilade',[-6,18.6],[-6,40.65]);
walk('parlour entrance',[1.5,23.5],[-6,23.5]);
walk('card room entrance',[1.5,34.5],[-6,34.5]);
walk('tea and piano',[-6,23.5],[-6,20.06],[-4.82,20.06]);
walk('writing table',[-6,27.46],[-9.47,27.46]);
walk('window table',[-6,32.05],[-8.51,32.05]);
walk('inner table',[-6,34.5],[-4.56,34.5],[-4.56,32.61]);
walk('sideboard',[-6,36.31],[-1.29,36.31]);
assert.equal(suite.filter(([l,t,r,b])=>t>30&&Math.abs(b-t-.98)<.001&&Math.abs(r-l-.98)<.001).length,2);
