// Coordinates in metres south and west of the cross passage. The existing
// apartment survey is independent of the outward shift of the two wings.
export const courtLayer='inner-court';
export const libraryRoofLayer='library-roof';
// The apron and bridge cheek enclose the roof promenade outdoors. Inside
// the double-height book room their backs cross the ceiling and north
// return, even before the viewer is high enough for the attic cutaway.
// Retain the exterior for other windows, reflections and the roof walk.
export const visibleFromPalace=(block,camera)=>(block.layer!==courtLayer || !!camera) &&
  !(block.layer===libraryRoofLayer && camera?.palaceRise>0 &&
    camera.x>=-48 && camera.x<=-20.8 && camera.z>=-11.5 && camera.z<=0);
// Paired passage doors share their centres with the survey and the walk.
export const courtDoors=[-23,23].flatMap(x=>[-15,-31].map(z=>({x,z,width:1.62,dz:z===-15?-1:1})));
export const courtWell={inner:17,outer:45,back:-31,front:-15,gate:31,half:1.75};
export const lakeWalk={height:16.5,back:-4.06,front:-1.66,end:52,stair:48.5};
export const courtStairPath=[
  [46.9,-29.5,0],[46.9,-16.5,5.5],[50,-16.5,5.5],[50,-29.5,11],
  [46.9,-29.5,11],[46.9,-16.5,16.5],[48.5,-16.5,16.5],[48.5,-2.86,16.5]
];
export function courtGround(x,z) {
  const u=Math.abs(x);
  if(Math.abs(u-23)<.52 && z>=-31 && z<=-15) return true;
  if(z< -42.7 || z> -15.55 || u<17.55 || u>47.76) return false;
  if(x<0 && z> -16.23 && Math.abs(u-31)<1.68 ||
     x<0 && Math.hypot(Math.abs(u-31)-3.2,z+15.68)<.78 ||
     x>0 && z> -16.58 && Math.abs(u-33)<1.59) return false;
  return Math.abs(u-courtWell.gate)<1.4 && z<=-29 ||
    u<44.55 && z> -30.55 ||
    u>=44.55 && z> -30.32 && z<= (u<45.55?-28.5:-28);
}
// Each flight has 32 risers. Only one landing or flight may lie within
// reach, even where the first and third runs are directly superimposed.
export function courtHeight(x,z,h=0) {
  const u=Math.abs(x);
  if(h>16.22 && (u<51.6 && z> -3.74 && z< -1.98 ||
       Math.abs(u-lakeWalk.stair)<.96 && z>=-16.5 && z<=-3)) return 16.5;
  if(u>45.55 && u<51.42) {
    if(z>=-30.54 && z<=-28) {
      if(Math.abs(h-11)<.24) return 11;
      if(h<.24 && u<=47.76) return 0;
    }
    if(z>=-18 && z<=-15.45) {
      if(Math.abs(h-5.5)<.24) return 5.5;
      if(h>16.22) return 16.5;
    }
    if(z>=-28 && z<=-18) {
      const t=(z+28)*.55;
      // Keep the walker between the two handrails, including the
      // outer edges where the stone string meets the wall.
      const next=Math.abs(u-46.9)<.98?t+(h>8?11:0):
        Math.abs(u-50)<.98?11-t:-2;
      if(Math.abs(next-h)<.24) return next;
    }
  }
  if(!h && courtGround(x,z)) return 0;
  return null;
}
export function courtStep(camera,x,z) {
  const h=camera.courtRise || 0;
  if(!h && !(Math.abs(x)>45.55 && Math.abs(x)<47.76 && z> -28.2 && z< -27.66)) return null;
  const next=courtHeight(x,z,h);
  if(next===null) return h?false:null;
  camera.courtRise=next;
  return true;
}
// The current survey leaves both wells open. Keep the furnished passages
// visible at walking height, including the approach through either vault.
export function courtViewer(camera) {
  if(!camera.courtRise && camera.y<29 && Math.abs(camera.x)>=16 &&
     Math.abs(camera.x)<46 && camera.z>=-43 && camera.z<=-14) return false;
  return !!camera.courtRise || camera.z< -14 && (
    camera.y>34 || Math.abs(camera.x)>16 && Math.abs(camera.x)<52
  );
}
