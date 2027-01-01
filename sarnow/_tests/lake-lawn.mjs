import test from 'node:test';
import assert from 'node:assert/strict';
import {terrain,ground,canStand} from '../src/estate.js';
import {lift} from '../src/gradeField.js';
import {southWalk,grottoWalk,inlandArc,hallSweep,lakeCrossing} from '../src/parkroads.js';

const height=(x,z)=>terrain(x,z)+lift(x,z);
test('The third terrace meets the brow and the drive crosses below it',()=>{
  for(const x of [-50,-30,0,30,50])
    for(const z of [162,169.5,177,179])assert(Math.abs(height(x,z)-15.5)<.01);
  assert(Math.hypot(lakeCrossing[0],lakeCrossing[1]-222)<.001);
  for(const [z,y] of [[202,15.1],[222,13.65],[240,11.15],[255,8.35],[270,5.45],[286,3.61],[290,3.61]])
    assert(Math.abs(height(0,z)-y)<.04,'Incorrect lawn section at '+z);
  for(let z=179;z<290;z+=.25){
    const fall=height(0,z)-height(0,z+.25);
    assert(fall>=-.001&&fall<.055,'Abrupt or reversed fall at '+z);
  }
});

test('Walking and driving gradients include the rendered displacement',()=>{
  for(const [line,limit] of [[grottoWalk,.076],[southWalk,.053],[inlandArc,.085],[hallSweep,.075]]){
    const y=[];
    let s=0;
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],u=line[i][0]-x,v=line[i][1]-z,d=Math.hypot(u,v);
      for(;s<d;s+=.5){
        const a=x+u*s/d,b=z+v*s/d,h=ground(a,b)+lift(a,b);
        assert(canStand(a,b),'Obstruction at '+[a,b]);
        if(y.length>=20)assert(Math.abs(h-y.at(-20))<10*limit,'Gradient at '+[a,b]);
        y.push(h);
      }
      s-=d;
    }
  }
});

test('The shortened upper lip clears the 36 m eye ray to the near water',()=>{
  let nearest=0;
  for(let z=20;z<318;z+=.25)nearest=Math.max(nearest,36*z/(36-height(0,z)));
  assert(Math.abs(nearest-371.134)<.1);
  assert(height(0,372)<0);
  // Check the island bearing from the lawn and the southern lookout.
  for(const [x,z] of [[0,177],[140,236]]){
    const eye=height(x,z)+1.65;
    for(let v=z;v<320;v+=.5){
      const t=(v-z)/(490-z);
      assert(height(x*(1-t),v)<eye*(1-t)+t*14,'Blocked relief at '+[x,v]);
    }
  }
});
