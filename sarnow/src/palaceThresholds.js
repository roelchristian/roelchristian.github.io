import {courtGround,courtWell,courtDoors} from './courtPlan.js';
// The service wing and palace share a single floor level above
// the lake. Keep the garden landing fixed and extend the flight towards it.
const extraSteps=6;
export const riser=.16, palaceLift=extraSteps*riser, palaceFloor=22+palaceLift;
export const westTop=14, westGoing=.375, westSteps=8+extraSteps;
export const westFoot=westTop+westSteps*westGoing;

// Plate XXXI, metres east and south of the centre of the cross passage.
// The moulded fronts stand proud of the survey walls at the two halls
// and the end of the south range. Both entrances and returns use these
// same planes, including when a visit is resumed halfway through a door.
export const outerDoors=[
  [13,0,'E',2.52], [-12,0,'W',2.54], [11.3,-62,'N',1.42],
  [25.5,62,'S',1.7], [2.79,62,'S',1.64], [49,55.14,'E',1.46], [2.79,-62,'N',1.64]
];
// The short upper returns open off the stair landings, clear of both suites.
export const upperGalleryDoors=[[11.65,-62,'N',1.42],[11.65,62,'S',1.42]];
// Keep the 4 m connection inside the old rooms. The outer gallery
// is exposed for only 24 m between the new return and the pavilion.
export const outerGalleryStart=66;
export const galleryStart=62, galleryLength=28, galleryEnd=galleryStart+galleryLength;
export const pavilionWidth=22, pavilionWest=-50, pavilionEast=6;
export const pavilionAxis=galleryEnd+pavilionWidth/2, pavilionEnd=galleryEnd+pavilionWidth;
export const serviceAxis=galleryEnd+2;
export const galleryWest=-4, galleryEast=6, gardenAxis=(galleryStart+galleryEnd)/2;
// The two salon doors open into closed stone balconies. Coordinates
// describe the rail centre lines, measured from the gallery axis.
export const salonTerrace={back:-2,front:-.45,half:2.1};
export function onSalonTerrace(x,z){
  const {back,front,half}=salonTerrace;
  return z>=back && z<front-.52 && Math.abs(Math.abs(x)-gardenAxis)<half-.52;
}
export const galleryOpening=(s,e,upper)=>s>=60.85 && s<=62 &&
  Math.abs(e-(upper?11.65:2.79))<(upper?.46:.53);
const normals={E:[0,-1,0],S:[1,0,Math.PI/2],W:[0,1,Math.PI],N:[-1,0,-Math.PI/2]};
export const portals=[...outerDoors,[pavilionEast,serviceAxis,'E',1.8],
  [-9,-gardenAxis,'W',2],[-9,gardenAxis,'W',2],
  [pavilionWest,-pavilionAxis,'W',2.4],[pavilionWest,pavilionAxis,'W',2.4]].map(([e,s,side,width])=>{
  const [dx,dz,angle]=normals[side], court=s===0 && side==='E', terrace=s===0 && side==='W',garden=side==='W' && !terrace;
  const iz=-11-e, z=court?-44.5:terrace?2.5:e===49?-77:iz;
  const x=Math.abs(s)===62?Math.sign(s)*outerGalleryStart:s;
  return {palace:true,court,terrace,garden,x,z,ix:x,iz:z,angle,width,dx,dz,wing:Math.abs(s)===62 && e===2.79,
    // Include the lining, skirting and the visitor's clearance inside.
    depth:court?1.6:1.09};
});

for(const door of courtDoors) portals.push({...door,palace:true,inner:true,
  ix:door.x,iz:door.z,dx:0,angle:door.dz>0?Math.PI:0,depth:1.09});

// The entrance sweep is measured to the centre of the wheel tracks.
export const courtOval={z:-78.5,rx:40,rz:26,width:6.4};
export const courtGateZ=-118.5;
// Both maps and the planted avenue share the same survey. The outer files
// continue one station beyond the inner files towards the court.
export const courtYewCentres=[23,32,41], courtLimeRows=[14,23];
export const courtLimeDistances=Array.from({length:18},(_,i)=>45+8*i);
const generations={
  V:['veteran',23,27], M:['mature',19,24], Y:['young',13,17], N:['new',6,9]
};
export const courtLimes=[
  [-14,'MMVMMYMVMMVMYVMMMV'],[-23,'MYMVMMNMMVMVMMYVMMV'],
  [ 14,'VMYMMVMMYMVMVMMYMV'],[ 23,'YMVMMNMVMYMVMMNMYMV']
].flatMap(([x,file])=>Array.from(file,(key,i)=>{
  const [age,min,max]=generations[key],z=courtGateZ-courtLimeDistances.at(-1)+8*(file.length-1-i);
  const h=min+(max-min)*(.5+.49*Math.sin(x*17.41+z*8.06));
  return {x,z,h,age};
}));
export const courtLawn={rx:33,rz:19,kerb:.26};
// The gallery doors still require hinged leaves and linings, but no
// longer cross the indoor/outdoor boundary.
export const thresholds=portals.filter(p=>!p.wing);
export const court=thresholds[0], apronDepth=3.39;
export const courtRiser=.14, courtGoing=.43, courtDrop=2*courtRiser;
// The upper edge is 12 cm in front of the column bases. The remaining
// flags are at carriage level so the ascent belongs to the doorway.
export const courtLanding=1.45, stepFoot=courtLanding+courtGoing;
export const courtFoot=apronDepth+2*courtGoing;
export const courtGrade=palaceFloor-courtDrop;

export function openingAt(x,z) {
  if(Math.abs(x)>pavilionAxis+1.4 || z>40 || z< -77.4) return null;
  for(const site of thresholds) {
    const a=x-site.x,b=z-site.z;
    // Leave room for the folded leaves, including on oblique approaches.
    if(Math.abs(a*site.dz-b*site.dx)>site.width/2-.29) continue;
    const d=a*site.dx+b*site.dz;
    if(d>=-site.depth && d<.39) return site;
  }
  return null;
}

// Let the rider alight before the horse's head reaches the columns or the
// masonry. Turning under the portico must never put the visitor in the saddle.
export function palaceOnFoot(x,z) {
  if(courtGround(x,z) || Math.abs(Math.abs(x)-courtWell.gate)<2.3 && z< -42 && z> -45) return true;
  if(Math.abs(x)>pavilionAxis+2 || z>42 || z< -80) return false;
  for(const site of thresholds) {
    const a=x-site.x,b=z-site.z,d=a*site.dx+b*site.dz;
    if(d>=0 && d<(site.court?courtFoot+1.56:2.15) &&
       Math.abs(a*site.dz-b*site.dx)<(site.court?3.18:site.width/2+.7)) return true;
  }
  return false;
}

// Permanent obstacles on the east front, also present before the first mesh
// is built. Keep the evergreen panels out of the seasonal tub/trunk index.
export function courtScreenBlocked(x,z) {
  const d=z-courtGateZ;
  if(d< -2.36 || d>4.42) {
    const a=Math.abs(x)-23;
    if(a<-.25 || a>3.38) return false;
    if(Math.abs(a-1.5)<.6 && Math.min(Math.abs(d+73),Math.abs(d+145))<1.4) return true;
    if(Math.abs(a-2.52)<.52 && Math.abs(d+145)<1.74) return true;
    const radius=a*a+(d+73)**2;
    return radius>2.25**2 && radius<3.36**2;
  }
  const u=Math.abs(x);
  if(d< -.69) for(const centre of courtYewCentres)
    if(Math.abs(u-centre)<2.25) return true;
  if(Math.abs(d)<1.08 && Math.abs(u-5.15)<1.08) return true;
  const wicket=Math.abs(u-16);
  if(Math.abs(d)<.59 && Math.abs(wicket-1.7)<.59) return true;
  return d>-.3 && (Math.abs(u-4.15)<.3 || (d<1.62 && Math.abs(wicket-1.34)<.3));
}
