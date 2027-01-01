import {bindStud,padStud} from './studMotion.js';
import {yardPlans} from './yardPlan.js';
import {buildYard,yardLight} from './yardRooms.js';
import {localMesh} from './mesh.js';
import {indoorRanges} from './indoorMesh.js';
import {buildFamilyChapel,chapelWalls,chapelFurniture} from './familyChapel.js';
import {buildService,serviceLight} from './serviceInterior.js';
import {kitchen,kitchenUpper,kitchenAttic,kitchenStairs,lower,upper,attic} from './servicePlan.js';

// Keep old packs with fixed leaves out of walk-through doorways.
export const roomLayout=name=>JSON.stringify(yardPlans.has(name)?[3,yardPlans.get(name)]:(name==='chapel'?[3,chapelWalls,chapelFurniture]:[4,kitchen,kitchenUpper,kitchenAttic,kitchenStairs,lower,upper,attic]));

export function roomGeometry(name,lighting) {
  const yard=yardPlans.get(name),rigs=[];
  const {data}=localMesh(yard?()=>buildYard(yard,rigs):name==='chapel'?buildFamilyChapel:()=>buildService(name));
  const ranges=indoorRanges(data);
  if(rigs.length) {
    bindStud(data,rigs);
    padStud(ranges,data.bytes);
  }
  return {mesh:{...ranges,rigs,radius:0,wash:yard?yardLight(yard):null,data:{count:data.count,bytes:data.bytes.subarray(0,data.count*20)}},
    lights:lighting&&!yard?serviceLight():null};
}

// Only prepare buildings the visitor actually approaches. A direct jump,
// unavailable worker or stale plan falls back to the same local builder.
export function prepareRooms(gl,upload,preload) {
  const meshes=new Map(),tried=new Set();
  let worker,lights;
  function save(name,scene) {
    if(gl.isContextLost()) return;
    // Bound the GPU cache on a long ride through the working courts.
    if(yardPlans.has(name)) {
      const old=[...meshes.keys()].filter(key=>yardPlans.has(key));
      if(old.length>=3) {
        const mesh=meshes.get(old[0]);
        gl.deleteVertexArray(mesh.vao);
        gl.deleteBuffer(mesh.buffer);
        upload.release?.(mesh.buffer);
        meshes.delete(old[0]);
        tried.delete(old[0]);
      }
    }
    upload(scene.mesh);
    gl.bindVertexArray(null);
    meshes.set(name,scene.mesh);
    if(scene.lights) lights=scene.lights;
  }
  function stop() {
    worker?.terminate();
    worker=null;
  }
  return {
    approach(name) {
      if(!preload || worker || typeof Worker==='undefined' || meshes.has(name) || tried.has(name)) return;
      tried.add(name);
      try {
        const url=new URL('./roomWorker.js',import.meta.url);
        url.search=new URL(import.meta.url).search;
        if(new URL(location.href).searchParams.get('packs')==='1') url.searchParams.set('packs','1');
        const job=worker=new Worker(url,{type:'module'});
        job.onerror=event=>{event.preventDefault();if(job===worker) stop();};
        job.onmessage=({data})=>{
          if(job!==worker) return;
          stop();
          if(data) save(name,data);
        };
        job.postMessage({name,layout:roomLayout(name),lighting:name!=='chapel' && !lights});
      } catch {stop();}
    },
    get(name) {
      if(!meshes.has(name)) {
        stop();
        save(name,roomGeometry(name,name!=='chapel' && !lights));
      }
      return meshes.get(name);
    },
    get lights(){return lights;}
  };
}
