import {roseAxis,roseEnd} from '../src/roseWalk.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {buildResidence,courtBays,chapelBeds} from '../src/residence.js';
import {canStand,terrain,ground} from '../src/estate.js';
import {clearVista} from '../src/parkroads.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {buildPalace} from '../src/palace.js';
import {court} from '../src/palaceThresholds.js';
test('Seasonal bays and former chapel court keep the cross-walk and the carriage arrival free',()=>{
  let mesh;
  const cells=collectExteriors(()=>{mesh=localMesh(()=>buildResidence(terrain));});
  assert.ok(Number.isFinite(mesh.radius) && mesh.data.count<18000);
  let near=0;
  for(const cell of cells){
    const b=localMesh(()=>cell.parts.forEach(draw=>draw()));
    assert.ok(Number.isFinite(b.radius));
    near+=b.data.count;
  }
  assert.ok(near>0 && near<18000);
  console.log('Residence triangles',mesh.data.count/3,'near',near/3);
  for(const [x,z] of chapelBeds)assert.ok(canStand(x,z));
  for(const [x,z] of courtBays)assert.ok(!canStand(x,z),[x,z].join(','));
  for(let i=0;i<=32;i++){
    for(const [x,z] of [[80+i/4,151.5],[roseAxis,roseEnd-8+i*.25],[0,court.z-.5-i*.25],[-475+i*.5,-35.5]])
      assert.ok(canStand(x,z),[x,z].join(','));
  }
});
test('Two views beyond the fountain, the corner bedroom and saloon have clear terrain to the lake',()=>{
  for(const [x,z,m] of [[-4.65,8.15,-.026],[4.65,8.15,.026],[-39.21,-.03,-.052],[-35.05,-.07,-.06],[0,-.06,0]]){
    if(z>0)assert.ok(canStand(x,z));
    const eye=z>0?ground(x,z)+1.6:29.94;
    for(let d=1;d<550-z;d+=2){
      assert.ok(terrain(x+m*d,z+d)<eye*(1-d/(550-z)));
      if(z+d>=95 && z+d<=320)assert.ok(clearVista(x+m*d,z+d));
    }
  }
  const mesh=localMesh(buildPalace);
  assert.ok(Number.isFinite(mesh.radius));
});
