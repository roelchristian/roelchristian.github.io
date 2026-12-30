import {box,surface} from './mesh.js';
import {court,height,palaceFloor} from './palaceThresholds.js';

// Continue the court landing through the reveal. A short flight with
// pale stone nosings returns to the chequered floor of the entrance hall.
export function buildCourtSteps() {
  const depth=court.depth/6;
  surface(0,3);
  for(let i=0;i<6;i++) {
    const z=court.z+(i+.5)*depth,h=height*(6-i)/6;
    box(0,palaceFloor+.004,z,court.width-.024,h-.059,depth,0xc6b79a);
    box(0,palaceFloor+h-.055,z+.012,court.width-.014,.055,depth+.024,0xe7d8bc);
  }
  surface(0);
}
