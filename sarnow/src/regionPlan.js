// Plate I, using the walk's x south / z west axes. The monastery junction,
// Lisznia, Drohobycz and station are control points, not surveyed heights.
// Keep this independent of the renderer and of the forest worker's imports.
export const monasteryLevel=-19.5;
export const regionalSites={
  monastery:[25,-4500], lisznia:[1810,-6320],
  drohobycz:[4380,-10550], station:[4020,-12900]
};
const fade=t=>t<0?0:t>1?1:t*t*(3-2*t);
const blend=(a,b,t)=>a+(b-a)*fade(t);

// A monotone cubic keeps the river falling and avoids overshoot on the
// level bridge deck. Keys are eastings in metres from the house.
function curve(stations) {
  const rate=([x,a],[y,b])=>(b-a)/(y-x);
  const slopes=stations.map((p,i)=>{
    const u=rate(stations[i-1]??p,p),v=rate(p,stations[i+1]??p);
    return i===0?v:i===stations.length-1?u:u*v>0?2*u*v/(u+v):0;
  });
  return x=>{
    let i=0,j=stations.length-1;
    while(j>i+1) {
      const m=(i+j)>>1;
      if(stations[m][0]<=x) i=m; else j=m;
    }
    const [a,y]=stations[i],[b,h]=stations[j],w=b-a,t=Math.max(0,Math.min(1,(x-a)/w));
    return blend(y,h,t)+w*t*(1-t)*((1-t)*slopes[i]-t*slopes[j]);
  };
}
// Preserve the existing forest ride and the clearances on its five chords.
const forest=[[1740,88],[2250,145],[2400,175],[2590,206],[2780,182],[2930,197],[3314,294]];
const bends=[[3314,294],[3360,300],[3470,244],[3580,127],[3670,69],[3750,55],
  [3850,55],[3970,83],[4050,76],[4220,18],[4380,25],[4500,25],[4560,25],[4700,86],
  [4900,313],[5380,704],[5810,1288],[6320,1810],[6580,1922],[7220,2400],
  [7970,2670],[8680,3290],[9520,3860],[10100,4210],[10550,4380],[10920,4230],
  [11480,4270],[11830,4060],[12410,3980],[12900,4020]];
const axis=curve(bends);
export function roadX(z) {
  const e=-z;
  if(e>=3314) return axis(e);
  for(let i=1;i<forest.length;i++) {
    const [a,x]=forest[i-1],[b,y]=forest[i];
    if(e<=b) return x+(y-x)*(e-a)/(b-a);
  }
}
function points(stations,fn,interval) {
  const line=[];
  for(let i=1;i<stations.length;i++) {
    const a=stations[i-1][0],b=stations[i][0],n=Math.ceil((b-a)/interval);
    for(let j=0;j<n;j++) {
      const z=-(a+(b-a)*j/n);
      line.push([fn(z),z]);
    }
  }
  const end=-stations.at(-1)[0];
  line.push([fn(end),end]);
  return line;
}
export const stationRoad=points(bends,roadX,12);
// Include the inn in the measured route without changing the survey spline.
stationRoad.splice(stationRoad.findIndex(([,z])=>z< -9600),0,[roadX(-9600),-9600]);
export const regionalRoad=stationRoad;
export const regionRoutes=[[regionalRoad,7.6],[[[0,-4500],[25,-4500]],5.2]];
const grade=curve([[2244,2.72],[2380,2.6],[2640,-3.6],[2810,-3.2],[3140,-12],
  [3280,-13],[3510,-20],[3600,-21.4],[3775,-28],[3825,-28],[4020,-23.5],
  [4200,-24.3],[4360,monasteryLevel],[4640,monasteryLevel],[4960,-23],[5380,-28],
  [5800,-33],[6320,-37],[6910,-41],[8250,-45],[9180,-50],[10550,-57],[12900,-62]]);
const waterLine=[[1960,-447],[2340,-350],[2490,-335],[2700,-242],[2870,-263],
  [3080,-156],[3270,-105],[3380,-123],[3520,-75],[3700,-69],[3760,-5],[3840,115],
  [3900,193],[4090,252],[4190,228],[4500,342],[4680,307],[5010,620],[5380,1050],
  [5720,1760],[6320,2450],[7120,2760],[8250,3600],[9130,3980],[10550,5150],[12900,5320]];
const river=curve(waterLine);
export const riverX=z=>river(-z);
export const regionStream=points(waterLine.slice(1),riverX,10);
export const riverLevel=curve([[2340,-23],[2930,-26],[3800,-30.4],[4450,-35],[5520,-40],
  [6320,-45],[8250,-53],[10550,-64],[12900,-70]]);
export function halfChannel(z) {
  return 3.65*Math.hypot(1,(riverX(z-2)-riverX(z+2))*.25);
}

export function regionGround(x,z) {
  return Math.abs(x-55)<=4.08 && Math.abs(z+3800)<=13?-27.955:null;
}
export function regionClear(x,z) {
  if(z> -2340) return true;
  if(Math.abs(z+3800)<13.4 && Math.abs(Math.abs(x-55)-3.95)<.44) return false;
  return regionGround(x,z)!==null || Math.abs(x-riverX(z))>halfChannel(z)+.45;
}

// The transverse section opens downstream. Low terraces carry the road,
// with damp meadows next to the river and long folds above the fields.
export function regionHeight(x,z,existingHeight) {
  if(z>=-2244) return existingHeight;
  const e=-z,a=roadX(z),r=riverX(z),d=Math.abs(x-r),y=riverLevel(e);
  const far=fade((d-150)/1550);
  const relief=(11*Math.sin(x/317+e/483)+7*Math.sin(e/237-x/271)+
    5*Math.cos(x/100+e/357)+2*Math.sin(e/92+x/126));
  const meadow=y+2+.022*d+far*(38+relief*1.9)+.23*relief;
  let h=blend(meadow,grade(e),1-(Math.abs(x-a)-7)/225);
  h=blend(h,monasteryLevel,1-Math.max(Math.abs(x+52.5)-87.5,Math.abs(e-4500)-120)/110);
  // Transition to the channel bed before blending into the survey. The
  // first water surface meets the final ribbon on Plate II at -23 m.
  if(d<115) {
    const bank=d-halfChannel(z);
    const bed=y+Math.min(.78,bank*.34);
    h=blend(h,bed,(1-fade((bank-4)/88))*fade((e-2300)/40));
  }
  // Grade the embankments independently of the incision below the deck.
  if(d<115 && Math.abs(x-a)<28)
    h=blend(h,grade(e),fade((Math.abs(e-3800)-8)/4)*(1-fade((Math.abs(x-a)-6)/22)));
  const margin=fade((e-2244)/415);
  const cut=Math.max(1-fade((Math.abs(x-a)-7)/195),1-fade((d-8)/99));
  const f=Math.max(margin,fade((e-2244)/96)*cut);
  // Level the village green and the posting yard, feathering each
  // platform into its own terrace and preserving the falling river.
  if(e>4800 && Math.abs(x-a)<18) h=blend(h,grade(e),(18-Math.abs(x-a))/7);
  if(e>6000 && e<6550) {
    const edge=Math.max(Math.abs(x-1800)-108,Math.abs(e-6280)-95);
    h=blend(h,-37,1-edge/125);
  }
  if(e>9300 && e<9900){
    const edge=Math.max(Math.abs(x-3910)-86,Math.abs(e-9600)-60);
    h=blend(h,grade(9600),1-edge/105);
  }
  if(e>9870 && e<12770) {
    const terrace=fade((e-9870)/130)*fade((12770-e)/120)*fade((175-Math.abs(x-a))/90);
    h=blend(h,grade(e),terrace);
  }
  // A shared bench under the Rynek and another under the railway yard.
  // Fade into the river terraces well outside the building footprints.
  if(e>10180 && e<10920){
    const edge=Math.max(Math.abs(x-4380)-155,Math.abs(e-10550)-150);
    h=blend(h,-57,1-edge/200);
  }
  if(e>12530){
    const edge=Math.max(Math.abs(x-4020)-420,Math.abs(e-12930)-160);
    h=blend(h,-62,1-edge/220);
  }
  return existingHeight+(h-existingHeight)*f;
}
