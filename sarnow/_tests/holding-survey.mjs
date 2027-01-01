import assert from 'node:assert/strict';
import {holdingPlots,holdingAreas} from '../src/holdingPlan.js';
import {holdingAt} from '../src/holdingCover.js';
import {districtEdge} from '../src/districtLand.js';
import {fringeCover} from '../src/forestPlan.js';
import {farmyards,villageLots} from '../src/grounds.js';
import {outCentres} from '../src/outfarmPlan.js';
import {inside} from '../src/groundcover.js';
import {cropStrips,park} from '../src/landPlan.js';

assert.deepEqual(holdingAreas,[500,240,310,280,180,230,190,350]);
const totals=holdingAreas.map(()=>0),home={};
const village=cropStrips().filter(p=>p.tenure==='village');
for(const plot of holdingPlots){
  const {points,farm,kind}=plot;
  let twice=0;
  for(const [i,[x,z]] of points.entries()){
    const [a,b]=points[(i+1)%points.length];
    twice+=x*b-z*a;
    assert(districtEdge(x,z)>100,'Outside the playable survey');
    assert(!inside(park,x,z),'Palace grounds counted towards a farm');
    assert(!village.some(p=>inside(p.points,x,z)),'Village land counted twice');
  }
  const metres=Math.abs(twice)/2;
  assert(metres>0);
  totals[farm]+=metres;
  if(!farm)home[kind]=(home[kind]||0)+metres;
}
for(const [i,n] of totals.entries())assert(Math.abs(n-holdingAreas[i]*10000)<1);
for(const [use,n] of Object.entries({arable:330,hay:80,pasture:55,orchard:15,yard:20}))
  assert(Math.abs(home[use]-n*10000)<1,use);
for(const [i,[x,z]] of outCentres.entries())assert.equal(holdingAt(x,z)?.farm,i+1);
for(const {x,z} of farmyards){
  const p=holdingAt(x,z);
  assert(!p||p.kind==='yard','Crop under lodgings at '+[x,z]);
}
for(const [x,z] of villageLots){
  const p=holdingAt(x,z);
  // Bereźnica has two ricks standing within the old surveyed hay field.
  assert(!p||p.kind==='yard'||p.legacy&&p.farm===3,'Crop under building at '+[x,z]);
}
for(let x=-4500;x<4500;x+=37)for(let z=-4500;z<3500;z+=37){
  const p=holdingAt(x,z);
  if(p)assert.equal(fringeCover(x,z),0,'Forest within a holding at '+[x,z]);
}
console.log(holdingPlots.length,'parcels, hectares by farm',totals.map(n=>Math.round(n/10000)));
