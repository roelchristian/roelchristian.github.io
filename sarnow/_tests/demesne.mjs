import assert from 'node:assert/strict';
import {bridgePoint} from '../src/hillPlan.js';
import {demesne,boundaryBlocked} from '../src/demesne.js';
import {bankDepth,buildBanks} from '../src/demesneBank.js';
import {buildWalls} from '../src/demesneWall.js';
import {roads} from '../src/grounds.js';
import {terrain,canStand} from '../src/estate.js';
import {localMesh} from '../src/mesh.js';

assert.equal(new Set(demesne.map(s=>s.kind)).size,5);
for(const {a:[x,z],b:[u,v],kind} of demesne){
  const X=(x+u)/2,Z=(z+v)/2;
  const [bx,bz]=bridgePoint(0);
  if(kind==='haha' && Math.hypot(X-bx,Z-bz)<1e-6) {
    assert(canStand(X,Z));
    assert(!boundaryBlocked(X,Z));
    for(const side of [-1,1]) {
      assert(boundaryBlocked(...bridgePoint(0,side*2)));
      for(let t=-1;t<=5.5;t+=.25) {
        assert(!boundaryBlocked(...bridgePoint(t,side*.85)));
        assert(boundaryBlocked(...bridgePoint(t,side*1.28)));
        assert(boundaryBlocked(...bridgePoint(t),true));
      }
    }
  } else assert(boundaryBlocked(X,Z));
  assert(!canStand(X,Z,true));
  if(kind==='haha'){
    const d=Math.hypot(u-x,v-z),dx=(z-v)/d,dz=(u-x)/d;
    assert(bankDepth(X+dx,Z+dz,demesne)>1.2);
    assert.equal(bankDepth(X-dx,Z-dz,demesne),0);
  }
}
// Sweep both verges as well as the centre line, including narrow footpaths.
for(const [path,width] of roads) for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i];
  if(Math.min(x,u)>400||Math.max(x,u)<-500||Math.min(z,v)>490||Math.max(z,v)<-330) continue;
  const d=Math.hypot(u-x,v-z);
  if(!d)continue;
  for(let j=0;j<=Math.ceil(d*2);j++) for(const w of [-width/2,0,width/2]){
    const t=j/Math.ceil(d*2),X=x+t*(u-x)+w*(z-v)/d,Z=z+t*(v-z)+w*(u-x)/d;
    assert(!boundaryBlocked(X,Z,true), 'route obstructed at '+[X,Z]);
    assert.equal(bankDepth(X,Z,demesne),0);
  }
}
const mesh=localMesh(()=>{buildWalls(demesne,terrain);buildBanks(demesne,terrain)});
console.log('Boundary triangles',mesh.data.count/3);
assert(mesh.data.count>0&&mesh.data.count<90000);
