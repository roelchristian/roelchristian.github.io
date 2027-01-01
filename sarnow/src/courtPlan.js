// Distances on the east court and roof use the exterior datum. The old
// cross-passage still fixes the levels in the retained rooms.
// The retained interior survey and the new outdoor plan share a footprint.
// Keep their geometry separate in both renderers.
export const courtLayer='inner-court';
export const visibleFromPalace=block=>block.layer!==courtLayer;
export const courtWell={inner:17,outer:41,back:-27,front:-11,gate:29,half:1.75};
export const lakeWalk={height:16.5,back:-4.06,front:-1.66,end:48,stair:44.5};
export const courtStairPath=[
  [42.9,-25.5,0],[42.9,-12.5,5.5],[46,-12.5,5.5],[46,-25.5,11],
  [42.9,-25.5,11],[42.9,-12.5,16.5],[44.5,-12.5,16.5],[44.5,-2.86,16.5]
];
export function courtGround(x,z) {
  const u=Math.abs(x);
  if(z< -38.7 || z> -11.55 || u<17.55 || u>43.76) return false;
  return Math.abs(u-29)<1.4 && z<=-25 ||
    u<40.55 && z> -26.55 ||
    u>=40.55 && z> -26.32 && z<= (u<41.55?-24.5:-24);
}
// Each flight has 32 risers. Only one landing or flight may lie within
// reach, even where the first and third runs are directly superimposed.
export function courtHeight(x,z,h=0) {
  const u=Math.abs(x);
  if(h>16.22 && (u<47.6 && z> -3.74 && z< -1.98 ||
       Math.abs(u-44.5)<.96 && z>=-12.5 && z<=-3)) return 16.5;
  if(u>41.55 && u<47.42) {
    if(z>=-26.54 && z<=-24) {
      if(Math.abs(h-11)<.24) return 11;
      if(h<.24 && u<=43.76) return 0;
    }
    if(z>=-14 && z<=-11.45) {
      if(Math.abs(h-5.5)<.24) return 5.5;
      if(h>16.22) return 16.5;
    }
    if(z>=-24 && z<=-14) {
      const t=(z+24)*.55;
      const next=u<43.76?t+(h>8?11:0):u>45.22?11-t:-2;
      if(Math.abs(next-h)<.24) return next;
    }
  }
  if(!h && courtGround(x,z)) return 0;
  return null;
}
export function courtStep(camera,x,z) {
  const h=camera.courtRise || 0;
  if(!h && !(Math.abs(x)>41.55 && Math.abs(x)<43.76 && z> -24.2 && z< -23.66)) return null;
  const next=courtHeight(x,z,h);
  if(next===null) return h?false:null;
  camera.courtRise=next;
  return true;
}
// Retain the rooms around the old axial entrance. Do not draw superseded
// chambers in the two open courts, including when seen through a gate.
export function courtViewer(camera) {
  return !!camera.courtRise || camera.z< -10 && (
    camera.y>34 || Math.abs(camera.x)>16 && Math.abs(camera.x)<48
  );
}
