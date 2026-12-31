import assert from 'node:assert/strict';
import {test} from 'node:test';
import {seeStep,seeClear,seeViews,seeDoors,crossSee} from '../src/seeAccess.js';
import {northCellar,upperHouse} from '../src/seeLevels.js';
import {seeRooms} from '../src/seePlan.js';
import {toHill} from '../src/grounds.js';
import {localMesh} from '../src/mesh.js';

const world=(east,south)=>toHill(south,10.4-east);
test('Lake house visits and exterior doors start on unobstructed floors',()=>{
  for(const [name,[e,s,level]] of Object.entries(seeViews))
    assert(seeClear(...world(e,s),level),name);
  for(const door of seeDoors) {
    const {x,z}=crossSee({inSee:false},door);
    assert(seeClear(x,z),JSON.stringify(door));
  }
});

test('North and south returns can be retraced at every level',()=>{
  for(const [level,sign] of [[1,-1],[1,1],[-1,-1]]) {
    const camera={seeLevel:0,seeRise:0};
    const start=level<0?19.45:17.9,end=37.35-start;
    const route=[[start,10.13],[start,14.06],[end,14.06],[end,10.13]];
    for(const expected of [level,0]){
      for(let k=1;k<route.length;k++){
        const [a,b]=route[k-1],[c,d]=route[k];
        for(let j=0;j<=80;j++)
          assert(seeStep(camera,...world(a+(c-a)*j/80,sign*(b+(d-b)*j/80))));
      }
      assert.equal(camera.seeLevel,expected);
      route.reverse();
    }
  }
});

test('The cellar, both upper households and all principal rooms have a route in',()=>{
  for(const [level,rooms,seeds] of [
    [0,seeRooms,[[150,0]]],[-1,northCellar.rooms,[[179,-101]]],
    [1,upperHouse.rooms,[[195,-101],[195,101]]]
  ]) {
    const todo=seeds,seen=new Set(),pending=new Set(rooms);
    while(todo.length && pending.size) {
      const [a,b]=todo.pop(),id=a*1024+b;
      if(seen.has(id)) continue;
      seen.add(id);
      const e=a/10,s=b/10;
      if(!seeClear(...world(e,s),level)) continue;
      for(const r of pending)
        if(e>r[0]+.24 && s>r[1]+.24 && e<r[2]-.24 && s<r[3]-.24) pending.delete(r);
      todo.push([a+1,b],[a-1,b],[a,b+1],[a,b-1]);
    }
    assert.deepEqual([...pending],[]);
  }
  for(const plan of [northCellar,upperHouse]) {
    const {data}=localMesh(plan.build);
    assert(data.count*20<=1.5*1024*1024);
    for(let j=0;j<data.count;j++){
      assert(Number.isFinite(data.xyz[j*5]+data.xyz[j*5+1]+data.xyz[j*5+2]));
      assert(data.bytes.subarray(j*20+12,j*20+15).some(Boolean));
    }
  }
});
