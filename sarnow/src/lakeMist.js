// The two arms of the lake and the opening by the landing each carry a
// low bank of vapour. Integrate a parabolic density along the visible
// chord of each bank, then break it up with the existing noise texture.
// No marching steps, additional passes or new samplers.
// One padded 256² field serves wave fetch, ice and mist. Texels are
// 4 m along the valley and 1.75 m across it, including both new arms.
export const lakeField={x:-460,z:264,width:1024,height:448};
export const lakeMistGLSL=`
vec2 lakeUV(vec2 p) {
  return clamp((p-vec2(${lakeField.x}.,${lakeField.z}.))/vec2(${lakeField.width}.,${lakeField.height}.),vec2(.002),vec2(.998));
}
float vapourBank(vec3 ray,float nearD,float farD,vec3 centre,vec3 radii,float phase) {
  vec3 delta=(eye-centre)/radii, axis=ray/radii;
  float inv=1./max(1.e-12,dot(axis,axis));
  float along=-dot(delta,axis)*inv;
  vec3 nearest=delta+along*axis;
  float peak=1.-dot(nearest,nearest);
  if(peak<=0.) return 0.;
  float halfChord=sqrt(peak*inv);
  float start=max(nearD,along-halfChord), stop=min(farD,along+halfChord);
  if(stop<=start) return 0.;
  float mid=.5*(start+stop), span=stop-start;
  float mean=peak-((mid-along)*(mid-along)+span*span/12.)/inv;
  vec3 point=eye+mid*ray;
  // The green channel holds distance to the irregular shore or island.
  // Filter over a wider footprint along a long, grazing line of sight.
  vec2 shoreUV=lakeUV(point.xz);
  float water=textureLod(grain,shoreUV,clamp(span*.016,0.,4.)).g;
  vec2 flow=point.xz-.077*advection;
  float loft=point.y-.052*clock;
  vec2 curl=vec2(.18,-.34)*loft+phase;
  float fold=textureLod(grain,(flow*vec2(.034,.053)+curl)/256.,0.).r;
  float wisp=textureLod(grain,(flow*vec2(.104,.082)+2.2*curl+fold)/256.,0.).r;
  float tufts=smoothstep(.24,.79,.64*fold+.36*wisp);
  return span*mean*(.32+1.42*tufts)*(.19+.81*smoothstep(0.,.16,water));
}
vec3 lakeMist(vec3 background,vec3 offset) {
  if(weatherFx.x<=.001) return background;
  vec3 target=eye+offset;
  if(any(greaterThan(min(eye,target),vec3(550.,14.,678.))) ||
     any(lessThan(max(eye,target),vec3(-448.,0.,302.)))) return background;
  float d=max(.001,length(offset));
  vec3 ray=offset/d;
  // Reflected rays start on the surface. The leg from the eye to the
  // reflection point is accounted for in the water pass itself.
  float nearD=eye.y<0.?-eye.y/max(.00001,ray.y):0.;
  if(nearD>=d) return background;
  float lift=smoothstep(.0,.45,solar.y);
  float vapour=vapourBank(ray,nearD,d,vec3(-10.,.9+1.5*lift,392.),vec3(122.,3.8,86.),11.);
  vapour+=vapourBank(ray,nearD,d,vec3(-210.,2.+3.*lift,451.),vec3(238.,8.8,149.),43.);
  vapour+=vapourBank(ray,nearD,d,vec3(243.,1.6+2.3*lift,481.),vec3(307.,6.5,180.),67.);
  if(vapour<=0.) return background;
  float glow=max(0.,dot(ray,solar));
  vec3 tint=vec3(.79,.846,.90)*ambientTint+beam*(.13+.33*glow*glow);
  float depth=.018*weatherFx.x*vapour;
  return mix(background,tint,1.-exp(-depth));
}
`;
