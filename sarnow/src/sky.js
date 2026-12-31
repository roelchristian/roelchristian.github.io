import {cl,sl} from './seasons.js';

// Polaris, Vega, Sirius, Mizar and Alcor. Rounded J2000 hours and
// declinations (AstroPixels and Sky & Telescope), rotated to the estate's
// 1885 equinox. These are visual guides, without proper motion or nutation.
// The eyepiece and both renderers use identical equatorial positions.
export const guideStars=[
  [2.5302,89.2642,2.1,.68],[18.61565,38.7837,2.7,.19],
  [6.75248,-16.7161,3.3,.28],[13.39875,54.9253,2.08,.42],[13.42056,54.9881,1.22,.34]
].map(([hours,dec,flux,hue])=>{
  const rad=Math.PI/180,angle=hours*15*rad-.73665*rad,d=dec*rad,tilt=-.6403*rad;
  const u=Math.cos(d)*Math.cos(angle),v=Math.cos(d)*Math.sin(angle),w=Math.sin(d);
  const p=Math.cos(tilt)*u-Math.sin(tilt)*w,q=Math.sin(tilt)*u+Math.cos(tilt)*w;
  const a=-.73636*rad;
  return [p*Math.cos(a)-v*Math.sin(a),q,p*Math.sin(a)+v*Math.cos(a),flux,hue];
});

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

// Two populations share the same sidereal rotation. Widen the point
// spread slightly at low resolution so that a pan does not blink stars
// in and out of existence. The brightest stars carry a small soft skirt.
vec3 starLayer(vec3 field,float width,float density,float gain,float air) {
  vec3 seed=fract(floor(field)*vec3(.1031,.1030,.0973));
  seed+=dot(seed,seed.yxz+33.33);
  vec3 star=fract((seed.xxy+seed.yxx)*seed.zyx);
  vec3 delta=fract(field)-.5-.67*(star-.5);
  float mag=fract(dot(star,vec3(47.1,19.8,31.7)));
  float r2=dot(delta,delta)/(width*width);
  float flux=mix(.17,1.,mag*mag*mag);
  float flicker=1.+(.034+.15*air)*sin(clock*(3.6+4.1*star.y)+star.x*213.);
  float point=exp(-r2)+.13*flux*exp(-r2*.16);
  vec3 colour=mix(vec3(.69,.81,1.),vec3(1.,.81,.59),smoothstep(.34,.98,star.z));
  return colour*point*flux*flicker*gain*step(1.-density,mag);
}

vec3 guidePoint(vec3 delta,float gain,float hue) {
  vec3 v=delta*10000.;
  float r=dot(v,v);
  return mix(vec3(.66,.8,1.),vec3(1.,.87,.64),hue)*gain*
    (exp(-r)+.24*exp(-r*.15)+.042*exp(-r*.012));
}

vec3 starlight(vec3 dir,float glare) {
  const vec3 pole=vec3(-${cl},${sl},0.);
  const vec3 noon=vec3(${sl},${cl},0.);
  vec2 phase=vec2(cos(nightLight.w),sin(nightLight.w));
  float meridian=dot(noon,dir);
  vec3 eq=vec3(dot(phase,vec2(meridian,dir.z)),dot(pole,dir),
               dot(phase,vec2(-dir.z,meridian)));
  float air=1.-smoothstep(.04,.65,dir.y);
  // An impression of the galactic plane with a broken dark lane.
  // Three-dimensional coordinates keep the band continuous at the pole.
  float latitude=dot(eq,vec3(-.868,.456,-.198));
  vec2 p=vec2(dot(eq,vec3(-.222,0.,.975)),dot(eq,vec3(.445,.89,.101)));
  float dust=noise(12.*p)+.55*noise(39.*p)+.22*noise(113.*p);
  float band=latitude+.065*(dust-.86);
  float cloud=exp(-36.*band*band)*(.27+.73*dust);
  cloud*=1.-.69*exp(-740.*band*band);
  float contrast=1.-.82*glare;
  float size=scopeView ? .026 : .084;
  vec3 stars=starLayer(eq*32.,size*.72,.45,1.42,air);
  stars+=starLayer(eq*79.,size,.42+.32*cloud,.69*contrast,air);
  if(scopeView) {
    ${guideStars.map(([x,y,z,flux,hue])=>
      `stars+=guidePoint(eq-vec3(${x},${y},${z}),${flux},${hue});`).join('\n    ')}
  }
  stars+=cloud*vec3(.064,.073,.09)*contrast*contrast;
  return stars*(1.-.46*glare);
}

// An orthographic lunar globe. Its mottling remains fixed to the face,
// while the moving terminator reveals relief and the darker basalt plains.
vec3 moonFace(vec3 normal,vec3 offset,float edge,float rise,float skyNight,vec3 sky) {
  vec3 east=normalize(cross(vec3(-.75927,.65077,0.),moonDisc.xyz));
  vec3 north=cross(moonDisc.xyz,east);
  vec2 uv=vec2(dot(offset,east),dot(offset,north));
  float grainy=noise(38.*uv);
  vec2 coast=uv+.17*(vec2(noise(6.*uv),noise(8.*uv))-.5);
  vec2 a=(coast-vec2(-.28,.19))*vec2(1.7,2.4);
  vec2 b=(coast-vec2(.38,.18))*vec2(2.6,3.65);
  vec2 c=(coast-vec2(-.19,-.37))*vec2(3.8,5.6);
  float sea=1.-smoothstep(.66,1.21,min(dot(a,a),min(dot(b,b),dot(c,c)))+.44*(grainy-.5));
  float plains=1.035-.207*sea+.077*(grainy-.5);
  float incidence=dot(normal,moonSun);
  float terminator=smoothstep(-edge,edge,incidence+.038*(grainy-.5));
  float light=.82+.18*sqrt(max(0.,incidence));
  vec3 ivory=mix(vec3(1.,.56,.29),vec3(1.,.975,.89),rise);
  vec3 earthshine=vec3(.066,.092,.127)*(1.-nightLight.y)*plains;
  vec3 shadow=mix(sky,earthshine,skyNight);
  return mix(shadow,ivory*plains*light,terminator);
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

  sky=weatherAir(sky,dir,6000.);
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
  float clearNight=(1.-smoothstep(.46,.94,front.x))*(1.-.86*front.w)*(1.-.98*fogDensity);
  float openSky=clearNight*(1.-smoothstep(.01,.87,cloud));
  float rise=smoothstep(-.006,.21,moonDisc.y);
  float glare=nightLight.y*nightLight.y*rise*clearNight;
  if(night>.001 && openSky>.002) {
    float visibility=night*openSky*smoothstep(.015,.31,y);
    float wash=glare*(.58+.42*exp(-2.7*separation));
    sky+=starlight(dir,wash)*visibility*smoothstep(moonDisc.w,.022,separation);
  }
  if(moonDisc.y>-.008 && h<.22 && clearNight>.001) {
    float visible=above*clearNight*(1.-smoothstep(.015,.22,h));
    float through=1.-smoothstep(.02,.95,cloud);
    // Thin vapour catches a larger aureole than a clear sky. Cloud
    // crossing the disc softens the edge before extinguishing it.
    float halo=visible*rise*pow(nightLight.y,1.43);
    float scatter=exp(-7.*separation)*(.085+.39*cloud)+
      through*(.29*exp(-27.*separation)+.61*exp(-114.*separation));
    sky+=vec3(.53,.69,.955)*halo*scatter;
    float radius=moonDisc.w*(scopeView ? 1. : 1.18);
    float edge=scopeView ? .021 : .193;
    vec3 offset=(dir-moonDisc.xyz)/radius;
    float r=length(offset);
    if(r<1.+edge) {
      vec3 normal=offset-moonDisc.xyz*sqrt(max(0.,1.-r*r));
      float disc=1.-smoothstep(1.-edge,1.+edge,r);
      sky=mix(sky,moonFace(normal,offset,edge,rise,night,sky),disc*visible*through);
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

// Sample the same wrapped red channel and cloud octaves as atmosphere().
// Do this once per displayed frame, even when estate time is paused and
// the wind is still carrying clouds across the Moon.
function grainAt(grain,x,y) {
  const i=Math.floor(x-.5),j=Math.floor(y-.5),u=x-.5-i,v=y-.5-j;
  const a=(i&255)*4,b=((i+1)&255)*4,c=(j&255)*1024,d=((j+1)&255)*1024;
  return ((grain[c+a]*(1-u)+grain[c+b]*u)*(1-v)+(grain[d+a]*(1-u)+grain[d+b]*u)*v)/255;
}
function ramp(a,b,x) {
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return t*t*(3-2*t);
}
export function moonCloud(grain,light,weather,drift) {
  const [x,h,z]=light.moon;
  if(h<=0) return 1;
  const a=x*2.6/(h+.08)+27.5-.0028*drift[0],b=z*2.6/(h+.08)+36-.0028*drift[1];
  const density=.54*grainAt(grain,a,b)+.24*grainAt(grain,2.4*a,2.4*b)
    +.13*grainAt(grain,5*a,5*b)+.065*grainAt(grain,12*a,12*b)+.025*grainAt(grain,26*a,26*b);
  const bank=density+.055*weather.cycle[3]+.025*weather.cycle[1]+.3*(weather.sky[0]-.27);
  return ramp(.46,.76,bank)*ramp(0,.19-.135*light.sunBand[2],h);
}

// The disc is visible before it can cast appreciable light. A crescent
// illuminates much less water than its geometric area would suggest.
export function moonlight(light,weather,obstruction) {
  const [cloud,,,haze]=weather.sky;
  const open=(1-ramp(.46,.94,cloud))*(1-.86*haze)*(1-.98*(weather.fog||0));
  const height=light.moon[1],night=1-ramp(-.16,-.053,light.solar[1]);
  const direct=ramp(0,.03,height)*open*(1-ramp(.035,1,obstruction))*(1-.93*obstruction);
  const silver=night*direct*ramp(.012,.16,height)*light.fraction**1.95;
  return {direct,silver};
}
