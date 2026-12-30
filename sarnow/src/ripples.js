// Impact locations are fixed in metres. A fresh jitter at the next
// impact keeps long showers from tracing the same set of circles.
export const rainGLSL=`
vec3 impact(vec2 grid,float t,float rain,float pixel) {
  vec2 cell=floor(grid);
  float seed=textureLod(grain,(cell+.5)/256.,0.).r;
  float stamp=t*(.91+.42*seed)+17.13*seed;
  float age=fract(stamp);
  vec3 random=fract(vec3(41.38,13.19,29.47)*seed+floor(stamp)*vec3(.613,.353,.721));
  float hit=smoothstep(random.z-.08,random.z+.08,rain);
  vec2 q=fract(grid)-.5+.34*(random.xy-.5);
  float r=length(q);
  float crest=r-.29*age;
  float w=.013+.017*age+pixel;
  // A dark trough, a bright rim and a smaller, following capillary wave.
  vec3 x=(crest+vec3(0.,.033,.072))/w;
  vec3 bands=clamp(1.-x*x,0.,1.);
  float crown=(1.-smoothstep(.005,.035,r))*(1.-smoothstep(.02,.17,age));
  float wave=dot(bands,vec3(1.,-.83,.51))+.93*crown;
  wave*=hit*smoothstep(0.,.035,age)*(1.-smoothstep(.32,1.,age));
  return vec3(q/max(.009,r)*wave,wave);
}
vec3 rainRings(vec2 p,float d) {
  float rain=front.y;
  if(rain<.015 || d>=21. || clock<=0.) return vec3(0.);
  float pixel=min(.022,d*.0017);
  vec3 rings=impact(p*1.86,clock*1.24,rain,pixel);
  if(rain>.23) {
    vec2 q=mat2(2.12,1.35,-1.35,2.12)*p+vec2(27.3,21.8);
    vec3 little=impact(q,clock*1.62,rain,pixel*1.32);
    // Put the slope back in the XZ frame of the lake.
    little.xy=mat2(.843,-.537,.537,.843)*little.xy;
    rings+=.82*little*smoothstep(.23,.88,rain);
  }
  return rings*(1.-smoothstep(6.,21.,d))*smoothstep(.015,.19,rain);
}`;

// The CPU renderer resolves one layer only on visible, nearby water.
export function dropLight(x,z,time,rain) {
  if(time<=0 || rain<.015) return 0;
  const u=x*2.1,v=z*2.1,a=Math.floor(u),b=Math.floor(v);
  const seed=((Math.imul(a,19183)^Math.imul(b,52301))&65535)/65536;
  const stamp=time*(1.06+.5*seed)+seed*17,k=Math.floor(stamp);
  if((seed*29.47+k*.721)%1>rain) return 0;
  const age=stamp-k;
  const X=u-a-.5+.34*((seed*41.38+k*.613)%1-.5);
  const Z=v-b-.5+.34*((seed*13.19+k*.353)%1-.5);
  const d=Math.sqrt(X*X+Z*Z)-.29*age;
  return (Math.max(0,1-36*Math.abs(d))-.76*Math.max(0,1-34*Math.abs(d+.048)))
    *Math.min(1,age*18,(1-age)*2.1)*81;
}
