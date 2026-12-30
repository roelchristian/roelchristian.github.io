import {libraryLevel,clearLibraryFoot,galleryStep} from './libraryGallery.js';
import {clearDoorLeaves} from './palaceDoors.js';
import {outerDoors,canWalkPalace} from './palacePlan.js';
import {firstPlan} from './palaceFirst.js';
import {storey,stairRise,stairBlocked} from './palaceStairs.js';

export const insidePalace=(x,z)=>canWalkPalace(x,z) && clearLibraryFoot(x,z) && clearDoorLeaves(x,z) && !stairBlocked(x,z);

export const upstairs=rise=>rise>=storey/2;
export function palaceStep(camera,x,z) {
  // The gallery overlaps room 8 in plan and rises above the half-storey
  // threshold. Resolve it before the principal staircase or first floor.
  if(libraryLevel(x,z,camera.palaceRise)) return galleryStep(x,z,camera.palaceRise);
  if(libraryLevel(camera.x,camera.z,camera.palaceRise)) return false;
  const rise=stairRise(x,z,camera.palaceRise??0);
  if(rise===0 && !clearLibraryFoot(x,z)) return false;
  if(rise===null || (!upstairs(rise) && !clearDoorLeaves(x,z)) || !canWalkPalace(x,z,upstairs(rise)?firstPlan:undefined)) return false;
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
  if(survey || inChurch || (inPalace && palaceRise>0) || Math.abs(x)>48 || z>10 || z< -52) return null;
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
