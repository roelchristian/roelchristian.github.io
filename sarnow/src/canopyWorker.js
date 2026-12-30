// Build the cut-outs while the main thread constructs the terrain.
const src=new URL('./canopy.js',import.meta.url);
src.search=new URL(import.meta.url).search;
import(src).then(({leafSheet})=>{
  const sheet=leafSheet(new OffscreenCanvas(1,1));
  self.postMessage(sheet,[sheet.buffer]);
}).catch(()=>self.postMessage(null));
