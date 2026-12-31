// Plate II fixes centres and approaches. Local reconstructions of the yards.
// Local x points south and z west. The uses, gate openings and short
// cart tracks between the surveyed roads and the yards are inferred.
export const outCentres=[
  [-789,716],[411,-620],[910,767],[909,-1560],[-385,1555],[-1352,-765],[1260,-459]
];
const names=['North-west farm','Zalesie farm','Bereźnica','Oak wood farm','Wólka Sarnowska','Upper wood farm','Long fields farm'];
// North range, east range, dwelling and south range. Retain the depth
// of the furnished twin households. Leave open ends for the cart roads.
// Final pair gives the well and trough positions on the working surface.
const farms=[
  [[-36,0,13,84],[0,-52,58,12],[13,43,45,17],[38,-5,10,63],[-19,-9],[15,8]],
  [[-39,-10,14,69],[-4,-54,64,13],[6,46,45,17],[37,-12,13,70],[-22,8],[9,-17]],
  [[-37,8,12,62],[8,-49,66,11],[10,45,45,17],[41,5,12,73],[-16,-18],[22,13]],
  [[-40,-7,12,75],[-6,-53,60,14],[-2,45,45,17],[38,-10,14,67],[-21,-14],[-8,18]],
  [[-34,-6,14,74],[4,-51,55,12],[15,41,45,17],[39,-11,11,61],[9,-20],[6,12]],
  [[-39,4,13,81],[-5,-49,51,11],[4,46,45,17],[37,4,14,63],[-15,19],[-7,-19]],
  [[-36,-4,14,85],[-2,-55,57,12],[11,44,45,17],[42,3,12,65],[-20,-18],[12,16]]
];
export const orchardTrees=[];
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
  const footprints=farms[i].slice(0,4);
  const [[a,,wa],[b,e,we,de],[home,g,,dg],[f,,wf]]=footprints;
  for(const [kind,[u,v,w,d]] of footprints.entries()) {
    const lot=[x+u,z+v,w,d];
    outLots.push(lot);
    ranges.push([...lot,kind,i]);
  }
  const [gate,...track]=connections[i];
  outRoads.push([[...track,...gate.map(([u,v])=>[x+u,z+v]),[x,z]],4]);
  const left=a+wa/2,right=f-wf/2,near=e+de/2,far=g-dg/2;
  outCourts.push([x+(left+right)/2,z+(near+far)/2,right-left,far-near]);
  // Irregular rows of older fruit trees beyond the domestic range.
  for(let j=0;j<5+i%3;j++) {
    const u=home-19+j*6.2+1.5*Math.sin(i+2*j);
    orchardTrees.push([x+u,z+g+16+2*Math.cos(j*1.5+i)+(i%2 && j%2?7:0),i,j]);
  }
  // Keep the view within the manoeuvring space, facing into the court.
  const [u,v]=gate.at(-1);
  outViews.push({label:names[i],x:x+u,z:z+v,yaw:Math.atan2(-u,v),pitch:.048});

  // A railed turnout behind the byre. Its opening faces the corner
  // of the court, clear of the way in from the fields.
  const p=b-we/2+3,q=b+we/2-3,t=e-de/2,end=t-10-i%4;
  for(const [a,b,c,d] of [[p,t-(i%2?5:0),p,end],[p,end,q,end],[q,end,q,t+((i%2)?0:-5)]])
    outFences.push([x+a,z+b,x+c,z+d]);
  const stock=i===2||i===3?'logs':i===4||i===5?'hay':'ricks';
  for(const [u,v,w,d,kind] of [
    [...farms[i][4],4.2,2,'well'],[...farms[i][5],2,5.5,'trough'],
    [right-11,-9-(i%3)*4,stock==='logs'?9:5.2,5.2,stock],
    [left+10,11+(i%4)*3,stock==='logs'?9:5.2,5.2,stock]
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
