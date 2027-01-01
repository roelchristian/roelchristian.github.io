import test from 'node:test';
import assert from 'node:assert/strict';
import {levels,destination,floorClear} from '../src/schemePlan.js';
import {furnish} from '../src/schemeFixtures.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import {storey} from '../src/palaceStairs.js';
import {craftSites} from '../src/roomCraft.js';
import {sortingStation,recordRuns} from '../src/northGround.js';
import {localMesh} from '../src/mesh.js';
import {surveyReadingTables} from '../src/library.js';

function vertices(build,visit) {
  const {data}=localMesh(build);
  const xyz=new Float32Array(data.bytes.buffer,data.bytes.byteOffset,data.count*5);
  for(let i=0;i<xyz.length;i+=5)visit(-11-xyz[i+2],xyz[i],xyz[i+1]);
}
for(const [level,name] of ['Family archive','Librarian’s room'].entries()){
  test(name+' has grounded furnishings, clear windows and a continuous entrance aisle',()=>{
    const plan=levels[level],room=plan.rooms.find(q=>q[5]===name);
    const [l,t,r,b]=room;
    const inside=(e,s)=>e>=t-11&&e<=b-11&&s>=l&&s<=r;
    const items=plan.furniture.filter(([x,y,u,v])=>inside((x+u)/2,(y+v)/2));
    assert.ok(items.length>=(level?8:14));
    for(const [i,[a,c,d,f]] of items.entries()){
      assert.ok(inside(a,c)&&inside(d,f));
      for(const [x,y,u,v] of items.slice(i+1))assert.ok(d<=x||u<=a||f<=y||v<=c,'overlap '+[a,c,d,f]);
    }
    const [e,s]=destination(level,name);
    assert.ok(floorClear(s,-11-e,plan));
    for(let k=0;k<=7;k+=.05) {
      if(level&&k>4.6)break;
      assert.ok(level?floorClear(-57.72+k,-46.5,plan):floorClear(-42.5,-11.8+k,plan));
    }
    const floor=palaceFloor+level*storey;
    const lights=plan.lights.filter(([e,s])=>inside(e,s));
    assert.equal(lights.length,level?1:2);
    vertices(furnish([room],level).build,(e,s,y)=>{
      if(!inside(e,s))return;
      const h=y-floor;
      if(Math.abs(h)<.001){
        const j=items.findIndex(([a,c,d,f])=>e>=a-.001&&s>=c-.001&&e<=d+.001&&s<=f+.001);
        if(j>=0)items.splice(j,1);
      }
      if(Math.abs(h-(level?5.6:4.95))<.001){
        const j=lights.findIndex(([x,z])=>Math.hypot(x-e,z-s)<.26);
        if(j>=0)lights.splice(j,1);
      }
      if(h>1.1&&h<2.8){
        if(level&&s>-52.88)for(const x of [33.25,37.75])assert.ok(Math.abs(x-e)>.7);
        if(!level&&e<-10.5)for(const x of [-46.1667,-42.5,-38.8333])assert.ok(Math.abs(x-s)>.7);
      }
    });
    assert.deepEqual(items,[]);
    assert.deepEqual(lights,[]);
  });
}
test('Archive labels and tray pulls stay on the same press at both detail levels',()=>{
  const {e,s,drop,rows}=sortingStation;
  assert.ok(Math.abs(.177+.39*rows-(1.347-drop))<1e-6);
  const sites=craftSites();
  for(const [x,y] of recordRuns)assert.ok(sites.some(q=>q.x===y&&q.z===-11-x));
  const press=sites.find(q=>q.x===s&&q.z===-11-e);
  for(const max of [false,true]){
    let top=0;
    vertices(()=>press.build(max),(x,z,h)=>{
      assert.ok(Math.abs(x-e)<1&&Math.abs(z-s)<.3);
      top=Math.max(top,h-palaceFloor);
    });
    assert.ok(top>1.06&&top<1.10);
    for(const [a,b,w,d,drop] of surveyReadingTables){
      const site=sites.find(q=>q.x===b&&q.z===-11-a);
      vertices(()=>site.build(max),(x,z,h)=>{
        assert.ok(Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2);
        assert.ok(h>palaceFloor+storey+.50-drop&&h<palaceFloor+storey+.74-drop);
      });
    }
  }
});
