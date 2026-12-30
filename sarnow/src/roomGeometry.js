import {localMesh} from './mesh.js';
import {indoorRanges} from './indoorMesh.js';
import {buildFamilyChapel,chapelWalls,chapelFurniture} from './familyChapel.js';
import {buildService,serviceLight} from './serviceInterior.js';
import {kitchen,lower,upper} from './servicePlan.js';

export const roomLayout=name=>JSON.stringify(name==='chapel'?[chapelWalls,chapelFurniture]:[kitchen,lower,upper]);

export function roomGeometry(name,lighting) {
  const {data}=localMesh(name==='chapel'?buildFamilyChapel:()=>buildService(name));
  return {mesh:{...indoorRanges(data),radius:0,data:{count:data.count,bytes:data.bytes.subarray(0,data.count*20)}},
    lights:lighting?serviceLight():null};
}

// Only prepare buildings the visitor actually approaches. A direct jump,
// unavailable worker or stale plan falls back to the same local builder.
export function prepareRooms(gl,upload,preload) {
  const meshes=new Map(),tried=new Set();
  let worker,lights;
  function save(name,scene) {
    if(gl.isContextLost()) return;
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
