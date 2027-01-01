import {localMesh} from './mesh.js';
import {e2Plan,flight,chapelVoid} from './e2Plan.js';
import {furnishWing} from './e2Wings.js';
import {roomCraft} from './roomCraft.js';
import {arcadeEnd,upperLoggia} from './loggiaPlan.js';
import {thresholds,palaceFloor,pavilionAxis} from './palaceThresholds.js';
import {paneBounds} from './palaceInterior.js';
import {cellarPlan} from './cellarPlan.js';
import {atticRise,cellarRise} from './backStairPlan.js';
import {indoorDrawer,wallVisibility,indoorRanges} from './indoorMesh.js';
import {palaceGeometry,palaceLayout} from './palaceGeometry.js';
import {palaceDoors} from './palaceDoors.js';
import {stairWells,storey} from './palaceStairs.js';

// The plan already splits partitions around every doorway and arch.
// Only opaque wall segments cast a visibility shadow. Never use door
// angles, a room number, or a distance cut-off to close an enfilade.
import {levels,mainWell,sideWells} from './schemePlan.js';
const wells=[mainWell,...sideWells,[-11,-45.8,-2.5,-23]];
const partitions=[];
for(const upper of [false,true]){
  const y=palaceFloor+(upper?storey:0);
  for(const [e,s,u,v] of e2Plan(upper).walls){
    const thick=Math.min(u-e,v-s);
    if(thick<.21 || thick>.35 || Math.max(u-e,v-s)<.5)continue;
    const across=v-s<u-e;
    partitions.push({across,plane:across?(s+v)/2:-11-(e+u)/2,
      low:(across?-11-u:s)+.05,high:(across?-11-e:v)-.05,b:y+.04,t:y+(upper?5.56:4.91)});
  }
}

// Keep the shell in the palace worker. Build each furnished bay only when
// visible, on every WebGL quality setting, including classic. A full sightline
// through the open doors still draws every bay it intersects.
export function pavilionDrawer(gl,upload,draw){
  const bays=[];
  for(const upper of [false,true])for(const side of [-1,1])for(let i=0;i<5;i++){
    const start=i*10,end=start+10;
    const items=e2Plan(upper).items.filter(([e,s])=>side*s>=90 && (i===0||-e>=start) && -e<end);
    if(!items.length)continue;
    const b=palaceFloor+(upper?storey:0);
    bays.push({upper,items,l:side<0?-112:90,r:side<0?-90:112,b:b-.04,t:b+(upper?5.6:4.95),
      n:i===0?-17:-11+start-6,f:-11+end+6});
  }
  // The regression fixture caps the 20 surveyed batches at 5 MiB in
  // total. Prioritise the occupied floor and its immediate neighbours.
  let residentBytes=0;
  const release=bay=>{
    gl.deleteVertexArray(bay.part.vao);
    upload.release?.(bay.part.buffer);
    gl.deleteBuffer(bay.part.buffer);
    residentBytes-=bay.bytes;
    bay.part=null;
  };
  const byDistance=(a,b)=>a.distance-b.distance;
  let lastX=Infinity,lastY=Infinity,lastZ=Infinity;
  return (camera,visible)=>{
    const {x,y=palaceFloor,z=0}=camera;
    // Only build priority depends on position. Visibility is still
    // evaluated every frame, including when the visitor turns in place.
    if(Math.abs(x-lastX)+Math.abs(y-lastY)+Math.abs(z-lastZ)>.5){
      for(const bay of bays)bay.distance=Math.abs(x-(bay.l+bay.r)*.5)+
        Math.abs(z-(bay.n+bay.f)*.5)+4*Math.abs(y-bay.b-1.6);
      bays.sort(byDistance);
      lastX=x;lastY=y;lastZ=z;
    }
    let builds=0;
    for(const bay of bays){
      if(!visible(bay)){
        if(bay.part && Math.abs(camera.x-(bay.l+bay.r)*.5)>130){
          release(bay);
        }
        continue;
      }
      if(!bay.part){
        if(builds>=2)continue;
        builds++;
        const part=localMesh(()=>furnishWing(bay.upper,bay.items));
        Object.assign(part,indoorRanges(part.data));
        bay.bytes=part.data.count*20;
        if(residentBytes+bay.bytes>5*1024*1024) {
          for(let i=bays.length-1;i>=0 && residentBytes+bay.bytes>5*1024*1024;i--)
            if(bays[i].part)release(bays[i]);
        }
        upload(part);
        residentBytes+=bay.bytes;
        bay.part=part;
      }
      draw(bay.part,visible);
    }
  };
}
for(const [plan,b,t] of [[levels[0],palaceFloor,palaceFloor+4.95],[levels[1],palaceFloor+storey,palaceFloor+storey+5.6],
  [cellarPlan,palaceFloor+cellarRise-.36,palaceFloor-.42],[levels[2],palaceFloor+atticRise,palaceFloor+atticRise+2.74]]) {
  for(const [e,s,u,v] of plan.walls.slice(plan.outerWallCount)) {
    // Exclude low verges and thick eaves with dormer recesses.
    if(plan===levels[2] && Math.min(v-s,u-e)>.3) continue;
    const across=v-s<u-e;
    const plane=across?(s+v)/2:-11-(e+u)/2;
    const low=across?-11-u:s,high=across?-11-e:v;
    if(high-low>.48) partitions.push({across,plane,low:low+.04,high:high-.04,b:b+.04,t:t-.04});
  }
}

// Only reject the other storey when the entire projected box lands on
// solid flooring. A sightline through a stair or the library well stays open.
const serviceWells=stairWells.slice(1,3);
function behindFloor({x,y,z},box,floor,wells) {
  const h=floor-y;
  if(Math.abs(h)<.32 || (h>0?box.b<y+h+.04:box.t>y+h-.04)) return false;
  const a=h/(box.b-y),b=h/(box.t-y);
  const l=x+Math.min(a*(box.l-x),b*(box.l-x))-.04;
  const r=x+Math.max(a*(box.r-x),b*(box.r-x))+.04;
  const n=z+Math.min(a*(box.n-z),b*(box.n-z))-.04;
  const f=z+Math.max(a*(box.f-z),b*(box.f-z))+.04;
  // Project onto the actual pavilion slab. The back stair is open
  // through both storeys, and the galleries end at a different plane.
  if(floor===palaceFloor+storey && (l>=90 || r<=-90)){
    const inner=Math.min(Math.abs(l),Math.abs(r)),outer=Math.max(Math.abs(l),Math.abs(r));
    if(outer>112 || n< -17 || f>39)return false;
    const [west,north,east,south]=chapelVoid;
    if(l<south && r>north && f> -11-east && n< -11-west)return false;
    return outer<flight.inner || inner>flight.outer || f< -11-flight.foot || n> -11-flight.head;
  }
  if(l< -62 || r>62 || n< -60 || f>1) return false;
  if((n< -21 || f> -2) && !(l>=-13 && r<=13 && n>=-24 || r<=-48 || l>=48)) return false;
  for(const [e,s,u,v] of wells) if(l<v && r>s && n< -11-e && f> -11-u) return false;
  return true;
}

export function palaceVisibility(camera,seen) {
  const inView=box=>(camera.inPalace!==false || box.b<palaceFloor+atticRise) && seen(box) &&
    !behindFloor(camera,box,palaceFloor+storey,wells) &&
    !behindFloor(camera,box,palaceFloor,serviceWells) && !behindFloor(camera,box,palaceFloor+atticRise,wells);
  return wallVisibility(camera,inView,partitions);
}

// The survey planes lie inside deep reveals. Blend the night lighting
// across each doorway and keep both views available between its jambs.
export function doorDistance({x,y,z}) {
  if(y<palaceFloor || y>palaceFloor+3.5 || Math.abs(x)>pavilionAxis+5 || z< -86 || z>45) return Infinity;
  let distance=Infinity;
  for(const site of thresholds) distance=Math.min(distance,Math.hypot(x-site.x,z-site.z));
  return distance;
}
export function exteriorLight(camera) {
  if(camera.inPalace) return camera.palaceRise===storey && camera.z>2 && upperLoggia(camera.x,camera.z) ? 1 : 0;
  const t=Math.max(0,Math.min(1,(doorDistance(camera)-1.4)/3.6));
  return t*t*(3-2*t);
}

// Reuse the actual glazing rectangles. A view entirely inside a room
// needs neither the outdoor scene nor its shadow and reflection passes.
// Keep a margin around the jambs and retain any partially visible batch.
export function palaceWindows(camera,seen) {
  const {x,y,z}=camera;
  if(y<palaceFloor-.1) return null;
  if((Math.abs(x)<1.4 && z< -22) || doorDistance(camera)<3.1 || (camera.palaceRise===storey && z>-.5 && Math.abs(x)>=43 && Math.abs(x)<=arcadeEnd)) return seen;
  const visible=palaceVisibility(camera,seen),windows=[];
  for(const pane of paneBounds) {
    const {across,sign}=pane;
    const p=across?x:z,q=across?z:x;
    const distance=sign*((across?pane.l:pane.n)-p);
    if(distance<0 || !visible(pane)) continue;
    if(distance<.16) return seen;
    windows.push({across,sign,p,q,distance,
      lo:((across?pane.n:pane.l)-q-.09)/distance,
      hi:((across?pane.f:pane.r)-q+.09)/distance,
      sill:(pane.b-y-.09)/distance,head:(pane.t-y+.09)/distance});
  }
  if(!windows.length) return null;
  return box=>{
    if(!seen(box)) return false;
    for(const {across,sign,p,q,distance,lo,hi,sill,head} of windows) {
      const a=across?box.l:box.n,b=across?box.r:box.f;
      const far=sign>0?b-p:p-a;
      if(far<distance-.1) continue;
      const near=Math.max(distance-.1,sign>0?a-p:p-b);
      if((across?box.f:box.r)-q<lo*(lo>0?near:far) ||
         (across?box.n:box.l)-q>hi*(hi>0?far:near)) continue;
      if(box.t-y>=sill*(sill>0?near:far) && box.b-y<=head*(head>0?far:near)) return true;
    }
    return false;
  };
}

export function preparePalace(gl,upload,commands=gl,preload=true) {
  let scene,worker,next=0;
  function stage() {
    if(!scene || next===scene.parts.length || gl.isContextLost()) return;
    upload(scene.parts[next++]);
    gl.bindVertexArray(null);
    if(next<scene.parts.length) requestAnimationFrame(stage);
  }
  function start() {
    const url=new URL('./palaceWorker.js',import.meta.url);
    url.search=new URL(import.meta.url).search;
    if(new URL(location.href).searchParams.get('packs')==='1') url.searchParams.set('packs','1');
    worker=new Worker(url,{type:'module'});
    worker.onerror=event=>{event.preventDefault();worker?.terminate();worker=null;};
    worker.onmessage=event=>{
      if(!worker) return;
      worker.terminate();
      worker=null;
      scene=event.data;
      if(scene) requestAnimationFrame(stage);
    };
    worker.postMessage(palaceLayout());
  }
  // A forest or village visit need never allocate palace furniture.
  // Direct entries build synchronously, as do failed or stale worker jobs.
  let entered=false,started=false;
  function warm() {
    if(entered || started || !preload || typeof Worker==='undefined') return;
    started=true;
    requestAnimationFrame(()=>{
      if(entered || gl.isContextLost()) return;
      try { start(); } catch { worker?.terminate();worker=null; }
    });
  }
  function enter(approaching=false) {
    // Finish the leaves and lighting on approach only after all the
    // background uploads have finished. Never wait at an outdoor frame.
    if(approaching && (!scene || next<scene.parts.length)) return;
    entered=true;
    worker?.terminate();
    worker=null;
    scene??=palaceGeometry();
    const {parts,lights}=scene;
    scene=null;
    while(next<parts.length) upload(parts[next++]);
    const drawPart=indoorDrawer(gl,commands);
    let model;
    const drawPavilions=pavilionDrawer(gl,upload,drawPart);
    const drawCraft=roomCraft(gl,upload,drawPart);
    const doors=palaceDoors(upload,(leaf,matrix)=>{
      gl.uniformMatrix4fv(model,false,matrix);
      gl.bindVertexArray(leaf.vao);
      commands.drawArrays(gl.TRIANGLES,0,leaf.count);
    });

    function draw(camera,still,seen,uniform) {
      const visible=palaceVisibility(camera,seen);
      for(const part of parts) drawPart(part,visible);
      drawPavilions(camera,visible);
      drawCraft(camera,visible);
      model=uniform;
      doors(camera.walker?.x??camera.x,camera.walker?.z??camera.z,still,camera.inPalace?camera.palaceRise:-1,visible,!!camera.inPalace);
    }
    return {lights,draw};
  }
  enter.warm=warm;
  return enter;
}
