import {roomGeometry,roomLayout} from './roomGeometry.js';

self.onmessage=({data:{name,layout,lighting}})=>{
  if(layout!==roomLayout(name)) return self.postMessage(null);
  const scene=roomGeometry(name,lighting);
  const buffers=[scene.mesh.data.bytes.buffer];
  if(scene.mesh.wash) buffers.push(scene.mesh.wash.buffer);
  if(scene.lights) buffers.push(scene.lights.buffer);
  self.postMessage(scene,buffers);
};
