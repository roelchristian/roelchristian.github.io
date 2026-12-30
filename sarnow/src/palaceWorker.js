import {palaceGeometry,palaceLayout} from './palaceGeometry.js';

// Workers do not inherit the page's import map. A stale floor plan must
// never supply furnishings that disagree with the visitor's collision map.
self.onmessage=({data})=>{
  if(data!==palaceLayout()) {
    self.postMessage(null);
    return;
  }
  const scene=palaceGeometry();
  self.postMessage(scene,[scene.lights.buffer,...scene.parts.map(p=>p.data.bytes.buffer)]);
};
