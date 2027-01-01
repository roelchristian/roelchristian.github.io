import assert from 'node:assert/strict';
import {journeyFor} from '../src/excursions.js';
import {canStand,ground,wadeDepth,views,terrain} from '../src/estate.js';
import {solveJourney} from '../src/planner.js';
import {routePoint} from '../src/routeSnapshot.js';
import {areas} from '../src/map.js';
import {buildParkAmenities} from '../src/parkAmenities.js';
import {lakeFoot,woodlandPromenades} from '../src/parkroads.js';

buildParkAmenities(terrain);
for(const path of woodlandPromenades)assert(path.every(point=>lakeFoot.includes(point)));
const bridge=views.find(v=>v.slug==='inlet-footbridges');
assert(areas.park.ids.includes(views.indexOf(bridge)));
for(const p of [[561.5,627.5],[564,605.2]]){
  assert(canStand(...p)&&!canStand(...p,true));
  assert.equal(wadeDepth(...p),null);
  assert(ground(...p)>2);
}
for(const [id,min] of [['promenade',2900],['lake-ride',4800],['lake-return',1800],['inlet-walk',175],['pleasure-drive',5500]]){
  const {start,trip}=journeyFor(id);
  const outing={...trip,legs:trip.legs?.map(routePoint)};
  const result=solveJourney({start:routePoint(start),mode:trip.mode,lake:trip.lake,outing,options:{}});
  assert(!result.bearing&&result.metres>min,id);
  if(trip.mode==='coach')continue;
  if(id==='lake-return')assert.equal(result.parts[0].via,'board');
  const [endX,endZ]=result.paths.at(-1).at(-1);
  assert(Math.hypot(endX-start.x,endZ-start.z)<1e-8,id+" closes at its starting point");
  for(const part of result.parts){
    if(part.via==='board')continue;
    assert.equal(part.via,null);
    const ride=trip.mode==='horse';
    assert.equal(part.mode,ride?'ride':'walk');
    for(let i=1;i<part.points.length;i++){
      const [x,z]=part.points[i-1],[u,v]=part.points[i],n=Math.ceil(Math.hypot(u-x,v-z)/.5);
      for(let k=0;k<n;k++){
        const a=x+(u-x)*k/n,b=z+(v-z)*k/n;
        assert(canStand(a,b,ride),id+' at '+a+','+b);
      }
    }
  }
  console.log(id,Math.round(result.metres));
}
