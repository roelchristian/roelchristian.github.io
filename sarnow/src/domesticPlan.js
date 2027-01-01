// Domestic fittings in local metres. Each footprint is also used by the
// walk. The drying ground, poultry runs and dungsteads stay off the tracks.
import {houseLots} from './houses.js';
import {crofts} from './villageEdgesPlan.js';

const sizes={
  wood:[2.56,.66], line:[4.55,.57], bed:[3.9,2.8], run:[3.8,2.7], midden:[2.3,1.6],
  produce:[2.36,.78], milk:[1.46,.75], barrow:[2.22,.84], sacks:[2.3,1.28], tack:[1.62,.89]
};
export const domesticLots=[],stations=[];
function put(kind,x,z,a=0) {
  domesticLots.push([x,z,...sizes[kind],a]);
  stations.push([kind,x,z,a]);
}

// Left/right as seen from the house, front (+v) or back (-v).
// Split the deployments between the street and the backs of the crofts.
const dwellings=crofts.filter(c=>!c.shed);
function plots(lots,layout) {
  for(const [kind,entries] of Object.entries(layout)) for(const [index,side,end] of entries) {
    const [x,z,w,d,a]=lots[index],c=Math.cos(a),s=Math.sin(a);
    const u=side*w*.3,v=end*(d/2+(kind==='wood'?.84:kind==='line'?3:4));
    put(kind,x+u*c-v*s,z+u*s+v*c,a+(end<0?Math.PI:0));
  }
}
plots(houseLots,{
  wood:[[1,1,-1],[2,-1,1],[4,1,1],[7,-1,-1],[8,-1,1],[11,1,1],[12,-1,1],
    [15,1,1],[17,-1,1],[19,-1,1],[23,1,-1],[26,-1,1],[28,1,1],[30,-1,1],
    [33,-1,1],[34,1,1],[36,1,1],[40,-1,1],[41,1,1],[44,-1,1],[48,1,1]],
  line:[[1,-1,1],[5,-1,1],[8,-1,-1],[11,1,1],[13,-1,1],[17,1,1],[20,1,-1],
    [23,-1,-1],[28,1,1],[33,-1,1],[34,-1,1],[39,-1,1],[41,1,1],[44,1,-1],[47,1,1]],
  bed:[[2,1,1],[5,1,-1],[7,1,-1],[11,1,-1],[12,1,1],[15,-1,1],[19,-1,1],
    [22,1,-1],[24,1,-1],[29,-1,1],[32,-1,-1],[36,1,-1],[40,-1,-1],[45,1,-1]],
  run:[[8,1,1],[13,1,-1],[17,-1,1],[24,1,1],[31,-1,1],[39,1,-1],[43,-1,1]],
  midden:[[6,-1,-1],[9,1,1],[16,-1,-1],[21,-1,1],[26,1,-1],[35,-1,-1],[37,1,-1],[43,1,-1]]
});
plots(dwellings.map(c=>c.lot),{
  wood:[[4,1,1],[10,-1,1],[17,1,-1],[24,-1,1],[27,1,1],[32,-1,1],[39,-1,1],
    [46,1,1],[50,-1,1],[54,1,1],[59,1,-1],[67,-1,1],[72,1,1],[79,-1,1],[87,1,1],[94,-1,1]],
  line:[[1,-1,-1],[6,-1,1],[11,1,1],[18,-1,1],[26,1,1],[29,-1,1],[38,-1,1],
    [43,-1,-1],[49,1,1],[53,-1,1],[56,1,1],[62,-1,1],[68,1,1],[74,1,1],[82,-1,1],[90,-1,-1]],
  bed:[[2,1,1],[19,-1,-1],[23,-1,1],[28,1,1],[35,-1,1],[45,1,1],[58,-1,-1],
    [64,1,-1],[71,1,-1],[80,-1,-1],[88,1,1]],
  run:[[34,1,1],[42,-1,-1],[66,-1,1],[85,1,1]],
  midden:[[21,1,-1],[31,-1,-1],[51,1,-1],[65,-1,-1],[83,-1,-1]]
});

// Produce at the scullery wall, churns by the larder, wood below the
// bakehouse. The covered ways and the passage to the annexe remain free.
put('produce',94.98,-42.6,Math.PI/2);
put('milk',94.94,-23.7,Math.PI/2);
put('wood',111.15,-22.5,-Math.PI/2);
put('barrow',111.15,-29.4,1.49);
// Leave clear the three riding-stable doors, mounting block and pump.
put('tack',136.85,-114.81,-Math.PI/2);
put('barrow',137.35,-105.72,1.43);
put('sacks',134.1,-136.2,-Math.PI/2);
put('midden',121.3,-156.65,.03);
// Deliveries alongside the granary ramp, threshing barn and wash-house.
put('sacks',65.25,-267.84,Math.PI/2);
put('barrow',68.92,-271.5,.32);
put('sacks',159.2,-265.2,-.03);
put('barrow',154.23,-265.7,-.16);
put('midden',198.2,-246.2,.28);
put('run',249.1,-221.4,.05);
put('midden',253,-285.8,0);
put('wood',123.36,-176,-Math.PI/2);
put('milk',136.83,-186,-Math.PI/2);
