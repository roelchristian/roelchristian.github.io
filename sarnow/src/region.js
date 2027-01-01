import {railNear} from './lembergLine.js';
import {districtFieldTint} from './districtFields.js';
import {districtClearance,districtWet} from './districtLand.js';
import {postCrossing} from './districtPlan.js';
import {valleyLimit,inWoods} from './forestPlan.js';
// The same transverse sections carry the visible banks and carriageway.
// Stitch rows of unequal density, retaining the exact edge of the old survey.
import {finishSteps,tri,quad,box,tint,surface,randomStream,localMesh,batches} from './mesh.js';
import {ribbon} from './current.js';
import {terrain} from './estate.js';
import {roadX,riverX,halfChannel,riverOffset,riverDepth,riverRadius,riverLevel,regionHeight,monasteryLevel,
  regionEdges,fieldTint,hollow,throughRail,railLevel} from './regionPlan.js';

import {lowerFields,lastField} from './lowerPlan.js';
import {firstTrack,sideRoads} from './liszniaPlan.js';
// Keep the narrow paths on the visible ground between the 64 m samples.
// Only refine rows that touch a path, including one row on either side.
const tracks=sideRoads.slice(firstTrack).flatMap(([line])=>line.slice(1).map(([x,z],i)=>{
  const [a,b]=line[i];
  return [Math.min(x,a)-10,Math.max(x,a)+10,Math.min(-z,-b)-16,Math.max(-z,-b)+16];
}));
const breaks=[...new Set(lowerFields.flatMap(([a,b])=>[a,b]))].sort((a,b)=>a-b);

// Trees are streamed across the playable ground. Only lift the distant
// canopy beyond the last walkable bank and the stand overlap. Keep the
// underlying soil dark up to the very same margins as the navigable wood.
function hillside(x,z,y,north,south) {
  // Keep the former distant backdrop beneath the new eastern track.
  if(z<=-13600 && x>5300){
    const rail=railNear(x,z);
    if(rail&&rail.d<105)return [x,rail.y-.45,z];
  }
  const p=[x,y,z];
  if(z>-3314 || !inWoods(x,z)) return p;
  const edge=Math.max(-12450-x,x-6800,-z-17340);
  const wood=Math.max(0,Math.min(1,(edge-185)/245,(-z-3480)/290));
  // Each distant vertex stands for a grove. Keep the open river shelf
  // low and give the southern foothills a taller, uneven canopy.
  const foothill=Math.max(0,Math.min(1,(x-roadX(z)+320)/2010));
  const stand=18+7*foothill+4*Math.sin(x/320-z/193)+3*Math.cos(z/126+x/163);
  p[1]+=wood*(stand+2.6*Math.sin(x*.31+z*.23)+1.6*Math.cos(z*.49-x*.27));
  p.leaves=wood?tint(0x536938,1+.12*Math.sin(x/122+z/92)):0x646737;
  return p;
}

function section(e,seam) {
  const z=-e,road=roadX(z),river=riverX(z),half=halfChannel(z);
  const far=e>17400,[north,south]=regionEdges(z);
  const line=seam??[];
  const low=river+half*riverOffset(z);
  const anchors=!seam&&!far?[river-half,(river-half+low)/2,low,(river+half+low)/2,river+half]:null;
  if(!seam) {
    const end=Math.max(7120,3516+Math.max(0,e-4800)*.43);
    // Stable transverse samples under the new woods. Only subdivide
    // a chord where the mesh would visibly leave the roots suspended.
    for(let x=-12800;x<end;x+=far?500:90)
      if(far || x===-12800 || x<north-155 || x>south+155)line.push(x);
    if(!far) {
      const l=e<3480?-3456:Math.floor((north-156)/64)*64;
      const h=e<3480?3456:Math.min(end,south+156);
      for(let x=l;x<h;x+=64)line.push(x);
      for(const [start,end,lo,hi] of tracks)if(e>=lo&&e<=hi)
        for(let x=Math.floor(start/8)*8;x<=end;x+=8)line.push(x);
      if(e>5350&&e<5630)for(let x=625;x<891;x+=12)line.push(x);
      if(e>12790&&e<13255)for(let x=2620;x<=5260;x+=12)
        if(Math.abs(z-throughRail(x))<40)line.push(x);
      if(e>6000&&e<6550)line.push(1692,1730,1760,1810,1850,1908);
      if(e>=9950&&e<=10280)for(let x=4360;x<4690;x+=12)line.push(x);
      if(e>=10180&&e<=10920)line.push(4225,4295,4380,4465,4535);
      if(e>=12265&&e<=12575)line.push(4092,4140,4210,4320,4425);
      if(e>=12530&&e<=13310)line.push(3600,3800,4020,4220,4440);
      if(Math.abs(e-8970)<46)for(let x=3520;x<=3620;x+=5)line.push(x);
      if(e>9300&&e<9900)line.push(3824,3880,3920,3996);
    }
    if(far)for(let x=5600;x<end;x+=32)if(railNear(x,z))line.push(x);
    line.push(end,road);
    if(anchors)line.push(...anchors);else line.push(river);
    if(e>=3450 && e<=lastField) for(const [a,b,l,r] of lowerFields)
      if(e>=a && e<=b) line.push(l,r);
    for(const s of [-1,1]) {
      for(const d of far?[10,210]:[5.8,12,24,51,96,155,210]) line.push(road+s*d);
      for(const d of far?[half,35,165]:[half+3,15,36,65,98,150]) line.push(river+s*d);
    }
    if(e>=4250 && e<=4750) line.push(-170,-140,-90,-40,0,35,65);
    line.sort((a,b)=>a-b);
  }
  const row=[];
  const level=x=>terrain(x,z);
  function join(x,y,u,h){
    if(!far && (u> -6000||districtClearance((x+u)/2,z,64)) && u-x>5 && (u-x>15 || districtClearance((u+x)/2,z,18))){
      const close=districtClearance((u+x)/2,z,10+(u-x)/2);
      const mid=(x+u)/2,height=level(mid);
      if(close||Math.abs(height-(y+h)/2)>.32){
        join(x,y,mid,height);
        join(mid,height,u,h);
        return;
      }
    }
    row.push(hillside(u,z,h,north,south));
  }
  let last=line[0],height=level(last);
  row.push(hillside(last,z,height,north,south));
  for(let i=1;i<line.length;i++){
    const x=line[i];
    if(x-last<.00001)continue;
    const h=level(x);
    if(seam)row.push(hillside(x,z,h,north,south));
    else join(last,height,x,h);
    last=x;height=h;
  }
  if(anchors){
    row.bed=[];
    for(let i=0;i<row.length;i++)
      if(Math.abs(row[i][0]-anchors[row.bed.length])<.000011)row.bed.push(i);
  }
  return row;
}

function strip(a,b,sample) {
  let i=0,j=0;
  const e=-(a[0][2]+b[0][2])/2;
  const road=roadX(-e),river=riverX(-e);
  const margin=halfChannel(-e),ra=riverX(a[0][2]),rb=riverX(b[0][2]);
  const plots=e<3450 || e>lastField?[]:lowerFields.filter(([start,end])=>start<e && e<end);
  // Pair both banks and the deepest line before choosing diagonals.
  // On steeply oblique reaches the river can shift several channel
  // widths between rows, otherwise dry land triangles span the water.
  const paired=a.bed&&b.bed;
  let k=0;
  while(i<a.length-1 || j<b.length-1) {
    const p=a[i],q=b[j];
    if(paired && i===a.bed[k] && j===b.bed[k])k++;
    const next=paired && i===a.bed[k]?false:paired && j===b.bed[k]?true:
      j===b.length-1 || i<a.length-1 && a[i+1][0]-q[0]<b[j+1][0]-p[0];
    const r=next?a[++i]:b[++j];
    const x=(p[0]+q[0]+r[0])/3,d=Math.abs(x-river),band=Math.abs(x-road);
    const trees=p.leaves||q.leaves||r.leaves;
    const crop=trees?0:districtFieldTint(x,-e)||fieldTint(x,-e,road,d);
    const bank=Math.abs(x-(ra+rb+(next?ra:rb))/3)-margin;
    const col=crop || (bank<0?0x605a43:bank<2.2?0x91825f:bank<5?0x766c46:d<40 || hollow(x,e)>.68?0x738043:band>740?0x81884c:0x89924f);
    const shade=plots.find(([, ,l,h])=>x>l && x<h)?.[4]??col;
    // Retain large terrain batches on the flanks, even where roots
    // require a finer surface. The crop atlas needs flat plot colours.
    // The first row shares the 72 m western edge of the northern wing.
    if(e<17400 && (trees?districtWet(x,-e,17):districtClearance(x,-e,e<2260?54:18))){
      refine(p,r,q,shade,sample);
      continue;
    }
    tri(p,r,q,p.leaves??shade,r.leaves??shade,q.leaves??shade,
      e>3314&&band>425&&d>180?1024:0);
  }
}

// The main line leaves the straight yard on two different curves.
// Sleepers are represented in the yard itself. Extend the ballast and
// gauge beyond the survey without thousands of distant cross-ties.
function railway(){
  for(const sign of [-1,1]){
    const finish=sign===1?5260:2620;
    for(let x=4020+sign*398;x!==finish;){
      const u=x+sign*Math.min(8,Math.abs(finish-x));
      // Correct transverse offsets for the local tangent, preserving
      // the 1.435 m gauge through each bend and matching the apron.
      const p=(a,d,h)=>[a,railLevel(a)+h,throughRail(a)+d*Math.hypot(1,(throughRail(a+1)-throughRail(a-1))/2)];
      function strip(d,h,r,k,col){
        quad(p(x,d,h),p(x,r,k),p(u,r,k),p(u,d,h),col);
      }
      surface(16);
      strip(-1.85,.055,1.85,.055,0x665e53);
      surface(18);
      for(const side of [-1,1]){
        strip(1.85*side,.055,2.51*side,-.44,0x6b6355);
        strip(.718*side,.2,.785*side,.2,0x504e46);
        strip(.718*side,.2,.718*side,.054,0x403b34);
        // Post and wire visible from the fields, just inside the line
        // exclusion. Leave the ends of the sidings unobstructed.
        if(Math.abs(x-4020)<765){
          surface(25);
          const v=side*3.24;
          box(...p(x,v,-.26),.15,1.44,.15,0x614937);
          for(const h of [.53,1.04]) strip(v,h,v,h+.032,0x453d32);
          surface(18);
        }
      }
      x=u;
    }
  }
}

function crossing() {
  surface(0);
  const y=-27.955;
  for(const s of [-1,1]) {
    const z=-3800+s*12;
    box(55,y-4.4,z,8.6,4,1.86,0x807462);
    box(55,y-.64,z,8.85,.22,2.04,0xb7a58a);
    for(let i=-3;i<=3;i++) box(55+1.21*i,y-.49,z,.99,.18,2.06,0x796044);
    const x=55+3.95*s;
    for(let j=-6;j<=6;j++) {
      box(x,y-.33,-3800+j*2,.19,1.47,.2,0x745338);
      box(x,y+1.12,-3800+j*2,.23,.046,.23,0x997757);
    }
    for(const h of [.48,.95]) box(x,y+h,-3800,.135,.14,24.5,0x9a7c56);
  }
  for(let j=-4;j<=4;j++) box(55+j*.963,y-.58,-3800,.31,.43,25.6,0x644832);
  for(let j=-2;j<=2;j++) box(55,y-.82,-3800+4*j,8.35,.28,.34,0x664b31);
  const rng=randomStream(580);
  for(let j=0;j<80;j++) box(55,y-.16,-3813+(j+.5)*.325,8.21+rng()*.06,.16,.324,tint(0x957250,.91+.16*rng()));
}

// Above the bridge the established road atlas already contains the gravel.
// Beyond its last chord use crowned mesh strips with two worn wheel tracks.
const deckStart=-postCrossing.z-postCrossing.length*Math.abs(postCrossing.dz)/2;
const deckEnd=-postCrossing.z+postCrossing.length*Math.abs(postCrossing.dz)/2;
function lane(e,f) {
  if(e>=deckStart&&f<=deckEnd)return;
  if(e>=12900 || e<3314 || e>=3787 && e<3813) return;
  const cuts=[-3.8,-1.04,-.81,.81,1.04,3.8];
  const row=k=>{
    const x=roadX(-k),scale=Math.hypot(1,(roadX(-k-1)-roadX(-k+1))*.5);
    return cuts.map(d=>{
      const u=x+d*scale;
      return [u,(k>6600&&k<7400?terrain(u,-k):regionHeight(u,-k,0))+.04+.024*(1-Math.abs(d)/3.8),-k];
    });
  };
  const a=row(e),b=row(f);
  const paved=e>=10000 && e<10700;
  // On unpaved sections the blue byte carries the signed distance
  // across the road. Keep the same strip count and surveyed crown.
  surface(paved?16:5,paved?0:119);
  // Broken stone and compacted fines, darkest in the wheel tracks at
  // the cart entrances. Preserve the distance channel used by the shader.
  const approach=e>=10700&&e<12650;
  const wear=approach?Math.round(4*Math.sin(e*.12)+3*Math.cos(e*.065))-
    (Math.min(Math.abs(e-12352),Math.abs(e-12520))<28?10:0):0;
  for(let i=1;i<a.length;i++) {
    const colour=approach?(i%2?i===3?0xb29c79:0xbba683:0x907759)+wear*0x10100:paved?(i%2?0x998e7d:0x867c6d):i%2?i===3?0xbaa57d:0xc3ac86:0x998263;
    if(paved) quad(a[i-1],a[i],b[i],b[i-1],colour);
    else {
      const l=(colour&0xffff00)+128+Math.round(cuts[i-1]*32);
      const r=(colour&0xffff00)+128+Math.round(cuts[i]*32);
      tri(a[i-1],a[i],b[i],l,r,r);
      tri(a[i-1],b[i],b[i-1],l,r,l);
    }
  }
}

// The long-distance relief would otherwise allocate a separate GPU
// buffer for every 256 m square, often for only two horizon triangles.
// Keep those sparse faces in broad bands with exact conservative bounds.
function panorama(e,a) {
  for(const end of [18200,19400,21000]) {
    const block=localMesh(()=>{
      while(e<end) {
        const f=Math.min(e+180,end),b=section(f);
        surface(38);
        strip(a,b);
        lane(e,f);
        const x=riverX(-f),y=riverLevel(f)+.018,w=halfChannel(-f)+.8;
        const u=riverX(-e),h=riverLevel(e)+.018,v=halfChannel(-e)+.8;
        surface(7);
        quad([u-v,h,-e],[u+v,h,-e],[x+w,y,-f],[x-w,y,-f],0x403040);
        a=b;e=f;
      }
    });
    const {xyz,count}=block.data;
    block.z=-end+500;
    block.x=.215*(end-4800);
    block.radius=0;
    for(let i=0;i<count*5;i+=5)
      block.radius=Math.max(block.radius,(xyz[i]-block.x)**2+(xyz[i+1]-15)**2+(xyz[i+2]-block.z)**2);
    batches.set('regional-'+end,block);
  }
}

export function buildRegion(seam,bankRows) {
  finishSteps(regionSteps(seam,bankRows));
}
export function* regionSteps(seam,bankRows) {
  const sample=midpointSampler();
  // Continue both flanks of the original square without re-sampling
  // or moving its edges. Shared rows use identical boundary vertices.
  const wings=[[],[]];
  // The northern meadow has no crossings west of this seam. Keep every
  // boundary vertex, spacing open-ground columns at 72 m as on the east.
  for(let x=seam[0]-72;x>=-12840;x-=72)wings[0].unshift(x);
  for(let x=seam.at(-1)+24;x<=7140;x+=24)wings[1].push(x);
  for(const [k,xs] of wings.entries()){
    const edge=k?seam.at(-1):seam[0];
    const coords=k?[edge,...xs]:[...xs,edge];
    let prev;
    surface(1);
    for(const [j,z] of seam.entries()){
      if(j%2===0) yield 24+5*(k+j/seam.length);
      if(z< -2244)continue;
      const row=coords.map(x=>[x,terrain(x,z),z]);
      if(prev)for(let i=1;i<row.length;i++){
        const x=coords[i],p=prev[i-1],q=prev[i],r=row[i],s=row[i-1];
        const ink=inWoods(x,z)?0x67733c:districtFieldTint(x-12,z-12)||0x899350;
        // The northern survey wing spans 72 m per column. A stream
        // beside the far edge can be missed by a 24 m field test.
        if(districtClearance(x-12,z-12,26)||(!k&&districtWet(x-36,z-12,46))){
          refine(p,q,r,ink,sample);refine(p,r,s,ink,sample);
        }else{
          tri(p,q,r,ink,ink,ink,1024);tri(p,r,s,ink,ink,ink,1024);
        }
      }
      prev=row;
    }
  }
  yield* westernGround(seam,wings[1],sample);
  let a=section(2244,[...wings[0],...seam,...wings[1]]);
  const stream=ribbon();
  for(let e=2244;e<17400;) {
    // Keep tight steps on the bridge approaches, village and yard.
    // The longer field runs carry fewer rows to offset extra contour samples.
    const step=Math.abs(e+postCrossing.z)<135?3:e>13600?30:Math.abs(e-8970)<43?5:e>9950&&e<10280?8:Math.abs(e-3800)<105?2:e<5350?11:e<5650?6:
      e>6010&&e<6540 || e>9450&&e<9710 || e>12750&&e<13210?9:16;
    const f=Math.min(e+step,breaks.find(k=>k>e)??Infinity,...[2340,3314,3787,3813,4500,4700,5400,6185,6320,6375,deckStart,deckEnd,8928,8946,8970,8994,9012,9540,9600,9660,10000,10400,10550,10700,12650,12770,12900,13090,13600,17400].filter(v=>v>e));
    const b=section(f);
    surface(e<3314?1:38);
    strip(a,b,sample);
    lane(e,f);
    if(f>=2340) {
      const x=riverX(-f),y=riverLevel(f)+.018,w=halfChannel(-f)+.8;
      bankRows?.push(f);
      stream([x-w,y,-f],[x+w,y,-f],riverDepth(-f),2*riverRadius(-f));
    }
    a=b;e=f;
    // The short, tightly sampled bridge and valley sections cost more
    // per kilometre than the open ground beyond the last junction.
    yield e<6540 ? 34+7*(e-2244)/4296 : 41+7*(e-6540)/10860;
  }
  surface(5);
  const h=monasteryLevel+.045;
  quad([0,h,-4497.4],[22,h,-4497.4],[22,h,-4502.6],[0,h,-4502.6],0xc4af88);
  crossing();
  railway();
  panorama(17400,a);
}

// Carry the original 24 m grid across the western seam at Nahujowice.
// Keep the other three edges fixed. Share every seam vertex with the
// meadow and southern wing, refining the roadbeds and Zbór banks only.
export function* westernGround(seam,south,sample=midpointSampler()){
  const start=seam.at(-1),end=valleyLimit+360;
  const columns=seam.filter(x=>x>=1790).concat(south.filter(x=>x<6710));
  surface(1);
  let prev;
  for(let z=start;z<=end;z+=24){
    if((z-start)%192===0)yield 33+(z-start)/(end-start);
    const row=columns.map(x=>[x,terrain(x,z),z]);
    if(prev)for(let i=1;i<row.length;i++){
      const x=columns[i]-12,v=z-12;
      const ink=districtFieldTint(x,v)||(inWoods(x,v)?0x67733c:0x899350);
      const a=prev[i-1],b=prev[i],c=row[i],d=row[i-1];
      if(districtClearance(x,v,26)){
        refine(a,b,c,ink,sample);refine(a,c,d,ink,sample);
      }else{
        tri(a,b,c,ink,ink,ink,512);tri(a,c,d,ink,ink,ink,512);
      }
    }
    prev=row;
  }
}

// Opposite faces bisect the same edge. Keep 4096 exact samples (96 KiB)
// only for this build. A slot collision simply replaces the old height.
// Interpolated shoulders depend on their endpoints and must never be cached.
function midpointSampler(){
  const points=new Float64Array(4096*3);
  points.fill(NaN);
  return (x,z)=>{
    const slot=3*((Math.imul(Math.floor(x*8),1973)^Math.imul(Math.floor(z*8),9277))&4095);
    if(points[slot]!==x || points[slot+1]!==z){
      points[slot]=x;
      points[slot+1]=z;
      points[slot+2]=terrain(x,z);
    }
    return points[slot+2];
  };
}

// Bisect long chords only under the district roadbeds and banks.
function refine(a,b,c,colour,sample){
  const ab=(a[0]-b[0])**2+(a[2]-b[2])**2,bc=(c[0]-b[0])**2+(c[2]-b[2])**2,ca=(a[0]-c[0])**2+(a[2]-c[2])**2;
  const span=Math.max(ab,bc,ca);
  if(span<=36 && (span<=14 || !districtWet((a[0]+b[0]+c[0])/3,(a[2]+b[2]+c[2])/3,1.2))){
    tri(a,b,c,colour,colour,colour,512);return;
  }
  if(bc>ab && bc>=ca)[a,b,c]=[b,c,a];
  else if(ca>ab && ca>bc)[a,b,c]=[c,a,b];
  const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2;
  // Leave the outer shoulder coarse wherever all three sides would
  // interpolate linearly. Retain the original spacing at water and roads.
  if(span<=256 && !districtClearance(x,z,8)
    && !districtClearance((a[0]+c[0])/2,(a[2]+c[2])/2,8)
    && !districtClearance((b[0]+c[0])/2,(b[2]+c[2])/2,8)){
    tri(a,b,c,colour,colour,colour,512);
    return;
  }
  const m=[x,districtClearance(x,z,12)?sample(x,z):(a[1]+b[1])/2,z];
  refine(a,m,c,colour,sample);refine(m,b,c,colour,sample);
}
