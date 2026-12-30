// Shared by the sky, the lake's mirrored view, the glazing and distant haze.
// The lunar vector and angular radius share a uniform. The other four
// values are sky brightness, lit fraction, lunar light and sidereal angle.
export const skyGLSL = `
uniform vec4 moonDisc,nightLight;
uniform vec3 moonSun;
// Apparent lift, evening share, twilight envelope, transmission.
uniform vec4 sunBand;
vec3 horizonColour(vec3 dir) {
  float h=solar.y;
  float westEast=clamp(.5+.5*dot(dir.xz,solar.xz),0.,1.);
  float facing=westEast*westEast;
  vec3 midnight=vec3(.119,.174,.263)*nightLight.x;
  vec3 shadow=mix(vec3(.426,.485,.625),vec3(.488,.436,.573),sunBand.y);
  vec3 gold=mix(vec3(1.,.713,.463),vec3(1.,.491,.254),sunBand.y);
  vec3 band=mix(shadow,gold,facing*(.34+.66*sunBand.w));
  band=mix(band,vec3(.60,.637,.682),.46*(1.-sunBand.w));
  vec3 horizon=mix(midnight,band,smoothstep(-.184,-.012,h));
  return mix(horizon,vec3(.95,.892,.766),smoothstep(-.018,.28,h));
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
  float low=sunBand.z,evening=sunBand.y;
  float overcast=smoothstep(.46,.97,front.x);
  vec3 zenith=mix(vec3(.019,.034,.088)*nightLight.x,vec3(.11,.208,.387),twilight);
  vec3 highSky=mix(vec3(.235,.492,.708),vec3(.397,.556,.718),cycle.w);
  zenith=mix(zenith,highSky,day);
  float gradient=pow(min(1.,y*1.62),mix(.73,.58,day));
  vec3 sky=mix(horizonColour(dir),zenith,gradient);
  vec3 amber=mix(vec3(.973,.665,.372),vec3(1.,.484,.213),evening);
  vec3 rose=mix(vec3(.925,.56,.516),vec3(.88,.354,.351),evening);
  float exposure=low*sunBand.w*smoothstep(-.148,-.015,h);
  if(low>.001) {
    // The earth's shadow climbs the opposite sky. A narrow rose belt
    // follows its upper edge, sinking back towards the horizon at dawn.
    float opposite=smoothstep(.2,.96,-dot(dir.xz,solar.xz));
    float edge=.021-.92*h;
    float shade=opposite*(1.-smoothstep(edge-.055,edge+.024,y));
    float belt=opposite*(1.-smoothstep(.008,.083,abs(y-edge-.042)));
    sky=mix(sky,zenith*vec3(.86,.85,.93),shade*.69*exposure);
    sky=mix(sky,rose,belt*.45*exposure);
    // A low copper band narrows and reddens as the solar centre sinks.
    float ribbon=1.-smoothstep(.015,.23,abs(y-.034-.34*h));
    vec3 colour=mix(rose,amber,smoothstep(-.081,.048,h));
    sky=mix(sky,colour,exposure*ribbon*(.19+.58*forwardLight));
    sky+=vec3(.081,.034,.016)*towards*exposure*(1.-smoothstep(.02,.31,y));
  }
  sky+=towards*day*vec3(.258,.193,.123);

  // Cloud motion is independent of the sun and continues through midnight.
  vec2 p=dir.xz/(y+.08)*2.6+vec2(27.5,36.)-.0028*advection;
  float coarse=noise(p),middle=noise(p*2.4),fine=noise(p*5.);
  float density=coarse*.54+middle*.24+fine*.13+noise(p*12.)*.065+noise(p*26.)*.025;
  float bank=density+.055*cycle.w+.025*cycle.y+.3*(front.x-.27);
  float cloud=smoothstep(.46,.76,bank)*smoothstep(.0,mix(.19,.055,low),y);
  cloud=mix(cloud,1.,overcast*.94);
  vec3 cloudLight=mix(vec3(.074,.116,.19)*nightLight.x,vec3(.443,.432,.536),twilight);
  cloudLight=mix(cloudLight,vec3(1.,.975,.91),day);
  if(low>.001) {
    // High, wind-sheared filaments catch the sun before the lower banks.
    // A small shear relative to the main deck keeps the two layers moving
    // independently without adding a separate cloud mesh or render pass.
    vec2 cirrus=dir.xz/(y+.16)+vec2(17.,9.)-.00082*advection;
    vec2 streak=mat2(.92,.392,-.392,.92)*cirrus;
    float veil=noise(streak*vec2(.91,6.6)+.17*middle)*.64+
               noise(streak*vec2(2.9,17.4)+.35*fine)*.36;
    float silk=smoothstep(.52,.81,veil)*smoothstep(.018,.14,y)*(1.-smoothstep(.29,.95,y));
    float highLight=smoothstep(-.151,-.046,h+.024*forwardLight-.022*y);
    vec3 plume=mix(rose,vec3(1.,.82,.629),smoothstep(-.046,.13,h));
    sky=mix(sky,plume,silk*highLight*exposure*(.27+.46*forwardLight));
    float sunlit=smoothstep(-.067,.033,h+.034*forwardLight-.036*y+.033*(middle-.5));
    float rim=1.-smoothstep(.53,.77,bank);
    float under=exposure*sunlit*(.22+.48*forwardLight+.25*rim);
    cloudLight=mix(cloudLight,mix(rose,amber,sunlit),under);
    cloudLight+=under*vec3(.41,.323,.193)*rim;
    cloudLight*=1.-.34*low*smoothstep(.57,.88,bank);
  }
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
  if(h>-.056) {
    // The lower limb is compressed by refraction near the horizon.
    // Its centre remains on the same bearing as the direct lighting.
    vec3 offset=dir-solar;
    offset.y=(offset.y-sunBand.x)*(1.+.17*(1.-smoothstep(-.01,.075,h)));
    float r=length(offset);
    float feather=scopeView ? .00019 : .00112;
    float limb=scopeView ? .00465 : .00535;
    float disc=1.-smoothstep(limb-feather,limb+feather,r);
    float through=clearAir*(1.-.84*front.w);
    float lifted=h+sunBand.x;
    vec3 hot=mix(vec3(1.,.372,.093),vec3(1.,.967,.79),smoothstep(-.015,.124,lifted));
    float halo=.28*exp(-13.*r)+.38*exp(-59.*r)+.23*exp(-169.*r);
    // Roll off the brightest channel so the aureole keeps a golden rim.
    float scatter=through*smoothstep(-.053,.013,lifted)*halo;
    sky+=(1.-min(vec3(1.),sky))*hot*scatter;
    vec3 core=mix(vec3(1.,.747,.348),vec3(1.,1.,.952),smoothstep(-.012,.023,lifted));
    sky=mix(sky,core,disc*above*through);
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
      // In twilight the unlit crescent is seen through bright air.
      // Only a dark sky reveals the rest of the lunar silhouette.
      vec3 shade=mix(sky,.018*vec3(.7,.8,1.),night);
      sky=mix(sky,mix(shade,ivory,sqrt(lit)),disc*visible);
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
