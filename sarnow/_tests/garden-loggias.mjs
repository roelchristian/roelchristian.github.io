import assert from 'node:assert/strict';
import {ground,canStand,trees} from '../src/estate.js';
import {palaceStep} from '../src/palaceAccess.js';
import {palaceFloor,pavilionEnd} from '../src/palaceThresholds.js';
import {storey} from '../src/palaceStairs.js';
import {loggiaStair,upperLoggia,ionicBays,loggiaBenches,loggiaPlantingClear} from '../src/loggiaPlan.js';
import {wingPlantingClear} from '../src/e2Plan.js';
import {buildFormalGardens} from '../src/formalGardens.js';
import {buildLoggias} from '../src/palaceLoggias.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {localMesh} from '../src/mesh.js';
import {northPaths} from '../src/northWalk.js';
import {travel,eyeHeight} from '../src/travel.js';

const {axis,top,foot,lower}=loggiaStair;
for(const sign of [-1,1]){
  const upper={inPalace:true,palaceRise:storey};
  for(let i=-2;i<=160;i++) {
    const x=sign*50.48,z=i/10;
    assert(palaceStep(upper,x,z),'Blocked French window or terrace '+[x,z]);
    assert.equal(upper.palaceRise,storey);
  }
  assert.equal(upperLoggia(sign*53,17.1),false);
  assert.equal(upperLoggia(sign*47,18),true);
  for(const z of ionicBays.slice(1,4))assert(!canStand(sign*44.56,z));
  for(let i=400;i<=530;i++)assert(canStand(sign*i/10,4.8),'Blocked inner arch '+[sign*i/10,4.8]);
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
for(let z=-17;z<=1;z+=.25){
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
const before=trees.length;
localMesh(buildFormalGardens);
const placed=trees.slice(before);
for(const [x,z,r] of placed)assert(loggiaPlantingClear(x,z,Math.min(r,1)));
assert.equal(placed.filter(([x,z])=>x===-67.8&&[12.5,16.8,21.3].includes(z)).length,3);
for(const side of [-1,1]){
  assert(!wingPlantingClear(side*46.34,2.74,.8));
  assert(!wingPlantingClear(side*65,12,5)); // overhanging mature crown
  assert(!wingPlantingClear(side*53,23,.5)); // stair
  assert(!wingPlantingClear(side*84,-19,3)); // pavilion windows
  assert(wingPlantingClear(side*100,25,3));
  for(const [x,z] of loggiaBenches){
    assert.equal(upperLoggia(side*x,z),false);
    assert.equal(canStand(side*x,z),false);
  }
}
