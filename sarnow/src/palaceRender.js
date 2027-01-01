import {roomCraft} from './roomCraft.js';
import {jozefFine} from './northJozef.js';
import {localMesh} from './mesh.js';
import {arcadeEnd,upperLoggia} from './loggiaPlan.js';
import {thresholds,palaceFloor,pavilionAxis} from './palaceThresholds.js';
import {paneBounds} from './palaceInterior.js';
import {atticPlan} from './atticPlan.js';
import {cellarPlan} from './cellarPlan.js';
import {atticRise,cellarRise} from './backStairPlan.js';
import {indoorDrawer,indoorRanges,wallVisibility} from './indoorMesh.js';
import {libraryWell} from './libraryGallery.js';
import {palaceGeometry,palaceLayout} from './palaceGeometry.js';
import {palaceDoors} from './palaceDoors.js';
import {groundPlan} from './palacePlan.js';
import {firstPlan} from './palaceFirst.js';
import {stairWells,storey} from './palaceStairs.js';

// The plan already splits partitions around every doorway and arch.
// Only opaque wall segments cast a visibility shadow. Never use door
// angles, a room number, or a distance cut-off to close an enfilade.
const wells=[...stairWells,libraryWell];
const partitions=[];
for(const [plan,b,t] of [[groundPlan,palaceFloor,palaceFloor+4.95],[firstPlan,palaceFloor+storey,palaceFloor+storey+5.6],
  [cellarPlan,palaceFloor+cellarRise-.36,palaceFloor-.42],[atticPlan,palaceFloor+atticRise,palaceFloor+atticRise+2.74]]) {
  for(const [e,s,u,v] of plan.walls.slice(plan.outerWallCount)) {
    // Exclude low verges and thick eaves with dormer recesses.
    if(plan===atticPlan && Math.min(v-s,u-e)>.3) continue;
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
  if(l< -62 || r>62 || n< -60 || f>1) return false;
  if((n< -21 || f> -2) && !(l>=-13 && r<=13 && n>=-24 || r<=-48 || l>=48)) return false;
  for(const [e,s,u,v] of wells) if(l<v && r>s && n< -11-e && f> -11-u) return false;
  return true;
}

export function palaceVisibility(camera,seen) {
  const inView=box=>(camera.inPalace!==false || box.b<palaceFloor+atticRise) && seen(box) &&
    !behindFloor(camera,box,palaceFloor+storey,wells) &&
    !behindFloor(camera,box,palaceFloor,serviceWells) && !behindFloor(camera,box,palaceFloor+atticRise,serviceWells);
  return wallVisibility(camera,inView,partitions);
}

// The survey planes lie inside deep reveals. Blend the night lighting
// across each doorway and keep both views available between its jambs.
export function doorDistance({x,y,z}) {
  if(y<palaceFloor || y>palaceFloor+3.5 || Math.abs(x)>pavilionAxis+5 || z< -71 || z>45) return Infinity;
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
    let model,fine;
    const doors=palaceDoors(upload,(leaf,matrix)=>{
      gl.uniformMatrix4fv(model,false,matrix);
      gl.bindVertexArray(leaf.vao);
      commands.drawArrays(gl.TRIANGLES,0,leaf.count);
    });
    const drawCraft=roomCraft(gl,upload,drawPart);
    function draw(camera,still,seen,uniform) {
      const visible=palaceVisibility(camera,seen);
      for(const part of parts) drawPart(part,visible);
      if(camera.detailed && camera.inPalace && Math.abs(camera.palaceRise-storey)<.3 && camera.x< -24 && camera.z> -20) {
        if(!fine) {
          fine=localMesh(jozefFine.build);
          Object.assign(fine,indoorRanges(fine.data));
          upload(fine);
        }
        drawPart(fine,visible);
      }
      drawCraft(camera,visible);
      model=uniform;
      doors(camera.walker?.x??camera.x,camera.walker?.z??camera.z,still,camera.inPalace?camera.palaceRise:-1,visible,!!camera.inPalace);
    }
    return {lights,draw};
  }
  enter.warm=warm;
  return enter;
}
