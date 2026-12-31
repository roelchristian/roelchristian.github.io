import assert from 'node:assert/strict';
import {canStand,ground,terrain} from '../src/estate.js';
import {localMesh} from '../src/mesh.js';
import {iceShelter,iceFloor,iceDoors,buildIceVault} from '../src/iceVault.js';
import {estateEntrances,swing} from '../src/estateDoors.js';

const floor=iceFloor(terrain);
const walk=[[151,109],[162,111],[169.5,111],[170.5,113.05],[175,113.05],
  [175,108.95],[170.5,108.95],[169.5,111],[162,111]];
for(let i=1;i<walk.length;i++){
  const [a,b]=walk[i-1],[c,d]=walk[i];
  for(let j=0;j<=100;j++){
    const x=a+(c-a)*j/100,z=b+(d-b)*j/100;
    assert(canStand(x,z),[x,z].join(','));
    if(x>162.75) assert.equal(ground(x,z),floor);
  }
}
for(const [x,z] of [[172,111],[170.4,113.9],[170.4,108.1],[176.5,111],[164,112.6]])
  assert(!canStand(x,z));
for(const x of iceDoors){
  assert(!canStand(x,111,true));
  const d=estateEntrances().find(d=>d.x===x&&d.z===111);
  assert.equal(d.y,floor);
  assert.equal(swing(d,x,111),1);
  assert.equal(swing(d,x-5,111),0);
  assert.equal(swing(d,x+5,111),0);
}
const {data}=localMesh(()=>buildIceVault(floor));
for(let i=0;i<data.count;i++)for(let k=0;k<3;k++)assert(Number.isFinite(data.xyz[i*5+k]));
console.log('Ice vault OK',data.count/3,'triangles');
for(const [x,z] of [[162.75,111],[165,111],[169,111],[175,113],[170,108]]) {
  assert(iceShelter(x,z));
  assert(!iceShelter(x,z,true));
}
for(const [x,z] of [[162.5,111],[165,114],[178,111],[172,116]]) assert(!iceShelter(x,z));
