// The E2 garden apartments share the main house datum and the survey
// convention [east, south]. The east door of the south stair hall opens
// directly onto the covered kitchen walk.
import {storey} from './palaceStairs.js';

export const flight={foot:3.7,head:-5.9,inner:85,outer:87.1,n:32};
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
      floors.push(rect(.29,62,5.29,76));
      wall(.29,62,.73,76); wall(4.85,62,5.29,76);
      for(const s of [63.75,67.25,70.75,74.25]) {
        window(.29,s,'W',1.85);window(5.29,s,'E',1.85);
      }
      label(2.79,69,north?'Sculpture gallery':'Flower gallery');
      for(const s of [65.5,69,72.5]) {
        add(1.21,s,'E',.67,.69,north?'bust':'flowers');
        add(4.36,s,'W',1.16,.56,'bench',north?0x516965:0x8e4c45);
      }
      for(const s of [65.5,72.5]) add(2.79,s,'S',0,0,'lamp');
    }
    floors.push(rect(-12,76,6,88));
    steps.push(rect(head,inner,foot,outer));
    wall(-12,76,-11.45,88);if(north||upper) wall(5.45,76,6,88);
    else {
      wall(5.45,76,6,81.1);wall(5.45,82.9,6,88);
      lintels.push(rect(5.45,81.1,6,82.9));
    }
    wall(-11.45,87.45,5.45,88);
    if(upper) wall(-11.45,76,5.45,76.55);
    else {
      wall(-11.45,76,1.69,76.55);wall(3.89,76,5.45,76.55);
      lintels.push(rect(1.69,76,3.89,76.55));
    }
    for(const s of [78.55,82,85.45]) {
      window(-12,s,'W',1.76);if(north||upper||s!==82)window(6,s,'E',1.58);
    }
    // No low openings against the stair string.
    for(const e of [-9.54,-6.18,-2.82,.54,3.9]) {
      if(upper||e< -7||e>3.7)window(e,88,'S',1.55);
      if(e<0||upper)window(e,76,'N',1.55);
    }
    wall(-.16,76.55,.16,79.25);wall(-.16,81.75,.16,inner);
    lintels.push(rect(-.16,79.25,.16,81.75));
    for(const t of [inner,outer]) wall(head,t-.065,foot,t+.065);
    if(upper) wall(foot,inner,foot+.11,outer);
    else wall(head-.11,inner,head,outer);
    label(-3.12,80.5,upper?(north?'Connoisseur’s cabinet':'Porcelain cabinet'):(north?'Garden music room':'Summer drawing room'));
    label(2.78,81,'Pavilion stair hall');
    add(3.27,83.18,'W',1.72,.69,'desk',north?0x365648:0x78362c);
    add(2.34,83.18,'E',.54,.54,'chair');
    add(2.76,80.1,'S',0,0,'lamp');
    add(-5.9,81.6,'S',0,0,'lamp');
    add(-5.8,81.7,'S',8.2,6.4,'rug',north?0x425b63:0x954e42);
    add(-.74,83.3,'W',.89,.86,'stove',0xb6c6bc);
    add(-.23,78.08,'W',1.75,.08,'picture');
    if(upper) {
      for(const e of [-7.89,-4.54,-1.44]) {
        add(e,76.92,'S',1.36,.55,north?'books':'china');
        add(e,87.04,'N',1.34,.56,north?'books':'china');
      }
      add(-5.9,81.75,'S',2.9,1.24,north?'desk':'case');
      for(const s of [80.46,83.04])add(-5.9,s,s<82?'S':'N',.61,.63,'chair');
    } else if(north) {
      add(-6.2,77.79,'S',2.02,1.73,'piano');
      add(-6.2,79.18,'N',.82,.46,'stool',0x5d2825);
      for(const e of [-7.6,-6.15,-4.7]) for(const s of [82.1,83.6])add(e,s,'N',.57,.59,'chair',0x39534d);
      add(-5.8,87.05,'N',2.4,.62,'chest');
    } else {
      for(const s of [79.12,84.04])add(-5.5,s,s<82?'S':'N',2.72,.92,'sofa',0x6e8471);
      add(-5.5,81.6,'S',1.67,.86,'tea');
      add(-5.8,87,'N',2.55,.68,'china');
      add(-3.62,77.12,'S',.79,.8,'flowers');
    }
    for(const s of [80.22,83.72])add(-9.65,s,'E',.78,.82,'chair',north?0x425551:0xb68459);
    add(-9.65,82,'E',.91,.8,'tea');
  }
  return {walls,labels,steps,floors,furniture,items,windows,lintels,lights};
}
const plans=[schedule(false),schedule(true)];
export const e2Plan=upper=>plans[upper?1:0];
export function e2Inside(x,z) {
  const s=Math.abs(x),e=-11-z;
  return s>=62 && s<=76 && e>=.29 && e<=5.29 || s>=76 && s<=88 && e>=-12 && e<=6;
}
export function e2Stair(x,z) {
  const s=Math.abs(x),e=-11-z;
  if(s<inner || s>outer || e<head || e>foot) return null;
  return storey*(foot-e)/(foot-head);
}
export function e2Height(x,z,upper=false) {
  const e=-11-z,s=Math.abs(x);
  if(!e2Inside(x,z) || (upper&&s<76)) return null;
  if(s<62.24 && Math.abs(e-2.79)>.57) return null;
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
  if(upper && s<76)return null;
  const index=(x<0?0:upper?2:3)+(upper?0:1);
  return e2Plan(upper).labels[index+(s<76?-1:e>=0 || e2Stair(x,z)!==null?1:0)];
}
