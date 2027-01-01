// Plates XVIII and XXIII. Positive x is south, positive z west.
// Openings, walkable margins, planting and the navigator use one survey.
import {buildings,housesUnderGlass,palmCentre,palmAxis} from './grounds.js';
export const yardKinds=['gardener','stove','store'];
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
export const palm=house('palm','Palm house',palmCentre,palmAxis,16,16,8.66,.36);
// Plan dimensions include the two exposed treads below the upper landing.
export const perron={x:palm.x+palm.w/2,z:palm.z,width:10.8,depth:3.6,flight:6.4,rise:palm.lift,tread:.4};
export const perronFinish=.051; // gravel finish over terrain, as in park.js
export const landingDepth=perron.depth-2*perron.tread;
export const landingHalf=perron.width/2-2*perron.tread;
// Ease the flags down to the existing sill by the wall. The outer flags
// and urn plinths are on one level, three full risers above the gravel.
export const landingFinish=v=>perronFinish*Math.min(1,Math.max(0,v/1.4));
export const perronLevel=(v,level)=>perronFinish+level*(perron.rise+landingFinish(v)-perronFinish)/3;
for(const s of [-1,1]) {
  wall(palm,'x',s,3.48);
  wall(palm,'z',s,3.4,-.5,true);
  const wing=house('wing',s<0?'East winter gallery':'West winter gallery',palm.x-.5,palm.z+s*20,13,24,5.63,.36);
  wall(wing,'z',s,2.2);
  for(const k of [-1,1]) {
    fit(palm,'palm',s*4.66,k*4.67,4.65,4.64,s===k?1:0);
    wall(wing,'x',k);
    for(let j=0;j<6;j++) fit(wing,'tub',k*2.38,(j-2.5)*3.64,1.24,1.24,-k);
    for(const v of [-7,0,7]) fit(wing,v===0?'seat':'stage',k*5.29,v,1.04,v===0?2.9:4.8,k);
  }
  for(const k of [-1,1]) fit(palm,'seat',s*1.94,k*6.57,.76,1.98,k);
}
for(const [i,[x,z,w,d]] of housesUnderGlass.entries()) {
  const vine=i%2===0;
  const site=house(vine?'vine':'peach',(vine?'Vinery':'Peach house')+(i<2?' · North':' · South'),x,z,w,d,1.46,.13);
  for(const s of [-1,1]) {
    wall(site,'x',s);
    wall(site,'z',s,1.62);
    for(const k of [-1,1]) fit(site,site.key,s*2.12,k*4.18,2.04,7.35,s);
  }
}
for(const [kind,x,z,w,d,h] of buildings) {
  if(!yardKinds.includes(kind)) continue;
  const site=house(kind,{gardener:'Gardener’s house',stove:'Stokehouse',store:'Coal store'}[kind],x,z,w,d,h,.14);
  for(const s of [-1,1]) {
    wall(site,'x',s,1.56,kind==='store'?0:1.5);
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
    fit(site,'coal',0,-1.76,3.36,1.59);
    fit(site,'shelf',0,2.27,3.31,.6);
  }
}
export function palmPlantingClear(x,z,r=0) {
  if(x> -251-r && x< -203+r && z> -92-r && z<13+r)return false;
  return Math.abs(z-palm.z)>36+r || x<palm.x-11-r || x>palm.x+23+r;
}
const nearby=(x,z)=>(Math.abs(x-palm.x)<13 && Math.abs(z-palm.z)<35) || (x< -203 && x> -252 && z> -84 && z<12);
const within=(x,z,b,r)=>Math.abs(x-b.x)<b.w/2+r && Math.abs(z-b.z)<b.d/2+r;
export const glassRoom=(x,z)=>nearby(x,z)?houses.find(b=>within(x,z,b,.001)):undefined;
// Before the calendar is initialised, allow the static model checks to
// inspect both sets of tubs. During a visit only the visible set is solid.
export let gardenSummer=null;
export function setGardenDay(day) { gardenSummer=citrusOutside(day); }
export function gardenBlocked(x,z,mounted) {
  if(!nearby(x,z)) return false;
  return (mounted && !!glassRoom(x,z)) || walls.some(b=>within(x,z,b,.27)) ||
    fittings.some(b=>(!gardenSummer || b.kind!=='tub') && within(x,z,b,.27));
}
export function atGardenDoor(x,z) {
  return nearby(x,z) && doors.some(b=>!b.inside &&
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
  if(nearby(x,z)) for(const door of doors) {
    if(door.inside) continue;
    const dx=Math.abs(x-door.x),dz=Math.abs(z-door.z);
    const [along,across]=door.axis==='x'?[dx,dz]:[dz,dx];
    const large=door.site===palm;
    if(large && door.side<0 && across<2.54 && along<1.64) return along<.88?.36:along<1.26?.24:.12;
    if(!large && across<door.opening/2+.12) {
      if(door.site.key==='wing' && along<1.04) return .09*(3-Math.floor(along/.35));
      if(along<.37) return door.site.lift*.5;
    }
  }
  return 0;
}
const locationOf=key=>houses.find(s=>s.key===key);
export const gardenViews=[
  ['palm-house','Palm house',palm.x+6.64,palm.z,-Math.PI/2,.23],
  ['winter-gallery','Winter galleries',palm.x-.5,palm.z-9.15,0,.01,'winter gallery orange trees'],
  ['peach-house','Peach house',houses.findLast(s=>s.key==='peach').x,-9,Math.PI,-.12,'peaches forcing houses'],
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
    const green=['palm','vine','peach','stage','tub'].includes(b.kind);
    rect(b,green?c.hedge:c.roof);
    if(b.kind==='palm'||b.kind==='tub') {
      ctx.fillStyle=c.lawn;
      ctx.beginPath();ctx.arc(-b.z,b.x,b.w*.39,0,2*Math.PI);ctx.fill();
    }
  }
  if(!inset && scale>=4) {
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c.ink;
    for(const b of houses) {
      if(b.key==='vine' || (b.key==='store' && scale<10)) continue;
      ctx.font=(Math.min(12/scale,b.d*.092))+'px sans-serif';
      ctx.fillText(translate(b.name),-b.z,b.x,b.d*.91);
    }
  }
}
