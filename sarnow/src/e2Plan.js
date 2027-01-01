// The E2 garden apartments share the main house datum and the survey
// convention [east, south]. The east door of the south stair hall opens
// directly onto the covered kitchen walk.
import {storey} from './palaceStairs.js';
import {loggiaPlantingClear} from './loggiaPlan.js';
import {galleryStart,galleryLength,galleryEnd,pavilionAxis,pavilionEnd} from './palaceThresholds.js';
export {galleryEnd,pavilionAxis,pavilionEnd};
const bay=galleryLength/4;
export const flight={foot:3.7,head:-5.9,inner:pavilionAxis+3,outer:pavilionAxis+5.1,n:32};
const {foot,head,inner,outer}=flight;
function schedule(upper) {
  const walls=[],labels=[],steps=[],floors=[],furniture=[],items=[],windows=[],lintels=[],lights=[];
  for(const sign of [-1,1]) {
    const north=sign<0;
    const rect=(l,t,r,b)=>[l,north?-b:t,r,north?-t:b];
    const wall=(...a)=>walls.push(rect(...a));
    const label=(e,s,name)=>labels.push([e,s*sign,String(52+labels.length),name]);
    function add(e,s,face,w,d,kind,colour) {
      const along=face==='N'||face==='S',a=along?w/2:d/2,b=along?d/2:w/2;
      const turned=north&&along?(face==='N'?'S':'N'):face;
      items.push([e,sign*s,turned,w,d,kind,colour]);
      if(!['rug','picture','mirror','lamp'].includes(kind)) furniture.push(rect(e-a,s-b,e+a,s+b));
      if(kind==='lamp') lights.push([e,sign*s]);
    }
    function window(e,s,face,w) {
      windows.push([e,s*sign,north&&face==='S'?'N':north&&face==='N'?'S':face,w]);
    }
    if(!upper) {
      floors.push(rect(.29,galleryStart,5.29,galleryEnd));
      wall(.29,galleryStart,.73,galleryEnd); wall(4.85,galleryStart,5.29,galleryEnd);
      for(let i=0;i<4;i++) {
        const s=galleryStart+(i+.5)*bay;
        window(.29,s,'W',1.85);window(5.29,s,'E',1.85);
      }
      label(2.79,galleryStart+2*bay,north?'Sculpture gallery':'Flower gallery');
      // Low window tables below the sills; the piers retain the taller
      // busts and bouquets. Keep the axial passage open.
      for(const i of [0,3])add(1.08,galleryStart+(i+.5)*bay,'E',1.18,.48,'console',north?0x44645b:0x9b6455);
      for(let i=1;i<=3;i++) {
        const s=galleryStart+i*bay;
        add(1.21,s,'E',.67,.69,north?'bust':'flowers');
        add(4.36,s,'W',1.16,.56,'bench',north?0x516965:0x8e4c45);
        if(i!==2) add(2.79,s,'S',0,0,'lamp');
      }
    }
    // Set the unaltered room fittings out from the pavilion centreline.
    const p=pavilionAxis;
    floors.push(rect(-12,galleryEnd,6,pavilionEnd));
    steps.push(rect(head,inner,foot,outer));
    wall(-12,galleryEnd,-11.45,pavilionEnd);
    if(north||upper) wall(5.45,galleryEnd,6,pavilionEnd);
    else {
      wall(5.45,galleryEnd,6,p-.9);wall(5.45,p+.9,6,pavilionEnd);
      lintels.push(rect(5.45,p-.9,6,p+.9));
    }
    wall(-11.45,pavilionEnd-.55,5.45,pavilionEnd);
    if(upper) wall(-11.45,galleryEnd,5.45,galleryEnd+.55);
    else {
      wall(-11.45,galleryEnd,1.69,galleryEnd+.55);wall(3.89,galleryEnd,5.45,galleryEnd+.55);
      lintels.push(rect(1.69,galleryEnd,3.89,galleryEnd+.55));
    }
    for(const s of [p-3.45,p,p+3.45]) {
      window(-12,s,'W',1.76);if(north||upper||s!==p)window(6,s,'E',1.58);
    }
    // No low openings against the stair string.
    for(const e of [-9.54,-6.18,-2.82,.54,3.9]) {
      if(upper||e< -7||e>3.7)window(e,pavilionEnd,'S',1.55);
      if(e<0||upper)window(e,galleryEnd,'N',1.55);
    }
    wall(-.16,galleryEnd+.55,.16,p-2.75);wall(-.16,p-.25,.16,inner);
    lintels.push(rect(-.16,p-2.75,.16,p-.25));
    for(const t of [inner,outer]) wall(head,t-.065,foot,t+.065);
    if(upper) wall(foot,inner,foot+.11,outer);
    else wall(head-.11,inner,head,outer);
    label(-3.12,p-1.5,upper?(north?'Connoisseur’s cabinet':'Porcelain cabinet'):(north?'Garden music room':'Summer drawing room'));
    label(2.78,p-1,'Pavilion stair hall');
    add(3.27,p+1.18,'W',1.72,.69,'desk',north?0x365648:0x78362c);
    add(2.34,p+1.18,'E',.54,.54,'chair');
    add(2.76,p-1.9,'S',0,0,'lamp');
    add(-5.9,p-.4,'S',0,0,'lamp');
    add(-5.8,p-.3,'S',8.2,6.4,'rug',north?0x425b63:0x954e42);
    add(-.74,p+1.3,'W',.89,.86,'stove',0xb6c6bc);
    add(-.23,p-3.92,'W',1.75,.08,'picture');
    add(4.78,p-3.75,'W',1.28,.48,'bench',north?0x516965:0x8e4c45);
    add(.27,p-3.93,'E',1.12,.07,'mirror');
    if(north||upper)add(-3.15,p-5.07,'S',.66,.52,'console',north?0x44645b:0x9b6455);
    if(upper) {
      for(const e of [-7.89,-4.54,-1.44]) {
        add(e,p-5.08,'S',1.36,.55,north?'books':'china');
        add(e,p+5.04,'N',1.34,.56,north?'books':'china');
      }
      add(-5.9,p-.25,'S',2.9,1.24,north?'study':'case');
      add(-10.1,p-4.65,'E',1.04,.48,'console',north?0x44645b:0x9b6455);
      for(const s of [p-1.54,p+1.04])add(-5.9,s,s<p?'S':'N',.61,.63,'chair');
    } else if(north) {
      add(-6.2,p-4.21,'S',2.02,1.73,'piano');
      add(-6.2,p-2.82,'N',.82,.46,'stool',0x5d2825);
      for(const e of [-7.6,-6.15,-4.7]) for(const s of [p+.1,p+1.6])add(e,s,'N',.57,.59,'chair',0x39534d);
      add(-5.8,p+5.05,'N',2.4,.62,'chest');
      add(-3.05,p+4.78,'N',.86,.56,'musicstand');
    } else {
      for(const s of [p-2.88,p+2.04])add(-5.5,s,s<p?'S':'N',2.72,.92,'sofa',0x6e8471);
      add(-5.5,p-.4,'S',1.67,.86,'tea');
      add(-5.8,p+5,'N',2.55,.68,'china');
      add(-3.62,p-4.88,'S',.79,.8,'flowers');
      add(-7.9,p+4.84,'N',.94,.56,'console',0x9b6455);
    }
    for(const s of [p-1.78,p+1.72])add(-9.65,s,'E',.78,.82,'chair',north?0x425551:0xb68459);
    add(-9.65,p,'E',.91,.8,'tea');
  }
  return {walls,labels,steps,floors,furniture,items,windows,lintels,lights};
}
const plans=[schedule(false),schedule(true)];
export const e2Plan=upper=>plans[upper?1:0];
export function e2Inside(x,z) {
  const s=Math.abs(x),e=-11-z;
  return s>=galleryStart && s<=galleryEnd && e>=.29 && e<=5.29 || s>=galleryEnd && s<=pavilionEnd && e>=-12 && e<=6;
}
export function e2Stair(x,z) {
  const s=Math.abs(x),e=-11-z;
  if(s<inner || s>outer || e<head || e>foot) return null;
  return storey*(foot-e)/(foot-head);
}
export function e2Height(x,z,upper=false) {
  const e=-11-z,s=Math.abs(x);
  if(!e2Inside(x,z) || (upper&&s<galleryEnd)) return null;
  if(s<galleryStart+.24 && Math.abs(e-2.79)>.57) return null;
  const plan=e2Plan(upper),stair=e2Stair(x,z);
  for(const rects of [plan.walls,plan.furniture]) for(const [a,b,c,d] of rects) {
    if(e<a-.23 || e>c+.23 || x<b-.23 || x>d+.23) continue;
    if(stair!==null && (a===foot||c===head)) continue;
    if(Math.hypot(Math.max(a-e,0,e-c),Math.max(b-x,0,x-d))<.23)return null;
  }
  return stair??(upper?storey:0);
}
export function e2Room(x,z,upper=false) {
  if(!e2Inside(x,z)) return null;
  const s=Math.abs(x), e=-11-z;
  if(upper && s<galleryEnd)return null;
  const index=(x<0?0:upper?2:3)+(upper?0:1);
  return e2Plan(upper).labels[index+(s<galleryEnd?-1:e>=0 || e2Stair(x,z)!==null?1:0)];
}

// Keep planted crowns clear of the glazing as well as the masonry.
// Called only when the estate planting is laid out.
export function wingPlantingClear(x,z,r=0) {
  const s=Math.abs(x);
  if(s<35-r || s>pavilionEnd+r+2 || z< -64-r || z>27+r)return true;
  const clear=(l,n,h,f)=>Math.hypot(Math.max(l-s,0,s-h),Math.max(n-z,0,z-f))>r+1.2;
  return loggiaPlantingClear(x,z,r) &&
    clear(galleryStart,-16.29,galleryEnd,-11.29) &&
    clear(galleryEnd,-17,pavilionEnd,1);
}
