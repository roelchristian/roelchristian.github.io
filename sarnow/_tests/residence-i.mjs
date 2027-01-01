import assert from 'node:assert/strict';
import {levels,roomAt} from '../src/schemePlan.js';
import {palaceStep,crossPalace,thresholds} from '../src/palaceAccess.js';
import {storey} from '../src/palaceStairs.js';
import {atticRise,cellarRise} from '../src/backStairPlan.js';
import {palaceDestinations,residenceViews} from '../src/mapRooms.js';
import {placeText} from '../src/placeText.js';
import {planRoute} from '../src/mapRoutes.js';

const find=label=>palaceDestinations.find(d=>d.label===label);
for(const [name,level] of [['Józef’s bedroom',1],['Library',1],['Great saloon',1],['Family parlour',0],
  ['Librarian’s room',1],['Władysław’s bedroom',2],['Library gallery',2],['Old store above the chapel',1]]) {
  const dest=find(name);
  assert.equal(dest.level,level,name);
  assert.ok(palaceStep({...dest},dest.x,dest.z),name);
}
for(const [key,[e,x,,,palaceRise]] of Object.entries(residenceViews))
  assert.ok(palaceStep({palaceRise},x,-11-e),key);
for(const p of levels)for(const [e,x,,name] of p.labels){
  const palaceRise=[0,storey,atticRise][p.level];
  assert.ok(placeText[name],name);
  assert.ok(palaceStep({palaceRise},x,-11-e),name);
}
for(const door of thresholds.slice(0,4)){
  const c=crossPalace(true,door);
  assert.ok(palaceStep(c,c.x,c.z),'entry '+door.x);
}
assert.equal(roomAt(63,1,1)[5],'Józef’s bedroom');
assert.equal(roomAt(-32,-4,2),undefined);
assert.equal(palaceStep({palaceRise:storey},64,-11.5),false);
assert.equal(palaceStep({palaceRise:storey},-17,-5.75),false);
for(const [start,end] of [['Entrance hall','Family parlour'],['Entrance hall','Guest I'],
  ['Receive','Family dining room'],['Great saloon','Józef’s bedroom'],['Library','Catalogue'],
  ['Library','Map room'],['Library','Old store above the chapel'],['Schoolroom','Library gallery']]){
  const {points}=planRoute(find(start),find(end));
  assert.ok(points.length,start+' to '+end);
}
function walk(low,high,points) {
  for(const reverse of [false,true]){
    const line=reverse?[...points].reverse():points;
    const c={palaceRise:reverse?high:low};
    for(let j=1;j<line.length;j++)for(let i=0;i<=100;i++){
      const [x,z]=line[j].map((a,k)=>line[j-1][k]+i/100*(a-line[j-1][k]));
      assert.ok(palaceStep(c,x,z),'stair '+[x,z,c.palaceRise]);
    }
    assert.ok(Math.abs(c.palaceRise-(reverse?low:high))<.01);
  }
}
for(const side of [-1,1]){
  walk(0,storey,[[-.245,-27.41],[-.245,-20.65],[side*2.54,-20.65],[side*2.54,-27.41]]);
  for(const shift of [0,1]){
    const a=side*(57.55+4.4*shift),b=side*(59.76+4.4*shift),z=-21.53-9.5*shift;
    const line=[[a,z-.56],[a,z+4.95],[b,z+4.95],[b,z-.56]];
    if(!shift)walk(cellarRise,0,line);
    walk(0,storey,line);
    walk(storey,atticRise,line);
  }
}
console.log('Scheme I passed',levels.map(p=>p.labels.length),'room markers, routes, lake frontage, stairs and doors');
