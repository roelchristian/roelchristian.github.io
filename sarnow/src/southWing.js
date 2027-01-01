import {count} from './southCount.js';
import {countess} from './southCountess.js';
import {household,school} from './southHouse.js';
import {dining} from './southDining.js';

const below=[count,household], above=[countess,school,dining];
export const southGround=below.flatMap(room=>room.furniture);
export const southFirst=above.flatMap(room=>room.furniture);

export function buildSouthWing() {
  for(const suite of [...below,...above]) suite.build();
}

// A single warm pool at the nearest pendant. Derive its centre from
// the same register as the actual fittings, separately on each floor.
function pools(suites) {
  return suites.flatMap(room=>room.lights).map(([e,s])=>
    `d=min(d,distance(pos.xz,vec2(${s.toFixed(3)},${(-11-e).toFixed(3)})));`).join('\n');
}
export function wingLighting(region,below,above) {
  return `
  if(${region}) {
    float d=20.;
    if(upper) { ${pools(above)} } else { ${pools(below)} }
    float dy=h-3.10;
    lit+=base*vec3(1.,.73,.42)*(.14*dayFill+1.08*oil)*max(0.,1.-d*.17)/(1.+.23*(d*d+dy*dy));
  }`;
}
export const southLighting=wingLighting('pos.x>9.9',below,above);
