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
  [13,0,'E',2.52], [-12,0,'W',2.54], [11.3,-42,'N',1.42],
  [25.5,42,'S',1.7], [2.79,42,'S',1.64], [34,35.14,'E',1.46]
];
const normals={E:[0,-1,0],S:[1,0,Math.PI/2],W:[0,1,Math.PI],N:[-1,0,-Math.PI/2]};
export const thresholds=outerDoors.map(([e,s,side,width])=>{
  const [dx,dz,angle]=normals[side], court=s===0 && side==='E', terrace=side==='W';
  const iz=-11-e, z=court?-24.5:terrace?2.5:side==='E'?-46:iz;
  return {palace:true,court,terrace,x:s,z,ix:s,iz,angle,width,dx,dz,
    // Include the lining, skirting and the visitor's clearance inside.
    depth:court?2.1:Math.abs(z-iz)+1.09};
});

// Retain the gate tangent at -61.8 and the positions of the carriage posts.
export const courtOval={z:-46.3,rx:13.75,rz:15.5,width:5.1};
export const court=thresholds[0], apronDepth=3.39;
export const courtRiser=.14, courtGoing=.43, courtDrop=2*courtRiser;
// The upper edge is 12 cm in front of the column bases. The remaining
// flags are at carriage level so the ascent belongs to the doorway.
export const courtLanding=1.45, stepFoot=courtLanding+courtGoing;
export const courtFoot=apronDepth+2*courtGoing;
export const courtGrade=palaceFloor-courtDrop;

export function openingAt(x,z) {
  if(Math.abs(x)>42.4 || z>2.9 || z< -46.4) return null;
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
  if(Math.abs(x)>45 || z>5 || z< -49) return false;
  for(const site of thresholds) {
    const a=x-site.x,b=z-site.z,d=a*site.dx+b*site.dz;
    if(d>=0 && d<(site.court?courtFoot+1.56:2.15) &&
       Math.abs(a*site.dz-b*site.dx)<(site.court?3.18:site.width/2+.7)) return true;
  }
  return false;
}
