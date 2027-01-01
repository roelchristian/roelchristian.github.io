import test from 'node:test';
import assert from 'node:assert/strict';
import {estateClock} from '../src/daylight.js';
import {roofSnowAmount} from '../src/software.js';
import {lightFragment,meshFragment} from '../src/shaders.js';
import {buildE2Exterior} from '../src/e2Wings.js';
import {buildPalace} from '../src/palace.js';
import {localMesh} from '../src/mesh.js';
import {palaceFloor,pavilionAxis} from '../src/palaceThresholds.js';
import {lakeWalk} from '../src/courtPlan.js';

test('The same fall reaches both GPU passes and Software 3D, then thaws',()=>{
  for(const fragment of [lightFragment,meshFragment]){
    assert.match(fragment,/t==11\..*t==238\. \|\| t==239\./);
    assert.match(fragment,/roofCover\(pos,N,/);
    assert.match(fragment,/smoothstep\(\.12,\.64,slope\)/);
  }
  const c=estateClock(new URLSearchParams('date=01-15&time=06:00&lapse=0'));
  c.configure({variability:'Off'});
  c.setTemperature(-5);
  c.setWeather('snow');
  const still=[0,0,0,0];
  function cover(minute,slope=1,swept=false) {
    c.setMinutes(minute);
    const {roof,fx,sky,wet}=c.weather;
    assert.equal(fx[2],roof);
    return roofSnowAmount(roof,0,slope,0,still,sky[2],swept,wet);
  }
  assert.equal(cover(360),0);
  const dust=cover(390);
  assert.ok(dust>0 && dust<cover(420));
  assert.equal(cover(600),1);
  const swept=cover(600,1,true);
  assert.ok(swept>0 && swept<.25);
  c.setTemperature(8);
  c.setWeather('heavy');
  assert.equal(cover(600),1);
  assert.equal(cover(960),0);
});

test('A full snowpack leaves the mansard streaked, the walls bare and the cap white',()=>{
  const amount=(slope,load=1,wind=0,flip=1,flakes=1)=>roofSnowAmount(load,
    flip*Math.sqrt(1-slope*slope),flip*slope,0,[wind,0,.8,0],flakes,false,0);
  const skirt=1.85/Math.hypot(1.85,4.55),copper=.35/Math.hypot(.35,1.42);
  assert.equal(amount(0),0);
  assert.ok(amount(copper)>0 && amount(copper)<.25);
  assert.ok(amount(skirt)>.35 && amount(skirt)<.65);
  assert.equal(amount(.82),1);
  assert.ok(amount(skirt,.45,1)>amount(skirt,.45,-1));
  assert.equal(amount(skirt,.45,1),amount(skirt,.45,1,-1));
  assert.equal(amount(skirt,.45,1,1,0),amount(skirt,.45,-1,1,0));
});

test('Generated walk banks stop at the covered passage and roof caps accept snow',()=>{
  // Read the topmost face even if a second, buried hip already carries slate.
  function survey(build) {
    const {data:{xyz,bytes,count}}=localMesh(build);
    return (x,z)=>{
      let top=-Infinity,material=0;
      for(let i=0;i<count;i+=3) {
        const k=i*5,dx=x-xyz[k],dz=z-xyz[k+2];
        const ax=xyz[k+5]-xyz[k],az=xyz[k+7]-xyz[k+2];
        const bx=xyz[k+10]-xyz[k],bz=xyz[k+12]-xyz[k+2];
        const det=ax*bz-az*bx;
        if(Math.abs(det)<1e-8) continue;
        const a=(dx*bz-dz*bx)/det,b=(dz*ax-dx*az)/det;
        if(a<0 || b<0 || a+b>1)continue;
        const y=xyz[k+1]*(1-a-b)+xyz[k+6]*a+xyz[k+11]*b;
        if(y>top) {top=y;material=bytes[20*i+19];}
      }
      return material;
    };
  }
  const core=survey(buildPalace),wings=survey(buildE2Exterior);
  for(const side of [-1,1]){
    // The first 23 cm include a lead drain above the boarding.
    assert.equal(core(side*20.1,lakeWalk.back+.13),16);
    assert.equal(core(side*20.1,lakeWalk.front-.13),16);
    assert.equal(core(side*20.1,lakeWalk.back+.31),238);
    assert.equal(core(side*20.1,lakeWalk.front-.31),238);
    assert.equal(core(side*20.1,-2.78),239);
    assert.equal(core(side*50.43,-22.7),11);
    assert.equal(core(side*48.51,-7.28),239);
    assert.equal(core(side*47.31,-7.28),238);
    assert.equal(core(side*45.68,-7.28),11);
    assert.equal(wings(side*(pavilionAxis+.37),11.13),11);
  }
  const {data:{xyz,bytes,count}}=localMesh(buildPalace);
  for(let i=0;i<count;i+=3){
    const kind=bytes[20*i+19];
    if(kind!==238 && kind!==239) continue;
    assert.ok(Math.abs(xyz[i*5])>17.42);
    assert.ok(Math.abs(xyz[i*5+1]-palaceFloor-lakeWalk.height-.055)<.01);
    assert.equal(bytes[20*i+15],0);
  }
});
