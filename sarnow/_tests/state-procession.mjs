import assert from 'node:assert/strict';
import {palaceStep} from '../src/palaceAccess.js';
import {storey} from '../src/palaceStairs.js';
import {residenceHallFurniture} from '../src/halls.js';
import {levels} from '../src/schemePlan.js';

// Follow the centre flight, either return, then go round the outside
// of the stair enclosure to reach the garden enfilade.
for(const side of [-1,1]) {
  const route=[[0,-44.2],[0,-31],[-.245,-27.41],[-.245,-20.65],[side*2.54,-20.65],
    [side*2.54,-28.4],[side*5,-28.4],[side*5,-17],[0,-17],[0,-3]];
  for(const reverse of [false,true]) {
    const line=reverse?[...route].reverse():route;
    const c={palaceRise:reverse?storey:0};
    for(let j=1;j<line.length;j++) {
      const [x,z]=line[j-1],[u,v]=line[j];
      const n=Math.ceil(Math.hypot(u-x,v-z)/.05);
      for(let i=0;i<=n;i++) {
        const a=x+(u-x)*i/n,b=z+(v-z)*i/n;
        assert(palaceStep(c,a,b),'Blocked at '+[a,b,c.palaceRise]);
      }
    }
    assert.equal(c.palaceRise,reverse?0:storey);
  }
}
for(const rect of residenceHallFurniture)assert(levels[0].solids.includes(rect));
console.log('Both returns, entrance to saloon and back, and hall footprints passed.');

// Carriage vaults belong to the side courts. Collision tests alone miss
// their exterior mesh if one is inadvertently drawn through the hall.
import {buildCourtyards} from '../src/palaceCourts.js';
import {face} from '../src/palace.js';
import {localMesh} from '../src/mesh.js';
import {palaceFloor} from '../src/palaceThresholds.js';
const {xyz,count}=localMesh(()=>buildCourtyards(face)).data;
assert(count>0);
for(let i=0;i<count*5;i+=5) {
  const x=xyz[i],y=xyz[i+1]-palaceFloor,z=xyz[i+2];
  assert(!(Math.abs(x)<4 && y>0 && y<4.95 && z> -44 && z< -24),
    'Exterior masonry inside entrance or stair hall at '+[x,y,z]);
}
