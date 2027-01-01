import {test} from 'node:test';
import assert from 'node:assert/strict';
import {routeFrame,previewLine,nextSheet} from '../src/mapSurface.js';

test('route preview fits both endpoints and the outside of the bend in either orientation',()=>{
  const paths=[[[15,-15],[-700,1650],[45,1520]],[[53,1500],[129,760]]];
  for(const [w,h] of [[320,190],[402,472],[667,280],[160,96]]){
    const {x,z,scale}=routeFrame(paths,{x:10,z:-32},{x:130,z:740},w,h);
    assert.ok(scale>0);
    for(const [a,b] of [...paths.flat(),[10,-32],[130,740]]){
      assert.ok(Math.abs(a-x)*scale<h/2-13);
      assert.ok(Math.abs(b-z)*scale<w/2-13);
    }
  }
  assert.equal(routeFrame([],{}, {},360,480),undefined);
  assert.equal(routeFrame(paths,{}, {},360,0),undefined);
});

test('leg changes leave a gap rather than a fictitious crossing',()=>{
  const strokes=[];
  const ctx={beginPath(){},save(){},restore(){},stroke(){},moveTo:(x,y)=>strokes.push(['move',x,y]),lineTo:(x,y)=>strokes.push(['line',x,y])};
  previewLine(ctx,[[[1,2],[2,3]],[],[[6,7],[8,9]]],(x,z)=>[-z,x],{});
  assert.deepEqual(strokes,[['move',-2,1],['line',-3,2],['move',-7,6],['line',-9,8]]);
});

test('a swipe advances one stop and stops at either end',()=>{
  assert.equal(nextSheet('compact',-20),'journey');
  assert.equal(nextSheet('journey',-20),'details');
  assert.equal(nextSheet('details',-20),'details');
  assert.equal(nextSheet('details',20),'journey');
  assert.equal(nextSheet('journey',20),'compact');
  assert.equal(nextSheet('compact',20),'compact');
});
