import {lightSpace} from './shaders.js';

// Use the cached estate projection, even between shadow-map refreshes.
// The walker only receives these shadows, so no surface-normal offset is
// needed. Offsetting along each limb normal would split shade at the joints.
export const walkerShade=lightSpace+`
uniform highp sampler2DShadow shade;
float walkerVisibility(vec3 world){
  vec3 uv=shadowPosition(world)*.5+.5;
  vec2 edge=abs(uv.xy-.5);
  float fade=smoothstep(.44,.499,max(edge.x,edge.y));
  // The depth texture already filters the four neighbouring comparisons.
  return mix(texture(shade,uv-vec3(0.,0.,.00022)),1.,fade);
}
`;
