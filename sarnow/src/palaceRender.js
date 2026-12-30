import {atticRise} from './backStairPlan.js';
import {palaceGeometry,palaceLayout} from './palaceGeometry.js';
import {palaceDoors} from './palaceDoors.js';
import {groundPlan} from './palacePlan.js';
import {firstPlan} from './palaceFirst.js';
import {stairWells,storey} from './palaceStairs.js';

// The plan already splits partitions around every doorway and arch.
// Only opaque wall segments cast a visibility shadow. Never use door
// angles, a room number, or a distance cut-off to close an enfilade.
const partitions=[];
for(const plan of [groundPlan,firstPlan]) {
  const b=plan.upper?22+storey:22,t=b+(plan.upper?5.6:4.95);
  for(const [e,s,u,v] of plan.walls.slice(plan.outerWallCount)) {
    const across=v-s<u-e;
    const plane=across?(s+v)/2:-11-(e+u)/2;
    const low=across?-11-u:s,high=across?-11-e:v;
    if(high-low>.48) partitions.push({across,plane,low:low+.04,high:high-.04,b:b+.04,t:t-.04});
  }
}

// Only reject the other storey when the entire projected box lands on
// solid flooring. A sightline through any of the four wells stays open.
const serviceWells=stairWells.slice(1,3);
function behindFloor({x,y,z},box,floor,wells) {
  const h=floor-y;
  if(Math.abs(h)<.32 || (h>0?box.b<y+h+.04:box.t>y+h-.04)) return false;
  const a=h/(box.b-y),b=h/(box.t-y);
  const l=x+Math.min(a*(box.l-x),b*(box.l-x))-.04;
  const r=x+Math.max(a*(box.r-x),b*(box.r-x))+.04;
  const n=z+Math.min(a*(box.n-z),b*(box.n-z))-.04;
  const f=z+Math.max(a*(box.f-z),b*(box.f-z))+.04;
  if(l< -42 || r>42 || n< -45 || f>1) return false;
  if((n< -21 || f> -2) && !(l>=-10 && r<=10 && n>=-24 || r<=-28 || l>=28)) return false;
  for(const [e,s,u,v] of wells) if(l<v && r>s && n< -11-e && f> -11-u) return false;
  return true;
}

export function palaceVisibility(camera,seen) {
  const {x,y,z}=camera,near=[];
  for(const w of partitions) {
    const p=w.across?x:z,q=w.across?z:x;
    const distance=Math.abs(w.plane-p);
    if(distance<.65 || distance>12 || q<w.low-10 || q>w.high+10) continue;
    near.push({w,p,q,distance,lo:(w.low-q)/distance,hi:(w.high-q)/distance,
      sill:(w.b-y)/distance,head:(w.t-y)/distance});
  }
  return box=>{
    if(!seen(box) || behindFloor(camera,box,22+storey,stairWells) ||
       behindFloor(camera,box,22,serviceWells) || behindFloor(camera,box,22+atticRise,serviceWells)) return false;
    for(const {w,p,q,distance,lo,hi,sill,head} of near) {
      const l=w.across?box.l:box.n,r=w.across?box.r:box.f;
      const min=w.plane>p?l-p:p-r;
      if(min<distance+.04) continue;
      const max=w.plane>p?r-p:p-l;
      // Test the four sides of the projected wall against the worst
      // corner of the box. Retain every partially hidden object.
      if((w.across?box.n:box.l)-q<=lo*(lo>0?max:min) ||
         (w.across?box.f:box.r)-q>=hi*(hi>0?min:max)) continue;
      if(box.b-y>sill*(sill>0?max:min) && box.t-y<head*(head>0?min:max)) return false;
    }
    return true;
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
  // Direct indoor links enter during the initial frame. Defer worker creation
  // to avoid starting a second build for these visits.
  let entered=false;
  if(preload && typeof Worker!=='undefined') requestAnimationFrame(()=>{
    if(entered) return;
    try { start(); } catch { worker?.terminate();worker=null; }
  });
  return ()=>{
    entered=true;
    worker?.terminate();
    worker=null;
    scene??=palaceGeometry();
    const {parts,lights}=scene;
    scene=null;
    while(next<parts.length) upload(parts[next++]);
    let model;
    const doors=palaceDoors(upload,(leaf,matrix)=>{
      gl.uniformMatrix4fv(model,false,matrix);
      gl.bindVertexArray(leaf.vao);
      commands.drawArrays(gl.TRIANGLES,0,leaf.count);
    });
    function draw(camera,still,seen,uniform) {
      const visible=palaceVisibility(camera,seen);
      for(const part of parts) {
        let start=-1,end=-1;
        gl.bindVertexArray(part.vao);
        for(const run of part.runs) {
          if(!visible(run)) continue;
          if(end!==run.start) {
            if(start>=0) commands.drawArrays(gl.TRIANGLES,start,end-start);
            start=run.start;
          }
          end=run.end;
        }
        if(start>=0) commands.drawArrays(gl.TRIANGLES,start,end-start);
      }
      model=uniform;
      doors(camera.x,camera.z,still,camera.palaceRise,visible);
    }
    return {lights,draw};
  };
}
