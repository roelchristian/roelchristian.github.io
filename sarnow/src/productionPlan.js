// The three five-metre openings separate deliveries from the gardeners'
// barrow circuit. Share the runs with the map and with route validation.
export const productionWalls=[
  {x:-285,z:-113.5,w:.48,d:83},
  {x:-165,z:-91.75,w:.48,d:39.5},
  {x:-165,z:-135.75,w:.48,d:38.5},
  {x:-268.25,z:-72,w:33.5,d:.48},
  {x:-205.75,z:-72,w:81.5,d:.48},
  {x:-277.75,z:-155,w:14.5,d:.48},
  {x:-215.25,z:-155,w:100.5,d:.48}
];
export const coldFrames=[],kitchenBeds=[];
for(const z of [-89,-118]) for(let i=0;i<4;i++)
  coldFrames.push([-203,z-2-4.8*i,i]);
for(const z of [-83.5,-102.5,-124.5,-143.5])
  for(let j=0;j<6;j++)kitchenBeds.push({x:-171.85-j*5,z,w:3.7,d:13});
for(const z of [-81.5,-146.5])
  for(let j=0;j<11;j++)kitchenBeds.push({x:-205.3-j*4,z,w:2.6,d:7.1});
const yardObjects=[
  {x:-257,z:-101,w:4.72,d:6.5},
  {x:-263.87,z:-99,w:.91,d:5.07},
  {x:-262.64,z:-102.04,w:1.61,d:1.13},
  {x:-261.81,z:-102.04,w:1.07,d:1.07},
  {x:-262.33,z:-95.72,w:1.06,d:1.18},
  {x:-263.54,z:-95.61,w:.76,d:.76},
  ...[-1,1].map(k=>({x:-261.86,z:-99+k*2.39,w:.14,d:.14}))
];
export function productionBlocked(x,z,mounted) {
  if(x< -287 || x> -163 || z< -157 || z> -70)return false;
  const margin=mounted?.7:.28;
  for(const b of productionWalls)
    if(Math.abs(x-b.x)<b.w/2+margin+.19 && Math.abs(z-b.z)<b.d/2+margin+.19)return true;
  if(x< -253 && x> -266 && z< -93 && z> -106)
    for(const b of yardObjects)
      if(Math.abs(x-b.x)<b.w/2+margin && Math.abs(z-b.z)<b.d/2+margin)return true;
  if(Math.abs(x+203)<.8+margin)for(const [,v] of coldFrames)
    if(Math.abs(z-v)<1.89+margin)return true;
  if(mounted && x> -248)for(const b of kitchenBeds)
    if(Math.abs(x-b.x)<b.w/2+.15 && Math.abs(z-b.z)<b.d/2+.15)return true;
  return false;
}
