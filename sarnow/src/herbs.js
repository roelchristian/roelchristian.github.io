import {windSurface} from './mesh.js';

// Reference heights in metres, shared by a whole shoot from root to
// flower head. A close-mown lawn bends less than the same grass left
// tall on the verge. Preserve each part's own seasonal material.
export const grassWind=(kind,y)=>windSurface(kind,8,y,.60);
export const reedWind=(kind,y)=>windSurface(kind,9,y,2.10);
export const sedgeWind=(kind,y)=>windSurface(kind,10,y,.80);
export const flowerWind=(kind,y)=>windSurface(kind,11,y,.58);
