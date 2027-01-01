import assert from 'node:assert/strict';
import {localMesh} from '../src/mesh.js';
import {terrain,canStand} from '../src/estate.js';
import {buildMill} from '../src/mill.js';
import {streamStrips} from '../src/valleyWater.js';
import {buildBridges} from '../src/waterways.js';
import {currentLight,currentMap,pondLight,strokes} from '../src/current.js';

const near=(a,b)=>assert(Math.abs(a-b)<1e-5,[a,b]);
function inspect(build,race) {
  const {data}=localMesh(build),{xyz,bytes}=data;
  let count=0,spray=0,variation=0,fall=0;
  for(let i=0;i<data.count;i+=3) {
    const id=bytes[i*20+19];
    if(id===250) {
      spray++;
      for(const offset of [16,17,18]) {
        const a=i*20+offset;
        assert.equal(bytes[a],bytes[a+20]);
        assert.equal(bytes[a],bytes[a+40]);
      }
    }
    if(id!==7) continue;
    const m=currentMap(xyz,bytes,i);
    if(!race) assert.equal(m.race,false);
    for(const n of Object.values(m)) if(typeof n==='number') assert(Number.isFinite(n));
    for(let j=i;j<i+3;j++) {
      const u=xyz[5*j]-m.x,v=xyz[5*j+2]-m.z;
      near(m.S+u*m.sx+v*m.sz,bytes[j*20+16]*16+bytes[j*20+17]/16);
      near(m.T+u*m.tx+v*m.tz,bytes[j*20+18]&127);
      if(race && xyz[5*j+1]<0) fall++;
    }
    if(race && m.x< -491 && m.x> -499 && Math.abs(m.z-130.43)<1.15) assert(m.race);
    if(m.race) near(Math.sign(m.sx),-1);
    if(build===streamStrips) {
      // The first and third vertices are on successive cross-sections.
      assert(xyz[5*i+1]>=xyz[5*i+11]);
    }
    const at=t=>currentLight(m,m.x,m.z,t);
    near(at(0),at(0));
    variation+=Math.abs(at(.33)-at(0));
    count++;
  }
  assert(count>10 && variation>count);
  if(race) assert(spray>100 && fall>0 && count<5000);
}
inspect(()=>buildMill(()=>{},terrain),true);
inspect(streamStrips,false);
inspect(buildBridges,false);
assert(canStand(-495,140.8,false));
near(strokes*2*Math.PI/.31,24);
assert.notEqual(pondLight(-47,350,0),pondLight(-47,350,.7));
console.log('Current coordinates, downhill reaches, overfall, paddle cadence and surface motion passed.');
