// Shared by the sky, the lake's mirrored view, the glazing and distant haze.
// The lunar vector and angular radius share a uniform. The other four
// values are sky brightness, lit fraction, lunar light and sidereal angle.
export const skyGLSL = `
uniform vec4 moonDisc,nightLight;
uniform vec3 moonSun;
vec3 horizonColour(vec3 dir) {
  float h=solar.y;
  float westEast=clamp(.5+.5*dot(dir.xz,solar.xz),0.,1.);
  float facing=westEast*westEast;
  vec3 afterglow=mix(vec3(.49,.49,.62),vec3(1.,.56,.29),facing);
  vec3 dusk=mix(vec3(.119,.174,.263)*nightLight.x,afterglow,smoothstep(-.16,-.018,h));
  return mix(dusk,vec3(.95,.892,.766),smoothstep(-.02,.32,h));
}

// Rotate the field about the celestial pole. Equatorial noon lies to the
// south (+X) and positive hour angles lean towards the west (+Z).
vec3 starlight(vec3 dir) {
  const vec3 pole=vec3(-.65606,.75471,0.);
  const vec3 noon=vec3(.75471,.65606,0.);
  vec2 phase=vec2(cos(nightLight.w),sin(nightLight.w));
  vec2 meridian=vec2(dot(noon,dir),dir.z);
  vec3 field=vec3(dot(phase,meridian),dot(pole,dir),
    dot(vec2(-phase.y,phase.x),meridian))*68.;
  // A thin spherical slice through a jittered lattice has no seams.
  vec3 seed=fract(floor(field)*vec3(.1031,.1030,.0973));
  seed+=dot(seed,seed.yxz+33.33);
  vec3 star=fract((seed.xxy+seed.yxx)*seed.zyx);
  vec3 delta=fract(field)-.5-.74*(star-.5);
  float magnitude=fract(dot(star,vec3(47.1,19.8,31.7)));
  float energy=exp(-dot(delta,delta)*105.)*smoothstep(.64,1.,magnitude);
  return mix(vec3(.73,.82,1.),vec3(1.,.91,.72),star.y)*energy;
}

vec3 atmosphere(vec3 dir) {
  dir=normalize(dir);
  float h=solar.y, y=max(0.,dir.y);
  float day=smoothstep(-.065,.32,h);
  float twilight=smoothstep(-.165,.01,h);
  float night=1.-smoothstep(-.155,-.046,h);
  float forwardLight=clamp(dot(dir,solar),0.,1.);
  float towards=pow(forwardLight,6.);
  vec3 zenith=mix(vec3(.019,.034,.088)*nightLight.x,vec3(.109,.194,.377),twilight);
  vec3 highSky=mix(vec3(.235,.492,.708),vec3(.397,.556,.718),cycle.w);
  zenith=mix(zenith,highSky,day);
  float gradient=pow(min(1.,y*1.62),mix(.73,.58,day));
  vec3 sky=mix(horizonColour(dir),zenith,gradient);
  sky+=towards*twilight*mix(vec3(.22,.095,.013),vec3(.31,.22,.14),day);

  // Cloud motion is independent of the sun and continues through midnight.
  vec2 p=dir.xz/(y+.08)*2.6+vec2(27.5,36.)-.0028*advection;
  float density=noise(p)*.54+noise(p*2.4)*.24+noise(p*5.)*.13+noise(p*12.)*.065+noise(p*26.)*.025;
  float cloud=smoothstep(.46,.76,density+.055*cycle.w+.025*cycle.y+.3*(front.x-.27))*smoothstep(0.,.19,y);
  float overcast=smoothstep(.46,.97,front.x);
  cloud=mix(cloud,1.,overcast*.94);
  vec3 cloudLight=mix(vec3(.074,.116,.19)*nightLight.x,vec3(.61,.47,.49),twilight);
  cloudLight+=twilight*towards*vec3(.41,.17,.02);
  cloudLight=mix(cloudLight,vec3(1.,.975,.91),day);
  cloudLight*=1.-overcast*(.25+.24*(1.-density));
  // The ragged underside of a thunderhead darkens towards its
  // centre. Reuse the same cloud field in the lake and window glass.
  float storm=weatherFx.w;
  cloudLight*=mix(vec3(1.),vec3(.43,.49,.59)+.42*(.53-density),storm);
  sky=mix(sky,cloudLight,.89*cloud);
  if(lightning.w>0.) {
    float scatter=max(0.,dot(dir,lightning.xyz));
    sky+=vec3(.68,.77,1.)*lightning.w*(.14+.69*pow(scatter,6.))*(1.26-.6*density);
  }
  sky=mix(sky,vec3(.58,.624,.67)*ambientTint,.64*front.w*(1.-smoothstep(.0,.63,y)));

  float clearAir=(1.-.94*cloud)*(1.-overcast);
  float above=smoothstep(-.002,.003,dir.y);
  if(h>-.035) {
    float radius=length(dir-solar);
    float disc=1.-smoothstep(.008,.0105,radius);
    vec3 glow=mix(vec3(1.,.53,.17),vec3(1.,.91,.67),smoothstep(0.,.26,h));
    float halo=mix(1.,.47,day)*(.35*exp(-17.*radius)+.38*exp(-62.*radius));
    sky+=glow*clearAir*smoothstep(-.035,.005,h)*halo;
    sky=mix(sky,vec3(1.,1.,.94),disc*above*clearAir);
  }
  // Resolve the illuminated hemisphere against the direction of the
  // Sun, so crescents turn with the observer and the mirrored lake.
  float separation=length(dir-moonDisc.xyz);
  if(night>0.) {
    float visibility=night*clearAir*(1.-.68*nightLight.z)*smoothstep(.03,.32,y);
    sky+=starlight(dir)*visibility*smoothstep(moonDisc.w,.018,separation);
  }
  if(moonDisc.y>-.008 && h<.22 && clearAir>.001) {
    float visible=above*clearAir*(1.-smoothstep(.015,.22,h));
    float rise=smoothstep(-.008,.13,moonDisc.y);
    float halo=nightLight.y*nightLight.y*rise*visible;
    sky+=vec3(.14,.18,.245)*halo*(.45*exp(-6.*separation)+exp(-56.*separation));
    // Soften a subpixel limb at normal field of view but keep the
    // terminator sharp through the telescope.
    float edge=scopeView?.025:.17;
    vec3 offset=(dir-moonDisc.xyz)/moonDisc.w;
    float r=length(offset);
    if(r<1.+edge) {
      vec3 normal=offset-moonDisc.xyz*sqrt(max(0.,1.-r*r));
      float lit=smoothstep(-edge,edge,dot(normal,moonSun));
      float disc=1.-smoothstep(1.-edge,1.+edge,r);
      vec3 ivory=mix(vec3(.93,.56,.31),vec3(.98,.96,.88),rise);
      sky=mix(sky,ivory*sqrt(max(0.,lit))+.018*night*vec3(.7,.8,1.),disc*visible);
    }
  }
  if(flashTint.r>0.) {
    vec3 delta=flashOrigin-eye;
    float alignment=max(0.,dot(dir,normalize(delta)));
    sky+=flashTint*(.11+.16*cloud)*pow(alignment,38.)/(1.+dot(delta,delta)/360000.);
  }
  return sky;
}
`;
