// Plate V shows both verges occupied. Thursday is an interpretation for
// the walk, using the repeating 1885 calendar (1 January was a Thursday).
import {civilDate} from './seasons.js';
import {village} from './villagePlan.js';

export const marketCarts=[
  [367,461,.22],[375,460,.04],[382,460,.26],[390,463,.18],
  [398,465,-.13],[405,466,.08],[413,467,.28],[409,478,1.22],[420,481,1.13],
  [373,507,.05],[381,508,.35],[389,510,.21],[397,512,-.09],
  [410,515,.24],[418,517,.42],[425,519,.04],[435,522,.18],
  [465,545,.28],[474,548,.03],[484,551,.39],[497,555,.22]
].map(([u,v,a],i)=>[...village(u,v),2.15,2.68,a+(i<9?-1:1)*Math.PI/2]);

// Ivan Franko, «Ґава»: Monday in Drohobycz, country carts on the
// trading grounds. Bits 21–30 keep these separate from village Thursday.
// Preserve the through road and keep both approaches to the well clear.
export const rynekCarts=[
  [4342,10517,.11],[4347,10518,-.04],[4352,10517,.18],
  [4358,10516,-.08],[4363,10517,-.24],
  [4344,10580,3.04],[4350,10581,3.19],[4355,10580,3.29],
  [4361,10582,3.07],[4366,10581,2.91]
].map(([x,e,a])=>[x,-e,2.15,2.68,a]);
export const cartPlaces=marketCarts.concat(rynekCarts);

// The negative room byte on untextured timber identifies a parking place.
// The same bits choose the mesh, its shadow and the collision footprints.
const directions=cartPlaces.map(([,,,,a])=>[Math.cos(a),Math.sin(a)]);
function occupied(i,x,z,pad) {
  const [a,b]=cartPlaces[i],[c,s]=directions[i];
  const u=Math.abs((x-a)*c+(z-b)*s),v=(z-b)*c-(x-a)*s;
  return u<1.075+pad && v<1.34+pad && (v> -1.34-pad || u<.475+pad && v> -3.35-pad);
}

export let marketMask=0;
export function setMarketDay(day,visitor) {
  // Most Thursdays attract a few neighbouring suppliers. Use all spaces
  // for the first August and October settlements, after grain and roots.
  const date=civilDate(day),weekday=date.getUTCDay();
  const settlement=date.getUTCDate()<=7 && [7,9].includes(date.getUTCMonth());
  const count=weekday===4?(settlement?21:8+Math.floor(day/8)%7):weekday===0?6:2+day%4;
  marketMask=0;
  for(let j=0;j<count;j++) {
    const i=(day*5+j*8)%marketCarts.length;
    // Leave a place empty for the day if occupied at midnight or on a date jump.
    if(!visitor || !occupied(i,visitor.x,visitor.z,visitor.mounted?2:.75)) marketMask|=1<<i;
  }
  if(weekday===1)for(let i=marketCarts.length;i<cartPlaces.length;i++){
    if(!visitor||!occupied(i,visitor.x,visitor.z,visitor.mounted?2:.75))marketMask|=1<<i;
  }
}
export function marketBlocked(x,z) {
  if((x< -709 || x> -652 || z< -132 || z> -57)&&
     (x<4336||x>4372||z< -10590||z> -10510))return false;
  for(let bits=marketMask;bits;bits&=bits-1) {
    if(occupied(31-Math.clz32(bits&-bits),x,z,.38)) return true;
  }
  return false;
}

// The visitor may have occupied a parking place at midnight. A route
// worker must use the actual occupied spaces, not infer them from the date.
export function setRouteMarket(mask) { marketMask=mask; }
