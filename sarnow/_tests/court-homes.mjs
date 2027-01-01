import assert from 'node:assert/strict';
import {test} from 'node:test';
import {canStand} from '../src/estate.js';
import {courtPlots} from '../src/farmCourtsPlan.js';
import {homePlans,homeBlocked} from '../src/courtHomePlan.js';
import {drawCourtHome} from '../src/courtHomes.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';

test('Family doors, sleeping chambers and both seasonal dormitories stay reachable',()=>{
  for(const b of courtPlots.filter(b=>homePlans[b.kind])){
    const {centres,parts}=homePlans[b.kind];
    const walk=(u,v)=>canStand(b.x+u*b.c-v*b.s,b.z+u*b.s+v*b.c);
    for(const u of centres){
      for(let v=b.d/2+1;v>=-2.44;v-=.1)assert(walk(u,v));
      if(b.kind==='quarters')assert(!walk(u+1.88,-8.54));
      assert(homeBlocked(b,u,-b.d/2));
    }
    for(const {kind,x,z} of parts)if(kind!=='garden')assert(homeBlocked(b,x,z));
    if(b.kind==='lodging'){
      for(let u=-11;u<=11;u+=.1)assert(!homeBlocked(b,u,0));
      assert.equal(parts.filter(p=>p.kind==='bunk').length*2,b.n);
    }else assert.equal(centres.length,b.n);
  }
});

test('Both housing types fit a 2,700 triangle base budget per building',()=>{
  for(const kind of Object.keys(homePlans)){
    let cells;
    const b=courtPlots.find(b=>b.kind===kind);
    const {data}=localMesh(()=>{cells=collectExteriors(()=>drawCourtHome(b));});
    assert(data.count>0&&data.count<=8100);
    assert(cells.length);
    for(const c of cells)for(const draw of c.parts)assert(localMesh(draw).data.count);
  }
});
