import test from 'node:test';
import assert from 'node:assert/strict';
import {lake,shore,terrain} from '../src/estate.js';
import {shoreline} from '../src/mapWater.js';
import {boatClear,createBoat} from '../src/rowing.js';
import {channels,channelAt} from '../src/waterways.js';

test('survey spans and both ends of the minimap',()=>{
  const span=axis=>Math.max(...lake.map(p=>p[axis]))-Math.min(...lake.map(p=>p[axis]));
  assert.equal(span(0),980);
  assert.ok(Math.abs(span(1)-375)<1e-6);
  const ring=shoreline();
  assert.ok(ring!==lake && ring.some(([x])=>x<-430) && ring.some(([x])=>x>535));
});

test('cell index agrees with a full bank scan across cell seams',()=>{
  for(let x=-780;x<=780;x+=12) for(let z=240;z<=768;z+=12){
    let d=Infinity,inside=false;
    for(let i=0;i<lake.length;i++){
      const [a,b]=lake[i],[c,e]=lake[(i+1)%lake.length],dx=c-a,dz=e-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      d=Math.min(d,Math.hypot(x-a-t*dx,z-b-t*dz));
      if((b>z)!==(e>z) && x<a+dx*(z-b)/dz)inside=!inside;
    }
    const expected=(inside?-d:d)+1.43*Math.sin(x*.24+z*.11)+1.84*Math.sin(z*.19-x*.15);
    assert.ok(Math.abs(shore(x,z)-expected)<1e-7,[x,z].join(','));
  }
});

test('skiff reaches open water in both arms and the three channels meet the lake',()=>{
  const boat=createBoat();
  for(const [x,z] of [[-420,445],[510,425]])assert.ok(boatClear(boat,x,z));
  for(const [line] of channels.slice(0,3)){
    const [x,z]=line[0];
    assert.ok(shore(x,z)<0 && terrain(x,z)<channelAt(x,z).level);
  }
});
