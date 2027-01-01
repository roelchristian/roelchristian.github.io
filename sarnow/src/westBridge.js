// The low span stands 0.90 m above the 5.10 m station of the Alder Brook.
// Keep the tread, rails and graded gravel sills in this same frame.
export const ravineBridge={x:-114,z:905,dx:.95,dz:-Math.sqrt(1-.95*.95),half:10,width:2,level:6};
const {x:X,z:Z,dx,dz,half,width,level}=ravineBridge;
export const sill=t=>[X+dx*t,Z+dz*t];
export function westDeck(x,z){
  if(Math.abs(x-X)>11 || Math.abs(z-Z)>6)return;
  if(Math.abs((x-X)*dx+(z-Z)*dz)<=half && Math.abs((x-X)*dz-(z-Z)*dx)<=width/2)return level;
}
export function westBridgeBlocked(x,z,mounted=false){
  if(Math.abs(x-X)>11 || Math.abs(z-Z)>6)return false;
  const along=Math.abs((x-X)*dx+(z-Z)*dz),side=Math.abs((x-X)*dz-(z-Z)*dx);
  return along<=half+.15 && (mounted?side<1.52:Math.abs(side-width/2)<.29);
}
