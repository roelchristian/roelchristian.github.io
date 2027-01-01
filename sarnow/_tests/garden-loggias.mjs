import assert from 'node:assert/strict';
import {ground,canStand,trees} from '../src/estate.js';
import {palaceStep} from '../src/palaceAccess.js';
import {palaceFloor,pavilionEnd,gardenAxis} from '../src/palaceThresholds.js';
import {storey} from '../src/palaceStairs.js';
import {loggiaBounds,loggiaStair,upperLoggia,ionicBays,loggiaPairs,loggiaPiers,loggiaTables,loggiaTubs,loggiaBenches,loggiaPlantingClear} from '../src/loggiaPlan.js';
import {drawCabinetGardens} from '../src/cabinetGardens.js';
import {buildFormalGardens} from '../src/formalGardens.js';
import {wingPlantingClear} from '../src/e2Plan.js';
import {buildLoggias} from '../src/palaceLoggias.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {localMesh} from '../src/mesh.js';
import {northPaths} from '../src/northWalk.js';
import {travel,eyeHeight} from '../src/travel.js';

const {axis,top,foot,lower}=loggiaStair;
const {inner,outer}=loggiaBounds;
assert.equal(outer-inner,24);
assert.equal(loggiaStair.half*2,7);
assert.equal(loggiaPairs.filter(([,,side])=>!side).length,2);
localMesh(buildFormalGardens);
for(const [x,z,r] of trees) {
  const a=Math.abs(x);
  assert(a+r<inner || a-r>outer || z+r<2 || z-r>20,'Planting inside the loggia '+[x,z]);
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
  for(let v=-9.75;v<=4.8;v+=.25)for(const dx of [-.75,0,.75])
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
  for(let i=-2;i<=160;i++) {
    const x=sign*50.48,z=i/10;
    assert(palaceStep(upper,x,z),'Blocked French window or terrace '+[x,z]);
    assert.equal(upper.palaceRise,storey);
  }
  assert.equal(upperLoggia(sign*axis,17.1),false);
  assert.equal(upperLoggia(sign*65,18),true);
  assert(!upperLoggia(sign*65,2.3));
  assert(!canStand(sign*65,2.3));
  for(const [x,z] of [...loggiaPiers,...loggiaPairs,...loggiaTables,...loggiaTubs])
    assert(!canStand(sign*x,z),'Missing lower collision '+[x,z]);
  for(const [x,z] of [...loggiaTables,...loggiaTubs])
    assert(!upperLoggia(sign*x,z),'Missing upper collision '+[x,z]);
  assert.equal(upperLoggia(sign*47,18),true);
  for(const z of ionicBays.slice(1,4))assert(!canStand(sign*44.56,z));
  for(let i=400;i<=outer*10;i++)assert(canStand(sign*i/10,4.8),'Blocked inner arch '+[sign*i/10,4.8]);
  let last=palaceFloor;
  for(let i=48;i<=250;i++){
    const z=i/10,x=axis*sign,y=ground(x,z);
    assert(canStand(x,z),'Blocked axial route '+[x,z]);
    assert(y<=last+.002 && last-y<.05,'Uneven garden stair '+[x,z,y,last]);
    last=y;
  }
  assert.equal(ground(sign*axis,top),palaceFloor);
  assert.equal(ground(sign*axis,foot),lower);
  for(const dir of [1,-1]){
    const z=dir===1?10:25;
    const c={x:sign*axis,z,y:ground(sign*axis,z)+eyeHeight(false),yaw:dir>0?Math.PI:0};
    const m={};
    for(let i=0;i<360 && dir*(c.z-z)<14.5;i++) travel(c,1/30,{f:1},m);
    assert(dir*(c.z-z)>14.45,'Blocked on flight '+[sign,dir,c.x,c.z]);
  }
}
const outerTurn=Math.min(...northPaths[0][0].map(([x])=>x));
assert.equal(outerTurn,-pavilionEnd-3);
for(let z=-17;z<=19;z+=.25){
  assert(ground(-pavilionEnd,z)>palaceFloor-3,'Exposed music room foundations');
  assert.equal(ground(outerTurn,z),20.72);
}
for(const [line] of northPaths)for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[c,d]=line[i],n=Math.ceil(10*Math.hypot(c-a,d-b));
  for(let j=0;j<=n;j++){
    const x=a+(c-a)*j/n,z=b+(d-b)*j/n;
    assert(canStand(x,z),'Blocked private walk '+[x,z]);
    if(j && Math.min(a,c)===outerTurn)
      assert(Math.abs(ground(x,z)-ground(x-(c-a)/n,z-(d-b)/n))<.013,'Uneven pavilion walk '+[x,z]);
  }
}
let count;
const cells=collectExteriors(()=>{count=localMesh(buildLoggias).data.count/3;});
assert(count<20000);
for(const cell of cells)assert(localMesh(()=>cell.parts.forEach(f=>f())).data.count/3<4000);
console.log(count,'base triangles,',cells.length,'detail cells, both flights, terrace doors and north walk clear.');

// The old yews were placed on what is now the floor of the north
// loggia. Check their relocation and the mature-crown exclusion.
const placed=trees;
for(const [x,z,r] of placed)assert(loggiaPlantingClear(x,z,Math.min(r,1)));
for(const [u,v] of [[-71.5,-7],[-72.3,-2],[-71,1.75]])assert(placed.some(([x,z])=>x===u&&z===v));
for(const side of [-1,1]){
  assert(!wingPlantingClear(side*46.34,2.74,.8));
  assert(!wingPlantingClear(side*65,12,5)); // overhanging mature crown
  assert(!wingPlantingClear(side*53,23,.5)); // stair
  assert(!wingPlantingClear(side*101,21,3)); // pavilion windows
  assert(wingPlantingClear(side*100,25,3));
  for(const [x,z] of loggiaBenches){
    assert.equal(upperLoggia(side*x,z),false);
    assert.equal(canStand(side*x,z),false);
  }
}
