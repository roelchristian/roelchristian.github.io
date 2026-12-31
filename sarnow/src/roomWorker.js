import {roomGeometry,roomLayout} from './roomGeometry.js';

self.onmessage=async ({data:{name,layout,lighting}})=>{
  if(layout!==roomLayout(name)) return self.postMessage(null);
  let scene;
  if(new URL(self.location.href).searchParams.get('packs')==='1') {
    try {
      const {fetchRoom}=await import('./roomPacks.js');
      scene=await fetchRoom(name,layout);
    } catch { /* Procedural fallback. */ }
  }
  scene??=roomGeometry(name,lighting);
  if(!lighting) scene.lights=null;
  const buffers=[scene.mesh.data.bytes.buffer];
  if(scene.mesh.wash) buffers.push(scene.mesh.wash.buffer);
  if(scene.lights) buffers.push(scene.lights.buffer);
  self.postMessage(scene,buffers);
};
