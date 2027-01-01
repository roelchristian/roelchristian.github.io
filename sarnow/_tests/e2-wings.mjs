import assert from 'node:assert/strict';
import test from 'node:test';
import {e2Height,e2Plan,e2Room} from '../src/e2Plan.js';
import {buildE2Exterior,buildE2Interior,buildE2Panes} from '../src/e2Wings.js';
import {palaceStep} from '../src/palaceAccess.js';
import {storey} from '../src/palaceStairs.js';
import {localMesh} from '../src/mesh.js';

test('Both gallery doors, garden rooms and private stairs are continuous in either direction',()=>{
  for(const side of [-1,1]){
    const camera={inPalace:true,palaceRise:0};
    const route=[[2.79,55],[2.79,69],[2.79,80.5],[-3.12,80.5],[2.79,80.5],[4.39,80.5],
      [4.39,86],[-6.72,86],[-6.72,84.34],[-3.12,84.34],[-3.12,80.5],[2.79,80.5]];
    for(const end of [storey,0]){
      for(let i=1;i<route.length;i++){
        const [e,s]=route[i-1], [u,v]=route[i];
        const steps=Math.ceil(Math.hypot(u-e,v-s)*10);
        for(let j=0;j<=steps;j++) {
          const x=side*(s+(v-s)*j/steps),z=-11-e-(u-e)*j/steps;
          assert.ok(palaceStep(camera,x,z),'blocked at '+[x,z,camera.palaceRise]);
          assert.ok(camera.inPalace);
        }
      }
      assert.equal(camera.palaceRise,end);
      route.reverse();
    }
    assert.equal(e2Height(side*69,-13.79,true),null);
    assert.equal(e2Height(side*85,-10,false),null);
    assert.equal(e2Height(side*85,-10,true),null);
  }
});

test('Every pavilion map marker has standing room and the correct room name',()=>{
  for(const upper of [false,true]){
    const plan=e2Plan(upper);
    for(const label of plan.labels) {
      const [e,x]=label;
      assert.equal(e2Height(x,-11-e,upper),upper?storey:0);
      assert.deepEqual(e2Room(x,-11-e,upper),label);
    }
    for(const [e,x,u,v] of plan.furniture)assert.equal(e2Height((x+v)/2,-11-(e+u)/2,upper),null);
  }
});

test('Both tiers of pavilion glazing, roofs and furnishings use bounded static geometry',()=>{
  const panes=[];
  buildE2Panes(panes);
  assert.equal(panes.length,e2Plan(true).windows.length+e2Plan(false).windows.length);
  for(const [build,limit] of [[buildE2Exterior,11500],[buildE2Interior,32000],[()=>buildE2Panes(true),2*panes.length]]){
    const {data:{count,xyz}}=localMesh(build);
    assert.ok(count>0 && count/3<=limit);
    for(let i=0;i<count;i++){
      const x=xyz[i*5],y=xyz[i*5+1],z=xyz[i*5+2];
      assert.ok(Math.abs(x)>61.5&&Math.abs(x)<89&&y>18&&y<44&&z>=-18&&z<=2);
    }
  }
});

test('The southern screens, walks and covered kitchen way clear the pavilion',async()=>{
  const {roads,walls,crossings}=await import('../src/grounds.js');
  const {canStand}=await import('../src/estate.js');
  const footprints=e2Plan(false).floors.filter(r=>r[1]>0);
  function clear([x,z],[u,v],pad) {
    if(Math.max(x,u)<61 || Math.min(x,u)>89 || Math.max(z,v)<-18 || Math.min(z,v)>2)return;
    const n=Math.ceil(Math.hypot(x-u,z-v)*10);
    for(let j=0;j<=n;j++) {
      const s=x+(u-x)*j/n,e=-11-z-(v-z)*j/n;
      for(const [l,t,r,b] of footprints)
        assert.ok(Math.hypot(Math.max(0,l-e,e-r),Math.max(0,t-s,s-b))>=pad,
          'service route inside south range at '+[s,-11-e]);
    }
  }
  for(const [line,width] of roads)for(let i=1;i<line.length;i++)clear(line[i-1],line[i],width/2);
  for(const [x,z,u,v] of walls)clear([x,z],[u,v],.34);
  const [x,z,w,d]=crossings[0];
  for(const [a,b] of [[x,z],[x-w/2+.5,z+d/3],[x+w/2-.55,z],[75.4,-26.7],[79,-26.7],[87.26,-18],[88.35,-18],[96.1,-18]])
    assert.ok(canStand(a,b),'blocked kitchen route at '+[a,b]);
});
