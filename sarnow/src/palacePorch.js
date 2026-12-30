import {quad,surface} from './mesh.js';
import {court,palaceFloor} from './palaceThresholds.js';

// Match the top of the flags outside and the chequered floor inside.
// The joints share an edge so no daylight shows beneath the leaves.
export function buildCourtSill() {
  surface(14,3);
  const w=court.width/3;
  const edge=(i,inner)=>[i*w,palaceFloor+(inner?0:.044),court.z+(inner?.68:0)];
  for(const i of [-1,0,1])
    quad(edge(i-.5,false),edge(i+.5,false),edge(i+.5,true),edge(i-.5,true),
      i?0xd1c0a4:0xd9c9ae);
  surface(0);
}
