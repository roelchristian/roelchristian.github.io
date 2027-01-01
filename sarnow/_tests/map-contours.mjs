import assert from 'node:assert/strict';
import {contourBand,mapHeight,sampleRelief,traceSurvey} from '../src/map.js';
import {BELWEDER} from '../src/hillPlan.js';
import {ponds,pondWater} from '../src/ponds.js';

assert.deepEqual([.01,.024,.06,.24,1.2,10].map(contourBand),[50,20,10,5,1,1]);
assert.equal(mapHeight(51,446),348);
assert.equal(mapHeight(BELWEDER.x,BELWEDER.z),348+BELWEDER.y);
for(const {x,z} of ponds) {
  const level=pondWater(x,z);
  if(level!==null) assert.equal(mapHeight(x,z),Math.round(348+level));
}

globalThis.Path2D=class {
  points=[];
  moveTo(u,v){this.points.push([u,v]);}
  lineTo(u,v){this.points.push([u,v]);}
};
for(const side of [40,80]) {
  const pixels=new Uint8ClampedArray(side*side*4);
  const sample=(x,z)=>52+x*.5-z*.25;
  let calls=0;
  const grid=sampleRelief({x:0,z:0,scale:1},180,240,pixels,false,(x,z)=>{calls++;return sample(x,z);},side);
  for(const step of [1,5,10,20,50]) {
    const {minor,index,labels}=traceSurvey(grid,step,side===80);
    assert.ok(minor.points.length+index.points.length);
    for(const path of [minor,index]) for(const [u,v] of path.points) {
      const y=348+sample(v,-u);
      assert.ok(Math.abs(y/step-Math.round(y/step))<1e-5);
      assert.equal(Math.round(y/step)%5===0,path===index);
    }
    if(side===40) assert.equal(labels.size,0);
    for(const {x,z,y} of labels.values()) assert.ok(Math.abs(348+sample(x,z)-y)<1e-5);
  }
  assert.equal(calls,(side+2)**2);
  const flat=sampleRelief({x:0,z:0,scale:1},160,160,pixels,true,()=>52,side);
  const {minor,index}=traceSurvey(flat,1,true);
  assert.equal(minor.points.length+index.points.length,0);
}
