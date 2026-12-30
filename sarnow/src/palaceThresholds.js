// The raised court, service wing and palace share a single level above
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

// Six 160 mm rises, a level landing beneath the portico and six steps
// back down to the floor of the entrance hall. The camera follows the
// pitch line instead of bobbing over every nosing.
export const court=thresholds[0], landing=1.2, going=.438, run=landing+5*going, height=.96;
export function courtRise(z) {
  const d=court.z-z;
  return height*Math.max(0,Math.min(1,1+d/court.depth,(run-d)/(run-landing)));
}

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

// Let the rider alight before the horse's head reaches a riser or the
// masonry. Turning on the landing must never put the visitor in the saddle.
export function palaceOnFoot(x,z) {
  if(Math.abs(x)>45 || z>5 || z< -49) return false;
  for(const site of thresholds) {
    const a=x-site.x,b=z-site.z,d=a*site.dx+b*site.dz;
    if(d>=0 && d<(site.court?run+1.56:2.15) &&
       Math.abs(a*site.dz-b*site.dx)<(site.court?3.18:site.width/2+.7)) return true;
  }
  return false;
}
