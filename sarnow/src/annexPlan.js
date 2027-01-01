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
