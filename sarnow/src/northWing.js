import {carpet} from './palaceTextiles.js';
import {northKit} from './northKit.js';
import {buildNorthGround,northGroundFurniture,northGroundLights} from './northGround.js';
import {buildNorthFamily,northFamilyFurniture,northFamilyLights} from './northFamily.js';
import {buildNorthGuests,northGuestFurniture,northGuestLights} from './northGuests.js';
import {jozef} from './northJozef.js';
import {wingLighting} from './southWing.js';

export const northGround=northGroundFurniture;
export const northFirst=[...jozef.furniture,...northGuestFurniture,...northFamilyFurniture];

// The two passages meet opposite the guest chambers. Keep the back stair
// landing and the service floor bare, with a narrower runner upstairs.
function passage(upper) {
  const hall=northKit(upper);
  if(!upper) for(const s of [-13,-19.3,-25.4,-31.1]) hall.lamp(.04,s);
  for(const e of [...(upper?[.04]:[-8,-1.5]),5,11.6,18.2,24.8,31.35]) hall.lamp(e,-35.11);
  hall.lamp(11.76,-38.85);
  if(!upper) for(const [s,col] of [[-13.96,0x496057],[-18.38,'palace'],[-22.19,0x676b57],[-26.04,'estate']]) {
    hall.detail(1.11,s,'W',1.36,col==='estate'?1.36:.91,'picture',col);
  }
  if(upper) {
    hall.detail(15.78,-35.11,'E',1.12,33.04,carpet,0x50574b);
  }
  return hall;
}
const below=passage(false), above=passage(true);
export const northLighting=wingLighting('pos.x< -10. && (upper || pos.x< -28. || pos.z< -9.60)',
  [below,{lights:northGroundLights}],[above,jozef,{lights:northGuestLights},{lights:northFamilyLights}]);

export function buildNorthWing() {
  below.build();
  above.build();
  buildNorthGround();
  buildNorthGuests();
  buildNorthFamily();
  jozef.build();
}
