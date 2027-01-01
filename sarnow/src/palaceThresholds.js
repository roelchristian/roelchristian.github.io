// The service wing and palace share a single floor level above
// the lake. Keep the garden landing fixed and extend the flight towards it.
const extraSteps=6;
export const riser=.16, palaceLift=extraSteps*riser, palaceFloor=22+palaceLift;
export const westTop=10.1, westGoing=.425, westSteps=8+extraSteps;
export const westFoot=westTop+westSteps*westGoing;

// Plate XXXI, metres east and south of the centre of the cross passage.
// The moulded fronts stand proud of the survey walls at the two halls
// and the end of the south range. Both entrances and returns use these
// same planes, including when a visit is resumed halfway through a door.
export const outerDoors=[
  [13,0,'E',2.52], [-12,0,'W',2.54], [11.3,-62,'N',1.42],
  [25.5,62,'S',1.7], [2.79,62,'S',1.64], [49,55.14,'E',1.46], [2.79,-62,'N',1.64]
];
// Each gallery spans four bays from the 62 m return, followed by a
// twelve-metre pavilion. The service door shares its centreline.
export const galleryStart=62, galleryLength=16, galleryEnd=galleryStart+galleryLength;
export const pavilionAxis=galleryEnd+6, pavilionEnd=galleryEnd+12;
const normals={E:[0,-1,0],S:[1,0,Math.PI/2],W:[0,1,Math.PI],N:[-1,0,-Math.PI/2]};
export const portals=[...outerDoors,[6,pavilionAxis,'E',1.8]].map(([e,s,side,width])=>{
  const [dx,dz,angle]=normals[side], court=s===0 && side==='E', terrace=side==='W';
  const iz=-11-e, z=court?-24.5:terrace?2.5:e===49?-61:iz;
  return {palace:true,court,terrace,x:s,z,ix:s,iz,angle,width,dx,dz,wing:Math.abs(s)===62 && e===2.79,
    // Include the lining, skirting and the visitor's clearance inside.
    depth:court?2.1:Math.abs(z-iz)+1.09};
});

// The entrance sweep is measured to the centre of the wheel tracks.
export const courtOval={z:-60,rx:34,rz:29,width:5.8};
export const courtGateZ=-99.5;
export const courtFountains=[-19,19];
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
  if(Math.abs(x)>pavilionAxis+1.4 || z>2.9 || z< -61.4) return null;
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
  if(Math.abs(x)>pavilionAxis+2 || z>5 || z< -64) return false;
  for(const site of thresholds) {
    const a=x-site.x,b=z-site.z,d=a*site.dx+b*site.dz;
    if(d>=0 && d<(site.court?courtFoot+1.56:2.15) &&
       Math.abs(a*site.dz-b*site.dx)<(site.court?3.18:site.width/2+.7)) return true;
  }
  return false;
}
