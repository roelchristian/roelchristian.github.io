// Two hay cuts. The sheaves are carried off well before the stubble
// is turned under. Use the same windows in the camera and shadow passes.
export const drying=118, sheaves=119, stubble=120;
const windows={
  [drying]:[[157,190],[216,247]],
  [sheaves]:[[205,243]],
  [stubble]:[[205,285]]
};
export function harvestVisible(kind,day) {
  const periods=windows[kind];
  return !periods || periods.some(([start,end])=>day>=start && day<=end);
}
export const harvestClip=`
  if(kind>=118. && kind<=120. && (
    ${Object.entries(windows).map(([id,periods])=>
      '(kind=='+id+'. && !('+periods.map(([a,b])=>
        '(ordinal>='+a+'. && ordinal<='+b+'.)').join(' || ')+'))').join(' ||\n    ')}
  )) {
    gl_Position=vec4(2.,2.,2.,1.);
    return;
  }
`;

// Only cereals in the parcel mask have a positive red-green difference.
// Ripen the holding, expose the cut straw and leave dark furrows after
// ploughing. The paler grains are cut first. Keep the baulks green.
export const harvestColour=`
vec3 cropColour(vec3 crop) {
  float cereal=smoothstep(.006,.047,crop.r-crop.g);
  if(cereal<=0.) return crop;
  float delay=17.*smoothstep(.08,.15,crop.r-crop.g);
  float age=ordinal-delay;
  vec3 loam=crop*vec3(.64,.57,.69);
  vec3 green=crop*vec3(.65,.91,.76);
  vec3 straw=crop*vec3(1.09,.99,1.26);
  vec3 c=mix(loam,green,smoothstep(71.,129.,ordinal));
  c=mix(c,crop,smoothstep(155.,194.,age));
  c=mix(c,straw,smoothstep(199.,205.,age));
  c=mix(c,loam,smoothstep(263.,287.,age));
  return mix(crop,c,cereal);
}
`;
