import test from 'node:test';
import assert from 'node:assert/strict';
import {terrain} from '../src/estate.js';
import {lift} from '../src/gradeField.js';
import {southWalk,grottoWalk,lakeCrossing} from '../src/parkroads.js';
import {allParkSeats} from '../src/parkSeats.js';

const height=(x,z)=>terrain(x,z)+lift(x,z);
test('The third terrace is level and the southern seat overlooks the carriage crossing',()=>{
  for(const x of [-50,-30,0,30,50])
    for(const z of [179,185,195,201,204])assert(Math.abs(height(x,z)-15.5)<.01);
  const seat=allParkSeats.find(s=>s.x===48 && s.hasBay);
  const eye=height(seat.x,seat.z)+1.2,visitor=height(...lakeCrossing)+1.55;
  for(let i=0;i<=100;i++){
    const t=i/100,x=seat.x*(1-t),z=seat.z+(lakeCrossing[1]-seat.z)*t;
    assert(height(x,z)<eye+(visitor-eye)*t-.3,'Blocked at '+[x,z]);
  }
});

test('Downhill runs retain the crossing and meet the level gravel at the water',()=>{
  const axis=[[0,204],[0,286]];
  for(const [line,limit] of [[axis,.16],[grottoWalk,.10],[southWalk,.133]]){
    const y=[];
    let s=0;
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],u=line[i][0]-x,v=line[i][1]-z,d=Math.hypot(u,v);
      for(;s<d;s+=.5){
        const h=height(x+u*s/d,z+v*s/d);
        if(y.length>=20)assert(Math.abs(h-y.at(-20))<10*limit);
        if(line===axis&&y.length)assert(h<=y.at(-1)+.001);
        y.push(h);
      }
      s-=d;
    }
  }
  for(let z=286;z<=290;z++)assert(Math.abs(height(0,z)-3.61)<.04);
});
