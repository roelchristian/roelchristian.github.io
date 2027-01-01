import assert from 'node:assert/strict';
import test from 'node:test';
import {carriageControls,carriagePoint,lakeSpan} from '../src/carriage.js';
import {northGardenHalt,gardenHalt,chapelHalt,glasshouseHalt} from '../src/grounds.js';
import {northTerraceHalt,southTerraceHalt,lakeHalt} from '../src/parkroads.js';
import {gardenTransfer} from '../src/gardenPlaces.js';
import {bosquetViews} from '../src/bosquetsPlan.js';
import {ground,canStand} from '../src/estate.js';

for(const view of bosquetViews)
  assert.equal(gardenTransfer(view),view.x<0?'north-garden':'south-garden',view.label);
for(const label of ['Palm house','Winter galleries','Orangery','Tree nursery trials'])
  assert.equal(gardenTransfer({label}),'glasshouse-halt');
for(const slug of ['lower-lawns','garden-cascade'])
  assert.equal(gardenTransfer({slug}),'lake-halt');
for(const side of ['north','south'])
  assert.equal(gardenTransfer({slug:side+'-tower-terrace'}),side+'-terrace');
for(const [kind,[u,v]] of [
  ['north-terrace',northTerraceHalt],['south-terrace',southTerraceHalt],
  ['north-garden',northGardenHalt],['south-garden',gardenHalt],
  ['south-chapel',chapelHalt],['lake-halt',lakeHalt],['glasshouse-halt',glasshouseHalt]
]){
  const [start,end]=lakeSpan(kind),{x,z}=carriagePoint(end,1);
  assert(end>start && Math.hypot(x-u,z-v)<.85,kind+' halt '+[x,z]);
  assert(canStand(x,z),kind+' dismount');
  // These two branches include the shorter glasshouse and chapel trips.
  if(kind!=='north-garden' && kind!=='north-terrace')continue;
  for(let s=start;s<end;s+=.5){
    const {x,z,heading}=carriagePoint(s,1);
    for(const track of [-1.08,0,1.08]){
      const a=x+track*Math.cos(heading),b=z+track*Math.sin(heading);
      assert(!(Math.abs(a)<=330 && b>=20 && b<=96),'Great lime walk or bosquet '+[a,b]);
      assert(!(Math.abs(a)<=84 && b>=96 && b<=204),'Terrace '+[a,b]);
      assert(!(Math.abs(Math.abs(a)-140)<3 && b>=72 && b<232),'Tower walk '+[a,b]);
      assert(!(Math.abs(a)>=137 && Math.abs(a)<=160 && b>=232 && b<=257.4),'Terrace steps '+[a,b]);
      assert(canStand(a,b,true),kind+' obstruction '+[a,b]);
    }
  }
}

test('Garden transfers wait at the halt and return on the same drive',t=>{
  const previous=globalThis.document;
  const node=()=>({children:[],style:{},append(el){this.children.push(el)},setAttribute(){}});
  globalThis.document={body:node(),createElement:node};
  t.after(()=>globalThis.document=previous);
  for(const kind of ['north-garden','south-garden','south-chapel','glasshouse-halt','lake-halt','north-terrace','south-terrace']){
    const camera=carriagePoint(0,1),coach=carriageControls(camera,ground,()=>'en',()=>{},true);
    const [a,b]=lakeSpan(kind);
    assert(coach.departTo(0,true,false,kind));
    assert.equal(camera.carriage.target,b);
    camera.carriage.s=b;
    coach.step(.1,false,false,false);
    assert(!camera.carriage && coach.parked());
    coach.step(.1,false,false,false);
    assert(coach.resume() && camera.carriage.target===a);
    assert.equal(camera.carriage.dir,-1);
    camera.carriage.s=a;
    coach.step(.1,false,false,false);
    assert(!camera.carriage && coach.available());
  }
});
