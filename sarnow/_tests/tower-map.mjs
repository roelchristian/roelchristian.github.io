import assert from 'node:assert/strict';
import {CASTLE,observingLevel,observingFloor} from '../src/castlePlan.js';
import {castleMap,enterCastleStair} from '../src/castleTower.js';

// Check that every marked landing actually triggers the indicated flight,
// including the stepped-in lantern where the two widths differ.
const palette={route:'blue',halo:'white',stone:'ochre',wall:'black'};
assert.deepEqual([CASTLE.x,CASTLE.z,348+CASTLE.y+observingFloor],[1044,-16,553.4]);
for(let level=0;level<=observingLevel;level++) {
  const c={...CASTLE,castleLevel:level,inCastle:true};
  const starts=[];
  let hasPier=false,hasTube=false;
  const ctx=new Proxy({
    arc(x,z,r) {
      if(this.fillStyle===palette.route) starts.push([x,z]);
      if(!x&&!z&&r<1&&this.fillStyle===palette.stone) hasPier=true;
    },
    fillRect(x,z,w,d) {
      if(this.fillStyle===palette.route&&x<0&&x+w>0&&z<0&&z+d>0) hasTube=true;
    }
  },{get:(o,k)=>o[k]??(()=>{})});
  castleMap(ctx,palette,c);
  assert.equal(hasPier,level===observingLevel);
  assert.equal(hasTube,hasPier);
  assert.deepEqual(starts.map(([x])=>Math.sign(x)),level===0?[1]:level===observingLevel?[-1]:[-1,1]);
  for(const [x,z] of starts) {
    const walker={...c,x:c.x+x,z:c.z+.7};
    assert(enterCastleStair(walker,0,z-.7));
    assert.equal(walker.stair.down,x<0);
  }
}
