// Scheme II. Survey coordinates are metres east and south of the cross
// passage. The two galleries and both sets of apartments share its datum.
import {loggiaPlantingClear} from './loggiaPlan.js';
import {storey} from './palaceStairs.js';
import {outerGalleryStart,galleryStart,galleryLength,galleryEnd,pavilionAxis,pavilionEnd,pavilionWidth,
  pavilionWest,pavilionEast,serviceAxis,galleryWest,galleryEast,gardenAxis} from './palaceThresholds.js';
export {galleryEnd,pavilionAxis,pavilionEnd};
export const returnEnd=galleryStart+4,returnEast=13.05,upperEntry=11.65;
export const setback=.38, upperWest=galleryWest+setback, upperEast=galleryEast-setback;
export const galleryBays=Math.round(galleryLength/4);
const bay=galleryLength/galleryBays;
export const flight={foot:3.7,head:-5.9,inner:pavilionEnd-4,outer:pavilionEnd-1.9,n:32};
const {foot,head,inner,outer}=flight;
const bypass=inner-.25;
// House chapel, south pavilion. The joiner measures west (b) from the
// cross passage. Convert to the east-positive plan only at its boundary.
export const chapelFittings={
  pewX:[92.59,96.82],pewB:[41.63,43.15,46.94],
  desks:[92.21,93.25,96.16,97.2],rails:[[91.35,93.94],[95.47,98.06]]
};
// Walkable altar treads, distinct from the inter-storey flights that
// routing must exclude from each level's flat walking mask.
export const chapelSteps=[[-37.42,92.6,-34.67,96.81],[-37.10,92.76,-34.75,96.65]];
const sanctuaryWall=-34.5;
const loggiaPassage=[-38,101,'88a','Loggia passage'];
export const suiteDepth=10;
export const salonWest=-9,salonLeft=gardenAxis-6,salonRight=gardenAxis+6;
function schedule(upper) {
  const walls=[],labels=[],steps=[],floors=[],furniture=[],items=[],windows=[],lintels=[],lights=[];
  for(const sign of [-1,1]) {
    const north=sign<0;
    const rect=(l,t,r,b)=>[l,north?-b:t,r,north?-t:b];
    const wall=(...a)=>walls.push(rect(...a));
    const label=(e,s,name)=>labels.push([e,s*sign,String(78+labels.length),name]);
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

    const westWall=upper?upperWest:galleryWest,eastWall=upper?upperEast:galleryEast;
    floors.push(rect(westWall,galleryStart,eastWall,galleryEnd));
    const salon=salonWest+(upper?setback:0);
    floors.push(rect(salon,salonLeft,westWall,salonRight));
    wall(westWall,galleryStart,westWall+.44,salonLeft);
    wall(westWall,salonRight,westWall+.44,galleryEnd);
    wall(salon+.44,salonLeft,westWall+.44,salonLeft+.44);
    wall(salon+.44,salonRight-.44,westWall+.44,salonRight);
    if(upper)wall(salon,salonLeft,salon+.44,salonRight);
    else {
      wall(salon,salonLeft,salon+.44,gardenAxis-1);
      wall(salon,gardenAxis+1,salon+.44,salonRight);
      lintels.push(rect(salon,gardenAxis-1,salon+.44,gardenAxis+1));
    }
    wall(eastWall-.44,upper?returnEnd-.44:galleryStart,eastWall,galleryEnd);
    // The upper gallery turns around the private rooms to the back
    // stair landing. A short bridge keeps the ground walk underneath.
    if(upper) {
      floors.push(rect(eastWall,galleryStart,returnEast,returnEnd));
      wall(eastWall,returnEnd-.44,returnEast,returnEnd);
      wall(returnEast-.44,galleryStart,returnEast,returnEnd-.44);
      window(8.82,returnEnd,'S',1.71);
      window(returnEast,galleryStart+2,'E',1.61);
    }
    for(let i=0;i<galleryBays;i++) {
      const s=galleryStart+(i+.5)*bay;
      if(upper || s!==gardenAxis)window(s>salonLeft && s<salonRight?salon:westWall,s,'W',upper?1.85:2.42);
      if(!upper||i>0)window(eastWall,s,'E',upper?1.85:2.42);
    }
    label(2.79,(galleryStart+galleryEnd)/2,upper?(north?'Print gallery':'Promenade gallery'):
      (north?'Sculpture gallery':'Flower gallery'));
    const fabric=north?0x41645f:0x934e46;
    // Leave the first pier free at the old house. Seat the two
    // recesses against their blind returns, facing across the bay.
    for(let i=2;i<galleryBays;i++) {
      const s=galleryStart+i*bay;
      if(i%2===0) {
        if(upper)add(eastWall-.50,s,'W',1.33,.08,'picture',
          north?['palace','estate','world'][i/2-1]:undefined);
        else add(.32,s,'E',.69,.69,north?'bust':'flowers');
        add(2.79,s,'S',0,0,'lamp');
      } else add(eastWall-.93,s,'W',1.16,.56,'bench',fabric);
    }
    for(const left of [true,false]) {
      const edge=left?salonLeft:salonRight,dir=left?1:-1,face=left?'S':'N';
      const centre=(salon+westWall)/2;
      add(centre,edge+dir*.50,face,1.86,.08,upper&&!north?'mirror':'picture',
        upper?(left?'estate':'palace'):north?(left?0x50675e:0x536178):(left?0x965745:0x706344));
      add(centre,edge+dir*.88,face,1.76,.62,'bench',fabric);
      if(upper) {
        add(centre,edge+dir*1.98,face,2.84,2.62,'rug',fabric);
        add(centre,edge+dir*2.47,face,north?1.84:1.22,.88,north?'study':'tea');
      } else add(westWall+.10,edge+dir*1.12,face,.69,.69,north?'bust':'flowers');
    }
    const p=pavilionAxis,d=suiteDepth,west=pavilionWest,east=pavilionEast;
    floors.push(rect(west,galleryEnd,east,pavilionEnd));
    steps.push(rect(head,inner,foot,outer));
    wall(west,galleryEnd,west+.55,p-1.2);
    wall(west,p+1.2,west+.55,pavilionEnd);
    lintels.push(rect(west,p-1.2,west+.55,p+1.2));
    if(north||upper) wall(east-.55,galleryEnd,east,pavilionEnd);
    else {
      wall(east-.55,galleryEnd,east,serviceAxis-.9);wall(east-.55,serviceAxis+.9,east,pavilionEnd);
      lintels.push(rect(east-.55,serviceAxis-.9,east,serviceAxis+.9));
    }
    wall(west+.55,pavilionEnd-.55,east-.55,pavilionEnd);
    wall(west+.55,galleryEnd,1.69,galleryEnd+.55);wall(3.89,galleryEnd,east-.55,galleryEnd+.55);
    lintels.push(rect(1.69,galleryEnd,3.89,galleryEnd+.55));
    for(let i=-2;i<=2;i++) {
      const s=p+i*pavilionWidth/5;
      if(i!==0)window(west,s,'W',1.76);
      if(north||upper||Math.abs(s-serviceAxis)>1.88)window(east,s,'E',1.58);
    }
    // Keep the composition of the two long returns clear of party
    // walls and stair strings. The east door replaces the last bay.
    for(let j=0;j<3;j++)for(const fraction of [.22,.5,.78]) {
      const e=-d*(j+fraction);
      if(e<head-1)window(e,pavilionEnd,'S',1.55);
      if(e<galleryWest-1.1)window(e,galleryEnd,'N',1.55);
    }
    window(2.79,pavilionEnd,'S',1.55);
    // The new wall continues the rhythm of the five bays on the lake front.
    for(let i=0;i<5;i++){
      const e=west+2+4*i;
      window(e,pavilionEnd,'S',1.76);
      window(e,galleryEnd,'N',1.76);
    }
    // Three paired doorways give a view from the stair hall to the
    // water. A lateral passage beside the flight serves the last rooms
    // without crossing the musicians' space or the tea tables.
    for(const e of [0,-d,-2*d]) {
      wall(e-.16,galleryEnd+.55,e+.16,p-1.2);
      wall(e-.16,p+1.2,e+.16,bypass);
      lintels.push(rect(e-.16,p-1.2,e+.16,p+1.2));
      if(e===-2*d) {
        wall(e-.16,bypass,e+.16,p+7.1);
        wall(e-.16,p+9,e+.16,pavilionEnd-.55);
        lintels.push(rect(e-.16,p+7.1,e+.16,p+9));
      }
    }
    const sideDoor=(a,b)=>lintels.push(rect(a,bypass-.15,b,bypass+.15));
    const passage=(a,b)=>wall(a,bypass-.15,b,bypass+.15);
    passage(-2*d,-1.6*d-.9); sideDoor(-1.6*d-.9,-1.6*d+.9);
    passage(-1.6*d+.9,-.8*d-.9); sideDoor(-.8*d-.9,-.8*d+.9);
    passage(-.8*d+.9,0);
    for(const t of [inner,outer]) wall(head,t-.065,foot,t+.065);
    if(upper) wall(foot,inner,foot+.11,outer);
    else wall(head-.11,inner,head,outer);

    // The lake extension keeps a straight, unobstructed passage to the loggia.
    if(!north&&!upper){
      for(const side of [99,103]){
        let start=-49.45;
        for(const door of side===99?[-45,-32]:[-41]){
          wall(start,side-.14,door-.9,side+.14);
          lintels.push(rect(door-.9,side-.14,door+.9,side+.14));
          start=door+.9;
        }
        wall(start,side-.14,-30.14,side+.14);
      }
      // Close both rooms towards the tea room, preserving the gallery.
      wall(-30.14,90.55,-29.86,99.14);
      wall(-30.14,102.86,-29.86,pavilionEnd-.55);
      // A full bay of light at the altar. The sacristy door clears the
      // right end of the reredos and the credence table.
      const a=sanctuaryWall-.14,b=sanctuaryWall+.14;
      wall(a,90.55,b,97.2);
      lintels.push(rect(a,97.2,b,98.5));
      wall(a,98.5,b,98.86);

      // Dedicated chapel joinery is drawn separately from suite items.
      const fit=(l,t,r,u)=>furniture.push(rect(-u,l,-t,r));
      fit(92.845,34.64,96.565,35);
      fit(93.085,34.955,96.325,36.005);
      fit(98.19,37.01,98.73,38.13);
      const {rails,desks,pewX,pewB}=chapelFittings;
      for(const [l,r] of rails)fit(l-.085,38.26,r+.085,38.44);
      for(const x of desks)fit(x-.395,39.605,x+.395,40.29);
      for(const x of pewX)for(const v of pewB)fit(x-1.125,v-.63,x+1.125,v+.29);
      fit(91.55,30.22,94.65,31.02);
      fit(94.90,30.29,97.70,30.95);
      fit(90.88,33.75,91.42,34.29);
      lights.push([-39,94.705],[-44,94.705]);
      add(-47,108,'E',1.8,2.2,'bed',0x616a51);
      add(-33,110.65,'N',2.4,.93,'desk',fabric);
      add(-38,110.9,'N',2.6,.83,'books');
    }
    if(upper&&!north){
      wall(-49.45,98.86,-43.9,99.14);
      wall(-42.1,98.86,-36,99.14);
      wall(-36.14,90.55,-35.86,99.14);
      lintels.push(rect(-43.9,98.86,-42.1,99.14));
      add(-39,91.24,'S',2.35,.75,'press');
      add(-46,91.56,'S',2.72,.7,'books');
      add(-46,96.4,'N',1.55,.85,'desk',fabric);
      add(-46,95.3,'S',.6,.6,'chair',fabric);
    }
    label(2.79,p-2,'Pavilion stair hall');
    label(-.36*d,p,upper?(north?'Collector’s anteroom':'China anteroom'):(north?'Music anteroom':'Summer anteroom'));
    label(-1.26*d,p,upper?(north?'Connoisseur’s cabinet':'Porcelain cabinet'):(north?'Garden music room':'Summer drawing room'));
    label(-2.34*d,p,upper?(north?'North lake bedroom':'South lake bedroom'):(north?'Lake recital room':'Lake tea room'));
    add(4.93,p+1.6,'W',1.72,.69,'desk',fabric);
    add(4.04,p+1.6,'E',.54,.54,'chair',fabric);
    add(2.79,p,'S',0,0,'lamp');
    add(4.78,p-3.75,'W',1.28,.48,'bench',fabric);
    add(.27,p-4.8,'E',1.12,.07,'mirror');
    add(-.25*d,p-9.67,'S',.86,.52,'console',fabric);
    add(.7,p-4.8,'E',2.14,.7,'sofa',fabric);
    for(let j=0;j<3;j++) {
      const m=-(j+.5)*d;
      add(m,p-1.7,'S',0,0,'lamp');
      add(m,p-1.7,'S',8.2,9.1,'rug',j===1?0x986543:fabric);
      add(-j*d-.76,p+4.56,'W',.89,.86,'stove',north?0xb6c6bc:0xd0c4ab);
      add(-j*d-.23,p-4.8,'W',1.9,.08,j===1?'mirror':'picture');
    }
    add(-.5*d,p-7.3,'S',2.44,.96,'sofa',fabric);
    add(-.5*d,p-5.45,'N',1.41,.75,'tea');
    add(-.5*d,p+4.97,'N',2.3,.59,upper?(north?'books':'china'):'chest');
    add(-d+.74,p-3.9,'E',1.92,.77,'bench',fabric);
    if(upper) {
      for(const e of [-d-.57,-2*d+.57]) for(const s of [p-6.9,p-3,p+3])
        add(e,s,e>-1.5*d?'W':'E',1.92,.55,north?'books':'china');
      add(-1.5*d,p-4.5,'S',2.9,1.24,north?'study':'case');
      for(const s of [p-5.8,p-3.2])add(-1.5*d,s,s<p-4.5?'S':'N',.61,.63,'chair',fabric);
    } else if(north) {
      add(-1.5*d,p-7.44,'S',2.02,1.73,'piano');
      add(-1.5*d,p-6.05,'N',.82,.46,'stool',0x5d2825);
      for(const e of [-1.36*d,-1.5*d,-1.64*d])for(const s of [p-4.7,p-3.2])add(e,s,'N',.57,.59,'chair',fabric);
      add(-1.77*d,p-5.8,'N',.86,.56,'musicstand');
      add(-1.3*d,p+5.08,'N',2.4,.62,'chest');
    } else {
      for(const s of [p-6.4,p-2.4])add(-1.5*d,s,s<p-4?'S':'N',2.72,.92,'sofa',0x6e8471);
      add(-1.5*d,p-4.4,'S',1.67,.86,'tea');
      add(-1.3*d,p+5,'N',2.55,.68,'china');
      add(-1.7*d,p-8.7,'N',.94,.56,'console',fabric);
      add(-1.21*d,p-7.4,'S',.79,.8,'flowers');
    }
    const lake=-2.5*d;
    if(upper) {
      add(-2*d-1.32,p-6,'W',1.83,2.29,'bed',fabric);
      add(-2*d-.65,p-4.27,'W',.83,.67,'table',0x795239);
      add(-2*d-.65,p-7.73,'W',.83,.67,'table',0x795239);
      add(-2*d-.6,p+2.4,'W',1.79,.72,'press');
      add(-2*d-.63,p-2.36,'W',1.18,.64,'wash');
      add(lake-1.3,p-5.7,'W',1.89,.83,'desk',fabric);
      add(lake-2.2,p-5.7,'E',.7,.72,'chair',fabric);
      add(lake,p+5.7,'W',2.69,.95,'sofa',north?0x41645f:0x415773);
    } else if(north) {
      add(lake,p-6.65,'S',2.02,1.73,'piano');
      add(lake,p-5.28,'N',.82,.46,'stool',0x5d2825);
      for(const e of [lake-1.6,lake,lake+1.6])for(const s of [p-3.9,p-2.4,p+2.4])add(e,s,'N',.63,.65,'chair',fabric);
    } else {
      add(-2*d-.57,p-5.7,'W',2.55,.68,'china');
      add(lake,p-5.7,'S',2.68,.95,'sofa',fabric);
      add(lake,p-3.74,'S',1.61,.86,'tea');
      for(const e of [lake-1.5,lake+1.5])add(e,p-3.2,e<lake?'E':'W',.7,.71,'chair',fabric);
    }
    // A second conversation group looks obliquely along the shore.
    for(const s of [p+4.1,p+7.3])add(lake-1.72,s,'W',.78,.82,'chair',north?0x425551:0xb68459);
    add(lake-1.72,p+5.7,'E',.91,.8,'tea');
  }
  if(!upper)labels.push([-45,94.705,'88','House chapel'],[-33.4,94.705,'89','Sacristy'],[-41,106,'90','Chaplain’s rooms']);
  if(upper)labels.push([-43,95,'91','Old store above the chapel']);
  // Scheme I carries both main passages to the exterior wall at 66 m.
  for(const list of [walls,floors,lintels])for(let i=list.length-1;i>=0;i--){
    const r=list[i];
    if(r[1]>=0)r[1]=Math.max(outerGalleryStart,r[1]);
    else r[3]=Math.min(-outerGalleryStart,r[3]);
    if(r[1]>=r[3])list.splice(i,1);
  }
  for(const list of [windows,items,furniture,lights])for(let i=list.length-1;i>=0;i--)
    if(Math.abs(list[i][1])<outerGalleryStart)list.splice(i,1);
  return {walls,labels,steps,floors,furniture,items,windows,lintels,lights};
}
const plans=[schedule(false),schedule(true)];
export const e2Plan=upper=>plans[upper?1:0];
export function e2Inside(x,z,upper=false) {
  const s=Math.abs(x),e=-11-z;
  return upper && s>=galleryStart && s<=returnEnd && e>upperEast && e<=returnEast ||
    s>=galleryStart && s<=galleryEnd && e>=(upper?upperWest:galleryWest)-1e-9 && e<=(upper?upperEast:galleryEast) ||
    s>=salonLeft && s<=salonRight && e>=salonWest+(upper?setback:0) && e<=(upper?upperWest:galleryWest) ||
    s>=galleryEnd && s<=pavilionEnd && e>=pavilionWest && e<=pavilionEast;
}
export function e2Stair(x,z) {
  const s=Math.abs(x),e=-11-z;
  if(s<inner || s>outer || e<head || e>foot) return null;
  return storey*(foot-e)/(foot-head);
}
export function e2Height(x,z,upper=false) {
  const e=-11-z,s=Math.abs(x);
  if(!e2Inside(x,z,upper)) return null;
  if(s<galleryStart+.24 && (upper?Math.abs(e-upperEntry)>.47:Math.abs(e-2.79)>.57)) return null;
  const plan=e2Plan(upper),stair=e2Stair(x,z);
  for(const rects of [plan.walls,plan.furniture]) for(const [a,b,c,d] of rects) {
    if(e<a-.23 || e>c+.23 || x<b-.23 || x>d+.23) continue;
    if(stair!==null && (a===foot||c===head)) continue;
    if(Math.hypot(Math.max(a-e,0,e-c),Math.max(b-x,0,x-d))<.23)return null;
  }
  if(!upper && x>92 && x<97 && e< -34 && e> -38) {
    let rise=0;
    for(const [l,t,r,b] of chapelSteps)if(e>=l && e<=r && x>=t && x<=b)rise+=.14;
    return rise;
  }
  return stair??(upper?storey:0);
}
export function e2Room(x,z,upper=false) {
  if(!e2Inside(x,z,upper)) return null;
  const s=Math.abs(x),e=-11-z;
  const labels=e2Plan(upper).labels,base=x<0?0:5;
  if(upper&&x>90&&x<99&&e<-36)return labels.at(-1);
  if(!upper&&x>0&&e< -30){
    if(s<99)return labels[e<sanctuaryWall?10:11];
    if(s>103)return labels[12];
    return loggiaPassage;
  }
  const room=s<galleryEnd?0:e>=0 || (s>=bypass && e>=-2*suiteDepth)?1:
    e>=-suiteDepth?2:e>=-2*suiteDepth?3:4;
  return labels[base+room];
}
export function wingPlantingClear(x,z,r=0) {
  const s=Math.abs(x);
  if(s<35-r || s>150+r || z< -64-r || z>86+r)return true;
  const clear=(l,n,h,f)=>Math.hypot(Math.max(l-s,0,s-h),Math.max(n-z,0,z-f))>r+1.2;
  return loggiaPlantingClear(x,z,r) &&
    clear(galleryStart,-11-galleryEast,galleryEnd,-11-galleryWest) &&
    clear(salonLeft,-11-galleryWest,salonRight,-11-salonWest) &&
    clear(galleryStart,-11-returnEast,returnEnd,-11-galleryEast) &&
    clear(galleryEnd,-11-pavilionEast,pavilionEnd,-11-pavilionWest);
}
