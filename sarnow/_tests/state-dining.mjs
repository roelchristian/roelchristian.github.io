import {levels} from '../src/schemePlan.js';
import assert from 'node:assert/strict';
// Sample swept 80 cm wide paths at 5 cm intervals, including turns.
function walk(level,name,points) {
 const p=levels[level];
 let clearance=99,at;
 for(let i=1;i<points.length;i++){
 const [e,s]=points[i-1],[x,z]=points[i],n=Math.ceil(Math.hypot(x-e,z-s)*20);
 for(let j=0;j<=n;j++){
 const a=e+(x-e)*j/n,b=s+(z-s)*j/n;
 for(const [l,t,r,d] of p.solids){
 let dist=Math.max(l-a,a-r,t-b,b-d);
 if(dist<clearance){clearance=dist;at=[a,b,l,t,r,d]}
 }
 }}
 console.log(name,(clearance*2).toFixed(2),clearance<.6?at:'');
 assert.ok(clearance>=.4,name)
}
walk(1,'procession',[[21.5,11],[21.5,18.5],[27,18.5],[27,25.5]]);
walk(1,'south lobby',[[12,11],[12,15],[21.5,15],[21.5,18.5]]);
walk(1,'table perimeter',[[27,25.5],[29.5,25.5],[29.5,42.45],[24.96,42.45],[24.96,40.97],[24.625,40.97],[24.625,27.07],[24.96,27.07],[24.96,25.5],[27,25.5]]);
walk(1,'hot dishes',[[25.35,52.96],[25.35,54.5],[27,54.5],[27,49],[25.6,49],[25.6,45.5],[24.65,45.5],[24.65,43.2],[24.92,43.2],[24.92,42.8]]);
walk(1,'returns',[[29.35,42.8],[29.35,45.5],[28.4,45.5],[28.4,48.6],[27,48.6],[27,59],[21,59],[21,60.6]]);
walk(1,'china',[[25.5,63],[25.5,59],[27,59],[27,54.5]]);
walk(0,'receiving to lift',[[25.5,63],[25.5,59],[27,59],[27,54.5],[25.35,54.5],[25.35,52.96]]);
const upper=levels[1];
assert.deepEqual(upper.windows.filter(([e,s])=>e===31&&s>24&&s<44).map(q=>q[1]),[26,30,34,38,42]);
assert.equal(upper.furniture.filter(([l,t,r,b])=>l>23&&r<31&&t>24&&b<44&&Math.abs(r-l-.52)<1e-6&&Math.abs(b-t-.52)<1e-6).length,36);
for(const level of levels.slice(0,2)){
 const lift=level.labels.find(q=>q[3]==='Food lift');
 assert.ok(lift&&level.furniture.some(([l,t,r,b])=>l<23.30&&r>24.28&&t<52.34&&b>53.58));
}
