import test from 'node:test';
import assert from 'node:assert/strict';
import {levels,floorClear,destination} from '../src/schemePlan.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import {storey} from '../src/palaceStairs.js';
import {atticRise} from '../src/backStairPlan.js';
import {furnish} from '../src/schemeFixtures.js';
import {localMesh} from '../src/mesh.js';

const rooms=[[],['Little room','Old study','Map room'],['Library gallery','History','Law','Theology']];
for(const plan of levels.slice(1,3)){
  const {level}=plan;
  const group=plan.rooms.filter(q=>rooms[level].includes(q[5]));
  test('Reading rooms on level '+level+' have clear approaches and supported furniture',()=>{
    const furniture=[];
    for(const [l,t,r,b,,name] of group){
      const [e,s]=destination(level,name);
      assert.ok(floorClear(s,-11-e,plan),name);
      for(const [x,y,axis,w] of plan.openings){
        if(x<t-11||x>b-11||y<l||y>r)continue;
        for(let i=-.55;i<=.56;i+=.05){
          const [a,c]=axis==='S'?[x+i,y]:[x,y+i];
          assert.ok(floorClear(c,-11-a,plan),name+' doorway at '+[x,y]);
        }
      }
      const boxes=plan.furniture.filter(([a,c,d,f])=>(a+d)/2>t-11&&(a+d)/2<b-11&&(c+f)/2>l&&(c+f)/2<r);
      for(const [i,[a,c,d,f]] of boxes.entries()){
        assert.ok(a>=t-11&&c>=l&&d<=b-11&&f<=r,name);
        for(const [u,v,w,h] of boxes.slice(i+1))
          assert.ok(d<=u+.001||w<=a+.001||f<=v+.001||h<=c+.001,name+' overlap');
      }
      furniture.push(...boxes);
    }
    const {data}=localMesh(furnish(group,level).build);
    const xyz=new Float32Array(data.bytes.buffer,data.bytes.byteOffset,data.count*5);
    const floor=palaceFloor+(level===1?storey:atticRise);
    const charts=new Set();
    for(let i=0;i<xyz.length;i+=5){
      const s=xyz[i],h=xyz[i+1]-floor,e=-11-xyz[i+2];
      if(Math.abs(h)<.001){
        const j=furniture.findIndex(([a,b,c,d])=>e>=a-.001&&s>=b-.001&&e<=c+.001&&s<=d+.001);
        if(j>=0)furniture.splice(j,1);
      }
      if(level===1&&s<-59&&e> -13&&e<.5){
        const kind=data.bytes[4*i+19];
        if(kind===68||kind===104){
          assert.ok(Math.abs(s-(kind===68?-66:-59))<.28,'chart stands away from wall');
          charts.add(kind);
        }
      }
    }
    assert.deepEqual(furniture,[]);
    if(level===1)assert.equal(charts.size,2);
  });
}
test('Gallery aisle is continuous between both end doors',()=>{
  for(let s=-46;s<=-22.8;s+=.05)for(const e of [-1.36,-1,-.64])
    assert.ok(floorClear(s,-11-e,levels[2]),String([e,s]));
});

test('Both folios have facing pages and a clear aisle past the extended catalogue drawer',()=>{
  const plan=levels[1];
  for(let s=-19.28;s< -18.4;s+=.05)for(let e=-5.25;e<-.52;e+=.05)
    assert.ok(floorClear(s,-11-e,plan),String([s,e]));
  const {data}=localMesh(furnish(plan.rooms.filter(q=>q[5]==='Little room'),1).build);
  const leaves=[0,0,0,0];
  for(let i=0;i<data.count;i++){
    const kind=data.bytes[20*i+19];
    if(kind<188 || kind>191)continue;
    const h=data.xyz[i*5+1]-palaceFloor-storey;
    assert.ok(h>1.08 && h<1.54);
    leaves[kind-188]++;
  }
  assert.deepEqual(leaves,[60,60,60,60]);
});
