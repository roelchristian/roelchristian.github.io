// Plates XVIII and XXIII. Positive x is south, positive z west.
// Openings, walkable margins, planting and the navigator use one survey.
import {buildings,housesUnderGlass,palmCentre,palmAxis} from './grounds.js';
export const yardKinds=['gardener','stove','store','lodging','potting'];
export const houses=[];
export const walls=[],fittings=[],doors=[];
function house(key,name,x,z,w,d,h,lift=.16) {
  const site={key,name,x,z,w,d,h,lift};
  houses.push(site);
  return site;
}
function fit(site,kind,u,v,w,d,variant=0) {
  fittings.push({site,kind,x:site.x+u,z:site.z+v,w,d,variant});
}
// Axis x or z is the outward normal. Split the wall at the jambs.
function wall(site,axis,side,opening=0,offset=0,inside=false) {
  const {x,z,w,d}=site,front=axis==='x',span=front?d:w;
  const line=(front?x:z)+side*(front?w:d)/2,mid=front?z:x;
  const at=(u,length,depth)=>front?{x:line,z:mid+u,w:depth,d:length}:{x:mid+u,z:line,w:length,d:depth};
  const section=(a,b)=>walls.push({site,...at((a+b)/2,b-a,.2)});
  if(!opening) return section(-span/2,span/2);
  section(-span/2,offset-opening/2);
  section(offset+opening/2,span/2);
  doors.push({site,axis,side,opening,inside,...at(offset,opening,.2)});
}
export const palm=house('saloon','Garden saloon',palmCentre,palmAxis,13,16,7.25,.36);
export const tropical=house('palm','Palm house',-249,50,20,20,7.35,.36);
// Plan dimensions include the two exposed treads below the upper landing.
export const perron={x:palm.x+palm.w/2,z:palm.z,width:10.8,depth:5.1,flight:6.4,rise:palm.lift,tread:.4};
export const perronFinish=.051; // gravel finish over terrain, as in park.js
export const landingDepth=perron.depth-2*perron.tread;
export const landingHalf=perron.width/2-2*perron.tread;
// Ease the flags down to the existing sill by the wall. The outer flags
// and urn plinths are on one level, three full risers above the gravel.
export const landingFinish=v=>perronFinish*Math.min(1,Math.max(0,v/1.4));
export const perronLevel=(v,level)=>perronFinish+level*(perron.rise+landingFinish(v)-perronFinish)/3;
for(const s of [-1,1]) {
  wall(palm,'x',s,3.48);
  wall(palm,'z',s,3.4,0,true);
  const wing=house('wing',s<0?'East winter gallery':'West winter gallery',palm.x,palm.z+s*22,13,28,7.25,.36);
  wall(wing,'z',s,2.2);
  wall(tropical,'x',s,3.4,0,true);
  wall(tropical,'z',s,3.4);
  const annex=house(s<0?'cool':'warm',s<0?'Cool house':'Orchid house',tropical.x+s*16.5,50,13,15,5.4,.36);
  wall(annex,'x',s,2.2);
  fit(annex,s<0?'camellias':'pool',s*2.62,-3.85,2.84,3.24,s);
  fit(annex,'seat',s*3.43,3.52,.82,2.6,s);
  for(const k of [-1,1]) {
    wall(annex,'z',k,2.2);
    fit(annex,'stage',k*5.49,3.86,1.08,5.11,k);
    fit(annex,'stage',k*5.49,-3.86,1.08,5.11,k);
    fit(palm,'seat',s*5.41,k*4.87,.84,3.07,s);
    fit(palm,s===k?'parlour':'laurel',s*3.6,k*4.87,1.48,1.48,s);
    fit(tropical,'palm',s*4.75,k*4.75,4.65,4.64,s===k?1:0);
    fit(tropical,'seat',s*8.73,k*4.5,.76,2.75,s);
    wall(wing,'x',k);
    for(let j=0;j<6;j++) fit(wing,'tub',k*2.38,(j-2.5)*3.64,1.24,1.24,-k);
    for(const v of [-7,0,7]) fit(wing,v===0?'seat':'stage',k*5.29,v,1.04,v===0?2.9:4.8,k);
  }

}
for(const [i,[x,z,w,d]] of housesUnderGlass.entries()) {
  const key=['vine','pineapple','vine','flowers','peach','propagation','nectarine','nursery'][i];
  const name=['Vinery · North','Pineapple house','Vinery · South','Cut flowers','Peach house','Propagation house','Nectarine house','Warm house'][i];
  const site=house(key,name,x,z,w,d,1.46,.13);
  for(const s of [-1,1]) {
    wall(site,'x',s);
    wall(site,'z',s,1.62);
    for(const k of [-1,1]) fit(site,key==='nectarine'?'peach':key,s*2.12,k*4.56,2.04,7.35,s);
  }
}
for(const [kind,x,z,w,d,h] of buildings) {
  if(!yardKinds.includes(kind)) continue;
  const site=house(kind,{gardener:'Gardener’s house',stove:'Stokehouse',store:'Coal store',lodging:'Gardeners’ lodgings',potting:'Potting shed'}[kind],x,z,w,d,h,.14);
  for(const s of [-1,1]) {
    wall(site,'x',s,1.56,kind==='gardener'||kind==='stove'?1.5:0);
    wall(site,'z',s,kind==='gardener'?1.46:0);
  }
  if(kind==='gardener') {
    // Short passage between the sitting room, bedchamber and workroom.
    for(const s of [-1,1]) {
      for(const [v,l] of [[-5.75,2.5],[-1.46,3.28],[4.42,5.16]])
        walls.push({site,x:x+s*1.07,z:z+v,w:.16,d:l,partition:true});
      walls.push({site,x:x+s*3.28,z:z-2.12,w:4.36,d:.16,partition:true});
    }
    fit(site,'bed',-3.76,-5.65,2.22,1.3);
    fit(site,'cupboard',-4.74,-3.42,.72,1.65);
    fit(site,'desk',3.32,-5.91,2.72,1.16);
    fit(site,'shelf',4.88,-3.53,.59,2.26);
    fit(site,'range',-4.51,-.68,1.28,1.69);
    fit(site,'table',-3.18,4.25,2.22,2.38);
    fit(site,'cupboard',-4.89,4.33,.65,2.53);
    fit(site,'stage',4.66,4.71,1.1,3.48,1);
    fit(site,'desk',3.35,-1.28,2.92,1.14);
    fit(site,'shelf',1.55,4.81,.57,3.25);
  } else if(kind==='stove') {
    for(const u of [-3.45,0,3.45]) fit(site,'boiler',u,-4.53,2.4,3.78);
    fit(site,'coal',-4.19,5.24,2.75,3.27);
    fit(site,'desk',3.8,6.37,3.26,1.12);
    fit(site,'seat',.62,6.53,.89,1.43);
  } else {
    if(kind==='store') {
      for(const u of [-1.52,1.52]){
        fit(site,'coal',u,-3.47,2.85,1.59);
        fit(site,'shelf',u*1.08,4.23,3.21,.6);
      }
    } else if(kind==='lodging') {
      // A sleeping bay, a common table and a separate seed office.
      for(const v of [-3.4,4.25]) for(const k of [-1,1])
        walls.push({site,x:x+k*2.39,z:z+v,w:3.22,d:.16,partition:true});
      for(const v of [5.69,7.67,9.65,11.63]){
        fit(site,'bed',-2.35,v,2.22,1.3);
        fit(site,'locker',3.08,v,.79,1.52);
      }
      fit(site,'table',2.21,2.42,2.22,2.38);
      fit(site,'cupboard',-3.21,2.56,.73,1.96);
      fit(site,'range',-2.94,-1.87,1.28,1.69);
      fit(site,'desk',.52,-10.18,3.32,1.2);
      fit(site,'seed',-3.41,-8.1,.65,7.5);
      fit(site,'seed',3.41,-8.1,.65,7.5);
    } else {
      for(const k of [-1,1]) {
        fit(site,'truck',0,k*11.53,1.43,3.56,k);
        fit(site,'seed',-2.93,k*9.11,.65,7.53);
        for(const v of [3.45,7.45,11.45])fit(site,'work',2.48,k*v,1.28,3.74,k);
        fit(site,'shelf',-2.9,k*3.1,.68,3.65);
      }
    }
  }
}
export function palmPlantingClear(x,z,r=0) {
  return x< -289-r || x> -165+r || z< -155-r || z>61+r;
}
// Narrow phase only checks the fittings in a single 12 m subdivision.
const grid=new Map(),cell=(i,j)=>i*256+j;
function index(b,category,margin){
  for(let i=Math.floor((b.x-b.w/2-margin)/12);i<=Math.floor((b.x+b.w/2+margin)/12);i++)
    for(let j=Math.floor((b.z-b.d/2-margin)/12);j<=Math.floor((b.z+b.d/2+margin)/12);j++) {
      const key=cell(i,j);
      if(!grid.has(key))grid.set(key,{rooms:[],solids:[],thresholds:[]});
      grid.get(key)[category].push(b);
    }
}
for(const s of houses) index(s,'rooms',.01);
for(const b of [...walls,...fittings])index(b,'solids',.28);
for(const d of doors)if(!d.inside)index(d,'thresholds',2);
const nearby=(x,z)=>x< -291||x> -200||z< -155||z>64?undefined:grid.get(cell(Math.floor(x/12),Math.floor(z/12)));
const within=(x,z,b,r)=>Math.abs(x-b.x)<b.w/2+r && Math.abs(z-b.z)<b.d/2+r;
export const glassRoom=(x,z)=>nearby(x,z)?.rooms.find(b=>within(x,z,b,.001));
// Before the calendar is initialised, allow the static model checks to
// inspect both sets of tubs. During a visit only the visible set is solid.
export let gardenSummer=null;
export function setGardenDay(day) { gardenSummer=citrusOutside(day); }
export function gardenBlocked(x,z,mounted) {
  const zone=nearby(x,z);
  if(!zone) return false;
  return (mounted && !!glassRoom(x,z)) || zone.solids.some(b=>(!gardenSummer || b.kind!=='tub') && within(x,z,b,.27));
}
export function atGardenDoor(x,z) {
  return !!nearby(x,z)?.thresholds.some(b=>!b.inside &&
    Math.abs(x-b.x)<(b.axis==='x'?1.72:b.w/2+.16) &&
    Math.abs(z-b.z)<(b.axis==='z'?1.72:b.d/2+.16));
}
export function gardenRise(x,z) {
  const room=glassRoom(x,z);
  if(room) return room.lift;
  if(x>=perron.x && x<perron.x+perron.depth+1) {
    const v=x-perron.x,u=Math.abs(z-perron.z);
    if(u<perron.width/2+1) {
      // Each return turns through a right angle alongside an urn.
      const run=u<=perron.flight/2?v-landingDepth:v<=landingDepth?u-landingHalf:Infinity;
      if(run<2*perron.tread) {
        const level=run<=0?3:run<=perron.tread?2:1;
        return perronLevel(v,level);
      }
      // Blend the small walking-surface correction into the gravel.
      const edge=Math.max(v-perron.depth,u-perron.width/2,0);
      return perronFinish*(1-edge);
    }
  }
  const zone=nearby(x,z);
  if(zone) for(const door of zone.thresholds) {
    if(door.inside) continue;
    const dx=Math.abs(x-door.x),dz=Math.abs(z-door.z);
    const [along,across]=door.axis==='x'?[dx,dz]:[dz,dx];
    const large=door.site===palm;
    if(large && door.side<0 && across<2.54 && along<1.64) return along<.88?.36:along<1.26?.24:.12;
    if(!large && across<door.opening/2+.12) {
      if(door.site.lift===.36 && along<1.04) return .09*(3-Math.floor(along/.35));
      if(along<.37) return door.site.lift*.5;
    }
  }
  return 0;
}
const locationOf=key=>houses.find(s=>s.key===key);
export const gardenViews=[
  ['garden-saloon','Garden saloon',palm.x+5.15,palm.z,-Math.PI/2,.04,'orangery interior'],
  ['palm-house','Palm house',tropical.x+8.3,tropical.z,-Math.PI/2,.29,'palmiarnia palms'],
  ['cool-house','Cool house',-270,50,.89,-.1,'camellias azaleas'],
  ['orchid-house','Orchid house',-228,50,-.84,-.19,'orchids pool'],
  ['winter-gallery','Winter galleries',palm.x,palm.z-9.15,0,.01,'winter gallery orange trees'],
  ...houses.filter(s=>s.h<2).map(s=>[s.key==='vine'?(s===locationOf('vine')?'vinery':'south-vinery'):
    s.name.toLowerCase().replaceAll(' ','-'),s.name,s.x,s.z+7.48,0,-.1,'forcing fruit glasshouse']),
  ['garden-lodgings','Gardeners’ lodgings',locationOf('lodging').x,locationOf('lodging').z+.5,Math.PI,-.1,'seed room assistants'],
  ['potting-shed','Potting shed',locationOf('potting').x,locationOf('potting').z,0,-.11,'barrows'],
  ['gardener','Gardener’s house',locationOf('gardener').x-2.55,locationOf('gardener').z+1.25,-2.86,-.19],
  ['stokehouse','Stokehouse',locationOf('stove').x,locationOf('stove').z+2.8,0,-.06,'furnace boiler'],
  ['coal-store','Coal store',locationOf('store').x+1.26,locationOf('store').z,-.89,-.36]
].map(([slug,label,x,z,yaw,pitch,aliases])=>({slug,label,x,z,yaw,pitch,aliases}));

// Match the outdoor and overwintering materials in both renderers.
export const citrusOutside=day=>day>=135 && day<=278;
export function tubsOutside(camera) {
  const day=camera.travelWeather?.()?.day;
  return day==null || citrusOutside(day);
}

export function gardenMap(ctx,c,camera,scale,inset,translate=name=>name) {
  ctx.translate(camera.z,-camera.x);
  const rect=(b,ink)=>{ctx.fillStyle=ink;ctx.fillRect(-b.z-b.d/2,b.x-b.w/2,b.d,b.w);};
  for(const site of houses) rect(site,c.halo);
  for(const b of walls) rect(b,c.wall);
  for(const b of doors) rect(b,c.gravel);
  const outdoors=tubsOutside(camera);
  for(const b of fittings) {
    if(b.kind==='tub' && outdoors) continue;
    const green=b.site.h<2 || ['palm','vine','peach','stage','tub','camellias','laurel'].includes(b.kind);
    rect(b,green?c.hedge:c.roof);
    if(b.kind==='palm'||b.kind==='tub') {
      ctx.fillStyle=c.lawn;
      ctx.beginPath();ctx.arc(-b.z,b.x,b.w*.39,0,2*Math.PI);ctx.fill();
    }
  }
  if(!inset && scale>=4) {
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c.ink;
    for(const b of houses) {
      if(b.key==='store' && scale<10) continue;
      ctx.font=(Math.min(12/scale,b.d*.092))+'px sans-serif';
      ctx.fillText(translate(b.name),-b.z,b.x,b.d*.91);
    }
  }
}
