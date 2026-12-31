import {palaceGeometry,palaceLayout} from './palaceGeometry.js';

// Workers do not inherit the page's import map. A stale floor plan must
// never supply furnishings that disagree with the visitor's collision map.
self.onmessage=async ({data})=>{
  if(data!==palaceLayout()) {
    self.postMessage(null);
    return;
  }
  let scene;
  if(new URL(self.location.href).searchParams.get('packs')==='1') {
    try {
      const {fetchRoom}=await import('./roomPacks.js');
      scene=await fetchRoom('palace',data);
    } catch { /* Procedural fallback. */ }
  }
  scene??=palaceGeometry();
  self.postMessage(scene,[scene.lights.buffer,...scene.parts.map(p=>p.data.bytes.buffer)]);
};
