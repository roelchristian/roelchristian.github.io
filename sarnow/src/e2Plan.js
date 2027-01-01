import {northSuite} from './northSuite.js';
import {southSuite} from './southSuite.js';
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

// House chapel, south pavilion. The joiner measures west (b) from the
// cross passage. Convert to the east-positive plan only at its boundary.
// Open to the nave below. The last 3.45 m of the west end carry the tribune.
export const chapelVoid=[-46,90.55,-30.14,98.86];
export const chapelFittings={
  pewX:[92.59,96.82],pewB:[37.13,38.65,40.17,41.69,43.21,46.94],
  desks:[92.21,93.25,96.16,97.2],rails:[[91.35,93.94],[95.47,98.06]]
};
// Walkable altar treads, distinct from the inter-storey flights that
// routing must exclude from each level's flat walking mask.
export const chapelSteps=[[-32.92,92.6,-30.17,96.81],[-32.60,92.76,-30.25,96.65]];

export const suiteDepth=10;
export const salonWest=-9,salonLeft=gardenAxis-6,salonRight=gardenAxis+6;
function schedule(upper) {
  const zones=[],walls=[],labels=[],steps=[],floors=[],furniture=[],items=[],windows=[],lintels=[],lights=[];
  for(const sign of [-1,1]) {
    const north=sign<0;
    const rect=(l,t,r,b)=>[l,north?-b:t,r,north?-t:b];
    const wall=(...a)=>walls.push(rect(...a));
    const door=(...a)=>lintels.push(rect(...a));
    function room(id,name,e,s,...bounds) {
      let label=labels.find(q=>q[2]===String(id));
      if(!label)labels.push(label=[e,s*sign,String(id),name]);
      zones.push({bounds:rect(...bounds),label});
    }
    function add(e,s,face,w,d,kind,colour) {
      const along=face==='N'||face==='S',a=along?w/2:d/2,b=along?d/2:w/2;
      const turned=north&&along?(face==='N'?'S':'N'):face;
      items.push([e,sign*s,turned,w,d,kind,colour]);
      if(!['rug','Scarpet','picture','mirror','lamp'].includes(kind)) furniture.push(rect(e-a,s-b,e+a,s+b));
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
    const galleryId=north?'78':'83';
    room(galleryId,upper?(north?'Print gallery':'Promenade gallery'):
      (north?'Sculpture gallery':'Flower gallery'),2.79,gardenAxis,westWall,66,eastWall,90);
    room(upper?galleryId:north?'N99':'S99',north?'North garden vestibule':'South garden vestibule',
      -6.4,gardenAxis,salon,salonLeft,westWall,salonRight);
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
    if(!upper){
      add(-6.25,72.96,'S',1.55,1.42,north?'basin':'roses');
      add(-4.84,79.34,'E',.78,.78,north?'urn':'citrus');
      add(-7.58,79.26,'E',.79,.76,north?'herm':'stand');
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
    for(const t of [inner,outer]) wall(head,t-.065,foot,t+.065);
    if(upper) wall(foot,inner,foot+.11,outer);
    else wall(head-.11,inner,head,outer);
    const fit=(l,t,r,u)=>furniture.push(rect(-u,l,-t,r));
    (north?northSuite:southSuite)({upper,wall,door,add,room,rect,furniture,lights,fit,...chapelFittings});
  }
  labels.sort((a,b)=>(Number(a[2])||999)-(Number(b[2])||999));
  // Scheme I carries both main passages to the exterior wall at 66 m.
  for(const list of [walls,floors,lintels])for(let i=list.length-1;i>=0;i--){
    const r=list[i];
    if(r[1]>=0)r[1]=Math.max(outerGalleryStart,r[1]);
    else r[3]=Math.min(-outerGalleryStart,r[3]);
    if(r[1]>=r[3])list.splice(i,1);
  }
  for(const list of [windows,items,furniture,lights])for(let i=list.length-1;i>=0;i--)
    if(Math.abs(list[i][1])<outerGalleryStart)list.splice(i,1);
  return {voids:upper?[chapelVoid]:[],zones,walls,labels,steps,floors,furniture,items,windows,lintels,lights};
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
// A four-metre grid bounds collision work independently of the chair count.
// Keep this derived index out of the serialised palace layout.
const buckets=plans.map(plan=>{
  const cells=new Map();
  for(const r of [...plan.voids,...plan.walls,...plan.furniture]){
    for(let i=Math.floor((r[0]-.23)/4);i<=Math.floor((r[2]+.23)/4);i++)
      for(let j=Math.floor((r[1]-.23)/4);j<=Math.floor((r[3]+.23)/4);j++){
        const k=i*64+j;
        if(!cells.has(k))cells.set(k,[]);
        cells.get(k).push(r);
      }
  }
  return cells;
});
export function e2Height(x,z,upper=false) {
  const e=-11-z,s=Math.abs(x);
  if(!e2Inside(x,z,upper)) return null;
  if(s<galleryStart+.24 && (upper?Math.abs(e-upperEntry)>.47:Math.abs(e-2.79)>.57)) return null;
  const stair=e2Stair(x,z),key=Math.floor(e/4)*64+Math.floor(x/4);
  for(const [a,b,c,d] of buckets[upper?1:0].get(key)??[]) {
    if(e<a-.23 || e>c+.23 || x<b-.23 || x>d+.23) continue;
    if(stair!==null && (a===foot||c===head)) continue;
    if(Math.hypot(Math.max(a-e,0,e-c),Math.max(b-x,0,x-d))<.23)return null;
  }
  if(!upper && x>92 && x<97 && e< -30 && e> -33) {
    let rise=0;
    for(const [l,t,r,b] of chapelSteps)if(e>=l && e<=r && x>=t && x<=b)rise+=.14;
    return rise;
  }
  return stair??(upper?storey:0);
}
export function e2Room(x,z,upper=false) {
  if(!e2Inside(x,z,upper)) return null;
  // The survey ends at the inner face of the lake wall. Continue the
  // adjoining room name through its reveal to the outside door plane.
  const s=Math.abs(x),e=Math.max(pavilionWest+.55,-11-z);
  const {labels,zones,voids}=e2Plan(upper);
  if(voids.some(([l,t,r,b])=>e>=l && e<=r && x>=t && x<=b))return null;
  for(const {bounds:[l,t,r,b],label} of zones)
    if(e>=l && e<=r && x>=t && x<=b)return label;
  return labels[(x<0?0:5)+(s<galleryEnd?0:1)];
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
