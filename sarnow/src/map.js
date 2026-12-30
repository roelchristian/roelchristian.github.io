import {t} from './i18n.js';
import {placeText} from './placeText.js';
import {court,apronDepth,westTop,westFoot} from './palaceThresholds.js';
import {villageViews} from './villageRoomsPlan.js';
import {BELWEDER} from './hillPlan.js';
import {parkSeats} from './parkSeats.js';
import {lowerView} from './lowerPark.js';
import {throughWalks} from './parkroads.js';
import {hillViews,hillRoads} from './hillWalk.js';
import {graves,calvary} from './burialPlan.js';
import {serviceRoom} from './servicePlan.js';
import {seeRoom} from './seeAccess.js';
import {readAt} from './forestFinds.js';
import {sapling,spacing} from './woodland.js';
import {woodView,warningDistance,toEdge} from './valleyPlan.js';
import {valleyLimit,treeLine,boundary,inWoods,clearCentre} from './forestPlan.js';
import {woods,meadows,fields,landViews} from './landPlan.js';
import {outViews} from './outfarmPlan.js';
import {edgeViews} from './villageEdgesPlan.js';
import {placeName,indoorMap,indoorBounds,indoorTitle,mapFloors,palaceRoom} from './indoorMap.js';
import {islandWalk,islandPier} from './island.js';
import {gateX,gateZ,pierOffset,pierWidth} from './parkGate.js';
import {chapel,porch,sacristy,rectory} from './chapelPlan.js';
import {gardenViews,glassRoom,yardKinds} from './glassPlan.js';
import {churchLots,churchRoads,funeralView,funeralLot} from './villagePlan.js';
import {latin,parishPlace} from './churchPlan.js';
import {borders,peonyView} from './peonies.js';
import {roseCorners,roseSeats} from './roseWalk.js';
import {parterreOutline,parterreScroll,urnCentres} from './garden-detail.js';
import {fountainRadius,apronRadius} from './fountain.js';
import {drawWater,drawBridges} from './mapWater.js';
import {millBuildings} from './mill.js';
import {farmBuildings,farmBeds} from './farmPlan.js';
import {hall,deckEdge} from './seehalle.js';
import {trees,views,fall,terrain,onIsland} from './estate.js';
import {roadMaterial,finish,gardenLink,cartRoad,limeSeat,rectoryHedges,gravelCourts,forecourt,turf,villageLots,fences,lodges,buildings,housesUnderGlass,walls,roads,roses,crossings,toHill} from './grounds.js';

// Atlas orientation. World +z is west, +x is south, yaw zero faces east.
export function project(x,z,centre,scale) {
  return [(centre.z-z)*scale,(x-centre.x)*scale];
}
export function heading(yaw) {
  return [Math.cos(yaw),Math.sin(yaw)];
}

// Keep roads and water distinct in both the navigator and the minimap.
const palettes={
  light:{
    paper:'#ebefe6',ink:'#697d70',lakeInk:'#528798',water:'#8fc8d9',shallows:'#d2f0ef',ice:'#d7e8ed',lawn:'#c8ddba',
    wall:'#88786c',gravel:'#fffefa',wood:'#dae7d4',verge:'#ac9978',bridge:'#765234',deck:'#f3dcb3',highway:'#f3d4a6',drive:'#fffdf6',track:'#f8ebd4',footway:'#ede2cc',path:'#927d61',
    fence:'#736448',roof:'#aa9888',house:'#b6a99c',glass:'#9ebbb2',hedge:'#a6be9b',
    rose:'#e4b7ad',contour:'#a18a65a6',route:'#25617b',stone:'#ab9a70',dot:'#176853',arrow:'#196be3',halo:'#ffffff'
  },
  dark:{
    paper:'#303236',ink:'#616469',lakeInk:'#79acba',water:'#305975',shallows:'#68a5b8',ice:'#8196a6',lawn:'#515c53',
    wall:'#d3c6b8',gravel:'#858990',wood:'#3b4141',verge:'#242325',bridge:'#f2c58a',deck:'#9d8467',highway:'#edce92',drive:'#dfd8c7',track:'#b3aa99',footway:'#a39681',path:'#b9ab93',
    fence:'#797c80',roof:'#b4a79a',house:'#aba299',glass:'#79959e',hedge:'#829088',
    rose:'#ba9092',contour:'#c6b9a487',route:'#99d6ff',stone:'#99938b',dot:'#e0e4eb',arrow:'#81bdff',halo:'#1d1f23'
  }
};
const colours=()=>palettes[document.documentElement.dataset.theme]||palettes.light;

// Legacy links are starting extents on one map. The IDs also supply search aliases.
const belvedere=views.findIndex(v=>v.label==='Island Belvedere');
const outer=[...edgeViews,...outViews,...landViews,woodView,...hillViews].map(v=>views.indexOf(v));
export const areas={
  valley:{x:0,z:0,width:2*valleyLimit+200,height:2*valleyLimit+200,ids:[0,3,21,...outer]},
  xxix:{x:38,z:-114,width:515,height:395,ids:[2,1,29,31,16,30]},
  estate:{x:-174,z:163,width:1510,height:1500,ids:[0,3,21,4,17,14,16,18]},
  palace:{x:-27,z:18,width:373,height:374,ids:[0,1,2,5,6,7,8,9,29,views.indexOf(peonyView),...gardenViews.map(v=>views.indexOf(v)),...views.flatMap((v,i)=>['Kitchen','Servants’ annexe'].includes(v.label)?[i]:[])]},
  park:{x:-18,z:231,width:1300,height:1170,ids:[3,33,belvedere,views.indexOf(lowerView),views.findIndex(v=>v.slug==='hryniuk'),32,4,10,11,12,13,14,15,16,17,18,19,30,31]},
  village:{x:-667,z:-134,width:504,height:394,ids:[21,22,23,24,27,20,25,28,26,views.indexOf(funeralView),...villageViews.filter(v=>v.slug!=='smith').map(v=>views.indexOf(v))]}
};
const landmarks={0:'Palace',3:'Great Lake',21:'Village',4:'Estate survey'};
// A few views look across a lawn or street. Their names belong beside
// the buildings, while the blue arrow stays at the observer's feet.
const sites={[funeralView.label]:funeralLot,'Island Belvedere':[-98,450],Boathouse:[-31,309],Orangery:[-49,49.5],'Lake house':[-130,119],
  [latin.label]:churchLots[0],Cerkiew:churchLots[4],Chapel:[81,40],Granary:[16,-278]};
// Use the short side in metres so the same extent reveals the same
// viewpoints in a phone portrait and a desktop landscape.
const positions=views.map(v=>sites[v.label]||v.lot?.slice(0,2)||[v.x,v.z]);
const principal=[...areas.estate.ids,...outer,views.indexOf(lowerView),5,9,11,13,15,20,22,26,27,29];
const local=[...new Set([...principal,...views.keys()])];
const overview=span=>span>=1250;
const level=span=>span>1900?areas.valley.ids:overview(span)?[...areas.estate.ids,...outer]:span>540?principal:local;

export function visibleViews(centre,width,height) {
  return level(Math.min(width,height)).filter(i=>{
    const [x,z]=positions[i];
    return Math.abs(x-centre.x)<=height/2 && Math.abs(z-centre.z)<=width/2;
  });
}

export function areaTitle({x,z},span,index) {
  if(span<=1900 && inWoods(x,z)) return 'Outer woods';
  if(span>1900) return 'Upper valley';
  if(overview(span)) return 'Sarnów estate';
  index??=nearest({x,z});
  const place=views[index];
  const parish=span<=360 && parishPlace({x,z});
  if(parish) return parish;
  if(place===funeralView && Math.hypot(x-place.x,z-place.z)<34) return 'Burial ground';
  if(outer.includes(index) && Math.hypot(x-place.x,z-place.z)<170) return place.label;
  if(Math.abs(x)>1100 || x>530 || z>850 || z< -520) return 'Upper valley';
  if(x< -510 && z<130) return 'Village';
  if(span>900 && z<285) return 'Sarnów park';
  if(x< -365 && z>95 && z<330) return 'Lower mill';
  if(x< -380 && x>= -510 && z<=95) return 'Main park gate';
  if(x>320 && z>370) return 'Upper mill';
  if(z>285 || (z>216 && Math.abs(x)<90)) return 'Great Lake';
  if(z< -185 && x> -90 && x<255) return 'Home farm';
  if(span<=360) {
    if(Math.hypot(x+130,z-119)<65) return 'Lake house';
    if(Math.hypot(x-88,z+115)<60) return 'Stable yard';
    if(Math.hypot(x-81,z-40)<43) return 'Chapel';
  }
  if(x> -380 && x< -196 && z> -250 && z<185) return lowerView.label;
  if(x> -205 && x<145 && z> -178 && z<180) return 'Palace grounds';
  return 'Sarnów park';
}

const wheelFactor=delta=>Math.exp(-Math.max(-.6,Math.min(.6,delta*.002)));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function nearest(point) {
  let best=0,closest=Infinity;
  for(let i=0;i<views.length;i++) {
    const d=(point.x-views[i].x)**2+(point.z-views[i].z)**2;
    if(d<closest) {closest=d;best=i;}
  }
  return best;
}
const region=i=>outer.includes(i)?(edgeViews.includes(views[i])?'village':'upper valley'):i===4?'estate':areas.village.ids.includes(i)?'village':areas.palace.ids.includes(i)?'palace':'park';
const normalise=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/ß/g,'ss').trim();
const onPlate=q=>/^(?:(?:plate|tablica|tafel) )?(?:xxix|29|cart road|droga kolowa|fahrweg|b–b′)$/.test(normalise(q));
export function matches(query) {
  if(onPlate(query)) return areas.xxix.ids;
  const q=normalise(query),exact=[],partial=[];
  views.forEach((view,i)=>{
    // Keep all three languages searchable even after changing the interface.
    const labels=[view.label,...(placeText[view.label]??[])];
    if(labels.some(label=>normalise(label)===q)) {
      exact.push(i);
      return;
    }
    const area=region(i);
    const names=[...labels,...(placeText[landmarks[i]]??[]),
      ...(placeText[area[0].toUpperCase()+area.slice(1)]??[]),view.slug,view.aliases,i===6?'orangerie':'',view.label==='Servants’ annexe'?'servants quarters lodging dienerhaus':'',view===peonyView?"Countess's peonies white peony Duchesse de Nemours piwonie":'',outViews.includes(view)?'farm folwark':'',landmarks[i],area,i===0?'fountain main garden':'',i===23?'Greek Catholic church':'',i===9?'rectory sacristy family crypt krypta':'',
      view.label===latin.label?'Roman Catholic church Latin Catholic church parish church belfry bell tower Kościół parafialny':'',
      view.label==='Stable yard'?'stables horse coach house harness saddlery':'',view.label==='Home farm'?'folwark smithy barn cottages wash-house':'',i===30?'home farm grain':'',i>=29 && i<=31?'XXIX cart road':'',
      i===32?'Lake Pavilion altana nad jeziorem':'',i===33?'Bootshaus boat shed':'',
      i===belvedere?'rotunda spiral stair upper gallery':'',i===3?'boats pier skiff jetty rowing boat':'',i===5?'Seehaus':''];
    if(names.some(name=>name && normalise(name).includes(q))) partial.push(i);
  });
  return exact.concat(partial);
}

const walk=Array.from({length:48},(_,i)=>{
  const z=85+i*4.9;
  return [-9*fall(174,307,z),z];
});

// Store the network in map metres. Separate subpaths of the same width
// share a stroke, so moving the camera only changes the transform.
let roadPaths;
function drawRoads(ctx,centre,scale) {
  if(!roadPaths) {
    roadPaths=new Map();
    for(const route of [[walk,5],...roads,...hillRoads]) {
      const [points,width]=route,material=points===walk?finish.foot:roadMaterial(route);
      const through=throughWalks.has(points) || points===gardenLink || points===hillRoads[1][0];
      const key=(through?-width:width)+'/'+material;
      if(!roadPaths.has(key)) roadPaths.set(key,{width,through,material,path:new Path2D()});
      const {path}=roadPaths.get(key);
      path.moveTo(-points[0][1],points[0][0]);
      for(let i=1;i<points.length;i++) path.lineTo(-points[i][1],points[i][0]);
    }
    // Merge the wearing surface of each wider road over the ends of
    // its feeder lanes. Market aprons wider than 8 m go underneath.
    const priority=width=>width>8?0:width;
    roadPaths=[...roadPaths.values()].sort((a,b)=>priority(a.width)-priority(b.width));
  }
  ctx.save();
  ctx.scale(scale,scale);
  ctx.translate(centre.z,-centre.x);
  const {verge,highway,drive,track,footway,path:trail,gravel}=colours();
  // On a phone the entire forest can fit in 80 pixels. Thin the line
  // work continuously as the map recedes to keep the lake unobscured.
  const pen=.39+.61*fall(.012,.12,scale);
  // Let paths recede before the carriage roads. Lay the verges first
  // so there is no line across the mouth of a side turning.
  for(const outline of [true,false]) {
    for(const {width,path,through,material} of roadPaths) {
      const foot=width<2.5;
      if(scale<.15 && width<2.45) continue;
      if(scale<.45 && width<2.1 && !through) continue;
      const minimum=width>=7?3.4:width>=5?2.7:width>=3.5?2:foot?1.1:1.55;
      const pixels=Math.max(minimum*pen,width*scale);
      const fine=foot && pixels<1.8;
      if(outline && fine) continue;
      ctx.lineWidth=(pixels+(outline?pen*(foot?.94:1.52):0))/scale;
      const fill=material===finish.drive?drive:material===finish.village?highway:
        material===finish.foot?footway:width>8?gravel:track;
      ctx.strokeStyle=outline?verge:fine?trail:fill;
      ctx.stroke(path);
    }
  }
  ctx.restore();
}

function context(canvas) {
  const w=canvas.clientWidth, h=canvas.clientHeight;
  const ratio=Math.min(3,window.devicePixelRatio || 1);
  const W=Math.round(w*ratio), H=Math.round(h*ratio);
  if(canvas.width!==W || canvas.height!==H) {
    canvas.width=W;
    canvas.height=H;
  }
  const ctx=canvas.getContext('2d');
  ctx.setTransform(W/w,0,0,H/h,W/2,H/2);
  ctx.lineJoin='round';
  ctx.lineCap='round';
  return {ctx,w,h};
}

// Construct each set of contours only when its sheet comes into view.
// Plate XXIX uses metre intervals. Above the fields, follow the hill in
// ten-metre steps starting at 410 m above sea level (62 m above the lake).
// Trace crossings in two triangles per cell, avoiding ambiguous saddles.
const contours=[];
function reliefLines(hill=0) {
  if(contours[hill]) return contours[hill];
  const [x0,x1,z0,z1,grid,step]=hill?[270,1610,-915,345,10,10]:[-222,258,-393,144,3,1];
  const path=new Path2D();
  function section(a,b,c) {
    const [lo,mid,hi]=[a,b,c].sort((p,q)=>p[2]-q[2]);
    const cross=(p,q,y,k)=>p[k]+(q[k]-p[k])*(y-p[2])/(q[2]-p[2]);
    const first=hill?Math.max(62,2+10*(1+Math.floor((lo[2]-2)/10))):Math.floor(lo[2])+1;
    for(let y=first;y<=hi[2];y+=step) {
      const p=mid[2]<y?mid:lo,q=mid[2]<y?hi:mid;
      path.moveTo(-cross(lo,hi,y,1),cross(lo,hi,y,0));
      path.lineTo(-cross(p,q,y,1),cross(p,q,y,0));
    }
  }
  let last;
  for(let x=x0;x<=x1;x+=grid) {
    const row=[];
    for(let z=z0;z<=z1;z+=grid) {
      const i=row.length;
      row.push([x,z,terrain(x,z)]);
      if(i && last) {
        section(row[i-1],row[i],last[i]);
        section(last[i-1],row[i-1],last[i]);
      }
    }
    last=row;
  }
  contours[hill]=path;
  return path;
}
// The map and the small moving plan share the same north-up contours.
let forest;
// Sample the same stands as the walk. Fade the symbols in as the
// map approaches the scale of individual trees.
function canopy(ctx,centre,scale,w,h,dark) {
  const step=Math.max(1,2**Math.round(Math.log2(14/(spacing*scale))));
  const metres=step*spacing;
  const from=(x,size)=>Math.floor((x-(size/2+12)/scale)/metres);
  const ax=from(centre.x,h),az=from(centre.z,w);
  const bx=-from(-centre.x,h),bz=-from(-centre.z,w);
  const firs=new Path2D(),crowns=new Path2D();
  for(let i=ax;i<bx;i++) for(let j=az;j<bz;j++) {
    // Vary the selected cell within each stand, anchored to map metres.
    let bits=Math.imul(i,15823)^Math.imul(j,332873);
    bits=Math.imul(bits^(bits>>>16),0x7feb352d);
    const t=sapling(i*step+((bits>>>4)%step),j*step+((bits>>>17)%step));
    if(!t) continue;
    const x=(centre.z-t.z)*scale,y=(t.x-centre.x)*scale;
    const r=Math.min(metres*scale*.29,5.2)*t.scale;
    if(t.fir) {
      firs.moveTo(x,y-1.35*r);
      firs.lineTo(x+.76*r,y+.06*r); firs.lineTo(x+.43*r,y+.06*r);
      firs.lineTo(x+r,y+r); firs.lineTo(x-r,y+r);
      firs.lineTo(x-.43*r,y+.06*r); firs.lineTo(x-.76*r,y+.06*r);
      firs.closePath();
      firs.rect(x-.15*r,y+r,.3*r,.36*r);
    } else {
      crowns.moveTo(x+r,y-.2*r);
      crowns.arc(x,y-.2*r,r,0,Math.PI*2);
      crowns.rect(x-.15*r,y+.7*r,.3*r,.66*r);
    }
  }
  ctx.fillStyle=dark?'#58896e':'#78a681';ctx.fill(crowns);
  ctx.fillStyle=dark?'#80ad8d':'#497956';ctx.fill(firs);
}

function forestOnMap(ctx,centre,scale,dark,w,h) {
  if(!forest) {
    forest=new Path2D();
    for(const ring of [boundary,treeLine]) {
      forest.moveTo(-ring[0][1],ring[0][0]);
      for(const [x,z] of ring) forest.lineTo(-z,x);
      forest.closePath();
    }
  }
  ctx.save();
  ctx.scale(scale,scale);
  ctx.translate(centre.z,-centre.x);
  // Run the same wash into the adjoining woods without outlining the survey limit.
  ctx.fillStyle=colours().wood;
  ctx.fill(forest,'evenodd');
  const opacity=.24*fall(.06,.38,scale);
  if(opacity>0) {
    // The lighter outliers belong on the field side of the survey line too.
    ctx.translate(-centre.z,centre.x);
    ctx.scale(1/scale,1/scale);
    ctx.globalAlpha*=opacity;
    canopy(ctx,centre,scale,w,h,dark);
  }
  ctx.restore();
}

const wideSpan=3800,maxSpan=areas.valley.width+80;
// The last zoom steps ease from tracking the rider to fitting the entire
// forest, leaving space for the area caption along the bottom edge.
export function miniFrame(camera,span,w) {
  const wide=fall(wideSpan,maxSpan,span);
  const scale=(w-26*wide)/span;
  return {x:camera.x*(1-wide)+9*wide/scale,z:camera.z*(1-wide),scale};
}

// Keep an extra quarter of a screen on every side. The cached centre is
// a world coordinate, including at the widest zoom where the arrow travels.
export function miniPlacement(cache,centre,w,h) {
  if(!cache.scale) return null;
  const zoom=centre.scale/cache.scale;
  // Automatic zoom along the shore and at the forest edge changes every
  // step. Reproject continuously, refreshing before lines lose definition.
  if(Math.abs(zoom-1)>.05) return null;
  const [dx,dy]=project(cache.x,cache.z,centre,centre.scale);
  const width=cache.w*zoom,height=cache.h*zoom;
  if(width<w+2*Math.abs(dx)+2 || height<h+2*Math.abs(dy)+2) return null;
  return [dx-width/2,dy-height/2,width,height];
}

// Switch fine roads, walls, beds, steps and boats at the same scales as
// the full sheet, even during the slow automatic zoom beside the lake.
const detailBand=s=>s>4?6:s>1.2?5:s>1.1?4:s>.65?3:s>.58?2:s>=.45?1:s>=.15?0:-1;
const mooring=boat=>boat?.aboard?'rowing':boat?.home?'home':'island';
function miniPaper(ctx,canvas,w,h,cache,centre,camera,building) {
  const {image}=cache;
  // The only boats on the paper are moored. Rowing changes the position
  // arrow, but only boarding or mooring changes the berths and hulls.
  const landing=mooring(camera.boats?.[0]),shed=mooring(camera.boats?.[1]);
  let placement=cache.building===building && cache.landing===landing && cache.shed===shed &&
    cache.width===canvas.width && cache.height===canvas.height &&
    (building || detailBand(cache.scale)===detailBand(centre.scale)) && miniPlacement(cache,centre,w,h);
  if(!placement) {
    const W=canvas.width+2*Math.ceil(canvas.width/4),H=canvas.height+2*Math.ceil(canvas.height/4);
    if(image.width!==W) image.width=W;
    if(image.height!==H) image.height=H;
    const base=image.getContext('2d');
    const sx=canvas.width/w,sy=canvas.height/h;
    base.setTransform(sx,0,0,sy,W/2,H/2);
    base.lineJoin=base.lineCap='round';
    Object.assign(cache,centre,{w:W/sx,h:H/sy,width:canvas.width,height:canvas.height,building,landing,shed});
    if(building) {
      base.fillStyle=colours().paper;
      base.fillRect(-cache.w/2,-cache.h/2,cache.w,cache.h);
      indoorMap(base,camera,colours(),centre.scale,true);
    } else paperMap(base,cache.w,cache.h,centre,camera,false,null);
    placement=[-cache.w/2,-cache.h/2,cache.w,cache.h];
  }
  ctx.drawImage(image,...placement);
}

function draw(canvas,camera,viewport,span,cache,building) {
  const {ctx,w,h}=context(canvas);
  const full=!!viewport;
  const centre=viewport || (building?{x:camera.x,z:camera.z,scale:Math.min(w,h)/span}:miniFrame(camera,span,w));
  const scale=centre.scale;
  const point=(x,z)=>project(x,z,centre,scale);
  if(full) paperMap(ctx,w,h,centre,camera,true,building);
  else miniPaper(ctx,canvas,w,h,cache,centre,camera,building);
  if(!full && building) {
    ctx.save();
    ctx.scale(.73,.73);
    arrow(ctx,camera.yaw,0,0,25);
    ctx.restore();
    return;
  }
  if(!full && span<wideSpan) {
    // The caption and arrow follow the visitor. Check dot clearance every frame.
    for(const i of visibleViews(camera,span,span)) {
      const [a,b]=point(...positions[i]);
      if(Math.hypot(a,b)<10 || b>h/2-22 || (a>w/2-29 && b<29-h/2)) continue;
      ctx.beginPath();ctx.arc(a,b,2.4,0,Math.PI*2);
      ctx.strokeStyle=colours().halo;ctx.lineWidth=2;ctx.stroke();
      ctx.fillStyle=colours().dot;ctx.fill();
    }
  }
  // A find belongs to the observer, never to a pan or a directory search.
  if(camera.wayside && (full?scale*1900>Math.min(w,h):span<wideSpan)) {
    const f=camera.wayside;
    star(ctx,point(camera.x,camera.z),point(f.x,f.z));
  }
  if(!building?.preview) arrow(ctx,camera.yaw,...point(camera.x,camera.z),full?28:22);
}

function paperMap(ctx,w,h,centre,camera,full,building) {
  const {paper,ink,lakeInk,water,lawn,wall,gravel,wood,bridge,fence,roof,house,glass,hedge,rose,stone}=colours();
  const scale=centre.scale,detail=full && scale>.59;
  const point=(x,z)=>project(x,z,centre,scale);
  function line(points,stroke,width,fill) {
    ctx.beginPath();
    for(const p of points) ctx.lineTo(...point(...p));
    if(fill) {
      ctx.closePath();
      ctx.fillStyle=fill;ctx.fill();
    }
    ctx.lineWidth=width;
    ctx.strokeStyle=stroke;ctx.stroke();
  }
  function ellipse(x,z,a,b,fill,stroke=ink,weight=.7) {
    ctx.beginPath();
    ctx.ellipse(...point(x,z),b*scale,a*scale,0,0,Math.PI*2);
    ctx.fillStyle=fill;ctx.fill();
    ctx.lineWidth=weight;ctx.strokeStyle=stroke;ctx.stroke();
  }
  function rect(x,z,a,b,fill,stroke=ink) {
    line([[x,z],[x+a,z],[x+a,z+b],[x,z+b]],stroke,.73,fill);
  }
  ctx.fillStyle=paper;ctx.fillRect(-w/2,-h/2,w,h);
  const dark=document.documentElement.dataset.theme==='dark';
  for(const [polys,fill] of [[woods,wood],[fields,dark?'#4b4741':'#efead7'],[meadows,lawn]])
    for(const outline of polys) line(outline,fill,.6,fill);
  if(Math.max(Math.abs(centre.x)+h/(2*scale),Math.abs(centre.z)+w/(2*scale))>clearCentre)
    forestOnMap(ctx,centre,scale,dark,w,h);
  if(full && scale>.14) for(const [x,z,r] of trees) {
    if(Math.abs(x-centre.x)*scale>h*.5+8 || Math.abs(z-centre.z)*scale>w*.5+8) continue;
    if(r>1 || r<.49) continue;
    const radius=(r-.35)*14;
    if(radius*scale<.8) continue;
    ellipse(x,z,radius,radius,wood,wood,.4);
  }
  const hillInFrame=scale>.15 && Math.abs(centre.x-940)<670+h/(2*scale) &&
    Math.abs(centre.z+285)<630+w/(2*scale);
  if(hillInFrame && !centre.plate) {
    ctx.save();
    ctx.scale(scale,scale);
    ctx.translate(centre.z,-centre.x);
    ctx.strokeStyle=colours().contour;
    ctx.globalAlpha=full?.69:.52;
    ctx.lineWidth=(full?.96:.78)/scale;
    ctx.stroke(reliefLines(1));
    ctx.restore();
  }
  if(full && centre.plate) {
    ctx.save();
    ctx.scale(scale,scale);
    ctx.translate(centre.z,-centre.x);
    ctx.strokeStyle=colours().contour;
    ctx.lineWidth=.82/scale;
    ctx.stroke(reliefLines());
    ctx.restore();
  }
  if(detail) {
    for(let i=0;i<9;i++) for(let j=0;j<9;j++)
      ellipse(111+i*6.05,-173-j*6.05,1.9,1.9,hedge,hedge,.35);
  }
  drawWater(ctx,centre,colours(),camera.lakeFrozen,w,h);
  drawRoads(ctx,centre,scale);
  if(hillInFrame && scale>.44) {
    const {x,z,yaw}=BELWEDER,c=Math.cos(yaw),s=Math.sin(yaw);
    const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
    const rim=Array.from({length:25},(_,i)=>at(4.5*Math.cos(i*Math.PI/24),-4.5*Math.sin(i*Math.PI/24)));
    line([at(3.5,2.4),...rim,at(-3.5,2.4)],stone,.8,gravel);
    if(scale>3) {
      line(rim,wall,.47*scale);
      for(const [u,v] of [[-2.27,-.23],[2.26,.32]]) line([at(u-1,v),at(u+1,v)],fence,.53*scale);
      ellipse(...at(-3.06,1.6),.46,.46,stone);
      ellipse(...at(1.48,-2.96),.28,.28,'#a88651',wall,.5);
    }
  }
  for(const [x,z,w,d] of gravelCourts) rect(x-w/2,z-d/2,w,d,gravel,gravel);
  drawBridges(ctx,centre,colours(),w,h);
  if(detail) for(const [x,z,a,b] of fences) line([[x,z],[a,b]],fence,.8);
  for(const [x,z,a,b,angle=0] of villageLots) {
    if((Math.abs(x-centre.x)-a-b)*scale>h/2 || (Math.abs(z-centre.z)-a-b)*scale>w/2) continue;
    const c=Math.cos(angle),s=Math.sin(angle);
    line([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
      [x+u*c*a/2-v*s*b/2,z+v*c*b/2+u*s*a/2]),ink,.64,house);
  }
  // At walking scale show the head and foot of each plot. The broad
  // survey keeps the cemetery outline and the existing destination pin.
  if(scale>1.45 && Math.abs(centre.x+775)<h/(2*scale)+74 && Math.abs(centre.z+86)<w/(2*scale)+56) {
    ctx.save();
    ctx.scale(scale,scale);
    ctx.translate(centre.z,-centre.x);
    for(const {x,z,length,width,kind} of graves) {
      ctx.fillStyle=kind==='turf'?hedge:stone;
      ctx.fillRect(-z-.18,x-width/2,length,width);
      if(kind!=='turf') {
        ctx.fillStyle=ink;
        ctx.fillRect(-z-.14,x-width/2,.26,width);
      }
    }
    const [x,z]=calvary;
    ctx.fillStyle=ink;
    ctx.fillRect(-z-.29,x-1.45,.58,2.9);
    ctx.fillRect(-z-1.08,x-.78,2.16,.52);
    ctx.restore();
  }
  // West portal. At village scale the steps read as one stone landing.
  // The coloured threshold lines up with the same mark on the indoor plan.
  if(scale>1.1) {
    const {x,z,door}=latin,west=z-door;
    rect(x-2.59,west,5.18,2.28,stone);
    if(scale>4) for(let i=1;i<5;i++) {
      const edge=west+2.28-i*.36,half=(5.18-i*.19)/2;
      line([[x-half,edge],[x+half,edge]],ink,.7);
    }
    line([[x-1.22,west],[x+1.22,west]],colours().route,Math.max(2,.68*scale));
  }
  for(const [x,z,a,b] of farmBeds) rect(x-a/2,z-b/2,a,b,lawn);
  for(const [x,z,a,b] of [...millBuildings,...farmBuildings,...lodges])
    rect(x-a/2,z-b/2,a,b,house);
  if(detail && scale>1.1) for(const side of [-1,1]) {
    const z=gateZ+side*pierOffset;
    line([[gateX,z],[gateX,gateZ+side*6.5]],fence,1);
    rect(gateX-pierWidth/2,z-pierWidth/2,pierWidth,pierWidth,stone,ink);
  }
  ellipse(0,-45.2,7.2,5.4,lawn);
  for(const outline of forecourt) line(outline,gravel,.6,gravel);
  line(turf,hedge,.65,lawn);
  rect(-42,0,84,10,gravel);
  rect(-36.5,12.5,73,75,gravel,stone);
  for(const sx of [-1,1]) for(const sz of [-1,1]) {
    line(parterreOutline(sx,sz),hedge,.7,lawn);
    if(detail && scale>1.25) for(const side of [-1,1])
      line(parterreScroll(sx,sz,side),hedge,.35,hedge);
  }
  if(scale>.65) for(const {x,z,a,b} of borders) ellipse(x,z,a,b,lawn,hedge,.62);
  if(scale>.65) ellipse(0,51,apronRadius,apronRadius,gravel,stone,.6);
  ellipse(0,51,fountainRadius,fountainRadius,water,lakeInk);
  if(detail && scale>2.5) {
    for(const [x,z] of urnCentres) ellipse(x,z,.8,.8,gravel,stone,.75);
    ellipse(0,51,1.24,1.24,stone,gravel,.8);
  }
  if(!building || !camera.inPalace) line([[-42,-46],[-28,-46],[-28,-22],[-10,-22],[-10,-24.5],[10,-24.5],
        [10,-22],[28,-22],[28,-46],[42,-46],[42,2],
        [28,2],[28,0],[10,0],[10,2.5],[-10,2.5],[-10,0],[-28,0],[-28,2],[-42,2]],
        ink,.9,wall);
  if(scale>.58) for(const [x,z,a,b] of walls) line([[x,z],[a,b]],ink,detail?1.1:.72);
  if(detail) for(const {x,z,c,s} of parkSeats)
    line([[x-c,z-s],[x+c,z+s]],ink,Math.max(1,.5*scale));
  if(detail) for(const arc of roseCorners) line(arc,gravel,.65,gravel);
  if(detail) for(const {x,z} of roseSeats) line([[x,z-2.6],[x,z+2.6]],ink,Math.max(1,.5*scale));
  if(detail) line([limeSeat.slice(0,2),limeSeat.slice(2)],ink,.85);
  if(detail) for(const [a,b,c,d] of rectoryHedges) line([[a,b],[c,d]],hedge,detail?1.35:.7);
  for(const outline of [chapel,porch,sacristy,rectory]) line(outline,ink,.72,roof);
  if(detail) for(const [x,z] of roses) ellipse(x,z,2.9,2.9,rose,stone,.6);
  if(!building?.garden) for(const [x,z] of housesUnderGlass) rect(x-3.5,z-9,7,18,glass);
  for(const [name,x,z,a,b] of buildings) {
    if(building?.garden && yardKinds.includes(name)) continue;
    rect(x-a/2,z-b/2,a,b,['shed','coach','stable','carriage'].includes(name)?wall:roof);
  }
  for(const [x,z,a,b] of crossings) rect(x-a/2,z-b/2,a,b,stone);
  if(!building?.garden) {
    rect(-61,17.5,13,64,glass);
    rect(-62,41.5,16,16,glass);
  }
  const hillRect=(a,b,u,v,fill)=>line([[a,b],[u,b],[u,v],[a,v]].map(p=>toHill(...p)),ink,.64,fill);
  hillRect(-25.5,10.4,25.5,15.2,gravel);
  hillRect(-25.5,-10.4,25.5,10.4,roof);
  hillRect(-5.25,-10.4,5.25,10.4,stone);
  for(const sign of [-1,1]) hillRect(sign*12,-2,sign*16,2,paper);
  if(!building?.shed) rect(-37,299,12,21,wall);
  rect(-10.7,312,3.4,31,wall);
  rect(-16,340,14,3,wall);
  const {x:ix,z:iz}=islandPier;
  line(islandWalk,gravel,Math.max(.9,1.55*scale));
  rect(ix-1,iz,2,11.5,bridge);
  rect(ix-3,iz-1,6,2,bridge);
  if(scale>1.2) {
    rect(-10,343,2,.82,wall);
    for(const {x,z,yaw,aboard,inside} of camera.boats||[]) {
      if(aboard || inside && z<320) continue;
      const c=Math.cos(yaw),s=Math.sin(yaw),k=inside?.9:1;
      line([[-3,-.52],[-1,-.9],[1,-.77],[3,0],[1,.77],[-1,.9],[-3,.52]]
        .map(([a,b])=>[x+k*(s*a+c*b),z+k*(s*b-c*a)]),ink,.72,gravel);
    }
  }
  // Small rings identify both usable berths without adding more map pins.
  if(camera.boat) {
    const r=(full?5:7)/scale;
    const home=camera.boat.inside?[-28.8,320]:[-9,344];
    for(const [x,z] of [home,[ix,iz]]) ellipse(x,z,r,r,colours().dot,colours().halo,2);
  }
  rect(hall.x-hall.width/2,hall.z,hall.width,hall.covered,roof);
  line([[hall.x-4,hall.z+hall.covered],[hall.x+4,hall.z+hall.covered],
    ...[4,2,0,-2,-4].map(x=>[hall.x+x,hall.z+deckEdge(x)])],ink,.73,bridge);
  ellipse(-27,255,5,5,roof);
  ellipse(111,189,5.2,5.2,roof);
  ellipse(172,111,9.6,9.6,lawn);
  rect(162.6,109,4,4,wall);
  ellipse(-98,450,7,7,gravel,ink,1.4);
  if(full && centre.plate) {
    ctx.save();
    line(cartRoad,colours().halo,4.2);
    ctx.setLineDash([5,4]);
    line(cartRoad,colours().route,2.4);
    ctx.restore();
  }
  if(full && building) {
    ctx.save();
    ctx.translate(...point(camera.x,camera.z));
    indoorMap(ctx,building.preview??camera,colours(),scale);
    ctx.restore();
  }
}

// At a wide zoom a short leader prevents the position arrow from
// swallowing the star. The leader ends at the object's true position.
function star(ctx,[u,v],[x,y]) {
  const d=Math.hypot(x-u,y-v);
  ctx.save();
  if(d<22) {
    const a=Math.atan2(y-v,x-u);
    ctx.beginPath(); ctx.moveTo(x,y);
    x=u+22*Math.cos(a); y=v+22*Math.sin(a);
    ctx.lineTo(x,y);ctx.strokeStyle='#765026';ctx.lineWidth=1.3;ctx.stroke();
  }
  ctx.translate(x,y);
  ctx.beginPath();ctx.arc(0,0,8,0,2*Math.PI);
  ctx.fillStyle='#543916';ctx.fill();
  ctx.lineWidth=1.5;ctx.strokeStyle='#fff5ce';ctx.stroke();
  ctx.beginPath();
  for(let j=0;j<8;j++) {
    const a=j*Math.PI/4,r=j%2?2.45:6.6;
    ctx.lineTo(r*Math.sin(a),r*Math.cos(a));
  }
  ctx.closePath();ctx.fillStyle='#ffda7b';ctx.fill();
  ctx.restore();
}

// A single blue position marker is shared by the two maps.
function arrow(ctx,yaw,x,y,radius) {
  const {arrow:blue,halo}=colours();
  ctx.save();
  ctx.translate(x,y); ctx.rotate(yaw);
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,radius,-.55,.55);ctx.closePath();
  ctx.fillStyle=blue+'38';ctx.fill();
  ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-6,-6);ctx.lineTo(-3,0);ctx.lineTo(-6,6);ctx.closePath();
  ctx.strokeStyle=halo;ctx.lineWidth=4;ctx.stroke();
  ctx.fillStyle=blue;ctx.fill();ctx.restore();
}

// Place names beside their actual coordinates, leaving room for the
// position arrow and map tools. A crowded name stays in the directory.
export function labelBox(x,y,w,h,width,height,occupied,gap=10) {
  for(const [left,top] of [[x+gap,y-h/2],[x-w-gap,y-h/2],[x-w/2,y+gap],[x-w/2,y-h-gap]]) {
    const right=left+w, bottom=top+h;
    if(left<5||top<5||right>width-5||bottom>height-5) continue;
    if(occupied.some(([a,b,c,d])=>left<c+4 && top<d+4 && right>a-4 && bottom>b-4)) continue;
    return [left,top,right,bottom];
  }
}

export function estateMap(camera,go,resetInput,depart) {
  const $=s=>document.querySelector(s);
  const mini=$('#minimap'), plan=$('#plan');
  const panel=mini.querySelector('canvas'), sheet=$('.sheet canvas');
  const search=$('#search'), list=$('#places'), labels=$('#labels');
  const heading=$('#map-area'),miniArea=$('#mini-area');
  const cache={image:document.createElement('canvas')};
  let viewport,ids=[],previous='',focus=-1,mapOnly=false,lastSurvey=false;
  let dots=[],directoryKey='',results=[],savedView=null;
  // An indoor wheel adjustment must leave the outdoor zoom intact.
  let manualSpan, indoorSpan, lastInterior, wasInPalace;
  // Ease out far enough to see the approaching edge. A visitor's manual
  // zoom always takes precedence over the automatic framing.
  function miniSpan() {
    if(manualSpan!=null) return manualSpan;
    if(lastSurvey) return 1150;
    const normal=215+175*fall(115,315,camera.z);
    if(Math.max(Math.abs(camera.x),Math.abs(camera.z))<1800) return normal;
    const d=toEdge(camera.x,camera.z);
    return normal+(1120-normal)*(1-fall(warningDistance,warningDistance+190,d));
  }
  mini.onwheel=e=>{
    e.preventDefault();
    if(lastInterior) indoorSpan=Math.max(10,Math.min(55,indoorSpan/wheelFactor(e.deltaY)));
    else manualSpan=Math.max(90,Math.min(maxSpan,miniSpan()/wheelFactor(e.deltaY)));
    previous='';
    cache.scale=null;
    update(lastSurvey);
  };
  const floorPanel=$('#map-floors'),options=$('#floor-options');
  let floors,preview;
  function labelFloor(button,label) {
    const compact={Cellars:'Cellars (short)',Ground:'Ground (short)',First:'First (short)',Attic:'Attic (short)'};
    button.textContent=document.documentElement.lang==='de' && compact[label]?t(compact[label]):t(label);
    button.title=button.ariaLabel=t(label);
  }
  function setupFloors() {
    floors=mapFloors(camera,lastSurvey);
    preview=null;
    floorPanel.hidden=!floors;
    options.replaceChildren();
    floors?.levels.forEach(({label},i)=>{
      const button=document.createElement('button');
      labelFloor(button,label);
      button.setAttribute('aria-current',i===floors.current);
      button.setAttribute('aria-pressed',i===floors.current);
      button.onclick=()=>selectFloor(i);
      options.append(button);
    });
  }
  const interior=()=>preview??indoorBounds(camera,lastSurvey);
  function localPlan(building,w,h) {
    if(!building || Math.min(w,h)/viewport.scale>=180) return false;
    return Math.abs(building.x-viewport.x)<(h/viewport.scale+building.height)/2 &&
      Math.abs(building.z-viewport.z)<(w/viewport.scale+building.width)/2;
  }
  function selectFloor(i) {
    const old=interior();
    preview=null;
    if(i!==floors.current) {
      const level=floors.levels[i];
      const view={...camera,stair:null,...level.state};
      preview={...indoorBounds(view,lastSurvey),preview:view};
      if(level.title) preview.title=level.title;
    }
    Array.from(options.children).forEach((button,index)=>button.setAttribute('aria-pressed',index===i));
    const building=interior();
    // Keep matching rooms aligned when comparing two storeys. Refit a
    // different footprint, such as the bell tower or Seehaus north cellar.
    if(search.value || (camera.inSee && i===0) || old.width!==building.width || old.height!==building.height ||
       !localPlan(building,sheet.clientWidth,sheet.clientHeight)) return centreHere(true);
    paint();
  }
  const maximum=()=>interior()?32:10;
  const current=()=>nearest(camera);
  const entries=views.map((view,i)=>{
    const row=document.createElement('button'),pin=document.createElement('button');
    pin.className='pin';
    // The parallel directory has a keyboard-accessible entry for every pin.
    pin.tabIndex=-1;
    row.hidden=pin.hidden=true;
    labels.append(pin);
    for(const button of [row,pin]) {
      button.onclick=()=>visit(i);
      button.onpointerenter=e=>{if(e.pointerType==='mouse') highlight(i);};
      button.onpointerleave=()=>highlight(-1);
    }
    row.onfocus=()=>highlight(i);
    row.onblur=()=>highlight(-1);
    return {row,pin};
  });
  function highlight(i) {
    if(i===focus) return;
    focus=i;
    entries.forEach(({row,pin},j)=>{
      row.classList.toggle('highlight',i===j);
      pin.classList.toggle('highlight',i===j);
    });
    if(plan.open && (i<0 || entries[i].pin.hidden)) paint();
  }
  function visit(i) {
    if(mapOnly) {
      go(i);
      lastSurvey=!!views[i].y;
      centreHere();
      return;
    }
    depart(()=>{
      plan.close();
      go(i);
    });
  }
  // A pan need not rebuild the buttons or disturb the reader's scroll position
  // unless a viewpoint has actually entered or left the map.
  function directory(w,h,building) {
    const span=Math.min(w,h)/viewport.scale;
    const localFloor=localPlan(building,w,h);
    const title=viewport.plate?t('Plate XXIX · Cart road'):placeName(localFloor?building.title:areaTitle(viewport,span));
    if(heading.textContent!==title) heading.textContent=title;
    if(!mapOnly) {
      const room=building?.garden?glassRoom(camera.x,camera.z).name:camera.service?serviceRoom(camera):camera.inPalace?palaceRoom(camera.x,camera.z,camera.palaceRise):camera.inSee?seeRoom(camera):'';
      $('#map-note').textContent=viewport.plate?t('Plate XXIX · Cart road B–B′ · 1 m contours'):
        localFloor && building.preview?t('Select the target to return to your floor.'):
        localFloor?(room?placeName(room)+' · ':'')+t('Zoom out to see more of the estate.'):
        t('Zoom in for more viewpoints. Select a place to go there.');
    }
    const q=search.value.trim();
    const next=q?results:visibleViews(viewport,w/viewport.scale,h/viewport.scale);
    const broad=!q && span>540;
    const key=[!!q,broad,...next].join(',');
    if(key===directoryKey) return;
    directoryKey=key;
    focus=-1;
    list.replaceChildren();
    ids=next;
    entries.forEach(({pin,row})=>{
      row.classList.remove('highlight');
      pin.classList.remove('highlight');
      pin.hidden=true;
    });
    for(const i of ids) {
      const {row,pin}=entries[i];
      row.hidden=false;
      pin.textContent=row.textContent=t((broad && landmarks[i])||views[i].label);
      row.setAttribute('aria-current',distance(camera,views[i])<4);
      list.append(row);
    }
    if(!ids.length) {
      const empty=document.createElement('p');
      empty.textContent=t(q?'No places found.':'No viewpoints here. Zoom out or drag the map.');
      list.append(empty);
    }
    list.scrollTop=0;
  }
  function fit({x,z,width,height}) {
    // A short phone screen temporarily folds the map under the search field.
    const h=sheet.clientHeight || size || sheet.clientWidth;
    viewport={x,z,scale:Math.min(sheet.clientWidth/width,h/height,maximum())};
  }
  function centreHere(keepFloor=false) {
    if(!keepFloor) setupFloors();
    search.blur();
    search.value='';
    savedView=null;
    const building=interior();
    if(building) {
      fit({...building,width:building.width+24,height:building.height+24});
    } else {
      const span=miniSpan();
      const wide=fall(wideSpan,maxSpan,span);
      fit({x:camera.x*(1-wide),z:camera.z*(1-wide),width:span,height:span});
    }
    directoryKey='';
    paint();
  }
  function show(name) {
    if(name==='here') return centreHere();
    setupFloors();
    search.value='';
    savedView=null;
    directoryKey='';
    fit(areas[name]);
    if(name==='xxix') {
      search.value='XXIX';
      results=matches(search.value);
      viewport.plate=true;
    }
    paint();
  }
  function open(name) {
    resetInput();
    plan.showModal();
    show(name);
  }
  function paint() {
    if(!plan.open||!viewport||!sheet.clientWidth) return;
    const w=sheet.clientWidth,h=sheet.clientHeight;
    const building=interior();
    if(!h) return directory(w,size || w,building);
    viewport.x=Math.max(-valleyLimit,Math.min(valleyLimit,viewport.x));
    viewport.z=Math.max(-valleyLimit,Math.min(valleyLimit,viewport.z));
    viewport.scale=Math.max(minimum(),viewport.scale);
    const scale=viewport.scale;
    directory(w,h,building);
    const shown=preview && !localPlan(building,w,h)?indoorBounds(camera,lastSurvey):building;
    draw(sheet,camera,viewport,null,null,shown);
    const ctx=sheet.getContext('2d');
    const bar=[1,2,5,10,20,50,100,200,500,1000].filter(m=>m*scale<Math.min(w*.31,105)).at(-1)||1;
    $('#scale').textContent=bar+' m';
    $('#scale').style.width=bar*scale+'px';
    $('#zoom-out').disabled=scale<=minimum();
    $('#zoom-in').disabled=scale>=maximum();
    const [u,v]=project(camera.x,camera.z,viewport,scale);
    const taken=[[0,0,43,57],[w-63,h-145,w,h],[0,h-44,bar*scale+29,h],
      [w/2+u-10,h/2+v-10,w/2+u+10,h/2+v+10]];
    // Leave the turn off the high road and the bend at the gate visible
    // even when a label would otherwise fall to the west of the tower.
    if(scale>.59) {
      const [path,width]=churchRoads[0],r=width*scale/2;
      let last;
      for(const p of path) {
        const [a,b]=project(...p,viewport,scale);
        if(last) taken.push([w/2+Math.min(a,last[0])-r,h/2+Math.min(b,last[1])-r,
          w/2+Math.max(a,last[0])+r,h/2+Math.max(b,last[1])+r]);
        last=[a,b];
      }
    }
    // The directory still offers the outside viewpoint. Keep its pin
    // and neighbouring labels off the rooms and staircases.
    let floor;
    if(building) {
      const [a,b]=project(building.x,building.z,viewport,scale);
      const dx=building.width*scale/2,dy=building.height*scale/2;
      floor=[w/2+a-dx,h/2+b-dy,w/2+a+dx,h/2+b+dy];
      taken.push(floor);
    }
    dots=[];
    const active=current();
    const sequence=[...new Set([focus,active,...ids])].filter(i=>ids.includes(i));
    // Reserve every point before placing any type so adjacent destinations
    // cannot hide one another, even when their names have different lengths.
    const points=sequence.map(i=>{
      const [x,z]=positions[i];
      const [a,b]=project(x,z,viewport,scale);
      const px=w/2+a,py=h/2+b;
      taken.push([px-5,py-5,px+5,py+5]);
      return [a,b];
    });
    // Measure all names in one layout pass, including after a font swap.
    for(const i of sequence) entries[i].pin.hidden=false;
    const sizes=sequence.map(i=>[entries[i].pin.offsetWidth,entries[i].pin.offsetHeight]);
    sequence.forEach((i,k)=>{
      const {pin}=entries[i],view=views[i];
      const [a,b]=points[k];
      const x=a+w/2,y=b+h/2;
      pin.hidden=true;
      if(x<0||y<0||x>w||y>h) return;
      if(floor && x>=floor[0] && x<=floor[2] && y>=floor[1] && y<=floor[3]) return;
      const isHere=distance(camera,view)<4;
      dots.push({x,y,i});
      const nearArrow=Math.hypot(a-u,b-v)<14;
      if(!nearArrow) {
        ctx.beginPath();ctx.arc(a,b,i===focus?6:3.6,0,Math.PI*2);
        ctx.strokeStyle=colours().halo;ctx.lineWidth=3;ctx.stroke();
        ctx.fillStyle=colours().dot;ctx.fill();
      }
      const box=labelBox(x,y,...sizes[k],w,h,taken,nearArrow?16:10);
      if(!box) return;
      taken.push(box);
      pin.classList.toggle('current',isHere);
      pin.style.left=box[0]+'px';
      pin.style.top=box[1]+'px';
      pin.hidden=false;
    });
  }
  const minimum=()=>Math.min(sheet.clientWidth/maxSpan,sheet.clientHeight/maxSpan);
  function zoom(factor,dx=0,dy=0) {
    const old=viewport.scale;
    viewport.scale=Math.max(minimum(),Math.min(maximum(),old*factor));
    viewport.z+=dx*(1/viewport.scale-1/old);
    viewport.x-=dy*(1/viewport.scale-1/old);
    paint();
  }
  $('#zoom-in').onclick=()=>zoom(1.55);
  $('#zoom-out').onclick=()=>zoom(1/1.55);
  $('#locate').onclick=()=>centreHere();
  $('#overview').onclick=()=>show('valley');
  // Zoom under the pointer even when a name lies beneath it.
  const surface=sheet.parentElement;
  surface.onwheel=e=>{
    if(e.target.closest('.map-tools')) return;
    e.preventDefault();
    const rect=sheet.getBoundingClientRect();
    zoom(wheelFactor(e.deltaY),
      e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2);
  };
  const pointers=new Map();
  let moved=0, pressedPin;
  function gesture() {
    const [a,b]=pointers.values();
    if(!b) return a;
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))};
  }
  surface.onpointerdown=e=>{
    if(e.button!==0 || e.target.closest('.map-tools') || pointers.size>=2) return;
    moved=pointers.size?Infinity:0;
    pressedPin=e.target.closest('.pin');
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    surface.setPointerCapture(e.pointerId);
  };
  surface.onpointermove=e=>{
    if(!pointers.has(e.pointerId)) return;
    const before=gesture();
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const after=gesture();
    const dx=after.x-before.x,dy=after.y-before.y;
    moved+=Math.hypot(dx,dy);
    if(moved<=5) return;
    viewport.z+=dx/viewport.scale;
    viewport.x-=dy/viewport.scale;
    if(after.d) {
      const rect=sheet.getBoundingClientRect();
      zoom(after.d/before.d,after.x-rect.left-rect.width/2,after.y-rect.top-rect.height/2);
    } else paint();
  };
  surface.onpointerup=e=>{
    if(!pointers.delete(e.pointerId) || moved>5) return;
    if(pressedPin) {pressedPin.click();return;}
    const d=p=>Math.hypot(p.x-e.offsetX,p.y-e.offsetY);
    const dot=dots.slice().sort((a,b)=>d(a)-d(b))[0];
    if(dot && d(dot)<13) visit(dot.i);
  };
  surface.onlostpointercapture=surface.onpointercancel=e=>pointers.delete(e.pointerId);
  plan.addEventListener('close',()=>pointers.clear());

  function searchPlaces() {
    const q=search.value.trim();
    if(!q) {
      if(savedView) viewport=savedView;
      savedView=null;
      viewport.plate=false;
    } else {
      savedView??={...viewport,plate:false};
      results=matches(q);
      if(onPlate(q)) fit(areas.xxix);
      else if(results.length) {
        const xs=results.map(i=>positions[i][0]),zs=results.map(i=>positions[i][1]);
        const top=Math.min(...xs),bottom=Math.max(...xs),left=Math.max(...zs),right=Math.min(...zs);
        fit({x:(top+bottom)/2,z:(left+right)/2,
          width:Math.max(220,(left-right)*1.38),height:Math.max(220,(bottom-top)*1.38)});
      }
      viewport.plate=onPlate(q);
    }
    paint();
  }
  search.oninput=searchPlaces;
  search.onkeydown=e=>{
    if(e.key==='Enter' && ids.length) {e.preventDefault();visit(ids[0]);}
    if(e.key==='ArrowDown' && ids.length) {e.preventDefault();entries[ids[0]].row.focus();}
    if(e.key==='Escape' && search.value) {e.preventDefault();search.value='';searchPlaces();}
  };
  $('#navigate').onclick=()=>open('valley');
  $('#location').onclick=mini.onclick=()=>open('here');
  update.setMinimap=visible=>{
    if(visible===!mini.hidden) return;
    mini.hidden=!visible;
    previous='';
  };
  plan.oncancel=e=>{if(mapOnly)e.preventDefault();};
  plan.onclick=e=>{
    if(e.target!==plan||mapOnly) return;
    const b=plan.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) plan.close();
  };
  let size=0;
  new ResizeObserver(()=>{
    const next=Math.min(sheet.clientWidth,sheet.clientHeight);
    if(!plan.open) {size=0;return;}
    if(!next) return;
    if(size && size!==next) {
      for(const view of [viewport,savedView]) if(view) view.scale=Math.min(maximum(),view.scale*next/size);
    }
    size=next;
    paint();
  }).observe(sheet);
  window.addEventListener('resize',()=>{previous='';cache.scale=null;});
  window.addEventListener('themechange',()=>{
    previous='';
    cache.scale=null;
    paint();
  });
  document.fonts.ready.then(()=>{previous='';cache.scale=null;paint();});
  const mapOnlyNote='Map only. The 3D walk requires WebGL 2.';
  document.addEventListener('sarnowlanguage',()=>{
    directoryKey=previous='';
    if(plan.open) {
      floors?.levels.forEach(({label},i)=>labelFloor(options.children[i],label));
      const note=$('#map-note');
      if(mapOnly && !note.querySelector('a')) note.textContent=t(mapOnlyNote);
      paint();
    } else if(Number.isFinite(camera.x) && Number.isFinite(camera.z)) update(lastSurvey);
  });
  let lakeFrozen=false;
  function update(survey) {
    if(lakeFrozen!==camera.lakeFrozen) {
      lakeFrozen=camera.lakeFrozen;
      previous='';
      cache.scale=null;
      paint();
    }
    if(plan.open || document.body.classList.contains('hide')) return;
    lastSurvey=survey;
    const key=[camera.x,camera.z,camera.yaw,survey,camera.service,camera.serviceRise,camera.inSee,camera.seeLevel,camera.inPalace,camera.inChurch,camera.palaceRise,camera.gallery,camera.belfry,camera.loft,!!camera.stair,camera.wayside?.id,mooring(camera.boats?.[0]),mooring(camera.boats?.[1])].join(',');
    if(key===previous) return;
    previous=key;
    const i=current();
    const building=indoorTitle(camera,survey);
    if(building!==lastInterior) {
      if(!camera.inPalace || !wasInPalace) indoorSpan=camera.belfry||camera.stair?.tower?12:camera.inPalace?22:20;
      wasInPalace=camera.inPalace;
      lastInterior=building;
    }
    const find=camera.wayside,range=find?distance(camera,find):Infinity;
    const span=miniSpan();
    const title=find && span<wideSpan?(range<=readAt?t(find.title):'✦ '+Math.ceil(range)+' m'):placeName(building||areaTitle(camera,span,i));
    if(miniArea.textContent!==title) {
      miniArea.textContent=title;
      mini.setAttribute('aria-label',t('Open map')+' · '+title);
    }
    const name=placeName(range<=readAt?find.title:camera.service?serviceRoom(camera):camera.inSee?seeRoom(camera):camera.inPalace?palaceRoom(camera.x,camera.z,camera.palaceRise):camera.inChurch || (!survey && glassRoom(camera.x,camera.z))?building:survey?camera.label:camera.boat?'Great Lake':
      Math.abs(camera.x)<3.18 && camera.z<=court.z && camera.z>court.z-apronDepth?'Court entrance':
      camera.x> -68 && camera.x< -47 && camera.z> -7 && camera.z<17.5?'Garden yard':
      Math.abs(camera.x)<6.45 && camera.z>=westTop && camera.z<westFoot?'Terrace steps':
      Math.abs(camera.x)<6.45 && camera.z>=westFoot && camera.z<=87.5?'Parterre':
      onIsland(camera.x,camera.z)?(camera.z>=430 && Math.abs(camera.x+98)<9?'Belvedere':'Island'):
      parishPlace(camera) || (distance(camera,views[i])<36?views[i].label:areaTitle(camera,215,i)));
    if($('#location span').textContent!==name) $('#location span').textContent=name;
    if(!mini.hidden) draw(panel,camera,null,building?indoorSpan:span,cache,building);
  }
  // Save the distance across the short side, independent of screen size.
  update.snapshot=()=>{
    const spanOf=v=>v && {x:v.x,z:v.z,span:(size||Math.min(sheet.clientWidth,sheet.clientHeight))/v.scale};
    return {manualSpan,indoorSpan,building:lastInterior,
      open:plan.open && {view:spanOf(viewport),prior:spanOf(savedView),
        query:search.value,scroll:list.scrollTop}};
  };
  update.restore=(saved,survey)=>{
    if(!saved) return;
    lastSurvey=survey;
    if(saved.manualSpan>=90 && saved.manualSpan<=maxSpan && Number.isFinite(saved.manualSpan))
      manualSpan=saved.manualSpan;
    if(saved.building && saved.building===indoorTitle(camera,survey) &&
       Number.isFinite(saved.indoorSpan) && saved.indoorSpan>=10 && saved.indoorSpan<=55) {
      lastInterior=saved.building;
      wasInPalace=camera.inPalace;
      indoorSpan=saved.indoorSpan;
    }
    previous='';
    const state=saved.open;
    const valid=v=>v && [v.x,v.z,v.span].every(Number.isFinite) && v.span>0;
    if(!valid(state?.view)) return;
    if(!plan.open) open('estate');
    const unpack=({x,z,span})=>({x,z,scale:Math.min(maximum(),Math.min(sheet.clientWidth,sheet.clientHeight)/span)});
    search.value=typeof state.query==='string'?state.query:'';
    results=matches(search.value);
    savedView=valid(state.prior)?unpack(state.prior):null;
    viewport=unpack(state.view);
    viewport.plate=onPlate(search.value);
    paint();
    if(Number.isFinite(state.scroll)) list.scrollTop=state.scroll;
  };
  update.visit=visit;
  update.open=name=>{if(Object.hasOwn(areas,name)) open(name);};
  update.browse=()=>{
    mapOnly=true;
    document.body.classList.add('browse');
    $('#map-note').textContent=t(mapOnlyNote);
    const requested=new URLSearchParams(location.search).get('map');
    lastSurvey=!!views[current()].y;
    open(Object.hasOwn(areas,requested)?requested:'here');
  };
  return update;
}
