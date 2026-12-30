// Use the same axes as the inn. Each horse is measured from its hind
// feet towards its muzzle, the cart from its axle towards the shafts.
import {inn,world} from './innPlan.js';
import {village} from './villagePlan.js';

function position([x,z],a) {
  const c=Math.cos(a),s=Math.sin(a);
  const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
  return {a,at,lot:(u,v,w,d)=>[...at(u,v),w,d,a]};
}
export const pair=[
  {...position(world(5.31,12.19),inn[4]-2.16),coat:3,scale:.93,tie:7.34},
  {...position(world(11.98,12.62),inn[4]+2.43),coat:0,scale:.98,tie:10.12}
];
export const delivery=position(world(-8.65,13.31),inn[4]+1.43);
// At the village smithy, on the opposite side of the doors from the anvil.
const a=.255-Math.PI/2;
export const repair=position(position(village(155,409),a).at(4.5,4.64),a);
export const innYardLots=[
  ...pair.map(h=>h.lot(0,.81*h.scale,.79,2.61*h.scale)),
  delivery.lot(0,0,2.03,2.54),delivery.lot(0,2.28,1.14,2.11),
  repair.lot(0,0,3.55,1.88)
];
