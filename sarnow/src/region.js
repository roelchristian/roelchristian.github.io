// The same transverse sections carry the visible banks and carriageway.
// Stitch rows of unequal density, retaining the exact edge of the old survey.
import {tri,quad,box,tint,surface,randomStream,localMesh,batches} from './mesh.js';
import {ribbon} from './current.js';
import {terrain} from './estate.js';
import {roadX,riverX,halfChannel,riverLevel,regionHeight,monasteryLevel} from './regionPlan.js';

import {lowerFields} from './lowerPlan.js';
const breaks=[...new Set(lowerFields.flatMap(([a,b])=>[a,b]))].sort((a,b)=>a-b);

// Beyond the 900 m walking boundary, fold groups of crowns into the
// existing hill mesh. Keep the river terraces and the survey seam bare.
function hillside(x,z,y,road,river) {
  const p=[x,y,z];
  const margin=Math.min(Math.abs(x-road)-1100,Math.abs(x-river)-210,-z-3400);
  if(margin<=0) return p;
  const wood=Math.max(0,Math.min(1,.48+.47*Math.sin(x/274+z/183)
    +.31*Math.cos(z/67-x/155)+.21*Math.sin(x/83+z/51)))*Math.min(1,margin/250);
  // Each distant vertex stands for a grove. Keep the open river shelf
  // low and give the southern foothills a taller, uneven canopy.
  const foothill=Math.max(0,Math.min(1,(x-road+320)/2010));
  const stand=18+7*foothill+4*Math.sin(x/320-z/193)+3*Math.cos(z/126+x/163);
  p[1]+=wood*(stand+2.6*Math.sin(x*.31+z*.23)+1.6*Math.cos(z*.49-x*.27));
  p.leaves=tint(0x637441,1.1-.25*wood);
  return p;
}

function section(e,seam) {
  const z=-e,road=roadX(z),river=riverX(z),half=halfChannel(z);
  const far=e>13600;
  const line=seam??[];
  if(!seam) {
    const end=3516+Math.max(0,e-4800)*.43;
    for(let x=-3516;x<end;x+=far?500:e>5200?420:Math.abs(x-road)<360?31:Math.abs(x-road)<900?72:240) line.push(x);
    if(e>=5100 && !far) {
      // Resolve the nearer shoulders of the valley without refining the
      // entire regional mesh or introducing separate woodland batches.
      for(const sign of [-1,1]) for(const d of [330,520,730,1030,1210,1450,1660,1890])
        if(road+sign*d<end) line.push(road+sign*d);
      if(e>6000&&e<6550)line.push(1692,1730,1760,1810,1850,1908);
      if(e>=10180&&e<=10920)line.push(4225,4295,4380,4465,4535);
      if(e>=12530&&e<=13310)line.push(3600,3800,4020,4220,4440);
      if(e>9300&&e<9900)line.push(3824,3880,3920,3996);
    }
    line.push(end,road,river);
    if(e>=3450 && e<=5140) for(const [a,b,l,r] of lowerFields)
      if(e>=a && e<=b) line.push(l,r);
    for(const s of [-1,1]) {
      for(const d of far?[10,210]:[5.8,12,24,51,96,155,210]) line.push(road+s*d);
      for(const d of far?[half,35,165]:[half,half+3,15,36,65,98,150]) line.push(river+s*d);
    }
    if(e>=4250 && e<=4750) line.push(-170,-140,-90,-40,0,35,65);
    line.sort((a,b)=>a-b);
  }
  return line.filter((x,i)=>!i || x-line[i-1]>.00001)
    .map(x=>hillside(x,z,e<2660?terrain(x,z):regionHeight(x,z,0),road,river));
}

function strip(a,b) {
  let i=0,j=0;
  const e=-(a[0][2]+b[0][2])/2;
  const plots=e<3450 || e>5140?[]:lowerFields.filter(([start,end])=>start<e && e<end);
  // Pick whichever diagonal crosses the shorter transverse distance.
  while(i<a.length-1 || j<b.length-1) {
    const p=a[i],q=b[j];
    const next=j===b.length-1 || i<a.length-1 && a[i+1][0]-q[0]<b[j+1][0]-p[0];
    const r=next?a[++i]:b[++j];
    const x=(p[0]+q[0]+r[0])/3,z=p[2],d=Math.abs(x-riverX(z));
    const band=Math.abs(x-roadX(z));
    const arable=e>5140 && e<9400 && d>72 && band>100 && band<650 && !(e>5800&&e<6830&&band<220);
    const crop=arable && Math.floor(e/55)%5!==0?[0xaaa2be,0x8498d3,0xb49ab1,0x9b90cd][Math.floor(e/55+band/193)%4]:0;
    const col=crop || (d<9?0x766c46:d<40?0x738043:Math.abs(x-roadX(z))>740?0x637441:0x89924f);
    // Broad peripheral slopes contain few vertices per hectare. Combine
    // those cells while keeping the road, fields and river finely culled.
    const shade=plots.find(([, ,l,h])=>x>l && x<h)?.[4]??col;
    const upland=shade===0x637441;
    tri(p,r,q,upland?p.leaves??shade:shade,upland?r.leaves??shade:shade,
      upland?q.leaves??shade:shade,e>5100&&band>425&&d>180?1024:0);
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
function lane(e,f) {
  if(e>=12900 || e<3314 || e>=3787 && e<3813) return;
  const cuts=[-3.8,-1.04,-.81,.81,1.04,3.8];
  const row=k=>{
    const x=roadX(-k),scale=Math.hypot(1,(roadX(-k-1)-roadX(-k+1))*.5);
    return cuts.map(d=>{
      const u=x+d*scale;
      return [u,regionHeight(u,-k,0)+.04+.024*(1-Math.abs(d)/3.8),-k];
    });
  };
  const a=row(e),b=row(f);
  const paved=e>=10000 && e<10700;
  surface(paved?16:5);
  for(let i=1;i<a.length;i++) {
    const colour=paved?(i%2?0x998e7d:0x867c6d):i%2?i===3?0xbaa57d:0xc3ac86:0x998263;
    quad(a[i-1],a[i],b[i],b[i-1],colour);
  }
}

// The long-distance relief would otherwise allocate a separate GPU
// buffer for every 256 m square, often for only two horizon triangles.
// Keep those sparse faces in broad bands with exact conservative bounds.
function panorama(e,a) {
  for(const end of [14500,15800,17500]) {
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

export function buildRegion(seam) {
  let a=section(2244,seam);
  const stream=ribbon();
  for(let e=2244;e<13600;) {
    const step=e>=4700?(e>5800&&e<6800 || e>9200?9:12):Math.abs(e-3800)<105?2:9;
    const f=Math.min(e+step,breaks.find(k=>k>e)??Infinity,...[2340,3314,3787,3813,4500,4700,5400,6185,6320,6375,9540,9600,9660,10000,10400,10550,10700,12650,12770,12900,13090,13600].filter(v=>v>e));
    const b=section(f);
    surface(e<3314?1:38);
    strip(a,b);
    lane(e,f);
    if(f>=2340) {
      const x=riverX(-f),y=riverLevel(f)+.018,w=halfChannel(-f)+.8;
      stream([x-w,y,-f],[x+w,y,-f]);
    }
    a=b;e=f;
  }
  surface(5);
  const h=monasteryLevel+.045;
  quad([0,h,-4497.4],[22,h,-4497.4],[22,h,-4502.6],[0,h,-4502.6],0xc4af88);
  crossing();
  panorama(13600,a);
}
