import {flights,runs,stairWells,storey} from './palaceStairs.js';

// Plates XXXI–XXXIV. The same two wells continue through the service
// wings. The attic has the longest climb, the cellar the shallowest.
export const cellarRise=-4.2, atticRise=11.4;
export const climbs=[
  [cellarRise,0,14,-.42],
  [0,storey,16,4.95],
  [storey,atticRise,18,storey+5.6]
];

// Mirror the two staircases. u runs west from the wing landing and
// v is the distance from the palace centre line, out towards the eaves.
export const backWells=[1,2].map(index=>{
  const [west,north,east,south]=stairWells[index];
  const lanes=flights[index].map(([a,b])=>[Math.min(Math.abs(a),Math.abs(b)),Math.max(Math.abs(a),Math.abs(b))]);
  return {side:Math.sign(south),east,length:east-west,run:runs[index],lanes,
    inner:Math.min(Math.abs(north),Math.abs(south)),outer:Math.max(Math.abs(north),Math.abs(south))};
});

// Undefined delegates the step to the floor, null stops the walker at
// a wall or rail. The previous height selects one of the stacked flights.
export function backStairRise(x,z,previous) {
  const {east,length,run,lanes,inner,outer}=backWells[x<0?0:1];
  const u=east-(-11-z), v=Math.abs(x);
  if(u<-.23 || u>length+.23 || v<inner-.23 || v>outer+.23) return;
  if(u>length-.24 || v<lanes[0][0]+.25 || v>lanes[1][1]-.25) return null;
  const turn=u>=run+.26;
  const returning=v>=lanes[1][0]+.26;
  if(!turn && !returning && v>lanes[0][1]-.26) return null;
  const pitch=Math.max(0,Math.min(1,u/run));
  for(const [low,high] of climbs) {
    const half=(high-low)/2;
    const rise=turn?low+half:returning?high-half*pitch:low+half*pitch;
    if(Math.abs(rise-previous)<.24) return rise;
  }
  return null;
}
