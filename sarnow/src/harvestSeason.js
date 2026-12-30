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
vec3 cropColour(vec3 crop,vec2 point,float distanceToEye) {
  if(crop.b<.49) return crop;
  float slope=(floor(crop.b*255.+.5)-192.)*.01;
  crop.b=.55*crop.g;
  if(crop.g<.47) return crop;
  vec2 axis=normalize(vec2(1.,slope));
  vec2 p=vec2(dot(point,axis),dot(point,vec2(-axis.y,axis.x)));
  float clod=noise(p*vec2(5.3,2.6))-.5;
  float patchiness=noise(p*vec2(.35,.11))-.5;
  float bend=.16*sin(p.y*.086+p.x*.03)+.18*patchiness;
  float across=p.x+bend;
  float ridge=cos(6.283185*across/6.);
  float bed=cos(6.283185*(across+.04*clod)/.42);
  float close=1.-smoothstep(12.,42.,distanceToEye);
  float mid=1.-smoothstep(85.,255.,distanceToEye);
  float trampling=smoothstep(.87,.99,ridge)*(.075+.044*patchiness);
  float grain=close*(.12*clod+.06*bed)+mid*(.084*patchiness-trampling);
  float cereal=smoothstep(.006,.047,crop.r-crop.g);
  if(cereal<=0.) {
    vec3 leaf=mix(vec3(.36,.27,.16),crop,smoothstep(87.,140.,ordinal)*(1.-smoothstep(245.,287.,ordinal)));
    return leaf+grain+close*.06*bed;
  }
  float delay=17.*smoothstep(.08,.15,crop.r-crop.g);
  float age=ordinal-delay;
  vec3 loam=crop*vec3(.64,.57,.69);
  vec3 green=crop*vec3(.65,.91,.76);
  vec3 straw=crop*vec3(1.09,.99,1.26);
  vec3 c=mix(loam,green,smoothstep(71.,129.,ordinal));
  c=mix(c,crop,smoothstep(155.,194.,age));
  c=mix(c,straw,smoothstep(199.,205.,age));
  c=mix(c,loam,smoothstep(263.,287.,age));
  float growing=smoothstep(99.,152.,age)*(1.-smoothstep(199.,205.,age));
  float cut=smoothstep(199.,205.,age)*(1.-smoothstep(263.,287.,age));
  float strawBits=smoothstep(.22,.48,clod+.19*bed);
  c+=grain+close*(.07*bed*(1.-growing)+cut*strawBits*vec3(.23,.177,.08));
  c+=mid*growing*patchiness*vec3(.136,.078,.033);
  return mix(crop+grain,c,cereal);
}
`;
