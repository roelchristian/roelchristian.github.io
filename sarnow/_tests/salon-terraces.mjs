import assert from 'node:assert/strict';
import {ground,canStand} from '../src/estate.js';
import {palaceDoor,crossPalace,thresholds} from '../src/palaceAccess.js';
import {gardenAxis,palaceFloor} from '../src/palaceThresholds.js';
import {planRoute} from '../src/mapRoutes.js';
import {localMesh} from '../src/mesh.js';
import {buildEsplanade} from '../src/esplanade.js';

const {data:{xyz,count}}=localMesh(buildEsplanade);
for(const sign of [-1,1]){
  const x=sign*gardenAxis;
  for(const dx of [-.6,0,.6])for(let i=1;i<=18;i++){
    const z=-2+i*.05;
    assert(canStand(x+dx,z));
    assert(Math.abs(ground(x+dx,z)-palaceFloor)<.05);
  }
  for(let i=-20;i<=20;i++) assert(!canStand(x+i/10,-.45));
  for(const side of [-1,1])for(let i=0;i<=15;i++)assert(!canStand(x+side*2.1,-2+i/10));
  const door=thresholds.find(d=>d.x===x),deck=crossPalace(false,door);
  assert(canStand(deck.x,deck.z));
  assert.equal(palaceDoor(deck),door);
  const garden={x,z:3};
  assert.equal(palaceDoor(garden),null);
  for(const [a,b] of [[deck,garden],[garden,deck]])assert.equal(planRoute(a,b).via,'entrance');
  const inside=crossPalace(true,door);
  assert.equal(planRoute(inside,deck).via,'exit');
  let rail=false;
  for(let i=0;i<count*5;i+=5)if(Math.abs(xyz[i]-x)<1.9 && Math.abs(xyz[i+2]+.45)<.35 &&
    xyz[i+1]>palaceFloor+.7 && xyz[i+1]<palaceFloor+1.3)rail=true;
  assert(rail);
}
