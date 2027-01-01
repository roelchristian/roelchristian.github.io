import {lift} from '../src/gradeField.js';
import assert from 'node:assert/strict';
import {ground,canStand,trees} from '../src/estate.js';
import {palaceStep} from '../src/palaceAccess.js';
import {palaceFloor,pavilionEnd,gardenAxis} from '../src/palaceThresholds.js';
import {storey} from '../src/palaceStairs.js';
import {loggiaBounds,loggiaStair,upperLoggia,loggiaPairs,loggiaPiers,balconyBounds,balconyColumns,arcadePoint,arcadeEnd,loggiaPlantingClear} from '../src/loggiaPlan.js';
import {drawCabinetGardens} from '../src/cabinetGardens.js';
import {buildFormalGardens} from '../src/formalGardens.js';
import {wingPlantingClear} from '../src/e2Plan.js';
import {buildLoggias} from '../src/palaceLoggias.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {localMesh} from '../src/mesh.js';
import {northPaths} from '../src/northWalk.js';
import {travel,eyeHeight} from '../src/travel.js';

const {axis,top,foot,lower}=loggiaStair;
const {inner,outer,back,front}=loggiaBounds;
assert.equal(outer-inner,24);
assert.equal(front-back,20);
assert.equal(loggiaStair.half*2,10);
assert.equal(balconyBounds.outer-balconyBounds.inner,13);
assert.equal(balconyBounds.front-balconyBounds.back,4.5);
assert.equal(loggiaPairs.filter(([,,side])=>!side).length,2);
localMesh(buildFormalGardens);
for(const [x,z,r] of trees) {
  assert(loggiaPlantingClear(x,z,Math.min(r,1)),'Planting inside the loggia '+[x,z]);
  assert(wingPlantingClear(x,z,Math.min(r,1)),'Planting inside a wing '+[x,z]);
}
// The map and the walk use the same ornament centres. The grass walks
// reach both subjects from the gallery, with room to pass round each.
const ornaments=[];
drawCabinetGardens({line:()=>{},rect:()=>{},ellipse:(x,z,r)=>{
  if((r===.93 || r===.62))ornaments.push([x,z]);
}});
assert.equal(ornaments.length,2);
for(const [x,z] of ornaments){
  assert(!canStand(x,z),'Missing garden ornament '+[x,z]);
  const sign=Math.sign(x);
  for(let v=-1.5;v<=4.8;v+=.25)for(const dx of [-.75,0,.75])
    assert(canStand(sign*gardenAxis+dx,v),'Blocked gallery walk '+[sign,v,dx]);
  for(let u=gardenAxis;u<Math.abs(x)-1.5;u+=.1)
    assert(canStand(sign*u,z),'Blocked approach to garden ornament '+[sign*u,z]);
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24;
    assert(canStand(x+1.8*Math.cos(a),z+1.8*Math.sin(a)),'Blocked circuit around '+[x,z]);
  }
}
for(const sign of [-1,1]){
  const upper={inPalace:true,palaceRise:storey};
  const route=[[50.48,-.2],[50.48,3.4],[54.48,3.4],[54.48,5.8]];
  for(let i=1;i<route.length;i++)for(let j=0;j<=50;j++){
    const [a,b]=route[i-1],[u,v]=route[i],x=sign*(a+(u-a)*j/50),z=b+(v-b)*j/50;
    assert(palaceStep(upper,x,z),'Blocked French window or balcony '+[x,z]);
    assert.equal(upper.palaceRise,storey);
  }
  assert.equal(upperLoggia(sign*54.48,6.3),false);
  assert.equal(upperLoggia(sign*axis,front-.3),false);
  for(const [x,z] of [...loggiaPiers,...loggiaPairs])
    assert(!canStand(sign*x,z),'Missing lower collision '+[x,z]);
  for(const x of balconyColumns) assert(!canStand(sign*x,6.17));
  // Both tiers lead to the door of the closed octagonal summer room.
  function both(x,z){
    assert(canStand(sign*x,z),'Blocked arcade '+[sign*x,z]);
    assert(palaceStep(upper,sign*x,z),'Blocked upper deck '+[sign*x,z]);
    assert.equal(upper.palaceRise,storey);
    assert.equal(ground(sign*x,z),palaceFloor);
  }
  for(let i=370;i<=490;i++)assert(palaceStep(upper,sign*axis,i/10));
  for(let i=axis*10;i<=outer*10;i++)both(i/10,49);
  for(let i=0;i<=195;i++){
    both(...arcadePoint(i/200));
    for(const side of [-1,1]){
      const [x,z]=arcadePoint(i/200,side);
      assert(!canStand(sign*x,z));
      assert(!upperLoggia(sign*x,z));
    }
  }
  assert(!canStand(sign*arcadeEnd,64));
  assert(!canStand(sign*140,64));
  let last=palaceFloor;
  for(let i=back*10+1;i<=foot*10;i++){
    const z=i/10,x=axis*sign,y=ground(x,z);
    assert(canStand(x,z),'Blocked axial route '+[x,z]);
    assert(y<=last+.002 && last-y<.05,'Uneven garden stair '+[x,z,y,last]);
    last=y;
  }
  assert.equal(ground(sign*axis,top),palaceFloor);
  assert.equal(ground(sign*axis,foot),lower);
  for(const dir of [1,-1]){
    const z=dir===1?50:65;
    const c={x:sign*axis,z,y:ground(sign*axis,z)+eyeHeight(false),yaw:dir>0?Math.PI:0};
    const m={};
    for(let i=0;i<360 && dir*(c.z-z)<14.5;i++) travel(c,1/30,{f:1},m);
    assert(dir*(c.z-z)>14.45,'Blocked on flight '+[sign,dir,c.x,c.z]);
  }
}
const outerTurn=Math.min(...northPaths[0][0].map(([x])=>x));
assert.equal(outerTurn,-152);
assert(Math.abs(ground(outerTurn,24)+lift(outerTurn,24)-22.412)<.08);
for(let z=-17;z<=39;z+=.25){
  assert(ground(-pavilionEnd,z)>palaceFloor-4.6,'Exposed music room foundations');
  if(z<=5)assert.equal(ground(-pavilionEnd-3,z),20.72);
}
for(const [line] of northPaths)for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[c,d]=line[i],n=Math.ceil(10*Math.hypot(c-a,d-b));
  for(let j=0;j<=n;j++){
    const x=a+(c-a)*j/n,z=b+(d-b)*j/n;
    assert(canStand(x,z),'Blocked private walk '+[x,z]);
    if(j && (Math.min(a,c)===outerTurn || a===-pavilionEnd-3))
      assert(Math.abs(ground(x,z)-ground(x-(c-a)/n,z-(d-b)/n))<.013,'Uneven pavilion walk '+[x,z]);
  }
}
let count;
const cells=collectExteriors(()=>{count=localMesh(buildLoggias).data.count/3;});
assert(count<20000);
for(const cell of cells)assert(localMesh(()=>cell.parts.forEach(f=>f())).data.count/3<4000);
console.log(count,'base triangles,',cells.length,'detail cells, both flights, terrace doors and north walk clear.');

for(const side of [-1,1]){
  assert(!wingPlantingClear(side*54,4,.8)); // balcony
  assert(!wingPlantingClear(side*76,1,5)); // salon
  assert(!wingPlantingClear(side*101,62,.5)); // stair
  assert(!wingPlantingClear(side*101,21,3)); // pavilion windows
  assert(!wingPlantingClear(side*140,64,2)); // summer room
  assert(wingPlantingClear(side*100,72,3));
}
