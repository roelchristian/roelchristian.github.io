// Shared by the mill, the collision grid and the local map.
export const millObstacles=[
  [-2,-10,1.7,12.8],[-1.19,-10,4.55,1.65], // carriage and saw standards
  [4.9,-8.7,4.45,1.85],[5.4,-14.8,3.2,2.1],
  [-6.55,-10.1,1.4,7.4], // filing bench
  [4,8.3,3.1,6.4],[-3.5,7.4,6.4,2.7], // boiler and engine
  [-5.9,13.8,2.3,4.55],[-1.7,15.6,3.8,1.4]
];
export const sides=[-1,1], gate=-32, post=4.52, deskX=-23, deskZ=9;
export const gateObstacles=[
  ...sides.flatMap(s=>[[gate,s*12.62,.38,16.58],[-29.63,s*post,4.55,.26],
    [deskX+s*2.5,deskZ,.18,3.7]]),
  [deskX,deskZ+1.8,5.2,.18], [deskX-.65,deskZ-.95,2.36,.71],
  [deskX-.89,deskZ-.12,.45,.45], [deskX+.4,deskZ+1.46,3.7,.52],
  [-23,-7.5,4.32,.26],[-23,-8.12,2.85,.8],[-20.41,-8.3,.77,.77]
];

export const stacks=Array.from({length:6},(_,k)=>[-9+k%3*8,k<3?13:-13,5.2,16]);
export const millWalls=[-1,1].flatMap(s=>[
  [0,18.85*s,17,.3],
  ...[-1,1].flatMap(k=>[[8.3*s,11*k,.46,16],[8.61*s,4.56*k,.26,2.96]])
]);
