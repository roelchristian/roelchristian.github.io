import test from 'node:test';
import assert from 'node:assert/strict';
import {batches} from '../src/mesh.js';
import {buildGate,gateAngle,gateBlocked,gateX,gateZ,hinge,pierOffset} from '../src/parkGate.js';

test('Both iron leaves clear the centre line, sill and projecting pier bases throughout the swing',()=>{
  batches.clear();
  buildGate(()=>0);
  const points=new Map(), sides=new Set();
  for(const {data} of batches.values()) {
    const {bytes,xyz}=data;
    for(let i=0;i<data.count;i++) {
      const tag=bytes[20*i+19];
      if(tag!==8 && tag!==9) continue;
      const side=tag===8?-1:1;
      sides.add(side);
      const x=xyz[5*i]-gateX,v=side*(xyz[5*i+2]-gateZ)-hinge;
      assert.ok(xyz[5*i+1]>.12);
      points.set([x,v].join(','),[x,v]);
    }
  }
  assert.equal(sides.size,2);
  for(let degree=0;degree<=90;degree++) {
    const angle=degree*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
    for(const [x,v] of points.values()) {
      const lateral=hinge+s*x+c*v, inward=c*x-s*v;
      assert.ok(lateral>.007 && (inward>1.22 || lateral<pierOffset-2.39/2-.02),
        'clearance at '+degree+' degrees, lateral '+lateral);
    }
  }
});
test('Both approaches open before the sweep and retain a clear carriage lane',()=>{
  for(const sign of [-1,1]) {
    assert.equal(gateAngle(gateX+sign*15,gateZ,false),0);
    assert.equal(gateAngle(gateX+sign*15,gateZ,true),Math.PI/2);
    assert.equal(gateAngle(gateX+sign*6,gateZ,false),Math.PI/2);
    for(let u=-6;u<=6;u+=.25) assert.equal(gateBlocked(gateX+u,gateZ+sign*2.7),false);
    assert.equal(gateBlocked(gateX+2,gateZ+sign*hinge),true);
    assert.equal(gateBlocked(gateX-2,gateZ+sign*hinge),false);
  }
});
