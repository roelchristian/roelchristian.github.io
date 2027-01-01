// The gallery springs from the threshold of the receiving room. All
// coordinates are in the estate axes. Only the posts obstruct the walk.
export const domesticLots=[[82,-83,8,14],[84.5,-128,11,30],[113.5,-132,13,33]];
export const domesticWalls=[
  [123,-30,123,-89,2.5],[123,-89,126,-89,2.5],[126,-89,126,-112,2.5],
  [126,-112,123,-112,2.5],[123,-112,123,-147,2.5],
  [71,-81,71,-157,2.5],[71,-157,93,-157,2.5]
];
export const walkX=105.125;
export const domesticPosts=Array.from({length:8},(_,i)=>[-1,1].map(k=>[walkX+k*1.52,-63-4*i,.28,.28])).flat();
export const annexEntrance=walkX-80;
export const dormers=[6,12,18,24,30,36];

// Recess one bay into each long range. The last metre belongs to
// the receiving counter or the stacked billets. Depth runs inwards.
export const storeWidth=3.2,storeDepth=4.6;
export const storeBays=domesticLots.slice(1).map(([x,z,w,d],i)=>{
  const sign=i?-1:1,face=x+sign*w/2,side=(d-storeWidth)/2;
  const walls=[
    [x-sign*storeDepth/2,z,w-storeDepth,d],
    ...[-1,1].map(k=>[face-sign*storeDepth/2,z+k*(storeWidth+side)/2,storeDepth,side])
  ];
  const stock=[face-sign*(storeDepth-.5),z,1,storeWidth];
  return {x,z,face,sign,walls,stock,fuel:!!i};
});
export function inStore(x,z) {
  return storeBays.some(b=>Math.abs(z-b.z)<storeWidth/2 &&
    (b.face-x)*b.sign>0 && (b.face-x)*b.sign<storeDepth);
}
