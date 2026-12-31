// Plate II, atlas mini(). Four measured ranges enclose each farmyard.
// Local x points south and z west. The uses, gate openings and short
// cart tracks between the surveyed roads and the yards are inferred.
export const outCentres=[
  [-789,716],[411,-620],[910,767],[909,-1560],[-385,1555],[-1352,-765],[1260,-459]
];
const names=['North-west farm','Zalesie farm','Bereźnica','Oak wood farm','Wólka Sarnowska','Upper wood farm','Long fields farm'];
const footprints=[[-36,0,13,84],[0,-52,58,12],[13,43,45,17],[38,-5,10,63]];
export const outLots=[],outCourts=[],outFences=[],outRoads=[],outViews=[];
export const ranges=[],loads=[];
const nw=[[-51,51],[-27,51],[-21,46],[-18,29],[-11,17]];
const sw=[[51,30.5],[32,30.5],[23,29],[13,20]];
const se=[[51,-41],[32,-41],[24,-37],[14,-23]];
// Keep straight approaches on both sides of the two water crossings.
const connections=[
  [nw,[-985,586],[-952,618],[-901,687],[-871,739],[-855,767]],
  [sw,[526,-449],[516,-472],[489,-509],[475,-573],[471,-588]],
  [nw,[389.09091,515.45455],[406,514],[459,516],[491,522],[518,520],[542,517],
    [563,501],[594,491],[623,495],[660,511],
    [684,525],[691,536],[691,552],[691,577],[701,621],[745,697],[774,710],
    [796,732],[824,790],[847,811]],
  [sw,[840,-1120],[865,-1205],[914,-1294],[957,-1382],[979,-1460],[978,-1501],[969,-1524]],
  [nw,[-475,1555],[-463,1582],[-449,1600]],
  [se,[-1172,-983],[-1239,-971],[-1304,-950],[-1341,-931],[-1352,-912],
    [-1352,-885],[-1352,-867],[-1330,-850],[-1313,-837],[-1301,-817]],
  [se,[1380,-471],[1347,-482],[1326,-491],[1319,-499]]
];
for(const [i,[x,z]] of outCentres.entries()) {
  for(const [kind,[u,v,w,d]] of footprints.entries()) {
    const lot=[x+u,z+v,w,d];
    outLots.push(lot);
    ranges.push([...lot,kind,i]);
  }
  const [gate,...track]=connections[i];
  outRoads.push([[...track,...gate.map(([u,v])=>[x+u,z+v]),[x,z]],4]);
  outCourts.push([x+1.5,z-6,64,82]);
  // Keep the view within the manoeuvring space, facing into the court.
  const [u,v]=gate.at(-1);
  outViews.push({label:names[i],x:x+u,z:z+v,yaw:Math.atan2(-u,v),pitch:.048});

  // A railed turnout behind the byre. Its opening faces the corner
  // of the court, clear of the way in from the fields.
  for(const [a,b,c,d] of [[-26,-58,-26,-69],[-26,-69,26,-69],[26,-69,26,-63]])
    outFences.push([x+a,z+b,x+c,z+d]);
  const stock=i===2||i===3?'logs':i===4||i===5?'hay':'ricks';
  for(const [u,v,w,d,kind] of [
    [-19,-9,4.2,2,'well'],[15,8,2,5.5,'trough'],
    [19,-13,stock==='logs'?9:5.2,5.2,stock],
    [-20,9,stock==='logs'?9:5.2,5.2,stock]
  ]) {
    outLots.push([x+u,z+v,w,d]);
    loads.push([x+u,z+v,kind,i]);
  }
}

// Attach to the surveyed lot by identity, keeping its full footprint for
// cultivation, tree exclusion and mapping. Reset on each scene build.
export const farmAccess=new Map();
export const farmTurns=[-1,0,2,1];
for(const [x,z,w,d,k] of ranges) {
  const lot=outLots.find(l=>l[0]===x && l[1]===z);
  const a=farmTurns[k]*Math.PI/2,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));
  const W=Math.max(w,d),D=Math.min(w,d),items=[];
  farmAccess.set(lot,{
    items,
    blocked(dx,dz,mounted) {
      const u=Math.abs(c*dx+s*dz),v=c*dz-s*dx;
      if(u>W/2+.38 || v< -D/2-.38 || v>D/2+2) return false;
      if(v<D/2+.38 && (mounted || u>W/2-.65 || v< -D/2+.65)) return true;
      const a=c*dx+s*dz;
      return items.some(([b,t,r,q])=>Math.abs(a-b)<r && Math.abs(v-t)<q);
    }
  });
}
export const rangeAccess=[...farmAccess.values()];
