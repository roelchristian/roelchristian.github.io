import {backStairRise,cellarRise,atticRise} from './backStairPlan.js';
import {atticPlan} from './atticPlan.js';
import {cellarPlan,cellarHeight} from './cellarPlan.js';
import {libraryLevel,galleryStep} from './libraryGallery.js';
import {clearDoorLeaves} from './palaceDoors.js';
import {groundPlan,outerDoors,canWalkPalace} from './palacePlan.js';
import {firstPlan} from './palaceFirst.js';
import {storey,stairRise,stairBlocked} from './palaceStairs.js';

export const insidePalace=(x,z)=>canWalkPalace(x,z) && clearDoorLeaves(x,z) && !stairBlocked(x,z);

export const upstairs=rise=>rise>=storey/2;
// The map changes at the half-landing. On overlapping flights the
// previous foot height determines which tread is within reach.
export function palaceLevel(rise=0) {
  return rise<=cellarRise/2 ? -1 : rise>=(storey+atticRise)/2 ? 2 : Number(upstairs(rise));
}
const floors=[cellarPlan,groundPlan,firstPlan,atticPlan];
export function palaceStep(camera,x,z) {
  if(libraryLevel(x,z,camera.palaceRise)==='Library stair') return galleryStep(x,z,camera.palaceRise);
  const previous=camera.palaceRise??0;
  let rise=backStairRise(x,z,previous);
  if(rise===undefined) {
    const level=palaceLevel(previous);
    rise=level===-1?cellarHeight(x):level===2?atticRise:stairRise(x,z,previous);
  }
  if(rise===null || Math.abs(rise-previous)>.24) return false;
  const level=palaceLevel(rise);
  if(!canWalkPalace(x,z,floors[1+level])) return false;
  if((level===0 || level===1) && !clearDoorLeaves(x,z,level===1)) return false;
  camera.palaceRise=rise;
  return true;
}

// Use the atlas coordinates inside, and the actual door planes of the
// existing elevations outside. In particular the court has six steps.
const yaw={E:0,S:Math.PI/2,W:Math.PI,N:-Math.PI/2};
export const thresholds=outerDoors.map(([e,s,side,width])=>{
  const [x,z]=side==='N'?[-42,-22]:side==='S'?[42,e<5?-14.6:-37.5]:
    side==='W'?[0,2.5]:s===0?[0,-24.5]:[35,-46];
  const angle=yaw[side];
  return {palace:true,terrace:side==='W',x,z,ix:s,iz:-11-e,angle,width,
    dx:Math.sin(angle),dz:-Math.cos(angle),court:side==='E'&&s===0};
});

export function palaceDoor({x,z,inPalace,inChurch,palaceRise},survey) {
  if(survey || inChurch || (inPalace && palaceRise) || Math.abs(x)>48 || z>10 || z< -52) return null;
  for(const site of thresholds) {
    const a=x-(inPalace?site.ix:site.x), b=z-(inPalace?site.iz:site.z);
    const distance=(inPalace?-1:1)*(a*site.dx+b*site.dz);
    if(distance>0 && distance<(inPalace?(site.terrace?3.5:2.75):site.court||site.terrace?5:3.85) &&
      Math.abs(a*site.dz-b*site.dx)<site.width/2+(inPalace?.23:.7)) return site;
  }
  return null;
}
export function crossPalace(entering,site) {
  const {x,z,ix,iz,dx,dz,angle,court}=site;
  // Leave room to remount on the level beyond the court steps.
  const d=court?3.6:2.2;
  const inset=court || ix===0?3.25:1.58;
  return {palaceRise:0,inPalace:entering,inChurch:false,parish:null,
    x:entering?ix-inset*dx:x+d*dx,z:entering?iz-inset*dz:z+d*dz,
    yaw:entering?angle+Math.PI:angle,pitch:entering?-.035:0};
}
