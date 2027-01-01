import {upperLoggia,loggiaBounds} from './loggiaPlan.js';
import {e2Height,pavilionEnd,pavilionAxis} from './e2Plan.js';
import {thresholds,openingAt,courtFoot,gardenAxis,onSalonTerrace} from './palaceThresholds.js';
export {thresholds,palaceOnFoot} from './palaceThresholds.js';
import {backStairRise,cellarRise,atticRise} from './backStairPlan.js';
import {cellarPlan,cellarHeight} from './cellarPlan.js';
import {clearDoorLeaves} from './palaceDoors.js';
import {canWalkPalace} from './palacePlan.js';
import {storey,stairRise,stairBlocked} from './palaceStairs.js';

import {bookStairRise} from './libraryGallery.js';
import {levels,floorClear} from './schemePlan.js';
export const insidePalace=(x,z)=>Math.abs(x)>66 ? e2Height(x,z,false)===0 :
  floorClear(x,z,levels[0]) && clearDoorLeaves(x,z) && !stairBlocked(-z-39.8,x-16.35);

export const upstairs=rise=>rise>=storey/2;
// The map changes at the half-landing. On overlapping flights the
// previous foot height determines which tread is within reach.
export function palaceLevel(rise=0) {
  return rise<=cellarRise/2 ? -1 : rise>=(storey+atticRise)/2 ? 2 : Number(upstairs(rise));
}

// The opening belongs to the palace from the outer door plane inwards.
// Only the position proposed by the walk is tested. A threshold never
// changes the visitor's heading, pace or lateral position.
export function palacePassage(camera,x,z) {
  if(camera.inPalace && palaceLevel(camera.palaceRise)!==0) return null;
  const site=openingAt(x,z);
  if(!site) return null;
  const inside=(x-site.x)*site.dx+(z-site.z)*site.dz<=0;
  camera.inPalace=inside;
  camera.palaceRise=0;
  return true;
}

export function palaceStep(camera,x,z) {

  const previous=camera.palaceRise??0;
  if(previous>=0 && previous<=.96) {
    // Accept saved positions on the former raised sill and restore them at grade.
    const site=openingAt(x,z);
    if(site && (x-site.x)*site.dx+(z-site.z)*site.dz<=0) {
      camera.palaceRise=0;
      return true;
    }
  }
  if(previous===storey && z>=1.99) {
    const deck=upperLoggia(x,z);
    if(deck!==undefined) return deck;
  }
  if(Math.abs(x)>66 && Math.abs(x)<=pavilionEnd && previous>=0 && previous<=storey) {
    const next=e2Height(x,z,upstairs(previous));
    if(next===null || Math.abs(next-previous)>.24) return false;
    camera.palaceRise=next;
    return true;
  }
  const stair=bookStairRise(x,z,previous);
  if(stair!==undefined) {
    if(stair===null || Math.abs(stair-previous)>.24)return false;
    camera.palaceRise=stair;
    return true;
  }
  const a=Math.abs(x);
  let rise=backStairRise(x,z,previous);
  if(rise===undefined && previous>=0 && a>60.5 && z< -24.5) {
    rise=backStairRise(x-Math.sign(x)*4.4,z+9.5,previous);
    if(rise<0)return false;
  }
  if(rise===undefined) {
    const level=palaceLevel(previous);
    rise=level===-1?cellarHeight(x):level===2?atticRise:
      a<5&&z< -18&&z> -28?stairRise(-z-39.8,x-16.35,previous):level?storey:0;
  }
  if(rise===null || Math.abs(rise-previous)>.24) return false;
  const level=palaceLevel(rise);
  if(level===-1?!canWalkPalace(x,z,cellarPlan):!floorClear(x,z,levels[level]))return false;
  if(level>=0 && !clearDoorLeaves(x,z,level)) return false;
  camera.palaceRise=rise;
  return true;
}

const approach=3.85;
export function palaceDoor({x,z,inPalace,inChurch,palaceRise},survey) {
  if(survey || inChurch || (inPalace && palaceRise) || Math.abs(x)>pavilionAxis+3 || z>loggiaBounds.back+approach || z< -82) return null;
  for(const site of thresholds) {
    if(!inPalace && Math.abs(site.x)===gardenAxis && !onSalonTerrace(x,z))continue;
    const a=x-(inPalace?site.ix:site.x), b=z-(inPalace?site.iz:site.z);
    const distance=(inPalace?-1:1)*(a*site.dx+b*site.dz);
    if(distance>0 && distance<(inPalace?(site.terrace?3.5:2.75):site.court?courtFoot+2.1:site.terrace?5:approach) &&
      Math.abs(a*site.dz-b*site.dx)<site.width/2+(inPalace?.23:.7)) return site;
  }
  return null;
}
export function crossPalace(entering,site) {
  const {x,z,ix,iz,dx,dz,angle,court}=site;
  // Leave room to remount beyond the portico.
  const d=court?courtFoot+1.8:Math.abs(x)===gardenAxis?.72:2.2;
  const inset=court || ix===0?3.25:1.58;
  return {palaceRise:0,inPalace:entering,inChurch:false,parish:null,
    x:entering?ix-inset*dx:x+d*dx,z:entering?iz-inset*dz:z+d*dz,
    yaw:entering?angle+Math.PI:angle,pitch:entering?-.035:0};
}
