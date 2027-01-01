import {handLight} from './illumination.js';
import {curtainGLSL} from './curtains.js';
import {wheel} from './millPlan.js';
import {gardenCap,gardenWalk,stagScale,stagZ,sideX,flowerZ,lowerZ} from './terracePlan.js';
import {surveyDepthGLSL} from './airVisibility.js';
import {CASTLE} from './castlePlan.js';
import {votiveLight,cragFinish} from './grottoCraft.js';
import {roomSunGLSL} from './roomSun.js';
import {windGLSL} from './wind.js';
import {harvestClip,harvestColour} from './harvestSeason.js';
import {innMotion} from './innMotion.js';
import {skiffGLSL} from './wake.js';
import {rainGLSL} from './ripples.js';
import {turfGLSL} from './turf.js';
import {roadFinish} from './roadSurface.js';
import {wearGLSL} from './roadWear.js';
import {strokes} from './current.js';
import {court,courtFoot,courtOval,pavilionEnd,pavilionWest,palaceFloor,palaceLift,westTop,westFoot,westGoing,riser} from './palaceThresholds.js';
import {inn} from './innPlan.js';
import {BELWEDER} from './hillPlan.js';
import {hillSheet,inset} from './hillWalk.js';
const hillTrack=`
  vec2 uvHill=(pos.xz-vec2(${hillSheet.x}.,${hillSheet.z}.))/${hillSheet.span}.+.5;
  float hill=0.;
  vec2 courtOffset=pos.xz-vec2(${inset.x}.,${inset.z}.);
  float courtEdge=max(abs(courtOffset.x),abs(courtOffset.y));
  if(courtEdge<${inset.span/2-1}.) {
    vec2 uv=vec2(${inset.side/2},${1-inset.side/2})+courtOffset*${inset.side/inset.span};
    hill=textureLod(woodFloor,uv,0.).g;
    float edge=(noise(pos.xz*3.6)-.5)*.31;
    hill=smoothstep(.02,.98,hill+edge);

  } else if((uvHill.x>${inset.side+.001} || uvHill.y<${1-inset.side-.001}) && all(lessThan(abs(uvHill-.5),vec2(.5)))) hill=texture(woodFloor,uvHill).g;
`;
import {firstJoint,joints,maxHorses} from './studMotion.js';
import {driveSheet} from './avenue.js';
import {valleyLimit,clearCentre} from './forestPlan.js';
import {churchX,churchZ} from './churchPlan.js';
import {firstLeaf} from './roseWall.js';
import {house,wicketLeaves} from './grounds.js';
import {skyGLSL} from './sky.js';
import {waterEdgeGLSL} from './shoreline.js';
import {lakeMistGLSL} from './lakeMist.js';
import {illumination,windowGlow} from './illumination.js';

const scene = `
uniform vec3 eye, rightDir, upDir, forwardDir;
uniform vec2 lens;
// Push the near plane out for the telescope. Keep the same far limit
// and projection for the shore, water and falling rain.
uniform bool scopeView;
${surveyDepthGLSL}
float projectedDepth(float z) {
  return cameraDepth(z,scopeView);
}
uniform sampler2D grain;
uniform float clock, wake;
// Broken wavelets spreading from the horse's forefeet, shared by the
// sloping stream surface and the level water of the lake.
float hoofRipples(vec2 point, float roughness) {
  if(wake<=0.) return 0.;
  vec2 offset=point-eye.xz;
  float side=abs(dot(offset,rightDir.xz));
  float ahead=dot(offset,vec2(rightDir.z,-rightDir.x));
  float radius=length(vec2(side-.24,(ahead-.8)*1.2));
  float crest=cos(15.*radius-9.*clock+roughness*2.);
  return wake*(1.-smoothstep(.4,2.55,radius))*smoothstep(.63,1.,crest);
}
float noise(vec2 p){return texture(grain,p/256.).r;}
uniform vec3 solar, sun, ambientTint, beam;
uniform vec3 flashOrigin, flashTint;
vec3 burstLight(vec3 point,vec3 normal) {
  vec3 delta=flashOrigin-point;
  float d2=dot(delta,delta);
  float incidence=max(0.,dot(normal,delta)*inversesqrt(max(1.,d2)));
  return flashTint*((.21+.93*incidence)/(1.+d2/90000.));
}
uniform float hour, dusk;
uniform bool islandParty;
uniform float snowDepth;
uniform vec4 cycle; // deciduous leaf cover, spring flush, autumn colour, snow
uniform float ordinal;
${harvestColour}
uniform vec4 weatherFx; // lake mist, surface water, roof snow, storm
uniform vec4 lightning; // direction from the observer and strength of the pulse
uniform vec4 front; // cloud, rain, snowfall and haze
uniform float heat, fogDensity, rime;
uniform vec4 breeze; // downwind XZ, bending force and gust phase
uniform vec2 advection; // integrated drift, shared by all views
uniform bool frostShutdown;
uniform float basinIce;
// The sky, visible ground and backdrop must meet in the same air. Project
// two moving sheets onto a shallow arc in world space, shared by the
// telescope, reflections and normal views. No screen-space grain.
vec3 weatherAir(vec3 base,vec3 ray,float distanceToEye) {
  float rain=front.y, snow=front.z, wet=rain+snow;
  float deck=smoothstep(.49,.96,front.x);
  float veil=smoothstep(.08,.58,front.w+wet+.21*deck+fogDensity);
  if(veil<.001 || distanceToEye<65. || ray.y>.38) return base;
  float storm=weatherFx.w;
  float height=ray.y+.00024*eye.y;
  vec2 bearing=ray.xz/max(.01,length(ray.xz));
  vec2 field=eye.xz+2600.*bearing-advection;
  float roll=noise(field*.0017)-.5;
  float gust=noise((field+advection*.41)*.0053+bearing*(height*5.+roll))-.5;
  float shelf=.044+.038*roll+.022*gust+.036*snow;
  float low=1.-smoothstep(shelf-.045,shelf+.15+.06*fogDensity,height);
  float bank=.68*roll+.32*gust;
  float sheet=smoothstep(-.27,.30,bank+.14*wet);
  float weight=veil*low*smoothstep(65.,mix(570.-265.*wet,165.,fogDensity),distanceToEye);
  vec3 tone=mix(vec3(.81,.823,.815),vec3(.635,.676,.715),deck);
  tone=mix(tone,vec3(.60,.646,.69),rain);
  tone=mix(tone,vec3(.827,.853,.875),snow);
  tone=mix(tone,vec3(.70,.73,.76),storm);
  tone=mix(tone,vec3(.715,.745,.758),fogDensity);
  // A wet shaft darkens the fields beneath it. Spindrift scatters light.
  tone+=bank*(.068+.075*deck)*(1.-.84*fogDensity)
       +(.5-sheet)*(.23*rain+.055*storm-.095*snow);
  float facing=max(0.,dot(ray,solar));
  tone+=vec3(.12,.082,.045)*facing*facing*(1.-deck);
  // Diffuse light through rain brightens the base of a dark thunderhead.
  // Ambient illumination already contains the shadow of the storm.
  tone+=vec3(.094,.084,.066)*rain*(1.-smoothstep(-.035,.085,height));
  tone*=ambientTint;
  if(lightning.w>0.) tone+=vec3(.62,.73,1.)*lightning.w*
    (.15+.66*pow(max(0.,dot(ray,lightning.xyz)),6.))*(.88+.22*sheet);
  return mix(base,tone,weight);
}
// Match the cool wooded floor of distant valleys to the foot of the
// mountain panorama, preserving warmer air in the middle distance.
vec3 valleyAir(vec3 air,float d) {
  float clearAir=1.-smoothstep(.06,.8,front.w+front.y+front.z+fogDensity*8.);
  // Use the same foothill colour at the base of the panorama and on
  // the ground. Road-level views retain a little more valley haze.
  float belt=smoothstep(790.,2630.,d)*mix(.61,1.,smoothstep(54.,120.,eye.y));
  return mix(air,vec3(.46,.555,.562)*ambientTint,belt*clearAir*(.85-.4*cycle.w));
}
// The outlying wooded slopes share the ochre-green ink of region.js.
// Keep the blue-coded fields and the light green meadows open.
float regionalWoods(vec3 point,vec3 ink) {
  return point.z< -3314. && ink.r<.435 && ink.g>.36 && ink.b<.29 ? 1. : 0.;
}
// Beyond the last individual tree, follow the forest mask with groups
// of crowns. Vary the haze with the terrain, even where a grazing ray
// crosses several kilometres of woodland in just a few screen pixels.
vec3 woodlandAir(vec3 air,vec3 point,float d,float forest) {
  if(d<690. || forest<.01) return air;
  float cover=forest*smoothstep(690.,1880.,d)*(1.-smoothstep(3400.,5600.,d));
  float clearAir=1.-smoothstep(.06,.8,front.w+front.y+front.z+fogDensity*8.);
  float spur=noise(point.xz*.0038)-.5;
  vec2 along=point.xz/max(1.,length(point.xz));
  vec2 copse=point.xz-along*(.84*length(point.xz)-point.y);
  float wood=noise(copse*.037+spur)-.5;
  float stand=smoothstep(-.31,.31,spur*.67+wood+.004*(point.y-55.));
  vec3 leaves=mix(vec3(.33,.42,.39),vec3(.16,.265,.245),stand);
  leaves+=vec3(.095,.034,-.018)*cycle.z;
  leaves=mix(leaves,vec3(.79,.84,.88),cycle.w*(.68-.37*stand));
  return mix(air,leaves*ambientTint,cover*clearAir*(.29+.17*stand));
}
// Above the low-lying haze the two church roofs remain distinct even
// from 1.5 km away. Keep the weather and merge the outer hills into sky.
float aerialMist(float d,float lowland,float damp) {
  // The station road drops below lake level. Only true uplands rise
  // above the denser air. In fair weather keep the far slopes legible
  // even from the valley floor, with less contrast than at the summit.
  float high=smoothstep(50.,109.,surveyHeight>0.?surveyHeight:eye.y);
  // In clear weather separate the middle valley from its wooded backdrop.
  // Bring back the full veil in mist, rain and falling snow.
  float clear=1.-smoothstep(.035,.63,front.w+front.y+front.z+fogDensity*6.+front.x*.44);
  float above=smoothstep(148.,152.,eye.y)*(1.-smoothstep(6.,22.,length(eye.xz-vec2(${CASTLE.x}.,${CASTLE.z}.))));
  float relief=clear*(1.-smoothstep(1250.,2460.,d))*(scopeView?.38:.27+.16*above);
  float thin=1.-exp(-d*(.00018*(1.+damp)+.000000095*d+.00072*front.w)*(1.-relief));
  // The nearer woods keep their silhouettes as successive belts
  // disappear into rain. Clear air restores the distant tree line.
  float openAir=1.-smoothstep(.055,.55,front.w+front.y+front.z+fogDensity*8.+.17*front.x);
  float valley=mix(lowland,min(lowland,thin),.72*openAir);
  float veil=mix(valley,thin,high);
  // A broken deck alone should not hide the lower slopes. The heavier
  // precipitation modes still close the view well before the outer grid.
  float extinction=.012*fogDensity+.00038*front.x*front.x+.00165*front.y+.00245*front.z;
  return 1.-(1.-veil)*exp(-extinction*max(d-26.,0.));
}
`;
export const frame=scene+skyGLSL;

export const lightSpace = `
uniform vec3 shadowOrigin, shadowDir;
vec3 shadowPosition(vec3 p){
  vec3 axis=normalize(vec3(shadowDir.z,0.,-shadowDir.x));
  vec3 v=p-shadowOrigin;
  return vec3(dot(v,axis)/126.,dot(v,cross(shadowDir,axis))/109.,-dot(v,shadowDir)/220.);
}
`;
import {gradeGLSL} from './gradeField.js';
export const meshVertex = scene+lightSpace+gradeGLSL+`
#ifndef PALACE_INTERIOR
${windGLSL}
#endif
uniform sampler2D lanes,walks,tracks;
float bankHeight(vec2 p) {
  vec2 local=p-vec2(12.,0.), atlas=p-vec2(-190.,172.);
  float nearHouse=max(abs(local.x),abs(local.y));
  float edge=max(abs(atlas.x),abs(atlas.y));
  float path=textureLod(lanes,atlas/1600.+.5,0.).r;
  if(edge>739.) path=mix(path,textureLod(tracks,p/${2*valleyLimit}.+.5,0.).r,smoothstep(739.,798.,edge));
  if(nearHouse<107.) path=mix(path,textureLod(walks,local/216.+.5,0.).r,1.-smoothstep(96.,107.,nearHouse));
  // Fixed folds keep the same hollows deep as the wind changes.
  float fold=.55*sin(dot(p,vec2(.51,.38)))+.45*cos(dot(p,vec2(-.27,.89)));
  float bank=4.*path*(1.-path);
  float load=(1.+.62*fold)*(1.-.93*path)+bank*(.78+.42*fold);
  return min(.52,snowDepth*load)*smoothstep(.0,.045,snowDepth);
}
layout(location=0) in vec3 vertex;
layout(location=1) in vec4 normal;
layout(location=2) in vec4 paint;
layout(location=4) in vec4 bough; // bearing, ground, inverse height, leaf threshold
layout(location=3) in vec4 stem; // negative for woodland, >=2 for peonies, +1 elsewhere
out vec3 pos, n;
// Each triangle repeats its material and room. Ordinary varyings avoid
// index-buffer rewrites on Metal. Recover the integer IDs after interpolation.
out vec4 pigment;
out vec2 pictureUV;
out float room;
#ifdef STUD_INTERIOR
uniform vec4 bones[${joints*maxHorses*3}];
vec3 movePart(int i,vec4 p) {
  return vec3(dot(bones[i],p),dot(bones[i+1],p),dot(bones[i+2],p));
}
#endif
${curtainGLSL}
uniform bool depthOnly, laundryOut;
uniform highp int marketMask, gardenMask;
#ifndef PALACE_INTERIOR
uniform highp sampler2D bedPressure;
uniform bool pressedBeds;
#endif
uniform mat4 model; // zero for static world coordinates
uniform vec4 wickets;
uniform vec4 gate; // x and z of axis, hinge offset, opening angle
void main(){
  // Clip whole plants consistently in the shadow, lake and camera passes.
  // Each crown has one material ID, shared by all its lobes and sprays.
  float kind=paint.a;
  if(kind==0. && normal.w>122.5/127. && normal.w<124.5/127. && vertex.z>393. && vertex.z<495. && !islandParty) {
    gl_Position=vec4(2.,2.,2.,1.); return;
  }
  // Removable casements from 15 October through 14 April, including shadows.
  bool fitted=ordinal>=288. || ordinal<105.;
  if(kind==244.) {
    if(curtainState(int(paint.b))!=int(paint.r)) {
      gl_Position=vec4(2.,2.,2.,1.); return;
    }
#ifdef PALACE_INTERIOR
    kind=158.+step(.5,abs(normal.x));
#else
    kind=15.;
#endif
  }
  if(kind==245.) {
    if(!fitted) { gl_Position=vec4(2.,2.,2.,1.); return; }
    kind=61.;
  }
#ifdef PALACE_INTERIOR
  if(kind==246.) {
    if(fitted) { gl_Position=vec4(2.,2.,2.,1.); return; }
    kind=61.;
  }
#endif
  // Palace upholstery and books share material indices with outdoor plants.
#ifndef PALACE_INTERIOR
  bool attached=bough.z>0.;
  if(kind==94.) kind=attached?bough.w:70.+floor(10.*fract(dot(stem.xz,vec2(.3187,.2131))));
  if((kind>=70. && kind<80. && cycle.x<(kind-69.5)*.1) ||
     (kind==21. && (frostShutdown || (basinIce>.01 && abs(vertex.x)<38. && vertex.z>48. && vertex.z<174.) || ordinal<106. || ordinal>304.)) || // jets
     (kind==246. && (ordinal<82. || ordinal>127.)) || // wood anemones
     (kind==249. && (ordinal<134. || ordinal>155.)) || // chestnut flowers
     (kind==247. && (ordinal<134. || ordinal>275.)) ||
     (kind==121. && !laundryOut) ||
     (kind==90. && (ordinal<123. || ordinal>285.)) || // kitchen garden
     (kind==92. && (ordinal<110. || ordinal>287.)) || // bedding
     ((kind==93. || kind==102.) && (ordinal<135. || ordinal>278.)) ||
     ((kind==101. || kind==107.) && ordinal>=135. && ordinal<=278.) ||
     (kind==103. && (ordinal<56. || ordinal>294.)) || // forced leaves
     (kind==104. && (ordinal<153. || ordinal>252.)) || // grapes
     (kind==105. && (ordinal<126. || ordinal>220.))) { // peaches
    gl_Position=vec4(2.,2.,2.,1.);
    return;
  }
  if(kind==107.) kind=93.;
  ${harvestClip}
#endif
  pictureUV=paint.rg/255.;
  // Twelve bits per coordinate preserve the contours of the painted carvings.
  if(paint.a==65.) pictureUV=vec2(16.*paint.r+floor(paint.g/16.),256.*mod(paint.g,16.)+paint.b)/4095.;
  pos=vertex; n=normal.xyz; room=round(normal.w*127.); pigment=vec4(paint.rgb/255.,kind);
  if(paint.a==244.) {
    vec3 dye=paint.r==1.?vec3(.79,.90,.72):vec3(1.,.927,.78);
#ifdef PALACE_INTERIOR
    pigment.rgb=dye*(paint.g/255.);
#else
    pigment.rgb=dye*(paint.g/360.);
#endif
  }
#ifdef PALACE_INTERIOR
#ifndef SERVICE_INTERIOR
  if(kind==66. && paint.b>0.) {
    pictureUV.x=step(128.,paint.r);
    pigment.r=mod(paint.r,64.)/64.;
    pigment.g=(!fitted && mod(paint.r,128.)>=64.)?1.:0.;
  }
  // The red byte contains the volume number and the edge of the spine.
  if(kind==67.) {
    pictureUV.x=step(128.,paint.r);
    pigment.r=min(paint.r,255.-paint.r)/255.;
  }
#endif
#else
  // Same flower cohorts as flowerVisible in rose-detail.js.
  if(kind==33.) {
    float d=ordinal-mod(room,32.);
    bool inBloom=room==96. ? ordinal>=166. && ordinal<=195. :
      (d>=153. && d<=173.) ||
      ((room==0. || room>=64.) && d>=206. && d<=218.) ||
      ((room==0. || room>=32.) && d>=239. && d<=252.);
    if(!inBloom) {gl_Position=vec4(2.,2.,2.,1.); return;}
    room=0.;
  }
  if(kind==92. && room<0.) {
    if(ordinal<134.-room || ordinal>278.+room) {gl_Position=vec4(2.,2.,2.,1.); return;}
    room=0.;
  }
  // Limewashed walls carry the height of their footing in the spare
  // byte. Keep it out of the window-light lookup after decoding.
  if((room==${gardenCap}. || room==${gardenWalk}.) &&
     (kind==5. || kind==14. || kind==16. || kind==20. || kind==34. || kind==36. || kind==67.)){
    pictureUV=vec2(-1.,-room);
    room=0.;
  }
  if(kind==5. && room==119.) {
    pictureUV.x=(paint.b-128.)/32.;
    pigment.b=(paint.g-38.)/255.;
  }
  if(kind==50.) { pictureUV.x=.5*room-12.;room=0.; }
  if(room<=-64. && room>=-94. && (kind<=36. || kind==61.)) {
    if((gardenMask & (1<<int(-64.-room)))==0) {
      gl_Position=vec4(2.,2.,2.,1.);
      return;
    }
    room=0.;
  }
  if(kind==0. && room<0. && room>=-31.) {
    if((marketMask & (1<<int(-1.-room)))==0) {
      gl_Position=vec4(2.,2.,2.,1.);
      return;
    }
    room=0.;
  }
  // Decode the plant byte before interpolation. Only the original tile
  // number reaches the fragment shader, including on bare winter limbs.
  float response=0.,bend=0.;
  if(room<=-6. && (kind==39. || kind==249. || (kind>=69. && kind<80.))) {
    float code=-6.-room,profile=floor(code*.1);
    response=profile<7.?profile+1.:profile==7.?4.:profile==8.?6.:
             profile==9.?7.:profile==10.?5.:3.;
    bend=(code-10.*profile)/9.;
    room=(kind==39. || kind==249. || profile==11.) ? 0. : -1.-max(0.,profile-6.);
  } else if(room>0. && (kind==3. || kind==38. || (kind>=70. && kind<80.) || kind==92. || kind==93.)) {
    float code=room-1.,profile=floor(code/31.);
    response=8.+profile;
    bend=(code-31.*profile)/30.;
    room=0.;
  }
  if(kind==39.) pictureUV=vec2(response,bend);
  if(room<0. && ((kind>=69. && kind<80.) || kind==93.)) {
    vec2 cell=mod(paint.rg,4.);
    vec2 corner=vec2(mod(paint.b,2.),mod(floor(paint.b*.5),2.));
    pictureUV=(cell+corner)*.25;
    pigment.rgb=(floor(paint.rgb*.25)*4.+1.5)/255.;
  }
  // Nearby crop clumps share one mesh. Shorten it to cut straw in
  // the harvested holdings and ease its outer edge into the ground rows.
  if(stem.w>=10.) {
    float seed=fract(stem.w),crop=floor(stem.w)-10.;
    bool leafy=crop==2.;
    float age=ordinal-(crop==3.?6.63:crop==1.?.98:0.);
    float growth=smoothstep(88.,152.,age);
    float cuts=leafy?smoothstep(249.,279.,ordinal):smoothstep(201.,205.,age);
    float fade=1.-smoothstep(7.+5.*seed,16.+3.*seed,distance(stem.xz,eye.xz));
    float height=mix(leafy?.48:1.03,leafy?0.:.16,cuts)*growth*fade;
    height*=(.79+.34*seed)*(1.-smoothstep(263.,287.,age));
    if(height<.005) { gl_Position=vec4(2.,2.,2.,1.);return; }
    float turn=seed*6.28318;
    mat2 rot=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
    pos.xz=rot*pos.xz*mix(leafy?1.26:1.,.61,cuts);
    if(leafy) {
      pos.xz+=vec2(-pos.z,pos.x)*.49*sin(12.*vertex.y);
      pos.y=min(pos.y,.76);
    }
    n.xz=rot*n.xz;
    pos.y=min(pos.y,0.)+max(pos.y,0.)*height;
    // Ripening grain bows under the weight of the ear.
    if(!leafy) {
      float nod=max(0.,vertex.y-.77)*smoothstep(157.,193.,age)*(1.-cuts);
      pos.xz+=rot*vec2(.25*nod,0.);
      pos.y-=.17*nod*height;
    }
    pos+=stem.xyz;
    float ripe=leafy?0.:smoothstep(153.,196.,age+5.*seed);
    vec3 green=vec3(.34,.476,.149)*(.61+.54*max(vertex.y,0.));
    pigment.rgb=mix(green,pigment.rgb,ripe)*(.85+.26*seed);
    response=8.;
    bend=max(0.,vertex.y)*height;
  }
  // Instanced peonies. The fourth field is 2 + the turn of the root.
  // The same phase clips each whole head in the camera, shadow and lake.
  else if(stem.w>=2.) {
    float turn=stem.w-2.;
    float age=ordinal-145.-room-floor(turn*.8);
    if((kind==100. && age>11.) ||
       (kind==96. && (age< -18. || age>=0.)) ||
       ((kind==97. || kind==98.) && (age<0. || age>11.)) ||
       (kind==99. && (age<8. || age>14.))) {
      gl_Position=vec4(2.,2.,2.,1.);
      return;
    }
    float growth=.08+.92*smoothstep(80.,142.,ordinal);
    mat2 rot=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
    pos.xz=rot*pos.xz;
    n.xz=rot*n.xz;
    // Newly divided roots and older clumps, with linked stems and heads
    // bending outward together once double petals have taken up rain.
    float roots=sin(stem.x*4.1+stem.z*1.8);
    float size=roots<-.93?.76:roots>.91?1.09:.98+.065*cos(turn*3.);
    float waterLoad=clamp(front.y+.52*weatherFx.y,0.,1.)*smoothstep(146.,155.,ordinal)*
      (1.-smoothstep(168.,179.,ordinal))*smoothstep(.38,1.,pos.y);
    pos.xz*=1.+.29*waterLoad;
    pos.y-=waterLoad*(.085+.065*cos(turn));
    pos=stem.xyz+pos*growth*size;
    if(kind==95. || kind==100.) {
      pigment.rgb*=.95+.11*sin(turn*2.);
      pigment.rgb=mix(vec3(.49,.16,.13),pigment.rgb,smoothstep(84.,122.,ordinal));
      pigment.rgb=mix(pigment.rgb,vec3(.58,.26,.11),smoothstep(251.,301.,ordinal));
    }
    if(kind==98.) {
      // Only newly opening centres hold the pale yellow into the morning.
      float lemon=(1.-smoothstep(0.,1.,age))*(1.-smoothstep(8.,16.,hour));
      pigment.rgb*=vec3(1.,1.-.047*lemon,1.-.20*lemon);
    }
    room=0.;
  }
  if(stem.w<0.) {
    float turn=attached?bough.x:dot(stem.xz,vec2(.78,.57));
    mat2 rot=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
    pos.xz=rot*pos.xz;
    n.xz=rot*n.xz;
    // Open-grown and suppressed stems have different lean and crown
    // breadth. The transform is identical across detail and shadow passes.
    float vigour=fract(dot(stem.xz,vec2(.1371,.1137)))-.5;
    pos.xz*=vec2(1.+.31*vigour,1.-.19*vigour);
    pos.xz+=max(pos.y,0.)*vec2(.103*vigour,.049*(fract(turn*1.97)-.5));
    pos=stem.xyz-pos*stem.w;
    if(attached) {
      float level=clamp((pos.y-bough.y)*bough.z,0.,1.);
      bend=floor(9.*level*(.22+.78*level)+.5)/9.;
      if(kind==39.) pictureUV.y=bend;
    }
    pigment.rgb*=.91+.19*cos(turn*3.1);
    if(paint.a==3.) pigment.r+=.044*sin(turn);
  }
  // Evaluate in world coordinates after the woodland instance transform.
  // Cached sun maps retain the resting silhouette between light updates.
  if(response>0. && !depthOnly) pos+=windOffset(pos,eye,response,bend);
#endif
#ifdef STUD_INTERIOR
  if(kind>=${firstJoint}.) {
    int tag=int(kind)-${firstJoint};
    int i=tag*3;
    vec4 p=vec4(vertex,1.);
    vec3 rest=tag%${joints}==7?movePart(i-3,p):vertex;
    pos=mix(rest,movePart(i,p),normal.w);
    vec3 axis=movePart(i,vec4(n,0.));
    n=axis*inversesqrt(max(.001,dot(axis,axis)));
    // Use the rest position so coat grain follows breathing and head turns.
    pictureUV=vec2(vertex.x+.79*vertex.z,vertex.y+.17*(vertex.z-vertex.x));
    pigment.a=tag%${joints}==5?0.:tag%${joints}>=6?119.:118.;
    room=0.;
  }
#endif
  if(model[3].w>0.) {
    pos=(model*vec4(vertex,1.)).xyz;
#if defined(PALACE_INTERIOR) && !defined(SERVICE_INTERIOR)
    // Door leaves scale along local X only. Transform bevel normals by
    // the inverse transpose so highlights stay round on broad pairs.
    n.x/=max(.001,dot(model[0].xyz,model[0].xyz));
    n=normalize(mat3(model)*n);
#else
    n=mat3(model)*n;
#endif
    // Keep the grain attached to each piece of timber as the boat turns.
    // Moving terrace panes keep the glazing coordinates supplied by the joinery.
    if(paint.a==17.) pictureUV=vertex.xy;
    else if(paint.a!=66.) pictureUV=paint.a==24.?vec2(vertex.x+vertex.y,vertex.z):vec2(vertex.z+vertex.y,vertex.x);
  }
#ifndef PALACE_INTERIOR
  ${innMotion}
  if(kind==247.) {
    float wave=.0039*sin(dot(pos.xz,vec2(1.32,2.41))+clock*1.8);
    pos.y+=wave;
  }
  if(kind==7.) {
    bool race=paint.b>=128.;
    pictureUV=vec2(paint.r*16.+paint.g/16.,mod(paint.b,128.)/63.5-1.);
    pigment.rgb=vec3(.235,.404,.385);
    if(race) {
      pigment.a=251.;
      float x=${wheel[0]}-pos.x;
      float t=pictureUV.y;
      float side=1.-smoothstep(.68,1.,abs(t));
      float boil=exp(-2.1*pow(abs(x<0.?x+3.:x-1.2),2.));
      float tail=smoothstep(1.,2.,x)*(1.-smoothstep(2.,10.,x));
      float wave=cos(6.2831853*(clock*${strokes}-(x-1.68)/1.52-.49)+1.7*t);
      float chop=sin(pictureUV.x*5.8-8.4*clock+4.2*t);
      pos.y+=side*((.065*boil+.042*tail)*(.98+.55*wave+.42*chop)+.009*chop);
    }
  }
  if(kind==21. && room>0.) {
    if(depthOnly || distance(eye,vertex)>38.) {
      gl_Position=vec4(2.,2.,2.,1.);
      return;
    }
    float launch=1.02+mod(room,11.)*.102;
    float age=fract(clock*4.905/launch+room/127.)*launch/4.905;
    pos+=age*vec3(.68*cos(room*2.4),launch-4.905*age,.68*sin(room*2.4));
    pos.xz+=breeze.xy*breeze.z*(2.6*age*age);
    room=0.;
  }
  if(kind==250.) {
    float age=fract(clock*${strokes}+paint.r/256.)/${strokes};
    float launch=1.05+1.92*pigment.g;
    if(depthOnly || age>launch/4.905 || distance(eye,vertex)>55.) {
      gl_Position=vec4(2.,2.,2.,1.);
      return;
    }
    pos+=age*vec3(-.56-1.41*pigment.g,launch-4.905*age,1.18*(pigment.b-.5));
    pigment.rgb=vec3(.74,.855,.82)*(.74+.34*pigment.g);
  }
  if(paint.a==6.){
    float a=-clock*.31;
    mat2 rot=mat2(cos(a),sin(a),-sin(a),cos(a));
    vec2 hub=vec2(${wheel[0]},${wheel[1]});
    pos.xy=hub+rot*(vertex.xy-hub);
    n.xy=rot*n.xy;
  }
  if(paint.a==8. || paint.a==9.) {
    float side=paint.a==8.?-1.:1.;
    float a=side*gate.w;
    mat2 rot=mat2(cos(a),sin(a),-sin(a),cos(a));
    vec2 pivot=gate.xy+vec2(0.,side*gate.z);
    pos.xz=pivot+rot*(vertex.xz-pivot);
    n.xz=rot*n.xz;
  }
  if(paint.a>=${firstLeaf}. && paint.a<${firstLeaf+wicketLeaves.length}.) {
    // Each pivot contains the plan position, swing direction and angle index.
    const vec4 pivots[8]=vec4[8](${wicketLeaves.map(g=>'vec4('+[g.x,g.z,g.swing,g.index].map(v=>v.toFixed(3)).join(',')+')').join(',')});
    vec4 pin=pivots[int(paint.a)-${firstLeaf}];
    float a=pin.z*wickets[int(pin.w)];
    mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
    pos.xz=pin.xy+turn*(vertex.xz-pin.xy);
    n.xz=turn*n.xz;
    pigment.a=paint.r>130.?18.:0.;
  }
#endif
#ifndef PALACE_INTERIOR
  // Displace the actual plant vertices in the camera, mirror and depth
  // passes. Keep roots below the cut fixed and leave tall topiary alone.
  if(pressedBeds && (kind==34. || kind==92. || kind==3.) &&
     abs(pos.x)<82. && pos.z>20. && pos.z<178.) {
    float load=textureLod(bedPressure,(vec2(256.,-48.)+3.*pos.xz)/512.,0.).r;
    if(load>0.) {
      float root=pos.z<100.?26.3:pos.z<140.?21.5:15.5;
      float h=pos.y+gradeDelta(pos.xz)+eyeLift-root;
      float crush=min(1.,load*(255./135.))*(1.-smoothstep(.97,1.3,h));
      pos.y-=max(h-.15,0.)*crush*(kind==34.?.72:.92);
      pigment.rgb*=mix(vec3(1.),vec3(.82,.66,.54),crush);
    }
  }
#endif
  if(kind==1. && snowDepth>0.) {
    // The terraced garden has its own raised gravel, beds and stone.
    // Keep the underlying snow mesh below their 51 mm minimum clearance.
    float outside=max(abs(pos.x)-85.,abs(pos.z-96.)-85.);
    pos.y+=bankHeight(pos.xz)*mix(.06,1.,smoothstep(0.,5.,outside));
  }
  // Retain a pair of points at terrace distance without billboard draws.
  if(kind==0. && room==122. && vertex.z>488. && vertex.z<490. && !depthOnly && dusk>.1) {
    vec3 centre=vec3(sign(pos.x)*1.53,1.75,489.47);
    pos+=(pos-centre)*smoothstep(115.,455.,distance(eye,centre))*dusk*2.7;
  }
  vec3 d=pos-eye;
  if(!depthOnly)d.y+=gradeDelta(pos.xz);
  float z=dot(d,forwardDir);
  gl_Position= depthOnly ? vec4(shadowPosition(pos),1.) :
    vec4(vec2(dot(d,rightDir),dot(d,upDir))*lens,projectedDepth(z),z);
}`;

// Identical cut-outs in sunlight, reflections and both landscape programmes.
// Discard before expensive surface lighting. Mipmaps integrate individual
// leaves into clusters as the observer moves away.
const leafMask=`
uniform sampler2D sprays;
vec3 sprayLight(vec2 uv,float facing) {
  vec4 leaf=texture(sprays,uv,-.32);
  // A cluster seen edge-on should thin to nothing before its projected
  // outline collapses to a conspicuous straight stroke.
  if(leaf.a*smoothstep(.015,.19,facing)<.39) discard;
  vec3 ink=leaf.rgb/max(.39,leaf.a);
  return vec3(.46+.94*ink.r,ink.gb);
}
vec3 orchardColour(vec3 base,vec2 uv,vec2 marks,float day) {
  bool pear=uv.y>.75;
  float bloom=smoothstep(110.,121.,day)*(1.-smoothstep(127.,138.,day));
  vec3 petal=pear?vec3(.96,.946,.83):vec3(.98,.808,.763);
  base=mix(base,petal,bloom*min(1.,marks.x*1.4));
  float ripe=smoothstep(203.,247.,day);
  vec3 fruit=mix(vec3(.46,.54,.143),pear?vec3(.78,.60,.21):vec3(.74,.195,.096),ripe);
  return mix(base,fruit,marks.y*smoothstep(186.,212.,day)*(1.-smoothstep(259.,282.,day)));
}`;
export const shadowFragment=leafMask+`
in vec3 n;
uniform vec3 shadowDir;
in float room;
in vec2 pictureUV;
void main(){
  if(room<-.5) sprayLight(pictureUV,abs(dot(n,shadowDir)));
}`;

// The arched court fanlight sits above the interior door lining.
// Keep it on the court side only, so the view out remains unobstructed.
const palaceGlass=`
  if(openPalace && round(pigment.a)==15. && round(room)!=121. &&
     ((abs(pos.x)<66.5 && pos.z> -77.5 && pos.z<3.) ||
      (abs(pos.x)>=62. && abs(pos.x)<${pavilionEnd+.1} && pos.z> -24.2 && pos.z<${-11-pavilionWest+.1})) &&
     pos.y>${palaceFloor+.65} && pos.y<${palaceFloor+10.2}) {
    bool fanlight=eye.z< ${court.z} && pos.z< ${court.z} && abs(pos.x)<1.54 && pos.y<27.;
    if(!fanlight) discard;
  }`;

// Shared by the lake plane and the graded river meshes. Keep the mirror,
// hull wash and ice sheet local to the impoundment.
const waterWaves=`
  float fetch=smoothstep(.4,26.,bank);
  float wind=2.21*breeze.z;
  // Advect both wave trains in world space. A change of bearing
  // changes the slope and travel, without rotating the entire lake.
  vec2 down=breeze.xy,across=vec2(-down.y,down.x);
  float gust=noise((q-.19*advection)*vec2(.052,.12));
  vec2 broad=q-.083*advection;
  float swell=sin(dot(broad,vec2(.62,2.28))+2.2*gust)*abs(down.y)
    +sin(dot(broad,vec2(2.28,-.62))+2.2*gust)*abs(down.x);
  float a=noise((q-.048*advection)*vec2(.7,3.8)+.24*swell);
  float b=noise((q-.026*advection)*vec2(5.2,1.4));
  vec2 ripple=(across*.61*(a-b)+down*(a+b-1.))*(.49+.63*gust);
  ripple+=down*.14*swell*(1.-smoothstep(35.,165.,d));
  // Short chop dies away behind the island and among the sedges.
  float streak=noise((q-.085*advection)*vec2(.085,.59)+.16*swell);
  ripple*=wind*(.48+.58*fetch)*(.69+.62*streak);
  // The two short trains meet at an angle, breaking the reflected
  // tree line into small glints rather than uniform horizontal bands.
  vec2 shear=mat2(.87,.49,-.49,.87)*(q-.019*advection);
  float chop=noise(shear*vec2(3.6,11.3));
  float capillary=noise((q-.012*advection)*vec2(14.3,6.1));
  ripple+=(across*(chop-capillary)+down*(chop+capillary-1.))*wind*.32*(1.-smoothstep(14.,68.,d));
  float lap=sin(4.65*bank-clock*2.39+2.3*gust+.61*swell);
  ripple.y+=.083*(1.-smoothstep(0.,4.,bank))*lap*wind;
  vec3 drops=rainRings(q,d);`;
const waterOptics=`
  float shallow=1.-smoothstep(.15,6.2,bank+.74*(gust-.5));
  float sediment=noise(q*.065+.19*gust);
  vec3 depth=mix(vec3(.092,.226,.224),vec3(.175,.344,.304),sediment);
  depth=mix(depth,vec3(.337,.359,.229)+.083*(sediment-.5),shallow);
  depth=mix(depth,vec3(.158,.262,.303),cycle.w*.83);
  vec3 normal=normalize(vec3(ripple*.254,1.).xzy);
  float facing=clamp(dot(-ray,normal),0.,1.);
  float fresnel=.15+.775*pow(1.-facing,4.2);
  float gleam=clamp(dot(reflect(ray,normal),sun),0.,1.);
  // The distance to the bank approximates the depth of the shelf.
  // A low eye looks through a longer column of water than a high one.
  float column=min(6.,bank*.27/max(.23,facing));
  vec3 clarity=exp(-column*vec3(.47,.23,.29));
  depth=mix(vec3(.079,.191,.197),depth,.48+.52*clarity);
  if(craftLevel>0 && shallow>.001 && d<27. && ice<.98) {
    // A refracted shingle bed underneath the surface. In a shower the
    // dispersed light and broken wave fronts obscure the smallest stones.
    vec2 bottom=q+.039*ripple+.047*ray.xz*column;
    vec2 gravel=mat2(.91,.41,-.41,.91)*bottom*vec2(7.5,10.);
    float seed=noise(floor(gravel)+.5);
    vec2 delta=fract(gravel)-.5+.19*vec2(seed-.5,fract(seed*19.)-.5);
    float radius=.11+.29*seed;
    float shape=length(delta);
    float edge=.03+.008*d;
    float stone=1.-smoothstep(radius-edge,radius+edge,shape);
    float shine=clamp(.37+dot(delta,sun.xz)/radius,0.,1.);
    vec3 pebbles=mix(vec3(.19,.219,.133),vec3(.481,.403,.274),seed)+.092*shine;
    float bed=shallow*stone*(1.-smoothstep(8.,27.,d))*(1.-.7*front.y);
    depth=mix(depth,pebbles,bed*.74*clarity);
    if(craftLevel>1) {
      float focus=noise(bottom*vec2(2.1,3.7)+ripple*.091+.08*swell);
      float net=1.-smoothstep(.008,.087,abs(focus-.51));
      depth+=vec3(.088,.097,.061)*net*max(0.,sun.y)*shallow*(1.-front.x)*(1.-smoothstep(8.,27.,d));
    }
  }
  vec3 water=mix(depth*ambientTint,reflection,min(.99,fresnel+.07*front.x));
  water+=vec3(.111,.141,.148)*(chop+.73*capillary-.865)*ambientTint*wind;
  water+=ambientTint*(.235*drops.z+.064*drops.x);`;
const waterGlint=`
  float glint=1.31*pow(gleam,218.)+.16*pow(gleam,31.);
  water+=.051*ripple.y*ambientTint+beam*glint*(1.-grazing);`;

// Project the current along the bed. Cross-stream shear is local, so the
// narrow bank eddies cannot wind up the surface after a long visit.
const currentGLSL=rainGLSL+`
uniform float pondIce;
// Unit 2 belongs to the local capture during the landscape draw and to
// the lake during the sky draw. The two mirrors never sample themselves.
uniform sampler2D riverImage;
uniform vec4 reachPlane;
uniform vec3 reachEye,reachRight,reachUp,reachForward;
uniform bool reachActive,reachCapture;
vec3 stillWater(vec3 tint,vec3 p,vec3 view) {
  vec2 q=p.xz;
  float closeWater=1.-smoothstep(30.,115.,length(view));
  float grainy=noise(q*.23);
  float slope=0.;
  if(closeWater>0. && pondIce<1.) {
    float a=noise((q-.048*advection)*vec2(.7,3.8))-.5;
    float b=noise((q-.026*advection)*vec2(5.2,1.4))-.5;
    slope=.65*breeze.z*mix(a,b,abs(breeze.x))+.15*hoofRipples(q,a);
    if(front.y>0.) slope+=.17*front.y*(noise(q*vec2(9.,13.)+vec2(2.*clock,0.))-.5);
    slope*=closeWater;
  }
  float gloss=pow(1.-clamp(abs(normalize(view).y)+slope,.0,1.),3.);
  vec3 sky=mix(vec3(.53,.71,.8),vec3(.64,.68,.69),front.x);
  vec3 water=mix(tint,sky,.1+.63*gloss)+slope+.055*(grainy-.5);
  vec3 frozen=mix(vec3(.63,.73,.74),vec3(.91,.92,.9),cycle.w)+.13*(grainy-.5);
  return mix(water,frozen,smoothstep(.0,1.,pondIce+.45*(grainy-.5)*pondIce*(1.-pondIce)));
}
vec3 runningWater(vec2 uv,vec3 p,vec3 view,bool race,float shadow,int craftLevel,vec3 bedNormal) {
  float side=abs(uv.y);
  // The longitudinal UV already measures travel time. Let the actual
  // fall of the bed break up the image without changing that clock.
  float riffle=smoothstep(.008,.085,length(bedNormal.xz));
  float speed=race?1.78:.83;
  float s=uv.x-clock*speed;
  float t=uv.y*(race?2.:4.);
  // Eighths keep both sides of each 2048-unit current rebase in phase.
  float bend=noise(vec2(s*(race?.73:.75),t*1.84))-.5;
  float back=noise(vec2((uv.x-clock*speed*.44)*(race?1.6:1.625),t*3.3))-.5;
  float eddy=smoothstep(.47,1.,side);
  vec2 channel=vec2(s+.14*bend+.21*back,t+.16*bend+.11*eddy*back);
  float crest=noise(channel*vec2(4.5,2.8))-.5;
  float ribbon=noise(channel*vec2(race?1.38:1.375,11.))-.5;
  float broken=noise(channel*vec2(11.,23.))-.5;
  float wake=0.;
  float pulse=0.;
  if(race) {
    float x=${wheel[0]}-p.x;
    float paddle=x<0.?x+3.:x-1.2;
    float cut=exp(-3.6*paddle*paddle);
    float runout=smoothstep(.6,2.3,x)*(1.-smoothstep(2.,12.,x));
    float gate=length(p.xz-vec2(-434.88,238.27));
    float spill=step(p.x,-434.88)*(1.-smoothstep(1.5,7.,gate));
    pulse=.5+.5*cos(6.2831853*(clock*${strokes}-(x-1.68)/1.52-.49)+1.3*bend);
    float overfall=smoothstep(.03,.54,-.38-p.y)*(1.-smoothstep(0.,2.,x));
    wake=(1.-smoothstep(.73,.99,side))*(cut*(.69+.5*pulse)+runout*(.48+.38*pulse)+.71*spill)+overfall;
  }
  float rough=mix(crest,back,eddy*.67)+.43*bend+.17*broken;
  vec2 q=p.xz;
  float d=length(view);
  vec3 ray=-view/max(d,.001);
  // The ribbon supplies a transverse coordinate, not a lake distance field.
  float bank=max(0.,1.-side)*(race?2.:6.);
  const float ice=0.;
  ${waterWaves}
  float detail=1.-smoothstep(30.,125.,d);
  ripple+=.66*drops.xy+vec2(rough,ribbon)*detail*(.23+.39*riffle+.26*wake);
  ripple*=1.-smoothstep(90.,320.,d);
  // Open sky also fills pixels beyond the captured bend.
  vec3 skyRay=reflect(ray,normalize(vec3(ripple*.254,1.).xzy));
#ifdef RIVER_LIGHT
  vec3 sky=vec3(.65,.76,.86)*ambientTint;
#else
  vec3 sky=mix(horizonColour(skyRay),vec3(.65,.76,.86)*ambientTint,.62+.33*front.x);
#endif
  vec3 reflection=mix(vec3(.14,.22,.18)*ambientTint,sky,
    smoothstep(-.06,.13+.23*eddy,skyRay.y));
  if(reachActive && d<63.) {
    vec3 delta=p-reachEye;
    float ahead=dot(delta,reachForward);
    vec2 st=.5+.5*vec2(dot(delta,reachRight),dot(delta,reachUp))/max(.02,ahead);
    st+=ripple*vec2(.013,.034);
    vec2 rim=min(st,1.-st);
    float coverage=smoothstep(.002,.055,min(rim.x,rim.y))*step(.02,ahead);
    float error=abs(dot(reachPlane,vec4(p,1.)));
    coverage*=(1.-smoothstep(.10,.53,error))*(1.-smoothstep(39.,63.,d));
    if(coverage>0.) {
      vec4 bankImage=textureLod(riverImage,st,0.);
      // Linear filtering at a silhouette premultiplies it against clear black.
      reflection=mix(reflection,bankImage.rgb+reflection*(1.-bankImage.a),coverage);
    }
  }
  ${waterOptics}
  water*=.76+.24*shadow;
  float grazing=1.-shadow;
  ${waterGlint}
  float lace=.42*ribbon+.23*broken+.23*bend+.15*crest;
  float foam=smoothstep(.18,.54,lace+.39*min(1.28,wake)+.055*eddy+.13*riffle);
  water+=ambientTint*(detail*(.077*rough+.055*ribbon)+.24*hoofRipples(q,a));
  return mix(water,(vec3(.82,.891,.825)+.19*broken+.12*crest)*ambientTint,
    foam*.92*max(detail,min(1.,wake)));
}
`;
// The eaves, courses and brick stacks follow the axes of each holding.
// Recover the horizontal tangent from each face rather than wrapping the
// same east-west pattern over every building. Reuse the mipmapped grain.
const villageFinish=`
uniform float relief;
vec3 villageFinish(vec3 base,float id,vec3 p,vec3 n,float sill,float grit,float d,float wetness,bool fineFinish) {
  vec2 across=vec2(n.z,-n.x);
  across=abs(n.y)>.995?vec2(1.,0.):normalize(across);
  float u=dot(p.xz,across);
  vec2 q=vec2(u,abs(n.y)>.995?p.z:p.y);
  float near=1.-smoothstep(28.,89.,d);
  if(near<=0.) return base;
  float cloud=noise(q*1.37)-.5;
  float grainA=noise(q*vec2(5.7,3.1))-.5;
  float px=max(.0001,length(fwidth(q)));
  vec3 colour=base;
  if(id==50.) {
    // Successive coats of limewash. Uneven suction over the wattle,
    // brush streaks, older ochre showing through and splash at the foot.
    float y=p.y-sill;
    float wash=noise(q*vec2(27.,2.8)+.49*cloud)-.5;
    float chip=smoothstep(.29,.52,cloud+.26*grainA+.24*grit);
    float damp=1.-smoothstep(.05,.8,y+.25*cloud+.11*grit);
    float rub=chip*(.21+.39*damp);
    colour*=1.+.094*cloud+.063*grainA+.044*wash+.074*grit;
    colour=mix(colour,vec3(.57,.43,.31)+.14*grainA,rub);
    colour*=1.-damp*(.146+.059*grainA+wetness*.16);
  } else if(id==52. || id==53.) {
    float straw=step(52.5,id);
    float warp=.056*grainA+.036*cloud;
    float streak=noise(vec2((u+warp)*32.,q.y*3.))-.5;
    float fibre=noise(vec2((u+warp*.28)*149.,q.y*7.))-.5;
    colour*=1.+.24*streak+.31*fibre+.18*cloud+.12*grit;
    if(straw>.5) {
      float bundle=noise(vec2(u*5.,q.y*1.03)+.15*grainA)-.5;
      colour*=1.+.23*bundle+.13*(noise(q*vec2(79.,6.))-.5);
      float moss=smoothstep(.21,.56,cloud+.36*grainA+.17*grit);
      colour=mix(colour,colour*vec3(.61,.78,.66),moss*.65);
      colour*=1.+.2*grainA-.17*wetness;
    } else {
      float seam=abs(fract(u/.213+.012*grainA+.5)-.5)*.213;
      colour*=1.-.21*(1.-smoothstep(.001,.006+px*.41,seam))*(1.-smoothstep(.015,.095,px));
    }
  } else {
    bool stone=id==51.,tile=id==54.;
    vec2 size=stone?vec2(.38,.172):tile?vec2(.177,.23):vec2(.289,.084);
    vec2 grid=q/size;
    if(stone) grid+=vec2(.161,.09)*(grainA+.57*grit+cloud);
    float row=floor(grid.y);
    grid.x+=.5*mod(row,2.);
    if(stone) grid.x+=.67*noise(vec2(row,9.));
    float variation=noise(floor(grid)+.5)-.5;
    vec2 joint=abs(fract(grid+.5)-.5)*size;
    float cut=tile?joint.x:min(joint.x,joint.y);
    float mortar=1.-smoothstep(.001,(stone?.016:tile?.005:.009)+px*.32,cut);
    float fine=1.-smoothstep(.014,.085,px);
    colour*=1.+variation*(stone?.41:.24)*fine+.155*grit+.09*grainA;
    vec3 seam=tile?base*.45:stone?vec3(.33,.279,.218):vec3(.71,.59,.48);
    colour=mix(colour,seam+.092*grit,mortar*fine*.85);
    if(stone) colour*=.94+.19*cloud;
    if(fineFinish) {
      vec2 lighting=vec2(dot(across,sun.xz),sun.y);
      if(tile) {
        // A rounded tile nose and a shaded underlap on each course.
        float end=fract(grid.y+.045*variation);
        float pan=cos(6.28318*grid.x);
        colour*=1.+fine*(.088*pan-.29*exp(-end*16.)+.12*smoothstep(.83,.98,end));
        colour+=vec3(.065,.043,.024)*variation;
      } else {
        vec2 shoulder=sign(fract(grid+.5)-.5)*(1.-smoothstep(vec2(.002),vec2(stone?.029:.015)+px,joint));
        float hollow=max(abs(shoulder.x),abs(shoulder.y));
        float gritPit=smoothstep(.67,.92,noise(q*93.+.28*variation));
        colour-=fine*(.111*hollow+.144*dot(shoulder,lighting)+.072*gritPit);
        colour*=1.-wetness*(.08+.19*hollow*fine);
        if(relief>0. && d<27.) {
          // Broken arrises and recessed lime pointing on brick and rubble.
          float chip=noise(q*vec2(43.,67.)+.46*grainA);
          float rim=smoothstep(.51,.83,chip)*hollow;
          colour+=relief*fine*(1.-smoothstep(9.,27.,d))*
            (.12*(chip-.5)-.16*rim+.09*mortar*(grainA+.28));
        }
      }
    }
  }
  if(id==52.) near*=1.-.76*smoothstep(.54,.76,base.r);
  return mix(base,colour,near);
}`;

// Both graphics levels use the same roof pitches and hollows in the roads.
// Wetness survives the shower. Only the fine disturbances on standing water
// follow the instantaneous rain rate.
const surfaceWeather=waterEdgeGLSL+turfGLSL+`
bool roofMaterial(float t) {
  return t==4. || t==11. || t==29. || t==42. || t==53. || t==54. || t==68. || t==238. || t==239.;
}
// A fixed deposition field keeps the same hollows white as snow recedes.
float settledSnow(float amount,float drift,float slope) {
  float load=amount+.93*(drift-.5)-.33*(1.-abs(slope));
  return smoothstep(0.,.085,amount)*smoothstep(.21,.66,load);
}
// Blue hollows and broken ridges remain visible after full cover.
float snowRelief(float drift,float path) {
  float bank=4.*path*(1.-path);
  return smoothstep(.008,.21,snowDepth)*(.16*(drift-.5)+bank*(.17*drift-.035)-.085*path);
}
// Centre lines of the walks in terracePlan.clearedDistance. No path
// crosses a knot, the central lawn or the five grass benches.
float gardenDistance(vec2 p) {
  float a=abs(p.x), z=p.y;
  if(z<99.) {
    float end=min(abs(z-20.5),abs(z-96.75));
    float crossWalk=max(abs(z-54.),max(a-19.5,7.-a));
    float along=max(abs(a-19.5),max(20.5-z,z-96.75));
    float circle=abs(length(vec2(a,z-54.))-7.);
    return min(min(crossWalk,circle),min(min(max(a-19.5,end),along),a+max(0.,min(z-20.5,96.75-z))));
  }
  if(z<136. || z>164.) return a;
  float turn=min(abs(z-138.),abs(z-162.));
  return min(max(turn,a-12.),min(max(abs(a-12.),max(138.-z,z-162.)),max(a,min(z-138.,162.-z))));
}
bool gardenSurface(float t) {
  // The palace entry stair and its short apron predate the garden meshes.
  return interior.w==0. && ((round(pictureUV.x)==-1. && (round(pictureUV.y)==-${gardenWalk}. || round(pictureUV.y)==-${gardenCap}.)) ||
    (t==16. && abs(pos.x)<6.46 && pos.z>=13.99 && pos.z<19.32) ||
    (t==5. && abs(pos.x)<49.01 && pos.z>=12.5 && pos.z<=20.5));
}
// Keep the edges fixed in survey coordinates as the lamp passes over them.
uniform float groundGlaze;
vec3 icyPaving(vec3 lit,float id,float path,vec3 N,vec3 view,float d,float direct) {
  if(groundGlaze<.005 || interior.w!=0. || N.y<.78 || d>34.) return lit;
  bool flags=id==5. || id==14. || id==35. ||
    ((id==16. || id==67.) && gardenSurface(id) && round(pictureUV.y)!=-${gardenCap}.);
  float mask=flags?1.:(id==1.?smoothstep(.16,.84,path):0.);
  if(mask<=0.) return lit;
  vec2 q=pos.xz;
  float grain=noise(q*8.3);
  float field=.54*noise(q*.61)+.31*noise(q*1.74)+.15*grain;
  float edge=field-(.77-.32*groundGlaze);
  float sheet=mask*smoothstep(-.04,.035,edge)*smoothstep(0.,.21,groundGlaze)
              *(1.-smoothstep(19.,34.,d))*(1.-.94*cycle.w);
  if(sheet<=0.) return lit;
  float rim=1.-smoothstep(.0,.054,abs(edge));
  vec3 V=normalize(view);
  vec3 R=reflect(-V,normalize(N+vec3(grain-.5,0.,field-.5)*.095));
  float grazing=1.-max(0.,dot(N,V));
  vec3 sky=ambientTint*vec3(.48,.64,.83)*(.46+.66*grazing+.27*rim);
  vec3 shine=beam*direct*pow(max(0.,dot(R,sun)),60.);
  vec3 ray=handLamp.xyz-pos;
  float r2=dot(ray,ray);
  if(handLamp.w>0. && r2<12.25 && ray.y>0.) {
    float align=max(0.,dot(R,ray*inversesqrt(.001+r2)));
    float power=handLamp.w*(1.-smoothstep(3.,12.25,r2))/(.65+r2);
    shine+=vec3(1.,.65,.31)*power*(.24+.18*rim+1.65*pow(align,9.)+3.8*pow(align,74.));
  }
  return mix(lit,lit*.54+sky+shine,sheet);
}
float gardenCover(float t,float up,float grit,inout vec3 base,out vec3 crust) {
  float load=cycle.w;
  float drift=.64*noise(pos.xz*.21)+.28*noise(pos.xz*1.64)+.08*(grit+.5);
  float cap=smoothstep(.39,.94,up);
  crust=vec3(.85,.88,.91)+.06*grit+.085*(drift-.5);
  if(t==20.) {
    // Cold margins advance towards open water. Snow sticks only to ice.
    float r=abs(pos.x)<10.?length(pos.xz-vec2(0.,54.))/4.93:
      length(vec2(abs(pos.x)-34.,min(abs(pos.z-54.),min(abs(pos.z-128.),abs(pos.z-169.5)))))/2.43;
    float reach=basinIce+.79*(clamp(r,0.,1.)-.5)+.18*(drift-.5);
    float sheet=mix(smoothstep(.39,.61,reach)*smoothstep(0.,.09,basinIce),1.,smoothstep(.90,1.,basinIce));
    base=mix(vec3(.31,.38,.38),vec3(.60,.71,.74)+.12*(drift-.5),sheet);
    return sheet*cap*settledSnow(load,drift,up);
  }
  if(round(pictureUV.y)==-${gardenCap}.) {
    float retained=t==34.?.13:t==36.?.07:.025;
    return cap*settledSnow(load,drift+retained,up);
  }
  // Broken shovel edge, pale crest and a narrow shadow along its foot.
  float edge=gardenDistance(pos.xz)+.54*(drift-.5)+.11*grit;
  // A shallow band of compacted snow picks out the tread nosings.
  if(t==16. && ((pos.z>=100. && pos.z<106.4) || (pos.z>=109.6 && pos.z<116.) ||
     (pos.z>=140. && pos.z<145.6) || (pos.z>=147.6 && pos.z<152.4) ||
     (pos.z>=154.4 && pos.z<160.))){
    float nose=fract(pos.z*2.5);
    crust-=.096*smoothstep(.81,.995,nose);
    base*=1.-.085*smoothstep(.86,.995,nose);
  }
  float swept=1.-smoothstep(.80,1.13,edge);
  float bank=1.-smoothstep(.04,.39,abs(edge-1.24));
  float pack=smoothstep(.24,.94,load+.27*(drift-.5))*(1.-.72*weatherFx.y);
  float depth=settledSnow(load,drift+.23*bank,up);
  float lip=smoothstep(.95,1.21,edge)-smoothstep(1.21,1.42,edge);
  float foot=1.-smoothstep(.03,.22,abs(edge-1.48));
  crust+=(.075*lip-.105*foot)*smoothstep(.005,.12,snowDepth)-.095*swept;
  crust+=snowRelief(drift,swept);
  return cap*depth*mix(1.,.35*pack,swept);
}
// Use the upward face regardless of winding, camera or lake reflection.
// The broad lee deposit stays anchored to the metal. Wind redistributes
// the new fall only, so gusts cannot move settled snow on a clear day.
float roofCover(vec3 p,vec3 normal,float grit,float material) {
  float slope=abs(normal.y);
  if(weatherFx.z<=0. || slope<=.12) return 0.;
  float lee=dot(normal.xz*sign(normal.y),breeze.xy)*breeze.z*front.z;
  float drift=.64*noise(p.xz*.32)+.36*noise(p.xz*1.86)+.13*grit;
  float load=weatherFx.z+.75*(drift-.5)-.42*(.81-slope)+.19*lee;
  // The rake at 68 degrees can hold streaks, the cap a continuous coat.
  float pack=smoothstep(0.,.14,weatherFx.z)*smoothstep(.06,.56,load)*smoothstep(.12,.64,slope);
  // Only the exposed boards are tagged. A swept lane separates the drifts.
  if(material==239.) pack*=.19*(1.-.67*weatherFx.y);
  return pack;
}
float masonryDamp(float t,vec3 normal,float grit) {
  bool stone=t==12. || t==13. || t==16. || t==26. || t==27. || t==30.
    || t==37. || t==44. || t==50. || t==51. || t==55. || t==67.;
  if(!stone) return 0.;
  float exposure=clamp(.76+.32*normal.y+.17*normal.x+.11*normal.z,0.,1.);
  return weatherFx.y*exposure*(.176+.079*grit);
}
float roadPools(vec3 p,float d,float level,float path,float rut,float grit) {
  if(weatherFx.y<.21 || d>62. || path<.1 || level<.992) return 0.;
  float shoulder=4.*path*(1.-path);
  float dip=.59*noise(p.xz*.67)+.25*noise(p.xz*3.51)+.16*noise(p.xz*.14)+.075*grit;
  float fill=dip+.207*max(rut,0.)+.126*shoulder+.42*weatherFx.y;
  return smoothstep(.21,.57,weatherFx.y)*smoothstep(1.07,1.145,fill)
    *smoothstep(.992,.999,level)*smoothstep(.1,.54,path)
    *(1.-smoothstep(29.,62.,d))*(1.-cycle.w);
}
vec3 poolLight(vec3 p,vec3 view,float shade) {
  // Project the reflected ray into the estate's existing crown map. The
  // shallow water is level even where the road has a slight camber.
  vec3 rings=rainRings(p.xz,length(view));
  vec3 ray=reflect(-normalize(view),normalize(vec3(.129*rings.x,1.,.129*rings.y)));
  ray.y=clamp(ray.y,0.,1.);
  vec2 atlas=(p.xz+ray.xz*(6./max(.125,ray.y))-vec2(-190.,172.))/1600.+.5;
  float leaves=texture(canopy,atlas).r*(.41+.59*cycle.x);
  vec3 sky=mix(vec3(.46,.64,.78),vec3(.77,.807,.83),front.x);
  // Low glances catch a broken line of dark vegetation below the sky.
  float fringe=noise(ray.xz*22.+p.xz*.37);
  float verge=.57*(1.-smoothstep(.023,.214,ray.y+.17*(fringe-.5)));
  vec3 reflection=mix(sky,vec3(.14,.207,.148),max(leaves,verge));
  float glint=pow(clamp(dot(ray,sun),0.,1.),72.)*shade;
  return ambientTint*(reflection+.39*rings.z+.13*rings.y)+beam*glint;
}`;

// Surface detail is sampled in metres. Keep the masonry in its local
// courses, with a light-facing lip and a recessed, darker mortar bed.
// Sandstone from the same quarry weathers differently on dressed faces,
// exposed wall heads and shaded rubble. Sample the existing grain field in
// local metres so wetting and drying do not move the bedding or rain marks.
const keepOrigin=CASTLE.x.toFixed(2)+','+CASTLE.y.toFixed(2)+','+CASTLE.z.toFixed(2);
const keepFinish=`
const vec3 keepOrigin=vec3(${keepOrigin});
// The long view from the upper windows. Use the ground position so
// that shadows, hay and damp hollows stay fixed when the bearing changes.
vec3 towerCountry(vec3 base,vec3 p,float forest,float field,float d){
  vec2 offset=p.xz-keepOrigin.xz;
  if(dot(offset,offset)<145000. && d<500.) {
    float bank=1.-smoothstep(180.,376.,length(offset));
    float hollow=noise(p.xz*.037+.022*p.y)-.5;
    vec2 lie=mat2(.8,-.6,.6,.8)*p.xz;
    float seams=noise(lie*vec2(.083,.25)+hollow*1.38)-.5;
    float run=noise(p.xz*.17+seams*.8)-.5;
    float rough=smoothstep(.02,.51,hollow+.57*seams+.31*run);
    float hay=smoothstep(129.,195.,ordinal)*(1.-smoothstep(233.,281.,ordinal));
    float swale=.14*hollow+.109*seams+.072*run;
    vec3 grass=vec3(swale)+vec3(-.077,-.042,.009)*rough;
    grass+=hay*vec3(.097,.043,-.017)*smoothstep(.06,.49,seams-.84*hollow);
    base+=grass*bank*(1.-forest)*(1.-field)*(1.-cycle.w);
  }
  // Project the moving cloud bank across the open valley. Keep diffuse
  // light under overcast skies and leave moonlit snow alone.
  if(d>55. && solar.y>.015 && front.x<.9){
    vec2 uv=(p.xz-keepOrigin.xz)*.0028+2.6*solar.xz/(solar.y+.08)+vec2(27.5,36.)-.0028*advection;
    float cloud=.63*noise(uv)+.25*noise(uv*2.4)+.12*noise(uv*5.);
    float veil=smoothstep(.46,.76,cloud+.055*cycle.w+.025*cycle.y+.3*(front.x-.27));
    float cover=veil*smoothstep(55.,210.,d)*(1.-smoothstep(.59,.9,front.x))*smoothstep(.015,.14,solar.y);
    base*=1.-vec3(.23,.19,.125)*cover;
  }
  return base;
}
vec3 keepStone(vec3 c,float id,vec3 q,vec3 N,float d,float light) {
  float radius=length(q.xz);
  bool upper=abs(N.y)>.67;
  vec2 f=upper?q.xz:vec2(dot(q.xz,vec2(N.z,-N.x)),q.y);
  float damp=noise(f*vec2(1.07,.56));
  float vein=noise(f*vec2(.68,8.)+damp*.71);
  float fallLine=noise(f*vec2(6.8,.51)+.15*vein);
  float age=radius<5.5?.62:1.;
  float foot=1.-smoothstep(-.45,1.72,q.y-.61*damp);
  float drip=smoothstep(.42,.95,fallLine)*(.28+.72*damp);
  float shade=clamp(.32-.26*N.x+.42*max(0.,N.y)+.24*foot,0.,1.);
  float stain=smoothstep(.53,.92,.55*damp+.27*fallLine+.16*vein+.22*shade);
  vec3 patina=c*(1.-.17*foot-.11*drip-.12*weatherFx.y*stain);
  patina+=vec3(.081,.064,.047)*(vein-.5);
  patina=mix(patina,patina*vec3(.62,.73,.55),age*stain);
#ifdef LIGHT_MASONRY
  // The light renderer omits the general ashlar pass.
  if(!upper && id==51. && d<34.) {
    vec2 grid=f/vec2(.47,.216)+vec2(.16,.12)*(vein+.55*fallLine);
    grid.x+=.76*noise(vec2(floor(grid.y),13.));
    vec2 edge=abs(fract(grid+.5)-.5)*vec2(.47,.216);
    float joint=1.-smoothstep(.002,.018,min(edge.x,edge.y));
    patina*=1.+(.33*(noise(floor(grid)+.5)-.5)-.27*joint)*(1.-smoothstep(16.,34.,d));
  }
#endif
  if(detailed && d<24.) {
    float grain=noise(f*31.+.45*vein);
    float chips=noise(f*76.+.65*grain);
    float pits=smoothstep(.72,.93,.64*grain+.36*chips);
    float crust=smoothstep(.69,.86,.37*stain+.27*grain+.36*noise(f*8.+drip));
    float nearMix=1.-smoothstep(8.,24.,d);
    patina+=nearMix*((.068+.047*light)*(grain-.5)-.124*pits);
    patina=mix(patina,vec3(.61,.604,.421)+.12*(chips-.5),crust*age*nearMix*.74);
  }
  if(upper && N.y>0. && id==51.) patina=mix(patina,vec3(.84,.87,.89),cycle.w*smoothstep(.61,.98,N.y));
  return mix(c,patina,1.-smoothstep(28.,68.,d));
}
// The shaded reading lamps have separate pools of light. The floor above
// each one screens its light, and the lantern stays dim for observation.
vec3 keepLamps(vec3 lit,vec3 c,vec3 p,vec3 normal) {
  vec3 q=p-keepOrigin;
  if(abs(q.x)>3.38 || abs(q.z)>3.38 || q.y<-.05 || q.y>22.32 || dot(q.xz,q.xz)>11.42) return lit;
  float level=q.y>=19.385?5.:floor((q.y+.015)*.25);
  if(level==2.) return lit;
  vec3 lamp=level<1.?vec3(1.84,1.24,-1.96):level<2.?vec3(-.65,5.065,-2.63):level<4.?vec3(-.48,13.07,-2.74):
    level<5.?vec3(-.69,17.07,-2.15):vec3(-.48,20.47,-1.74);
  vec3 delta=lamp-q;
  float r2=dot(delta,delta);
  float warm=(level>2.?.21:.67)*smoothstep(.14,.88,dusk);
  float pool=(.21+.79*max(0.,dot(normal,delta)*inversesqrt(.002+r2)))/(.32+r2);
  return lit+vec3(1.,.65,.33)*warm*(c*pool+1.2*(1.-smoothstep(.003,.021,r2)));
}
`;
const closeFinish=`
uniform int craftLevel;
uniform bool detailed;
${keepFinish}
// Broken margins of the crowned regional road. Reveal the original
// meadow through the outermost stones, even on a curved section.
vec3 regionalGravel(vec3 c,float lateral,float d,float grit){
  float near=1.-smoothstep(14.,64.,d);
  float drift=noise(pos.xz*.67)-.5;
  float grain=noise(pos.xz*8.7)-.5;
  float flank=abs(lateral)+.51*drift+.23*grain+.32*grit;
  float loose=smoothstep(2.48,3.76,flank);
  if(flank>3.59+.14*(1.-near)) discard;
  float rut=abs(abs(lateral+.18*drift+.064*grain)-.91);
  float wear=(1.-smoothstep(.055,.28,rut))*(.71+.58*drift+.24*grain);
  vec3 earth=mix(vec3(.46,.35,.235),vec3(.298,.316,.161),smoothstep(3.02,3.71,flank));
  earth+=.145*grain+.26*grit+.098*drift;
  c+=.097*drift+.074*grain-.058;
  c-=vec3(.13,.133,.115)*wear*(.8+.52*weatherFx.y);
  return mix(c,earth,loose*(.79+.21*near));
}
uniform sampler2D footMap;
uniform vec2 footOrigin;
uniform vec3 trailOrigin;
vec3 pressedSnow(vec3 base,vec2 p,float amount) {
  if(trailOrigin.z<.5 || amount<=.001) return base;
  vec2 uv=(p-trailOrigin.xy)/20.;
  vec2 edge=min(uv,1.-uv);
  float fade=clamp(min(edge.x,edge.y)*16.,0.,1.);
  if(fade<=0.) return base;
  vec2 at=vec2(uv.x,.5+.5*uv.y);
  float cut=textureLod(footMap,at,0.).r;
  float shade=cut;
  if(cut>.01) {
    // Light catches the lip facing the sun, blue shadow in the hollow.
    vec2 offset=sun.xz*vec2(.00195,.00098);
    shade+=.26*(textureLod(footMap,at+offset,0.).r-textureLod(footMap,at-offset,0.).r);
  }
  return base*(1.-vec3(.53,.47,.38)*shade*fade*min(1.,amount*1.75));
}
float groundContact(vec2 p){
  vec2 delta=p-eye.xz;
  float r2=dot(delta,delta);
  if(r2>=729.) return 1.;
  vec2 uv=(p-footOrigin)/64.;
  return 1.-.34*(1.-smoothstep(400.,729.,r2))*textureLod(footMap,vec2(uv.x,uv.y*.5),0.).r;
}
// A separate reflected component keeps the colour of the light on wet
// stone and paint. Only brass colours the reflection with the metal.
vec3 surfaceReflection(float id, vec3 N, vec3 view, float d, float grain, inout float direct) {
  if(d>=24. || interior.w!=0.) return vec3(0.);
  bool render=id==12. || id==26. || id==30. || id==44. || id==50.;
  bool masonry=id==13. || id==16. || id==27. || id==51. || id==248.;
  bool metal=id==18.;
  if(!render && !metal && id!=52. && !(masonry && weatherFx.y>.001)) return vec3(0.);
  vec2 q=abs(N.y)>.72?pos.xz:vec2(dot(pos.xz,vec2(N.z,-N.x)),pos.y);
  float focus=1.-smoothstep(5.,detailed?24.:13.,d);
  float patchiness=noise(q*(metal?27.:4.)+.36*grain);
  if(render) {
    // Raking light breaks across the trowel marks. Old, chalky lime
    // scatters the light more broadly, even when recently rained on.
    float chalk=id==50. || id==30. || id==44.?1.:0.;
    float rake=dot(vec3(N.z,0.,-N.x),sun);
    float marks=noise(q*vec2(5.,21.)+patchiness)-.5;
    direct*=1.+focus*((.36-.17*chalk)*rake*marks+.14*grain-.08*chalk);
    return vec3(0.);
  }
  vec3 V=view/max(.001,d), R=reflect(-V,N);
  float edge=1.-clamp(dot(N,V),0.,1.);
  float sky=smoothstep(-.12,.56,R.y+.085*grain);
  float align=clamp(dot(R,sun),0.,1.);
  if(metal) {
    float oxide=smoothstep(.29,.78,patchiness+.26*grain);
    vec3 brass=mix(vec3(1.,.78,.41),vec3(.34,.32,.22),oxide);
    return focus*brass*(ambientTint*(.11*sky+.075*edge*edge)
      +beam*direct*mix(.83*pow(align,62.),.23*pow(align,12.),oxide));
  }
  float film;
  if(masonry) {
    film=weatherFx.y*smoothstep(.12,.8,patchiness+.27*grain)*clamp(.66+.45*N.y,0.,1.);
  } else {
    // Shutters and light-painted frames share the timber ID with raw
    // boards. Use the original paint, before grain and dirt are applied.
    vec3 c=pigment.rgb;
    float paint=max(smoothstep(-.02,.04,c.g-c.r),smoothstep(.64,.83,c.g));
    film=(.075+.43*paint)*(.8+.31*patchiness)+.27*weatherFx.y;
  }
  return focus*film*(ambientTint*sky*(.022+.22*edge*edge*edge)
    +beam*direct*pow(align,masonry?48.:19.)*(masonry?.52:.25));
}
vec3 closeSurface(vec3 c, float id, vec3 p, vec3 N, float d, float road, float light) {
  if(d<68. && abs(p.x-keepOrigin.x)<33. && abs(p.z-keepOrigin.z)<31.) {
    vec3 q=p-keepOrigin;
    if((id==16. || id==51.) && (q.z> -3. || dot(q.xz,q.xz)<35.))
      c=keepStone(c,id,q,N,d,light);
    if(id==1. || id==38.) {
      float gap=min(length(q.xz)-5.,length(q.xz-vec2(1.2,11.5))-1.);
      float wear=1.-smoothstep(-.1,1.65,gap);
      c*=1.-.23*wear;
      if(q.x< -11.7 && q.x> -18.5 && abs(q.z-7.)<1.75)
        c*=.43+.57*smoothstep(-16.,-11.7,q.x);
    }
  }
  // Worn limestone along the walking line of the two principal doors.
  if(id==16. && abs(N.y)>.92 && d<6. && abs(p.x)<1.75 &&
     ((p.z< -23.9 && p.z> -28.7) || (p.z>1. && p.z<8.))){
    float grain=noise(p.xz*vec2(19.,39.))-.5;
    float track=1.-smoothstep(.23,1.68,abs(p.x+.16*sin(p.z*2.))+.23*grain);
    float wear=track*(1.-smoothstep(4.,6.,d));
    float scuff=noise(p.xz*vec2(67.,12.)+grain)-.5;
    float pit=smoothstep(.24,.46,grain-.45*scuff);
    c*=1.+wear*(.072+.13*scuff+.064*grain-.088*pit);
    // The polished strip catches the sky at a shallow angle.
    float rim=1.-clamp(abs(normalize(eye-p).y),0.,1.);
    c+=wear*.115*rim*rim*(1.-pit);
  }
  if(!detailed || d>72.) return c;
  float fade=1.-smoothstep(22.,72.,d);
  if(id==1. || id==38.) {
    if(road>.97 || d>42.) return c;
    vec2 q=mat2(.8,-.6,.6,.8)*p.xz;
    float matting=noise(q*vec2(.87,1.72))-.5;
    float growth=noise(q*vec2(3.2,5.6)+matting)-.5;
    float blade=noise(q*vec2(65.,13.)+growth)-.5;
    float tufts=smoothstep(.15,.52,growth+.54*matting);
    float f=(1.-road)*(1.-smoothstep(19.,42.,d));
    return c+f*(vec3(.09,.14,.048)*matting+.105*growth+
      .195*blade*(1.-smoothstep(6.,19.,d))-vec3(.074,.084,.044)*tufts);
  }
  if(id==34.) {
    vec2 q=abs(N.y)>.58?p.xz:vec2(dot(p.xz,vec2(N.z,-N.x)),p.y);
    float spray=noise(q*vec2(6.,9.))-.5;
    vec2 leaf=q*vec2(32.,44.)+vec2(spray,noise(14.*q));
    vec2 xy=fract(leaf)-.5;
    float edge=smoothstep(.31,.56,length(xy));
    float crest=noise(floor(leaf)+.5)-.5;
    return c+fade*(vec3(.13,.165,.063)*spray+(1.-smoothstep(6.,23.,d))*
      (.17*crest-.095*edge+.042-.072*xy.y));
  }
  if(id==53. || id==42. || id==52.) {
    vec2 axis=abs(N.y)>.99?vec2(1.,0.):normalize(vec2(N.z,-N.x));
    vec2 q=vec2(dot(axis,p.xz),abs(N.y)>.99?p.z:p.y);
    float tuft=noise(q*vec2(4.9,1.62))-.5;
    float comb=noise(q*vec2(56.,4.7)+.49*tuft)-.5;
    float fibre=noise(q*vec2(171.,12.)+.39*comb)-.5;
    float fine=1.-smoothstep(7.,32.,d);
    if(id==53.) {
      float binding=fract(q.y*2.86+.17*tuft+.062*comb);
      return c*(1.+fade*(.22*tuft+.27*comb+.34*fine*fibre-.18*exp(-binding*11.)));
    }
    if(id==42.) {
      float row=floor(q.y*4.7);
      vec2 piece=vec2(q.x*6.1+.5*mod(row,2.),q.y*4.7);
      float end=fract(piece.y+.094*(noise(floor(piece)+.5)-.5));
      return c+fade*(.093*tuft+.118*comb+.126*fine*fibre-.084*exp(-end*9.));
    }
    if(d<6.){
      // Flaking paint follows the long fibres. Recesses expose a warmer
      // timber undercoat, with a narrow light edge facing the sun.
      float paint=max(smoothstep(-.02,.04,pigment.g-pigment.r),smoothstep(.64,.83,pigment.g));
      float worn=smoothstep(.23,.42,tuft-.56*comb+.34*fibre);
      float strip=noise(q*vec2(81.,5.)+.4*comb)-.5;
      float depth=1.-smoothstep(3.5,6.,d);
      c=mix(c,vec3(.48,.346,.222)+.13*strip,depth*paint*worn*.78);
      c*=1.+depth*(.14*strip+.11*light*dot(sun.xz,axis)*comb-.083*worn);
    }
    return c+fade*(.053*tuft+.078*comb+.095*fine*fibre);
  }
  if(id==56. || id==15. || id==2.) {
    // Thin waves in cylinder glass displace the reflected tree line.
    vec3 ray=reflect(normalize(p-eye),N);
    vec2 pane=vec2(dot(vec2(N.z,-N.x),p.xz),p.y);
    float streak=noise(pane*vec2(24.,2.1))-.5;
    float crown=noise(ray.xz*27.+.14*streak);
    float horizon=smoothstep(.016,.063,ray.y+.036*streak-.154*crown);
    float rim=pow(1.-clamp(dot(normalize(eye-p),N),0.,1.),3.);
    vec3 gleam=vec3(.092,.127,.154)*horizon*(.63+rim)-vec3(.051,.044,.056)*(1.-horizon);
    return c+fade*(gleam+.095*streak+.062*(crown-.5));
  }
  if(abs(N.y)>.62) return c;
  bool dressed=id==13. || id==16. || id==27.;
  bool laid=id==37. || id==51.;
  bool render=id==12. || id==26. || id==30. || id==44. || id==50.;
  if(!dressed && !laid && !render) return c;
  vec2 tangent=normalize(vec2(N.z,-N.x));
  vec2 face=vec2(dot(tangent,p.xz),p.y);
  float wash=noise(face*vec2(1.4,1.15))-.5;
  float run=noise(face*vec2(10.,.79)+wash*.29)-.5;
  float grain=noise(face*vec2(37.,52.)+.41*run)-.5;
  float fine=1.-smoothstep(6.,27.,d);
  vec2 lightDir=vec2(dot(sun.xz,tangent),sun.y);
  float rake=noise(face*vec2(37.,52.)+.41*run+.56*lightDir)-.5;
  float breakage=smoothstep(.27,.56,wash+.46*run+.29*grain);
  vec3 patina=vec3(.045,.072,.094)*wash+.066*run+
    fine*(.11*grain+.13*(grain-rake)*light);
  if(render) {
    float streak=smoothstep(.14,.48,run+.36*wash);
    patina-=vec3(.052,.046,.033)*streak;
    if(d<7. && (id==50. || id==30. || id==44.)){
      // Overlapping passes of the lime brush, interrupted by small
      // losses where the earlier coat shows through.
      float stroke=noise(face*vec2(34.,2.7)+.48*wash)-.5;
      float loss=smoothstep(.31,.52,wash-.3*stroke+.27*grain);
      patina+=(1.-smoothstep(4.,7.,d))*(.065*stroke-vec3(.095,.124,.159)*loss);
    }
    patina-=vec3(.12,.133,.121)*breakage*(id==12.?.53:1.);
    patina+=.055*fine*(noise(face*vec2(9.,43.)+.67*wash)-.5);
  } else {
    float beds=noise(face*vec2(2.1,14.)+.7*wash)-.5;
    patina+=vec3(.058,.074,.098)*beds-vec3(.107,.084,.059)*breakage;
    if(id==16.) patina*=.68;
  }
  if(craftLevel>1 && d<18.) {
    // Limestone contains pale broken inclusions. Sun grazes their
    // raised lip and the tiny void just beneath it.
    vec2 chisel=face*vec2(71.,88.)+.6*wash;
    float hollow=noise(chisel);
    float raised=noise(chisel+.83*lightDir);
    float ridge=smoothstep(.61,.93,raised)-smoothstep(.61,.93,hollow);
    patina+=(1.-smoothstep(4.,18.,d))*(.156*ridge*light-.055*smoothstep(.76,.94,hollow));
  }
  return c+fade*patina;
}
`;

// Reduced graphics keeps the survey and depth atlas with simpler finishes.
const cellarGLSL=`// Seehaus service basement. Work in the same east/south axes as the
// partitions, with no window light leaking through the hillside.
vec3 cellarLight(vec2 p,float height,vec3 N,vec3 base,float material) {
  vec2 xy=vec2(10.4-p.y,p.x);
  vec2 lamp;
  float south=-xy.y;
  bool wine=south>20.35;
  if(wine) lamp=vec2(xy.x<17.25?15.5:19.,-22.85);
  else if(xy.x<13.33) lamp=vec2(12.,south<14.?-10.:-18.);
  else if(south<9.46) lamp=xy.x<16.98?vec2(15.15,-7.28):vec2(18.9,-7.34);
  else if(south<14.72) lamp=xy.x<16.98?vec2(12.,-10.):vec2(18.9,-7.34);
  else lamp=vec2(15.15,-17.3);
  vec2 delta=lamp-xy;
  vec3 L=vec3(${Math.cos(house.angle)}*delta.y-${-Math.sin(house.angle)}*delta.x,2.16-height,-${-Math.sin(house.angle)}*delta.y-(${Math.cos(house.angle)})*delta.x);
  float d2=max(.02,dot(L,L));
  float direct=.53+.47*max(0.,dot(N,L)*inversesqrt(d2));
  float pool=1.54*direct/(1.+.31*d2);
  if(wine) {
    vec2 other=vec2(34.5-lamp.x,-22.85)-xy;
    pool+=.73/(1.+.39*(dot(other,other)+(height-2.16)*(height-2.16)));
  }
  float footing=.78+.22*smoothstep(0.,.32,height);
  vec3 light=vec3(.305,.265,.225)*(.95+.09*N.y)+vec3(1.,.735,.44)*pool;
  // The north stair borrows a little daylight at the open turn.
  float stair=smoothstep(16.8,17.6,xy.x)*(1.-smoothstep(1.7,2.55,abs(south-12.56)));
  light+=ambientTint*stair*(.19+.28*smoothstep(1.,2.95,height));
  vec3 lit=base*light*footing;
  if(material==217.) lit+=vec3(1.,.68,.24);
  if(material==18.) lit+=vec3(.16,.102,.04)*pool;
  return lit;
}
`;

const islandLight=`
vec3 islandGlow(float lamp,vec3 p,vec3 normal,vec3 base) {
  if(dusk<.04) return vec3(0.);
  float oil=smoothstep(.04,.72,dusk);
  if(lamp==122. || lamp==124.) {
    float wick=.97+.03*sin(clock*5.4+p.x*4.);
    return vec3(1.34,.78,.28)*oil*wick;
  }
  vec3 q=p-vec3(0.,1.75,489.47);
  if(abs(q.x)>5. || abs(q.z)>5.) return vec3(0.);
  vec3 a=q-vec3(1.53,0.,0.),b=q+vec3(1.53,0.,0.);
  float pool=1./(1.+1.3*dot(a,a))+1./(1.+1.3*dot(b,b));
  float wash=1.-smoothstep(2.45,4.3,p.y);
  float fire=0.;
  if(islandParty) {
    float grazing=.58+.42*abs(dot(normal.xz,vec2(.707,-.707)));
    fire=(.8+.035*sin(clock*4.))*grazing*exp(-.109*abs(p.y-2.));
  }
  vec3 glow=base*vec3(1.,.61,.255)*oil*(pool*wash+fire);
  if(p.y>2.1) {
    float side=max(0.,dot(normal,moonDisc.xyz));
    glow+=base*vec3(.31,.41,.59)*nightLight.z*(1.-front.x)*side;
    if(p.y>12.87) {
      bool gold=base.r>base.g;
      if(gold) glow+=base*(.48*nightLight.z*(1.-front.x)*side+.23*fire);
      if(flashTint.r>0.) glow+=base*burstLight(p,normal)*(gold?1.6:.56);
    }
  }
  return glow;
}
`;

export const lightFragment=leafMask+scene+'uniform vec4 moonDisc,nightLight; uniform vec4 sunBand;\n'+lakeMistGLSL+lightSpace+windowGlow+'\n#define RIVER_LIGHT\n'+currentGLSL+islandLight+`
in vec3 pos,n;
in vec4 pigment;
in vec2 pictureUV;
in float room;
out vec4 color;
uniform vec4 interior;
${handLight}
${roomSunGLSL}
${cellarGLSL}
uniform bool mirrored,openPalace,inRoof;
uniform highp sampler2DShadow shade;
uniform sampler2D lanes,walks,tracks,parcels,woodFloor,canopy,weather;
${wearGLSL}
${roadFinish}
${surfaceWeather}
#define LIGHT_MASONRY
${closeFinish}
uniform sampler2D paintings,feasts,stations,statuary;
void main(){
  if(mirrored) {
    if(reachCapture) {
      if(pigment.a==7. || pigment.a==251. || dot(reachPlane,vec4(pos,1.))<-.012) discard;
    } else if(pos.y<0.) discard;
  }
  // The inhabited roof has its own rafters, plaster and dormer reveals.
  if(inRoof && pos.y>${(palaceFloor+11.04).toFixed(2)} && abs(pos.x)<67.1 && pos.z> -78. && pos.z<3.6) discard;
  if(pigment.a==254.) {color=vec4(1.,.77+.09*sin(clock*11.+pos.y*34.),.29,1.);return;}
  ${palaceGlass}
  vec3 sprayInk=vec3(1.,0.,0.);
  if(room<-.5) sprayInk=sprayLight(pictureUV,abs(dot(n,normalize(eye-pos))));
  float foliage=sprayInk.x;
  if(interior.w==3.) {
    vec3 q=pos-interior.xyz;
    vec2 p=mat2(${Math.cos(house.angle)},${-Math.sin(house.angle)},-${-Math.sin(house.angle)},${Math.cos(house.angle)})*q.xz;
    if(q.y<-.02 && p.x< -5.25 && p.x> -25.5 && p.y<-.2 && p.y> -10.4) discard;
  }
  vec3 view=eye-pos;
  vec3 N=dot(n,view)>0.?n:-n;
  vec3 uv=shadowPosition(pos+N*.069)*.5+.5;
  float fade=smoothstep(.44,.499,max(abs(uv.x-.5),abs(uv.y-.5)));
  float shadow=mix(texture(shade,uv-vec3(0.,0.,.00022)),1.,fade);
  vec3 base=pigment.rgb;
  float t=round(pigment.a);
  float grit=noise(pos.xz*16.+pos.y*4.)-.5;
  float pools=0.,snow=0.,road=0.,woods=0.;
  if(t==1.) {
    vec2 local=pos.xz-vec2(12.,0.);
    vec2 atlas=pos.xz-vec2(-190.,172.);
    vec2 region=pos.xz/${2*valleyLimit}.+.5;
    vec4 field=texture(parcels,pos.xz/4800.+.5);
    base=mix(base,cropColour(field.rgb,pos.xz,length(view)),field.a);
    float forest=texture(woodFloor,region).r;
    woods=forest;
    base=mix(base,vec3(.26,.29,.12),forest);
    float central=1.-smoothstep(740.,798.,max(abs(atlas.x),abs(atlas.y)));
    ${hillTrack}
    vec2 lane=texture(lanes,atlas/1600.+.5).rg;
    float path=mix(texture(tracks,region).r,lane.r,central);
    path=max(path,hill);
    path=mix(path,texture(walks,local/216.+.5).r,1.-smoothstep(96.,107.,max(abs(local.x),abs(local.y))));
    float walk=(1.-smoothstep(2.2,2.6,abs(pos.x)+.18*grit))
               *step(289.09,pos.z)*step(pos.z,314.);
    path=max(path,walk);
    base*=mix(vec3(1.,.81,.67),vec3(1.),cycle.x);
    float wear=wearAt(pos.xz+vec2(grit,-grit)*.093);
    vec3 kind=roadTypes(lane,central,walk);
    vec3 gravel=roadColour(kind,forest,walk)-vec3(.118,.105,.088)*smoothstep(.27,.86,abs(wear))*(.84+.73*grit);
    gravel=parkPaving(gravel,lane,central,pos.xz,length(view));
    gravel=roadFinishAt(pos.xz,length(view),forest,wear,path,gravel,kind,central);
    if(courtEdge<30. && hill>.01)
      gravel=mix(gravel,vec3(.61,.537,.419)+.12*grit+.065*(noise(pos.xz*23.)-.5),.76*hill);
    base=turfDetail(base,pos.xz,length(view),(1.-forest)*(1.-field.a)*(1.-path));
    if(abs(eye.x-keepOrigin.x)<6. && abs(eye.z-keepOrigin.z)<6. && eye.y>keepOrigin.y+11.)
      base=towerCountry(base,pos,forest,field.a,length(view));
    base=mix(base,gravel,path);
    base*=1.-.26*central*texture(canopy,atlas/1600.+.5).r;
    base=bankEarth(base,pos,path,length(view));
    road=path;
    if(interior.w==0. && (pos.x< -408. || (pos.x>0. && pos.z< -58.)))
      pools=roadPools(pos,length(view),N.y,path,wear,grit);
    snow=1.-.65*path;
    if(cycle.w>0. && central>.99 && lane.r>.2)
      snow*=1.-.64*path*householdPath(lane);
  } else if(t==38.) {
    woods=regionalWoods(pos,pigment.rgb);
    if(pos.z< -3400. && pigment.b>.6) base=cropColour(pigment.rgb,pos.xz,length(view));
    base=turfDetail(base,pos.xz,length(view),1.);
    base*=mix(vec3(1.,.81,.67),vec3(1.),cycle.x);
    snow=1.;
  } else if(t>=50. && t<=55.) {
    vec2 q=vec2(dot(pos.xz,vec2(N.z,-N.x)),pos.y);
    base*=1.+.15*(noise(q*(t==53. || t==52.?vec2(42.,3.):vec2(4.,8.)))-.5);
    if(t==50.) base*=.83+.17*smoothstep(.08,.7,pos.y-pictureUV.x+.09*grit);
  } else if(t==60.) base=texture(paintings,pictureUV).rgb;
  else if(t==63.) base=texture(feasts,pictureUV).rgb;
  else if(t==64.) base=texture(stations,pictureUV).rgb;
  else if(t==65.) base=texture(statuary,pictureUV).rgb;
  else if(t>=70. && t<80.) {
    base=mix(base,vec3(.67,.34,.09),.81*cycle.z);
    if(room< -4.5) base=orchardColour(base,pictureUV,sprayInk.yz,ordinal);
  }
  else if(t==69. || t==34. || t==3.) snow=max(0.,N.y);
  else if(t==5. || t==35. || t==14. || t==28.) {snow=.4;road=1.;}
  else if(t==2. || t==15. || t==22. || t==56.) base=mix(base,vec3(.69,.8,.89),.38);
  else if(t==253.) base=stillWater(pigment.rgb,pos,view);
  else if(t==20. || t==21.) base+=.17*(noise(pos.xz*vec2(1.,5.)+clock*.5)-.5);
  if(t==69. && room<-.5) snow=.69*smoothstep(.67,1.24,foliage+.42*grit);
  if(t==5. || t==35. || t==28.) base+=flint(pos.xz,length(view));
  if(t==5. && room>118.5) base=regionalGravel(base,pictureUV.x,length(view),grit);
  if(t==248.) base=bankStone(base,pos,N);
  base=closeSurface(base,t,pos,N,length(view),road,shadow*max(0.,dot(sun,N)));
  float cover=0.,relief=0.;
  if(snow>0. && cycle.w>0.) {
    float drift=.72*noise(pos.xz*.21)+.28*(grit+.5);
    if(t==1.) {
      drift+=.48*road*(1.-road);
      snow+=.16*road*(1.-snow)*smoothstep(.06,.25,snowDepth);
      relief=snowRelief(drift,road);
    }
    cover=snow*settledSnow(cycle.w,drift,N.y);
  }
  if(interior.w==0.) {
    bool roof=roofMaterial(t);
    if(roof) cover=roofCover(pos,N,grit,t);
    if(weatherFx.y>0.) {
      base*=1.-masonryDamp(t,N,grit);
      float wet=weatherFx.y*(roof?(1.-cover)*abs(N.y):road);
      base*=1.-.34*wet;
      base+=vec3(.13,.16,.19)*wet*pow(1.-clamp(dot(N,normalize(view)),0.,1.),3.);
    }
  }
  vec3 crust=vec3(.88,.91,.93)+relief;
  bool garden=(cycle.w>0. || t==20.) && gardenSurface(t);
  if(garden && (t!=20. || frostShutdown || basinIce>.01 || ordinal<106. || ordinal>304.))
    cover=gardenCover(t,abs(n.y),grit,base,crust);
  base=mix(base*foliage,crust,cover)+.055*grit;
  float direct=max(0.,dot(N,sun))*shadow;
  if(interior.w==0. && (t==1. || t==38. || t==36. || road>0. || (garden && t==16. && round(pictureUV.y)!=-${gardenCap}.)))
    base=pressedSnow(base,pos.xz,cover);
  if(t==1. && interior.w==0.) base*=groundContact(pos.xz);
  vec3 finish=surfaceReflection(t,N,view,length(view),grit,direct);
  vec3 lit=base*((.68+.09*N.y)*ambientTint+beam*direct)+finish;
  if(t==7. || t==251.) lit=runningWater(pictureUV,pos,view,t==251.,shadow,0,N);
  if(dusk>.14 && abs(pos.x-keepOrigin.x)<3.38) lit=keepLamps(lit,base,pos,N);
  if(flashTint.r>0. && interior.w==0.) lit+=base*burstLight(pos,N);
  if(interior.w==0. && dusk>.04 && pos.z>393. && pos.z<495.)
    lit+=islandGlow(round(room),pos,N,base);
  if(pools>0.) lit=mix(lit,poolLight(pos,view,shadow),pools*.76);
  if(interior.w>0.) {
    vec3 q=pos-interior.xyz;
    vec2 localRoom=mat2(${Math.cos(house.angle)},${-Math.sin(house.angle)},-${-Math.sin(house.angle)},${Math.cos(house.angle)})*q.xz;
    bool house=interior.w==3. || interior.w==4.;
    if(interior.w==4. && q.y<-.02) lit=cellarLight(localRoom,q.y+2.95,N,base,t);
    else if(!house || (abs(localRoom.x)<25.55 && abs(localRoom.y)<10.55 && q.y<7.2)) {
      float pass=q.y<-.02?0.:transmitted(q,N,interior.w);
      lit=base*((.7+.11*N.y)*ambientTint+beam*pass+dusk*vec3(.12,.07,.032)*smoothstep(.0,.24,windowLights[58].r));
      if(t==41.) lit=base*(ambientTint*1.25+.04);
    }
  }
  float lamp=round(room);
  if(lamp==121.) lit+=vec3(1.,.63,.26)*smoothstep(.08,.64,dusk);
  else if(t==15. && palacePane(pos) && windowLights[0].r>0.) lit+=festalLight(lamp);
  else if(lamp>0.) lit+=windowLight(lamp);
  if(t==62.) lit+=vec3(1.,.72,.22);
  float mist=aerialMist(length(view),1.-exp(-.00066*length(view)*(1.+front.w*7.)-.00000125*dot(view,view)),front.w*7.);
  vec3 air=valleyAir(weatherAir(vec3(.72,.8,.85)*ambientTint,-view/max(.001,length(view)),length(view)),length(view));
  lit+=handGlow(pos,N,base);
  lit=icyPaving(lit,t,road,N,view,length(view),direct);
  color=vec4(lakeMist(mix(lit,woodlandAir(air,pos,length(view),woods),mist),-view),t==22.?.24:1.);
}`;

export const meshFragment=leafMask+frame+lakeMistGLSL+lightSpace+illumination+currentGLSL+villageFinish+islandLight+`
in vec3 pos,n;
in vec4 pigment;
in vec2 pictureUV;
uniform sampler2D paintings,feasts,stations,statuary;
uniform vec4 interior;
${handLight}
${roomSunGLSL}
${cellarGLSL}
uniform bool openPalace,inRoof;
uniform mat4 model;
in float room;
out vec4 color;
uniform highp sampler2DShadow shade;
uniform bool mirrored;
uniform sampler2D woodFloor,lanes,canopy,weather,walks,parcels,tracks;
${wearGLSL}
${roadFinish}
${surfaceWeather}
${closeFinish}
void main(){
  if(mirrored) {
    if(reachCapture) {
      if(pigment.a==7. || pigment.a==251. || dot(reachPlane,vec4(pos,1.))<-.012) discard;
    } else if(pos.y<0.) discard;
  }
  // The inhabited roof has its own rafters, plaster and dormer reveals.
  if(inRoof && pos.y>${(palaceFloor+11.04).toFixed(2)} && abs(pos.x)<67.1 && pos.z> -78. && pos.z<3.6) discard;
  if(pigment.a==254.) {color=vec4(1.,.77+.09*sin(clock*11.+pos.y*34.),.29,1.);return;}
  ${palaceGlass}
  vec3 sprayInk=vec3(1.,0.,0.);
  if(room<-.5) sprayInk=sprayLight(pictureUV,abs(dot(n,normalize(eye-pos))));
  float foliage=sprayInk.x;
  vec3 view=eye-pos;
  vec3 N=dot(n,view)>0.?n:-n;
  vec3 uv=shadowPosition(pos+N*.069)*.5+.5;
  float weight=1.-smoothstep(.44,.499,max(abs(uv.x-.5),abs(uv.y-.5)));
  float shadow=mix(1.,texture(shade,uv-vec3(0.,0.,.00022)),weight);
  // Suppress residual highlights and stone bounce at the changeover
  // between sunlight and moonlight, when neither illuminates the land.
  float strength=smoothstep(.0,.06,abs(solar.y))*(solar.y<0.?smoothstep(0.,.07,beam.b):1.);
  float direct=max(dot(N,sun),0.)*shadow*strength;
  float d=length(view);
  vec3 base=pigment.rgb;
  float type=round(pigment.a);
  float snow=cycle.w;
  float wetness=interior.w==0.?weatherFx.y:0.;
  float pools=0.,pathCover=0.,glassFilm=0.,cleared=0.;
  float tex=noise((pos.xz+pos.y*vec2(.37,.63))*13.)-.5;
  // Work in the Seehaus axes for the joint courses, paving and folded
  // roof sheets, and leave the actual world-space light direction intact.
  vec3 local=pos, normal=N;
  if(abs(pos.x)<67.1 && pos.z> -78. && pos.z<17.) local.y-=${palaceLift};
  const mat2 toLocal=mat2(${Math.cos(house.angle)},${-Math.sin(house.angle)},${Math.sin(house.angle)},${Math.cos(house.angle)});
  const vec2 hillOrigin=vec2(${house.x.toFixed(3)},${house.z.toFixed(3)});
  if(type>=26. && type<=29.) {
    local.xz=toLocal*(pos.xz-hillOrigin);
    local.y=pos.y-${house.floor}+22.;
    normal.xz=toLocal*N.xz;
    if(type!=26.) type=type==29.?11.:type-14.;
  }
  float woods=0.;
  if(type==1. || type==38.){ // lawns
    float blade=noise(pos.xz*1.7)-.5;
    float swath=noise(pos.xz*.12)-.5;
    base+=vec3(.13,.12,.06)*swath+.085*blade+.1*tex;
    vec2 site=pos.xz-vec2(12.,0.);
    float nearHouse=1.-smoothstep(96.,107.,max(abs(site.x),abs(site.y)));
    float grass=noise(pos.xz*vec2(87.,48.))-.5;
    float stripe=sin(pos.x*1.4+.075*blade+.13*swath);
    base+=nearHouse*(.136*grass+vec3(.026,.029,.012)*stripe);
    if(type==1.) {
      if(pos.z<292. || pos.x< -335.) {
        float waterline=-11.65*smoothstep(0.,224.,210.-pos.z)*smoothstep(425.,514.,-pos.x);
        float sand=(1.-smoothstep(.08,1.7,pos.y-waterline))*smoothstep(80.,132.,pos.z);
        base=mix(base,vec3(.60,.53,.355),sand);
      }
      // Only the shore apron continues as gravel to the pier.
      float path=abs(pos.x)-2.4-.115*blade;
      float walk=(1.-smoothstep(-.18,.27,path))*step(289.09,pos.z)*step(pos.z,314.);
      vec2 atlas=(pos.xz-vec2(-190.,172.))/1600.+.5;
      float edge=1.-smoothstep(739.,798.,max(abs(pos.x+190.),abs(pos.z-172.)));
      vec2 valley=pos.xz/4800.+.5;
      vec4 parcel=texture(parcels,valley);
      base=mix(base,cropColour(parcel.rgb,pos.xz,d)+.1*tex+.08*blade+.07*swath,parcel.a);
      // The hay meadows have the strongest green over red on plate II.
      // Reuse the filtered turf samples for shorter growth between clumps.
      float meadow=parcel.a*smoothstep(.065,.096,parcel.g-parcel.r)
                  *smoothstep(.44,.56,parcel.g)*(1.-smoothstep(22.,86.,d));
      float sward=smoothstep(-.26,.32,blade+.66*swath+.32*tex);
      base+=meadow*(.18*grass+.064*tex+vec3(.126,.082,.025)*(sward-.53));
      vec2 regional=pos.xz/${2*valleyLimit}.+.5;
      float forest=texture(woodFloor,regional).r;
      woods=forest;
      vec3 litter=mix(vec3(.32,.32,.15),vec3(.235,.267,.105),.5+swath);
      if(forest>.02 && d<57.) {
        float chips=noise(pos.xz*vec2(9.,17.)+.32*blade);
        float moss=smoothstep(.42,.68,noise(pos.xz*.78)+.26*grass+.16*tex);
        vec3 mulch=mix(vec3(.26,.205,.125),vec3(.46,.343,.196),smoothstep(.27,.8,chips));
        litter=mix(litter,mix(mulch,vec3(.26,.33,.126),moss*cycle.x),.8*(1.-smoothstep(27.,57.,d)));
      }
      base=mix(base,litter+.12*tex+.09*blade+.09*grass,forest);
      float track=smoothstep(.12,.86,texture(tracks,regional).r);
      vec2 drift=vec2(blade,swath)*.38+vec2(swath,tex)*.21;
      vec2 surface=texture(lanes,atlas+drift/1600.).rg;
      float drive=mix(track,surface.r,edge);
      if(snow>0. && edge>.99 && surface.r>.2) cleared=householdPath(surface);
      vec2 verge=vec2(tex,grass)*.065+vec2(swath,blade)*.036;
      drive=mix(drive,texture(walks,(site+verge)/216.+.5).r,nearHouse);
      vec2 canopyShift=sun.xz*(4./(1600.*max(.42,sun.y)));
      float cover=texture(canopy,atlas).r*edge;
      direct*=1.-texture(canopy,atlas+canopyShift).r*edge*(1.-weight)*(.14+.86*cycle.x);
      // Continuous ground colour at the base of trees. The shadow
      // follows the trunk even when the sun falls behind cloud.
      float rootShade=cover*(.46+.54*cycle.x)*(1.-parcel.a);
      base*=1.-rootShade*vec3(.172,.125,.089);
      if(craftLevel>0 && d<23. && max(forest,cover)>.08) {
        // The outline, stem and central rib share one stable seed.
        vec2 tile=mat2(.8,.6,-.6,.8)*pos.xz*5.6;
        float seed=noise(floor(tile)+.5);
        vec2 v=fract(tile)-.5;
        vec2 axis=vec2(cos(seed*26.),sin(seed*26.));
        float along=dot(v,axis),across=dot(v,vec2(-axis.y,axis.x));
        float rib=across+.041*sin(9.*along);
        float span=.132+.06*seed-.017*cos(46.*along);
        float leaf=length(vec2(along/.348,rib/span));
        float soften=.055+.021*d;
        float shape=1.-smoothstep(1.-soften,1.+soften,leaf);
        float twig=(1.-smoothstep(.004,.018+.002*d,abs(rib)))*(1.-smoothstep(.31,.39,abs(along)));
        float mass=smoothstep(.49,.72,seed+.18*blade)*max(forest,cover)*(1.-smoothstep(6.,23.,d));
        vec3 stain=mix(vec3(.31,.218,.116),vec3(.63,.355,.104),cycle.z)+.13*tex+.06*twig;
        base=mix(base,stain,mass*(shape*.81+.16*twig));
      }
      // Fallen leaves gather below the canopy before the first lasting snow.
      float fallen=max(cover,.67*forest)*cycle.z*smoothstep(.25,.72,grass+.51+.4*blade);
      base=mix(base,vec3(.65,.34,.105)+.16*tex,fallen);
      ${hillTrack}
      pathCover=max(max(walk,drive),smoothstep(.16,.83,hill+.085*blade));
      vec3 kind=roadTypes(surface,edge,walk);
      vec3 gravel=roadColour(kind,forest,walk)+swath*(.082+.085*kind.y+.064*forest);
      gravel=mix(gravel,vec3(.563,.449,.304)+.14*swath+.055*grass,hill);
      if(hill>.04 && d<62.) {
        float grit=noise(pos.xz*32.);
        float bed=noise(pos.xz*vec2(3.4,6.8));
        float worn=smoothstep(.31,.93,hill)*smoothstep(.22,.86,bed);
        vec3 shale=vec3(.53,.479,.388)+.16*swath+.082*grass+.057*tex;
        shale+=.1*worn+.135*(grit-.5)*(1.-smoothstep(10.,40.,d));
        shale-=wetness*(.106-.066*worn);
        if(courtEdge<30.) {
          float loose=smoothstep(.51,.82,grit+.28*(bed-.5));
          shale+=vec3(.048,.031,.016)+.074*loose-.082*(1.-hill);
        }
        gravel=mix(gravel,shale,hill*(1.-smoothstep(30.,62.,d)));
      }
      // On the carriage avenue the wheels run about 1.5 m apart.
      // Let the marks wander, thin out and collect water independently
      // of the turf, so the centre of the drive stays slightly raised.
      vec2 sheet=(pos.xz-vec2(${driveSheet[0]}.,${driveSheet[1]}.))/${driveSheet[2]}.;
      if(all(greaterThan(sheet,vec2(0.))) && all(lessThan(sheet,vec2(1.)))) {
        float lateral=5.*(1.-texture(canopy,sheet).g);
        float lane=(1.-smoothstep(3.4,4.9,lateral))*smoothstep(-467.,-460.,pos.x)
                  *(1.-smoothstep(-83.,-70.,pos.z)*smoothstep(-34.,-14.,pos.x));
        if(lane>0.) {
          float scatter=blade*.29+tex*.17+swath*.32;
          float tyre=abs(lateral-.76-scatter*.41-.15*swath);
          float wear=(1.-smoothstep(.044,.27,tyre))*(.57+.69*swath+.32*blade+.21*tex);
          float shoulder=smoothstep(1.9,3.15,lateral+scatter);
          float damp=wetness*(.32+.53*wear+.31*shoulder);
          float grit=noise(pos.xz*55.)-.5;
          float sod=smoothstep(2.64,3.33,lateral+scatter);
          base+=lane*sod*(.17*grass+.10*grit-.05-.12*swath);
          gravel-=lane*vec3(.09,.075,.068)*sod*(.69+.48*blade);
          gravel+=lane*(vec3(.016,.012,.007)+.135*grit+.067*swath
             -vec3(.126,.133,.122)*wear-vec3(.11,.127,.14)*shoulder-.17*damp);
          // The old road mask still opens the mouths of all side walks.
          float vergeCover=1.-smoothstep(2.78,3.14,lateral+scatter);
          pathCover=mix(pathCover,max(vergeCover,smoothstep(.64,.96,drive)),lane);
          float leaf=cycle.z*smoothstep(2.,3.1,lateral)*smoothstep(.54,.97,grass+.39*blade+.5);
          gravel=mix(gravel,vec3(.61,.345,.117)+.18*tex,lane*leaf);
        }
      }
      // In the village the metalled crown gives way to earth. Puddles
      // collect first in the wheel marks and on the broken shoulders.
      float wear=0.;
      if(pos.x< -408. || (pos.x>0. && pos.z< -58.)) {
        wear=wearAt(pos.xz+verge+vec2(blade,swath)*.086);
        if(interior.w==0.) pools=roadPools(pos,d,N.y,pathCover,wear,tex);
        float shoulder=4.*drive*(1.-drive);
        float rut=smoothstep(.12,.95,wear+.19*blade+.16*tex);
        rut*=.13+.87*smoothstep(-.27,.23,swath+.48*blade+.84*(noise(pos.xz*.46)-.5));
        float foot=smoothstep(.07,.82,-wear+.2*blade);
        float mud=clamp((.56+swath+.43*blade+.22*tex+.47*wetness)*shoulder,0.,1.);
        float damp=wetness*.54+cycle.w*.22;
        float lip=smoothstep(.18,.55,wear)*(1.-rut);
        float stain=rut*(.108+.11*swath+.085*blade+.14*damp)+.13*foot;
        gravel+=vec3(.036*lip)-vec3(1.,1.08,1.07)*stain;
        gravel=mix(gravel,vec3(.43,.343,.233)+.08*swath-.23*damp,mud*.83);
        pathCover=clamp(pathCover+.21*mud+.085*shoulder*blade,0.,1.);
      }
      gravel=parkPaving(gravel,surface,edge,pos.xz,d);
      // Continuous buff gravel over the darker carriage course. Share the
      // existing grain and coverage, without another texture or draw pass.
      if(walk>0.) {
        vec3 rolled=vec3(.757,.663,.503);
        gravel=mix(gravel,rolled+.042*swath,walk);
      }
      gravel=roadFinishAt(pos.xz,d,forest,abs(wear),pathCover,gravel,kind,edge);
      float turf=(1.-forest)*(1.-parcel.a+.85*meadow)*(1.-pathCover);
      base=turfDetail(base,pos.xz,d,turf);
      if(abs(eye.x-keepOrigin.x)<6. && abs(eye.z-keepOrigin.z)<6. && eye.y>keepOrigin.y+11.)
        base=towerCountry(base,pos,forest,parcel.a,d);
      // The gravel and turf share a thin worn margin, darkest where
      // the wheel track drains. Retain both crowns and path widths.
      float seam=4.*pathCover*(1.-pathCover)*(1.-smoothstep(18.,76.,d));
      float disturbed=seam*(1.-.62*walk)*clamp(.53+.57*blade+.6*tex+.33*wetness,0.,1.);
      base=mix(base,vec3(.391,.311,.189)+.118*swath-.088*wetness,.54*disturbed);
      gravel-=disturbed*vec3(.091,.11,.12);
      base=mix(base,gravel+.112*tex+.068*blade+nearHouse*(.17*grass-.27*drive*(1.-drive)),pathCover);
    }
    if(type==38.) {
      woods=regionalWoods(pos,pigment.rgb);
      if(pos.z< -3400. && pigment.b>.6) base=cropColour(pigment.rgb,pos.xz,d);
      base=turfDetail(base,pos.xz,d,1.);
    }
    vec3 meadow=mix(base,base*vec3(.94,1.09,1.03),cycle.y);
    meadow=mix(meadow,base*vec3(1.12,.91,.81),cycle.z);
    meadow=mix(vec3(.475,.407,.283)+.17*swath+.12*blade+.08*tex,meadow,.19+.81*cycle.x);
    base=mix(meadow,base,pathCover);
    if(type==1.) base=bankEarth(base,pos,pathCover,d);
  }else if(type==248.){
    if(pos.y>22. && pos.x>270.) {
      // Oblique beds continue round broken faces. Suppress fine grain at distance.
      vec2 q=pos.xz+pos.y*vec2(.59,-.73);
      float bed=pos.y+.108*pos.x-.069*pos.z;
      float wash=noise(q*2.73);
      float split=noise(vec2(dot(q,vec2(.81,.58))*1.74,bed*19.+.67*wash));
      float seam=smoothstep(.67,.91,split);
      float moss=smoothstep(.52,.85,wash+.23*tex+.09*N.y);
      base*=.88+.21*split-.21*seam;
      base=mix(base,vec3(.315,.349,.194)+.084*tex,.61*moss);
      if(craftLevel>0 && d<32.) {
        float grains=noise(q*88.);
        float vein=smoothstep(.78,.94,noise(vec2(q.y*7.,bed*56.+wash)));
        base+=(.14*(grains-.5)+.12*vein-.13*smoothstep(.76,.97,grains))*(1.-smoothstep(8.,32.,d));
      }
      base*=1.-wetness*(.142+.14*seam);
      base=mix(base,vec3(.846,.877,.905)+.052*tex,snow*smoothstep(.23,.87,N.y+.3*(wash-.5)));
    } else base=bankStone(base,pos,N);
    float sheen=pow(max(0.,dot(reflect(-sun,N),normalize(view))),23.);
    base+=.32*sheen*shadow*(1.-smoothstep(.015,.21,pos.y));
  }else if(type==247.){
    base+=.06*tex+.09*(noise(pos.xz*41.)-.5);
    base+=.086*pow(1.-clamp(normalize(view).y,0.,1.),3.);
  }else if(type==60. || type==63. || type==64. || type==65.){ // Gesso and pigments, with the gold ground catching light
    base=(type==60.?texture(paintings,pictureUV):type==63.?texture(feasts,pictureUV):
          type==64.?texture(stations,pictureUV):texture(statuary,pictureUV)).rgb*1.16;
    base+=vec3(.09,.06,.02)*smoothstep(.46,.83,base.g);
  }else if(type==67.){ // Cool grey veining continuous over the marble seat and edges
    vec2 p=vec2(pos.x+.63*pos.z,pos.z*.78-pos.y)*2.3;
    float strand=sin(p.x*2.9+p.y+2.7*noise(p)+.58*noise(p*4.2)+.15*tex);
    float vein=1.-smoothstep(.018,.14,abs(strand));
    base+=.044*tex+.045*(noise(p*1.6)-.5);
    base-=vec3(.175,.14,.1)*vein*(.32+.8*noise(p*.75));
  }else if(type==216.){ // Seehaus woven covers and household linen
    vec2 axis=toLocal*normal.xz;
    vec2 at=toLocal*(pos.xz-hillOrigin);
    vec2 fabric=abs(N.y)>.7?at:vec2(abs(axis.x)>.7?at.y:at.x,pos.y);
    base*=1.+.082*(noise(fabric*vec2(104.,19.))-.5)+.061*tex;
    if(craftLevel>0 && d<9.) {
      vec2 thread=fabric*vec2(207.,163.);
      vec2 px=fwidth(thread);
      float focus=1.-smoothstep(.25,.82,max(px.x,px.y));
      base*=1.+.143*focus*cos(3.14159*thread.x)*cos(3.14159*thread.y);
      if(craftLevel>1) base+=.074*focus*(noise(fabric*339.)-.5);
    }
  }else if(type==61.){ // Interior timber, grain running along the boards
    vec2 q=abs(N.y)>.7?pos.xz:vec2(pos.y,abs(N.x)>.7?pos.z:pos.x);
    if(interior.w>=3.) {
      vec2 at=toLocal*(pos.xz-hillOrigin),axis=toLocal*N.xz;
      q=abs(N.y)>.7?at:vec2(pos.y,abs(axis.x)>.7?at.y:at.x);
      if(craftLevel>0 && d<8.) q.x+=.011*(noise(q*vec2(11.,1.4))-.5);
    }
    float fibre=noise(q*vec2(123.,3.5)+.07*tex)-.5;
    float wave=noise(q*vec2(9.,1.1))-.5;
    base+=vec3(1.,.74,.45)*(.14*fibre+.11*wave+.044*tex);
  }else if(type==40.){ // Diagonal flags and inlaid bands along the nave
    vec2 q=pos.xz-vec2(${churchX},${churchZ});
    vec2 tile=vec2(q.x+q.y,q.x-q.y)/.78;
    vec2 edge=abs(fract(tile)-.5);
    float joint=smoothstep(.46,.495,max(edge.x,edge.y));
    float check=mod(floor(tile.x)+floor(tile.y),2.);
    base=mix(base,vec3(.46,.436,.413),check)+.052*tex+.06*(noise(floor(tile))-.5);
    float border=abs(abs(q.x)-1.07);
    if(border<.13) base=border<.085?vec3(.53,.29,.22):vec3(.23,.21,.18);
    base*=1.-.25*joint;
    // Diffuse light cast across the pavement by the five bays.
    float band=abs(fract((q.y-9.49+.31*q.x)/4.92+.5)-.5);
    base+=.115*(1.-smoothstep(.06,.39,band))*(1.-smoothstep(10.,14.,abs(q.y)));
  }else if(type==41. && interior.w>=9.) {
    float sky=smoothstep(.91,1.78,pos.y-interior.y+.115*tex);
    base=mix(vec3(.62,.66,.48),vec3(.91,.93,.95),sky)+.046*tex;
  }else if(type==41.){ // Pale, leaded panes seen from within
    vec2 pane=vec2(pos.z+pos.y,pos.z-pos.y)*2.1;
    vec2 line=abs(fract(pane)-.5);
    float lead=smoothstep(.458,.497,max(line.x,line.y));
    base=vec3(.96,.935,.82)+.09*noise(floor(pane))-.23*lead;
    direct=.64*strength;
  }else if(type==42.){ // Staggered split shingles
    float across=abs(N.x)>abs(N.z)?pos.z:pos.x;
    float row=pos.y*4.7;
    vec2 shingle=vec2(across*6.1+.5*mod(floor(row),2.),row);
    float fade=1.-smoothstep(.09,.57,fwidth(row));
    float split=smoothstep(.426,.494,abs(fract(shingle.x)-.5));
    base+=fade*(.115*(noise(floor(shingle))-.5)-.095*split-.118*exp(-fract(row)*13.))+.035*tex;
  }else if(type==56.){ // Small panes of uneven cylinder glass
    vec3 ray=reflect(-normalize(view),N);
    vec2 q=vec2(dot(pos.xz,vec2(N.z,-N.x)),pos.y);
    float wave=.025*(noise(q*vec2(12.,2.))-.5)+.019*tex;
    float rim=pow(1.-clamp(dot(normalize(view),N),0.,1.),3.);
    float grove=noise(ray.xz*14.+wave);
    float sky=smoothstep(.01,.18,ray.y+wave-.23*grove);
    vec3 horizon=mix(vec3(.165,.204,.149)+.085*grove,vec3(.63,.73,.79),sky);
    base=mix(base,horizon,.49+.36*rim)+.42*wave;
    direct*=.21;
  }else if(type==2.){ // glass
    float sky=reflect(-normalize(view),N).y;
    base+=vec3(.22,.245,.24)*smoothstep(-.15,.52,sky);
    direct*=.35;
  }else if(type==3. || type==69. || (type>=70. && type<80.) || type==90. || type==93.){
    if(type>=70. && type<80.) {
      float variety=fract((type-70.)*.618034);
      float value=.55+1.22*base.g;
      vec3 fresh=mix(vec3(.38,.61,.14),vec3(.66,.76,.245),variety);
      vec3 autumn=mix(vec3(.63,.198,.056),vec3(.94,.66,.14),variety);
      base=mix(base,fresh*value,.75*cycle.y);
      base=mix(base,autumn*value,smoothstep(.26*variety,.69+.31*variety,cycle.z));
      if(room< -4.5) base=orchardColour(base,pictureUV,sprayInk.yz,ordinal);
    }else if(type==3.) {
      base=mix(vec3(.39,.30,.176)+base*.24,base,.16+.84*cycle.x);
      base*=vec3(1.+.29*cycle.z,1.+.1*cycle.y-.15*cycle.z,1.);
    }
    if(room<-.5) {
      // Cool the shaded layers and warm the translucent outer leaves.
      float rim=pow(max(0.,dot(-normalize(view),sun)),3.)*strength*shadow;
      base*=foliage*(vec3(.926,.97,1.)+vec3(.15,.064,-.045)*(foliage-.55));
      base+=vec3(.093,.107,.024)*rim*smoothstep(.82,1.34,foliage);
      if(craftLevel>0 && d<26.) {
        float backlight=smoothstep(.05,.87,-dot(sun,N));
        float veins=noise(pictureUV*vec2(39.,8.))-.5;
        float transmittance=backlight*shadow*strength*(1.-smoothstep(9.,26.,d));
        base+=vec3(.145,.182,.038)*transmittance*(.55+.47*foliage+.28*veins)*cycle.x;
      }
      // Light scattered through thin leaves softens the plane of a spray.
      direct=.16*strength+.42*direct+.42*shadow*strength;
    }
    direct=(.28+.72*direct)*(.6+.4*shadow);
    if(detailed && type==93. && d<24.) {
      float wax=pow(max(0.,dot(reflect(-sun,N),normalize(view))),24.);
      base+=vec3(.15,.17,.13)*wax*strength*shadow*(1.-smoothstep(6.,24.,d));
    }
    base+=tex*.052;
    if((pos.x> -474. && pos.x<20. && pos.z< -24. && pos.z> -268. && type>=70.) ||
       max(abs(pos.x),abs(pos.z))>${clearCentre}. || abs(pos.x)<110. && pos.z> -84. && pos.z<90.) {
      // A coarser leaf in the tree canopy than on the clipped borders.
      vec2 uvLeaf=abs(N.y)>.57?pos.xz:(abs(N.x)>abs(N.z)?pos.zy:pos.xy);
      float leaves=noise(uvLeaf*(pos.y>25.?13.:42.))-.5;
      base+=vec3(.194,.22,.112)*leaves+.096*(noise(uvLeaf*3.)-.5);
      if(type>=70. && abs(pos.x)<52. && pos.z> -118.5 && pos.z< -23. && d<55.) {
        // Mottled light through clusters of leaves on the court limes.
        float spray=noise(uvLeaf*5.8+vec2(.68*leaves,.64*tex));
        float fleck=smoothstep(.51,.83,spray+.46*leaves)-.33;
        float fade=1.-smoothstep(32.,55.,d);
        base*=1.+fade*(.54*fleck+.32*leaves);
        direct=mix(direct,.45+.36*direct,.37*fade);
      }
    }
  }else if(type==4.){ // lead seams
    float t=abs(N.z)>abs(N.x)?pos.x:pos.z;
    float line=(1.-smoothstep(.015,.055,abs(fract(t*1.6)-.5)))*(1.-smoothstep(.12,.45,fwidth(t)));
    base+=.075*line*(1.-smoothstep(45.,145.,d))+.045*tex;
  }else if(type==5. || type==35.){ // gravel
    // Fine flint and a warmer, compacted bed. Mipmaps soften the grit
    // before individual stones become smaller than a pixel.
    float grit=noise(pos.xz*93.);
    float stone=smoothstep(.64,.92,grit)-smoothstep(.64,.92,1.-grit);
    base+=.079*tex+.061*(noise(pos.xz*2.)-.5)+.094*stone+.86*flint(pos.xz,d);
    if(type==5. && room>118.5) base=regionalGravel(base,pictureUV.x,d,tex);
    if(type==35. && abs(pos.x)<46. && pos.z> -118.5 && pos.z< -25.) {
      // The wheel lines follow the camber and converge on the apron.
      vec2 q=vec2(pos.x,pos.z+${(-courtOval.z).toFixed(2)});
      float offset=(length(q/vec2(${courtOval.rx.toFixed(2)},${courtOval.rz.toFixed(2)}))-1.)*31.5;
      float line=abs(abs(offset+.16*tex+.073*sin(q.x+q.y))-.82);
      float tracks=1.-smoothstep(.045,.24,line);
      float gritEdge=smoothstep(1.8,2.56,abs(offset));
      base-=vec3(.067,.062,.054)*tracks*(.75+.33*stone);
      base+=gritEdge*(.16*stone+.064*tex-.024);
    }
  }else if(type==253.){
    base=stillWater(pigment.rgb,pos,view);
    direct*=.69;
  }else if(type==22.){ // Glazing of the Seehaus, orangery and forcing houses
    vec3 ray=-normalize(view);
    vec3 reflected=reflect(ray,N);
    // Slight waviness in the panes breaks up the reflected skyline.
    vec2 q=pos.xz+pos.y*vec2(.31,.67);
    reflected.y+=.022*(noise(q*2.)-.5)+.009*tex;
    // Rolled panes in the winter gardens. The colour of each sheet
    // seeds a small difference in the angle of its reflected skyline.
    if(pos.x> -63. && pos.x< -45. && pos.z>17. && pos.z<82. && d<58.) {
      float nearPane=1.-smoothstep(22.,58.,d);
      float seed=fract(pigment.g*167.3);
      vec2 uv=abs(N.y)>.45?pos.xz:vec2(abs(N.x)>.5?pos.z:pos.x,pos.y);
      float ripple=noise(uv*vec2(13.,1.6)+seed*17.);
      reflected.y+=nearPane*(.043*(seed-.5)+.032*(ripple-.5));
      reflected.x+=nearPane*.015*(ripple-.5);
      float chill=clamp(.11+.49*rime+.31*front.y+.23*front.z,0.,1.);
      float lower=1.-smoothstep(21.58,23.47,pos.y);
      float run=noise(uv*vec2(71.,3.5)+ripple*.59);
      glassFilm=nearPane*chill*(.27*lower+.058+.11*smoothstep(.63,.88,run));
      if(detailed && d<16.) {
        float drops=noise(uv*vec2(143.,102.)+seed);
        glassFilm+=.19*chill*smoothstep(.71,.91,drops)*(1.-smoothstep(9.,16.,d));
      }
      base=mix(base,vec3(.79,.855,.815),glassFilm);
    }
    float edge=1.-min(1.,abs(dot(N,ray)));
    float sky=smoothstep(-.12,.14,reflected.y);
    vec3 landscape=mix(vec3(.25,.36,.30),atmosphere(reflected),sky);
    base=mix(base,landscape,.32+.32*edge*edge)+.08*sky;
    direct*=.31;
  }else if(type==20. && (frostShutdown || ordinal<106. || ordinal>304.)){
    base=mix(vec3(.36,.42,.419),vec3(.79,.859,.87),snow)+.07*tex;
  }else if(type==20. && abs(pos.x)>150.){
    base+=.045*(noise(pos.xz*7.+clock*.7)-.5);
  }else if(type==20. && abs(abs(pos.x)-${sideX}.)<3. && min(abs(pos.z-${stagZ}.),min(abs(pos.z-${flowerZ}.),abs(pos.z-${lowerZ.toFixed(1)})))<3.){
    float centreZ=pos.z<96.?${stagZ}.:(pos.z<149.?${flowerZ}.:${lowerZ.toFixed(1)});
    float r=length(vec2(abs(pos.x)-${sideX}.,pos.z-centreZ));
    base+=.035*noise(pos.xz*9.+clock*.7)+.055*sin(r*21.-clock*6.)/(1.+r);
  }else if(type==20.){ // Parterre basin and tazza
    vec2 p=(pos.xz-vec2(0.,${stagZ}.))/${stagScale};
    float r=length(p);
    // Fold the pool into sectors centred on each jet's point of impact.
    // The lower pool continues underneath the overhanging tazza.
    bool upperPool=pos.y>26.41+1.5*${stagScale};
    float sector=upperPool?1.04719755:.52359878;
    float phase=upperPool?.26179939:0.;
    float angle=floor((atan(p.y,p.x)-phase)/sector+.5)*sector+phase;
    vec2 delta=p-vec2(cos(angle),sin(angle))*(upperPool?1.034:3.06);
    // Between the narrow jets, six wider spillways break on the inner pool.
    if(!upperPool && r<2.45) {
      float a=floor((atan(p.y,p.x)-.78539816)/1.04719755+.5)*1.04719755+.78539816;
      vec2 axis=vec2(cos(a),sin(a));
      delta=p-1.87*axis;
      vec2 tangent=vec2(-axis.y,axis.x);
      delta-=tangent*clamp(dot(delta,tangent),-.226,.226);
    }
    float w=length(delta);
    float grainA=noise(p*vec2(6.,11.)+clock*vec2(.34,1.5))-.5;
    float grainB=noise(p*vec2(16.,8.)-clock*vec2(1.,.85))-.5;
    float wave=sin(w*39.-clock*8.+grainA*2.)*(1.-smoothstep(.1,.88,w));
    vec2 slope=.19*vec2(grainA,grainB)+.12*wave*delta/max(w,.01);
    vec3 reflection=reflect(-normalize(view),normalize(vec3(slope.x,1.,slope.y)));
    float sunspot=pow(max(dot(reflection,sun),0.),90.);
    base=mix(base,vec3(.79,.86,.91),.09+.39*pow(1.-abs(view.y/d),3.));
    // Reflection of the bowl underside and the inner face of the coping.
    vec2 atBowl=p+reflection.xz*1.12/max(.075,reflection.y);
    float bowl=(1.-smoothstep(.91,1.27,length(atBowl)))*step(1.2,r);
    base=mix(base,vec3(.287,.318,.269),.61*bowl);
    float coping=smoothstep(3.76,3.95,length(p+reflection.xz*.14/max(.075,reflection.y)));
    base=mix(base,vec3(.59,.555,.47),.51*coping);
    base*=.77+.23*smoothstep(.81,1.56,r)*(1.-smoothstep(3.63,3.9,r));
    base+=.068*wave+.073*grainB+.65*sunspot*strength;
    base+=vec3(.36,.32,.28)*(1.-smoothstep(.07,.23,w+.1*grainB));
    direct*=.72;
  }else if(type==21.){ // Moving glints follow the falling water
    float travel=length((pos.xz-vec2(0.,${stagZ}.))/${stagScale})-.34*pos.y;
    float sparkle=pow(max(0.,dot(reflect(-normalize(view),N),sun)),35.);
    base+=.47*sparkle*strength+.084*(1.-abs(dot(N,normalize(view))));
    float fleck=noise(vec2(travel*29.-clock*31.,pos.x*8.));
    float glint=smoothstep(.7,.93,fleck);
    base+=.24*(fleck-.45)+.26*glint;
    if(length((pos.xz-vec2(0.,${stagZ}.))/${stagScale})<2.12) {
      float streak=noise(pos.xz*32.+clock*vec2(1.,.35));
      base+=.26*(streak-.53);
    }
    direct=.66+.26*direct;
  }else if(type>=23. && type<=25.){ // Deck planks, longitudinal boards and piles
    vec2 grain=type==23.?vec2(pos.z+pos.y,pos.x):
               type==24.?vec2(pos.x+pos.y,pos.z):vec2(pos.x+pos.z,pos.y);
    if(interior.w==4.) {
      vec2 uv=toLocal*(pos.xz-hillOrigin);
      grain=type==23.?vec2(uv.y+pos.y,uv.x):type==24.?vec2(uv.x+pos.y,uv.y):vec2(uv.x+uv.y,pos.y);
    }
    if(model[3].w>0.) grain=pictureUV;
    float wave=noise(grain*vec2(4.6,.8))-.5;
    grain.x+=.024*wave+.004*sin(grain.y*3.7+grain.x*15.);
    float streak=noise(grain*vec2(36.,1.7))-.5;
    float fibre=noise(grain*vec2(164.,6.3))-.5;
    float wet=1.-smoothstep(.06,.44,pos.y+.08*streak);
    base+=vec3(1.,.87,.71)*(.12*wave+.157*streak+.115*fibre)+.041*tex;
    base*=1.-wet*vec3(.43,.33,.39);
    base+=vec3(.052,.059,.065)*pow(1.-clamp(dot(N,normalize(view)),0.,1.),3.);
  }else if(type==26.){ // Limewash on the Seehaus
    float y=local.y-22.;
    vec2 uv=vec2(abs(normal.z)>.7?local.x:local.z,y);
    float rain=noise(uv*vec2(7.,.48))-.5;
    base+=.063*(noise(uv*.85)-.5)+.074*(noise(uv*34.)-.5)+.055*tex+.037*rain;
    float soffit=min(abs(y-4.09),abs(y-6.88));
    // Rain accumulates beneath sills and in the lee of the pipes.
    float drip=noise(uv*vec2(33.,1.22)+.13*rain);
    float joint=abs(fract((uv.x+.47*floor((y-.2)/.34))/1.05)-.5);
    float line=(1.-smoothstep(.002,.012+fwidth(uv.x),joint))*(1.-smoothstep(.01,.06,fwidth(uv.x)));
    float apron=1.-smoothstep(.07,.7,y+.12*rain);
    float wash=exp(-3.1*abs(y-.61))+exp(-4.1*abs(y-4.65));
    base+=.061*(noise(uv*2.1)-.5)+.047*(noise(uv*103.)-.5);
    base*=1.-.16*apron-.107*wash*drip-.085*line*step(.2,y)*step(y,3.81);
    base*=1.-(.16+.11*rain)*exp(-5.*soffit)-wetness*(.09*apron+.11*wash*drip);
  }else if(type==11.){ // Folded zinc, with a light and a dark arris on each seam
    float u=abs(normal.z)>abs(normal.x)?local.x:local.z;
    float v=local.y+dot(local.xz,abs(normal.xz))*.27;
    float sheet=u/.59, edge=fract(sheet)-.5;
    float px=clamp(fwidth(sheet),.006,.36);
    float relief=1.-smoothstep(.18,.36,px);
    vec2 uv=vec2(u,v);
    float grain=noise(uv*vec2(4.8,.48))-.5;
    float tarnish=noise(uv*vec2(8.1,3.6)+tex*.3);
    float rain=noise(uv*vec2(65.,4.3))-.5;
    base+=vec3(.036,.051,.047)*smoothstep(.53,.86,tarnish)+.067*rain;
    float patina=noise(vec2(floor(sheet+.5)+.5,v*.43))-.5;
    float seam=(1.-smoothstep(.018,.042+px,abs(edge)))*relief;
    float fold=(1.-smoothstep(.01,.035+px,abs(edge+.062)))*relief;
    base+=.059*tex+.049*grain+.05*patina+.11*seam-.165*fold;
    if(detailed && d<103.) {
      float run=fract((local.y+.57*mod(floor(sheet),2.))/1.47);
      float joint=.084*smoothstep(.96,1.,run)-.137*exp(-run*73.);
      float scuff=noise(uv*vec2(21.,2.7)+grain*.31)-.5;
      float flash=pow(max(0.,dot(reflect(-normalize(view),N),sun)),23.)*shadow*strength;
      base+=(1.-smoothstep(47.,103.,d))*(relief*joint+.085*scuff+
        vec3(.083,.125,.127)*patina+flash*(.13+.09*tarnish)-.092*wetness);
    }
    // Runoff leaves a darker crease on the downhill side of the fold.
    base-=wetness*(.09*fold+.04*seam+.025*(1.-tarnish));
    if(craftLevel>1 && d<65.) {
      float drain=noise(uv*vec2(19.,.75)+vec2(patina,.15*rain));
      vec3 reflectedSky=mix(vec3(.097,.139,.166),vec3(.158,.165,.175),front.x);
      float steep=smoothstep(.12,.65,reflect(-normalize(view),N).y);
      base+=(1.-smoothstep(24.,65.,d))*(reflectedSky*steep*wetness*(.27+.5*drain)-.053*drain*seam);
    }
    base+=vec3(.042,.052,.056)*pow(1.-clamp(dot(normalize(view),N),0.,1.),3.);
  }else if(type==12.){ // Limewash, struck courses and weather beneath the cornices
    float y=local.y-22., u=abs(N.z)>abs(N.x)?pos.x:pos.z;
    vec2 uv=vec2(u,y);
    // Ochre varies between batches of limewash. Follow the float with
    // shorter marks and keep its sandy tooth finer than the pigment.
    float bloom=noise(uv*.65+tex*.13)-.5;
    float run=noise(uv*vec2(8.3,.48)+.25*bloom)-.5;
    float sand=noise(uv*103.)-.5;
    float skim=noise(uv*vec2(6.,27.)+vec2(.34*tex,1.3*bloom))-.5;
    float chalk=noise(uv*3.3+vec2(.23*skim,.32*bloom))-.5;
    base+=vec3(.023,.005,-.022)+vec3(.044,.068,.094)*bloom;
    base+=.068*sand+.066*skim+.046*chalk+.043*run;
    if(detailed && d<60.) {
      float rub=noise(uv*vec2(2.1,7.5)+.14*skim)-.5;
      float under=exp(-4.*max(0.,11.71-y))+.71*exp(-5.*abs(y-5.32));
      float chalking=smoothstep(.26,.53,rub+.43*bloom+.27*run);
      base+=(1.-smoothstep(22.,60.,d))*(vec3(.073,.091,.118)*rub-
        vec3(.05,.069,.077)*chalking-.155*under*(1.+.48*run));
    }
    float sheltered=0.;
    // Same six elevation strips as palaceWeather.js. Omit the narrow
    // returns of the central projection, which have no windows.
    bool side=abs(N.x)>.8;
    if(!side || abs(pos.x)>47.) {
      float row=side?(abs(pos.x)>55.?2.:4.)+step(0.,pos.x):step(0.,N.z);
      vec2 lookup=vec2(.5+(side?pos.z+22.:pos.x)/128.,(row+y/14.)/6.);
      sheltered=texture(weather,lookup).r;
      base*=1.-sheltered*(1.-.32*direct+.31*run);
    }
    // Sill runoff deposits dirt in long narrow streaks. The broad
    // weather mask keeps it below the actual projecting stonework.
    float deposit=sheltered*smoothstep(-.16,.43,run+.3*chalk);
    base-=deposit*vec3(.079,.086,.089)*(.67+.65*wetness);
    if(craftLevel>1 && d<35.) {
      float trail=noise(uv*vec2(43.,.82)+vec2(.41*run,.26*skim));
      float drips=smoothstep(.52,.9,trail+.2*run)*(1.-smoothstep(12.,35.,d));
      base-=vec3(.099,.102,.08)*drips*(sheltered+.36*(1.-smoothstep(.82,1.74,y)));
    }
    float reveal=min(abs(y-5.34),abs(y-11.07));
    // The deep soffit shades the portal even when the sun is behind the house.
    if(pos.z< -24.4 && abs(pos.x)<4.) {
      float soffit=1.-smoothstep(2.5,3.75,abs(pos.x));
      base*=1.-.29*soffit*smoothstep(1.3,5.3,y)*(1.-smoothstep(5.4,5.9,y));
    }
    base*=1.-(.19+.085*run)*exp(-4.7*reveal);
    // Rain picks out the old runnels and splashes above the plinth.
    float splash=1.-smoothstep(1.33,1.73,y+.14*chalk+.16*run);
    base*=1.-vec3(.11,.096,.072)*splash-wetness*(.036+.035*run+.21*sheltered+.06*splash);
    if(y<5.34) {
      // Fine staggered perpends between the deeper ruled courses.
      vec2 block=vec2(u/1.34,(y-1.34)*2.25+.5);
      vec2 px=clamp(fwidth(block),.002,.35);
      block.x+=.5*mod(floor(block.y),2.);
      vec2 joint=fract(block+.5)-.5+vec2(.002,.006)*skim;
      vec2 cut=(1.-smoothstep(vec2(.002,.012),vec2(.008,.042)+px,abs(joint)))*
        (1.-smoothstep(vec2(.025,.16),vec2(.095,.35),px));
      base*=1.+cut.y*mix(.104,-.32,smoothstep(-px.y,px.y,joint.y))-.13*cut.x;
    }
  }else if(type==13. || type==14.){ // Ashlar plinth and terrace flags
    bool cutFlag=type==14. && abs(pos.y-${palaceFloor})<.005 && abs(pos.x)<=90.01 && pos.z>=0. && pos.z<=45.01;
    vec2 uv=type==13.?vec2(abs(normal.z)>abs(normal.x)?local.x:local.z,local.y-22.):local.xz;
    uv/=type==13.?vec2(1.24,.58):round(pigment.a)==28.?vec2(1.20,.60):vec2(1.34,.88);
    vec2 px=clamp(fwidth(uv),.001,.15);
    uv.x+=.5*mod(floor(uv.y),2.);
    vec2 line=1.-smoothstep(vec2(.003),.008+px,abs(fract(uv+.5)-.5));
    float stone=noise(floor(uv)+.5)-.5;
    vec2 face=type==13.?vec2(abs(normal.z)>abs(normal.x)?local.x:local.z,local.y):local.xz;
    float grit=noise(face*92.);
    float spots=noise(face*21.+.09*tex)-.5;
    base+=.085*(grit-.5)+.079*spots-.09*smoothstep(.7,.95,grit);
    float seam=max(line.x,line.y)*(1.-smoothstep(.045,.15,max(px.x,px.y)));
    if(cutFlag) {
      // The esplanade has modelled joints. Keep the mineral grain continuous
      // across each flag and let the dressed edges catch rain.
      seam=0.;
      float bed=noise(face*vec2(.86,4.7)+.28*tex)-.5;
      base+=.055*tex+vec3(.052,.063,.078)*bed-.055*smoothstep(.38,.62,spots+.35*bed);
      if(detailed && d<24.) {
        float tool=noise(face*vec2(8.,78.)+spots*.34)-.5;
        float wear=1.-smoothstep(.6,3.8,abs(pos.x)+.29*bed);
        base+=(.065*tool*(1.-.76*wear)+.036*wear)*(1.-smoothstep(8.,24.,d));
      }
      base*=1.-wetness*(.09+.055*bed);
    }else base+=.065*tex+.095*stone-.114*seam;
    if(!cutFlag && detailed && d<42.) {
      vec2 lip=fract(uv+.5)-.5;
      vec2 bevel=(1.-smoothstep(vec2(.003),.019+px,abs(lip)))*sign(lip);
      vec2 ray=type==13.?vec2(abs(normal.z)>abs(normal.x)?sun.x:sun.z,sun.y):sun.xz;
      if(relief>0. && d<25.) {
        float stroke=noise(face*vec2(69.,8.)+stone*3.+spots*.32)-.5;
        float edge=max(abs(bevel.x),abs(bevel.y));
        base+=relief*(1.-smoothstep(7.,25.,d))*(1.-smoothstep(.018,.06,max(px.x,px.y)))*
          (.085*stroke-.14*edge*smoothstep(.2,.49,stroke+.42*spots));
      }
      base-=(.105*seam+.143*dot(bevel,ray)*shadow*strength)*(1.-smoothstep(14.,42.,d));
    }
    if(type==13.) base*=.79+.21*smoothstep(-.13,.48,local.y-22.);
    if(abs(pos.x)<66.5 && abs(pos.z+33.5)<44.5) {
      // Open bedding and iron flecks in the plinth. The damp line rises
      // higher at the joints, where the mortar draws water up.
      float bed=noise(face*vec2(.89,6.1)+stone+.34*tex)-.5;
      base+=vec3(.064,.081,.106)*bed-vec3(.043,.065,.087)*smoothstep(.36,.58,spots+.31*bed+.13*(grit-.5));
      if(type==13.) {
        float h=pos.y-(pos.z>3.?20.51:${palaceFloor});
        float damp=1.-smoothstep(.16,.53,h+.34*bed+.1*spots-.1*seam);
        float lip=smoothstep(.93,1.16,h);
        base*=1.-.16*lip-vec3(.14,.114,.079)*damp-wetness*(.076+.12*damp+.1*seam);
      } else {
        float wall=abs(pos.x)<13.?2.5:abs(pos.x)<48.?0.:2.;
        float verge=1.-smoothstep(.08,.67,pos.z-wall+.13*bed);
        base*=1.-.14*verge-.08*seam;
      }
    }
  }else if(type==15.){ // Reflected sky, broken by uneven panes and the far tree line
    vec3 ray=reflect(-normalize(view),N);
    float u=abs(N.z)>abs(N.x)?pos.x:pos.z;
    vec2 pane=floor(vec2(u*2.3,pos.y*1.3));
    float warp=noise(pane+.5)-.5;
    float ripple=noise(vec2(u,pos.y)*vec2(11.,3.))-.5;
    ray.y+=.023*ripple;
    vec2 dir=ray.xz*13.+.24*warp+.042*ripple;
    float trees=noise(dir)*.205+noise(dir*3.)*.066;
    float sky=smoothstep(-.035,.035,ray.y+.095+.045*warp-trees);
    float cloud=noise(dir*.51+ray.y*6.);
    float gleam=smoothstep(.52,.78,cloud);
    float skyFade=smoothstep(.025,.52,ray.y);
    vec3 reflected=mix(vec3(.036,.065,.041)+.035*warp,
      vec3(.213,.239,.243)+vec3(.008,.03,.063)*skyFade+.121*gleam,sky);
    float grazing=pow(1.-clamp(dot(normalize(view),N),0.,1.),3.);
    base=base*.74+reflected*(.72+grazing)+.084*warp;
    if(pos.z< -24.45 && abs(pos.x)<2. && local.y<27.4) base*=.59;
    direct*=.32;
  ${cragFinish}
  }else if(type==16.){ // Fine shell limestone on the mouldings
    vec2 stone=abs(N.y)>.72?pos.xz:vec2(abs(N.x)>.72?pos.z:pos.x,pos.y);
    float fleck=noise(stone*134.);
    float bed=noise(stone*vec2(1.4,11.)+.52*tex)-.5;
    float tooth=noise(stone*27.)-.5;
    float limestone=smoothstep(.37,.68,base.r);
    base+=mix(.024*tooth,.051*bed+.072*tooth+.065*(fleck-.5)-.092*smoothstep(.72,.96,fleck),limestone);
    if(pos.x>480. && pos.z< -230. && pos.y>47. && d<50.) {
      float patina=noise(stone*3.6+.47*bed);
      float stain=smoothstep(.59,.92,patina+.21*tex);
      base=mix(base,vec3(.42,.423,.293)+.14*tooth,.39*stain);
      base*=1.-wetness*(.092+.103*stain);
      base=mix(base,vec3(.873,.9,.922)+.041*tex,snow*smoothstep(.61,.95,N.y)*.73);
    }
    // Wind-scoured ledges above the court and garden. The interior stool
    // belongs to a different material and remains dry.
    if(snow>0. && abs(pos.x)<66.6 && abs(pos.z+31.5)<46.5 && local.y>23. && N.y>.74) {
      float cap=smoothstep(.08,.82,snow+.24*bed+.12*tooth)*smoothstep(.74,.97,N.y);
      base=mix(base,vec3(.87,.906,.94)+.045*tooth,.89*cap);
    }
    if(local.y<23.54) base*=.96+.04*smoothstep(22.,23.54,local.y);
    bool west=pos.z>${westTop.toFixed(3)} && pos.z<${westFoot+.06} && abs(pos.x)<6.46 && local.y<${palaceFloor+.01};
    if((west || (abs(pos.x)<66.6 && abs(pos.z+31.5)<46.5)) && limestone>.5 && abs(base.g-base.r)<.13) {
      // Shell fragments interrupt the bedding of the cut faces. Keep
      // the pale lime dressings distinct from the warmer field plaster.
      float strata=noise(stone*vec2(1.7,4.5)+.33*bed)-.5;
      base+=vec3(.032,.046,.073)*strata-vec3(.077,.087,.104)*smoothstep(.43,.64,tooth+.42*strata);
      float wet=wetness*(1.-cycle.w);
      base*=1.-wet*(.042+.126*max(N.y,0.)+.038*bed);
      // A broad worn path crosses the flags. Only the terrace has nosings.
      bool porch=pos.z<${court.z} && pos.z>${(court.z-courtFoot-.01).toFixed(3)} && abs(pos.x)<3.19 && local.y<22.06;
      if(porch && N.y>.96) {
        float path=1.-smoothstep(.28,1.58,abs(pos.x)+.13*bed+.05*tooth);
        base+=.038*path-.024*(1.-path);
      }
      if(west && N.y>.96) {
        float level=round((${palaceFloor}-local.y)/${riser});
        float nose=${westTop+.0415}+level*${westGoing}-pos.z;
        float depth=${westGoing};
        float tread=1.-smoothstep(.25,3.5,abs(pos.x)+.23*bed+.07*tooth);
        float polish=tread*(1.-smoothstep(.025,.25,nose+.035*bed));
        base*=1.-(.14+.044*bed)*smoothstep(depth-.14,depth,nose);
        base+=.045*polish-.046*(1.-tread);
        base+=vec3(.12,.14,.16)*wet*(.56+.44*polish)*pow(1.-clamp(dot(N,normalize(view)),0.,1.),2.);
      }
    }
  }else if(type==17.){ // Oak stiles, rails and raised panels
    float v=local.y-22., u=abs(N.x)>.7?pos.z:pos.x;
    bool rail=pos.x<41. && abs(N.z)>.7 && (v<.22 || (v>.91 && v<1.17) || (v>1.86 && v<2.12) || v>3.44);
    // Follow the stiles as each leaf swings. A world-space projection
    // would stretch the oak across the door and flip it at 45 degrees.
    if(model[3].w>0.) {
      u=pictureUV.x;
      rail=pos.z< -23. && abs(pos.x)<1.6 ? (v<.22 || (v>.91 && v<1.17) || (v>1.86 && v<2.12) || v>3.44)
        : pos.z>1. && abs(pos.x)<1.6 ? (v<.2 || (v>1.08 && v<1.25) || v>3.02)
        : (v<.23 || (v>.94 && v<1.13) || v>2.62);
    }
    vec2 wood=rail?vec2(v,u):vec2(u,v);
    if(abs(pos.x-61.)<.6 && pos.z>23. && pos.z<56.) wood=vec2(abs(N.y)>.7?pos.x:pos.y,pos.z);
    if(length(pos.xz-vec2(${BELWEDER.x.toFixed(1)},${BELWEDER.z.toFixed(1)}))<5.) {
      vec2 offset=pos.xz-vec2(${BELWEDER.x.toFixed(1)},${BELWEDER.z.toFixed(1)});
      float angle=dot(offset,vec2(${Math.cos(BELWEDER.yaw).toFixed(6)},${Math.sin(BELWEDER.yaw).toFixed(6)}))<0.?${(BELWEDER.yaw-.24).toFixed(6)}:${(BELWEDER.yaw+.19).toFixed(6)};
      wood=vec2(abs(N.y)>.6?dot(offset,vec2(-sin(angle),cos(angle))):pos.y,
        dot(offset,vec2(cos(angle),sin(angle))));
    }
    float quarter=noise(wood*vec2(6.,1.2));
    float waviness=quarter*.016+.0035*sin(wood.y*7.+wood.x*15.);
    float band=noise(vec2((wood.x+waviness)*72.,wood.y*2.4));
    float fibre=noise(vec2((wood.x+waviness)*297.,wood.y*10.));
    float pore=.18*(quarter-.5)+.145*(band-.5)+.115*(fibre-.5);
    base+=vec3(1.,.66,.39)*pore;
    if(detailed && d<32.) {
      float ray=noise(wood*vec2(11.,62.)+.33*quarter);
      float fleck=smoothstep(.68,.92,ray+.24*(band-.5));
      base+=(1.-smoothstep(7.,32.,d))*vec3(1.,.78,.44)*(.075*fleck+.11*(fibre-.5)+.08*(quarter-.5));
    }
    base+=vec3(.069,.051,.036)*pow(1.-min(1.,abs(dot(N,normalize(view)))),3.);
  }else if(type==18. || type==19.){ // Cast brass, gilding and painted relief
    vec3 R=reflect(-normalize(view),N);
    float gleam=pow(max(0.,dot(R,sun)),20.);
    float metal=type==18. ? 1. : step(.59,base.g);
    float polish=.14*smoothstep(-.2,.55,R.y)+.12*pow(1.-min(1.,abs(dot(normalize(view),N))),2.);
    // Let the close metal response replace the distant approximation.
    if(type==18. && d<24.) {
      float close=1.-smoothstep(5.,detailed?24.:13.,d);
      if(interior.w==0.) metal*=1.-close;
      else gleam*=1.-close;
      vec2 face=abs(N.y)>.7?pos.xz:vec2(dot(pos.xz,vec2(N.z,-N.x)),pos.y);
      float stain=smoothstep(.29,.78,noise(face*27.+.36*tex)+.26*tex);
      base*=1.-close*stain*vec3(.23,.14,.06);
    }
    base+=metal*(vec3(1.,.84,.59)*(polish+.48*gleam*strength*shadow))+.055*tex;
    if(type==19.) base*=1.08+.092*sin(pos.y*2.3)+.033*tex;
  }else if(type==30.){ // Hand-floated chapel and rectory limewash
    vec2 p=vec2(abs(N.x)>.7?pos.z:pos.x,pos.y);
    float run=noise(p*vec2(6.,.55))-.5;
    float chalk=noise(p*2.6+tex*.22)-.5;
    base+=.059*run+.066*chalk+.082*(noise(p*58.)-.5)+.067*tex;
    float height=pos.y-(pos.z>16.?21.8:${palaceFloor});
    base*=.84+.16*smoothstep(.2,1.35,height+.21*run)-wetness*(.048+.067*run);
  }else if(type==31.){ // Coloured quarries behind the lead cames
    vec2 p=vec2(abs(N.x)>.7?pos.z:pos.x,pos.y);
    vec3 ray=reflect(-normalize(view),N);
    float ripple=noise(p*vec2(19.,8.))-.5;
    float sky=smoothstep(-.09,.24,ray.y+.095*ripple);
    base=base*(.89+.19*ripple)+vec3(.14,.165,.195)*sky+.051*tex;
    base+=.13*pow(1.-min(1.,abs(dot(N,normalize(view)))),3.);
    direct*=.35;
  }else if(type==32.){ // Copper, with green salts below the folds
    vec2 p=vec2(abs(N.x)>.7?pos.z:pos.x,pos.y);
    float rain=noise(p*vec2(12.,1.4))-.5;
    float bloom=noise(p*4.+.2*tex);
    base+=vec3(.04,.13,.11)*smoothstep(.46,.84,bloom+.2*rain)+.07*tex+.078*rain;
    base+=.22*pow(max(0.,dot(reflect(-normalize(view),N),sun)),12.);
  }else if(type==95. || type==96.){ // Gloss on the folded leaflets and green buds
    base+=.024*tex;
    direct=.11+.89*direct;
    base+=.14*pow(max(0.,dot(reflect(-normalize(view),N),sun)),18.)*shadow;
  }else if(type==33. || type==92. || (type>=97. && type<=99.)){ // Light through the outer petals
    float rim=1.-clamp(dot(N,normalize(view)),0.,1.);
    base+=vec3(.062,.039,.034)*rim+.037*tex;
    direct=(.27+.73*direct)*(.73+.27*shadow);
  }else if(type==34.){ // Cut box, with small leaves catching the light
    vec2 p=abs(N.y)>.57?pos.xz:(abs(N.x)>abs(N.z)?pos.zy:pos.xy);
    float leaves=noise(p*43.)-.5;
    float shoot=noise(p*vec2(9.,6.)+tex*.42)-.5;
    base+=vec3(.24,.28,.13)*leaves+.113*shoot+.085*tex;
    direct=(.17+.83*direct)*(.63+.37*shadow);
  }else if(type==36.){ // Worked earth
    float clod=noise(pos.xz*24.)-.5;
    base+=.133*clod+.123*tex+.085*(noise(pos.xz*4.)-.5);
  }else if(type>=50. && type<=55.){
    base=villageFinish(base,type,pos,N,pictureUV.x,tex,d,wetness,detailed);
  }else if(type==39.){ // Long, broken fissures in the bark
    vec2 p=vec2(abs(N.x)>.7?pos.z:pos.x,pos.y);
    float curve=noise(p*vec2(7.,1.2))-.5;
    float furrow=noise(p*vec2(32.,2.9)+vec2(1.35*curve,0.));
    // Smooth beech, riven oak and a damp green wash on shaded root flares.
    float rough=abs(pictureUV.x-1.)<.1?1.:abs(pictureUV.x-2.)<.1?.24:.72;
    base+=rough*(vec3(.17,.145,.114)*(furrow-.5)+.122*curve)+.081*tex;
    if(d<5.) base=nearBarkRelief(base,p,d,rough,furrow,curve,shadow*strength,N,wetness);
    if(d<46. && pictureUV.x>.5) {
      float nearBark=1.-smoothstep(26.,46.,d);
      float cracks=noise(p*vec2(57.,6.)+vec2(1.62*curve+.24*tex,0.));
      float cleft=1.-smoothstep(.12,.34,.45*cracks+.55*furrow);
      base+=nearBark*(.071*(cracks-.5)-rough*.143*cleft);
      if(detailed && d<25.) {
        // Scaly ridges on rough bark, finer horizontal lenticels on birch.
        float flake=noise(p*vec2(18.,7.)+vec2(curve,cracks)*.71);
        float seam=1.-smoothstep(.17,.4,furrow*.61+flake*.39);
        float lenticel=smoothstep(.73,.91,noise(p*vec2(11.,108.)+curve));
        float silver=smoothstep(.51,.76,base.r)*step(4.5,pictureUV.x);
        float glint=dot(sun.xz,vec2(N.z,-N.x))*shadow*strength;
        float ridge=noise(p*vec2(32.,2.9)+vec2(1.35*curve+.36,0.))-furrow;
        base+=(1.-smoothstep(9.,25.,d))*mix(rough*(.23*ridge*glint-.119*seam+.083*(flake-.5)),
          -.29*lenticel+.062*(flake-.5),silver);
      }
      float lichen=smoothstep(.55,.77,noise(p*4.)+.28*tex+.19*curve);
      float damp=(1.-smoothstep(0.,.17,pictureUV.y))*(.66+.34*N.x);
      base=mix(base,vec3(.33,.378,.205)+tex*.11,nearBark*lichen*(.24+.5*damp));
    }
  }else if(type==44.){ // Lime render inside the stone dressings of the rose wall
    vec2 p=vec2(abs(N.x)>.7?pos.z:pos.x,pos.y-20.72);
    float drip=noise(p*vec2(7.,.82))-.5;
    float cloud=noise(p*1.97+tex*.12)-.5;
    float rough=noise(p*56.)-.5;
    base+=.056*drip+.069*cloud+.073*rough+.046*tex;
    base*=.84+.16*smoothstep(.25,.84,p.y+.18*cloud+.085*drip);
    base*=1.-.14*exp(-10.*abs(p.y-1.69))-.09*exp(-13.*abs(p.y-1.516));
  }else if(type==37.){ // Garden brick in alternating courses of headers and stretchers
    vec2 p=vec2(abs(N.x)>.7?pos.z:pos.x,pos.y-20.72);
    float course=floor(p.y/.085);
    vec2 scale=vec2(mix(.286,.143,mod(course,2.)),.085);
    vec2 brick=p/scale+vec2(.5*mod(floor(course*.5),2.)+.25,.0);
    vec2 px=fwidth(p);
    vec2 joint=abs(fract(brick+.5)-.5)*scale;
    vec2 mortar=1.-smoothstep(vec2(.001),vec2(.008)+px*.55,joint);
    float f=1.-smoothstep(.027,.108,max(px.x,px.y));
    if(detailed) {
      vec2 lip=sign(fract(brick+.5)-.5)*(1.-smoothstep(vec2(.002),vec2(.014)+px,joint));
      base-=f*(.12*dot(lip,vec2(abs(N.x)>.7?sun.z:sun.x,sun.y))*shadow*strength+.065*max(mortar.x,mortar.y));
    }
    float kiln=noise(floor(brick)+.5)-.5;
    base+=vec3(.19,.145,.116)*kiln*f+.079*tex+.065*(noise(p*83.)-.5);
    base=mix(base,vec3(.69,.575,.46)+.1*tex,max(mortar.x,mortar.y)*f*.86);
    if(pos.z>16.) {
      float lime=noise(p*1.64+tex*.3);
      base=mix(base,vec3(.867,.784,.656)+.09*tex,.39+.32*lime);
      base*=.79+.21*smoothstep(.36,.86,p.y+.11*tex);
    }
  }else{base+=.035*tex;}
  base=closeSurface(base,type,pos,N,d,pathCover,shadow*strength);
  // Broken snow on turf and beds, less on swept gravel and steep roofs.
  // Explicit material IDs keep interiors, boats and the horse clear.
  bool turf=type==1. || type==38. || type==36.;
  bool roof=roofMaterial(type);
  bool hedge=type==34. || type==69. || type==3.;
  bool drive=type==5. || type==35. || type==14.;
  float roofLoad=0.;
  if((snow>0. || type==20.) && gardenSurface(type) &&
     (type!=20. || frostShutdown || basinIce>.01 || ordinal<106. || ordinal>304.)){
    vec3 crust;
    float gardenLoad=gardenCover(type,abs(n.y),tex,base,crust);
    base=mix(base,crust,gardenLoad);
    if(type!=20. && round(pictureUV.y)!=-${gardenCap}.) base=pressedSnow(base,pos.xz,gardenLoad);
  } else if(interior.w==0. && roof) {
    roofLoad=roofCover(pos,N,tex,type);
    base=mix(base,vec3(.873,.904,.932)+.048*tex,roofLoad);
  } else if(snow>0. && (turf || hedge || drive)) {
    float drift=.6*noise(pos.xz*.21)+.26*noise(pos.xz*1.64)+.14*(tex+.5);
    if(turf) drift+=.48*pathCover*(1.-pathCover);
    float cover=settledSnow(snow,drift,N.y);
    float exposed=hedge?smoothstep(.1,.89,N.y+.4*(drift-.5)):1.;
    if(type==69. && room<-.5) {
      // Snow lodges on clusters of needles, leaving the darker twigs
      // exposed. Weight by tilt without changing sides as the eye moves.
      float rime=.45*noise(pos.xz*3.8+pos.y)+.24*tex+.55*foliage;
      exposed=(.43+.5*abs(N.y))*smoothstep(.58,1.04,rime);
    }
    float roadPack=smoothstep(.28,.96,snow+.37*(drift-.5))*(1.-.45*weatherFx.y);
    float swept=drive?.54*roadPack:1.-(1.-(.44-.28*cleared)*roadPack)*pathCover;
    if(turf) swept+=.16*pathCover*(1.-swept)*smoothstep(.06,.25,snowDepth);
    vec3 crust=vec3(.85,.877,.903)+.11*(drift-.5)+.047*tex;
    if(turf) crust+=snowRelief(drift,pathCover);
    base=mix(base,crust,cover*exposed*swept);
    if(!hedge && interior.w==0.) base=pressedSnow(base,pos.xz,cover*swept);
  }
  vec3 ambient=vec3(.603,.676,.77)+.092*N.y;
  // The pale gravel court and terrace throw light back into shaded reveals.
  if((type>=11. && type<=19.) || type==26. || type==30. || type==37. || type==44.) {
    ambient+=vec3(.166,.101,.023)*(1.-direct)*(.91-.3*N.y);
    ambient-=.14*max(0.,-N.y);
    // A softer lateral source keeps the shaded stone profiles legible.
    if(type>=16. && type<=19.) {
      float bounce=dot(N,vec3(-.62,.62,-.24));
      ambient+=.159*bounce*(1.-direct);
      if(pos.z< -24.49 && pos.z> -26.65 && abs(pos.x)<3.4 && local.y<27.43)
        ambient-=.18*smoothstep(22.9,27.4,local.y);
    }
  }
  if(interior.w==0.) {
    if(turf || hedge) {
      base=mix(base,base*vec3(1.17,.88,.71),heat);
      float crystals=rime*(.28+.31*abs(N.y))*(1.-pathCover)*clamp(.84+.4*tex,0.,1.);
      base=mix(base,vec3(.76,.84,.86),crystals);
    }
    if(wetness>0.) {
      base*=1.-masonryDamp(type,N,tex);
      if(drive || turf || roof || (type>=23. && type<=25.)) {
        float wet=wetness*(1.-(roof?roofLoad:snow))*abs(N.y);
        float flint=drive?1.:pathCover;
        base*=1.-wet*(.24+flint*(.113+.096*tex));
        float sheen=pow(1.-clamp(dot(N,normalize(view)),0.,1.),3.);
        base+=vec3(.14,.18,.21)*wet*sheen*(1.+flint*(.23+.45*tex));
      }
    }
  }
  if(type==1. && interior.w==0.) base*=groundContact(pos.xz);
  vec3 finish=surfaceReflection(type,N,view,d,tex,direct);
  vec3 lit=base*(ambient*ambientTint+beam*direct)+finish;
  if(type==7. || type==251.) lit=runningWater(pictureUV,pos,view,type==251.,shadow,craftLevel,N);
  if(dusk>.14 && abs(pos.x-keepOrigin.x)<3.38) lit=keepLamps(lit,base,pos,N);
  if(pools>0.) {
    float grazing=1.-clamp(normalize(view).y,0.,1.);
    lit=mix(lit,poolLight(pos,view,shadow),pools*(.34+.56*grazing*grazing));
  }
  if(flashTint.r>0. && interior.w==0.) lit+=base*burstLight(pos,N);
  if(interior.w==0. && dusk>.04 && pos.z>393. && pos.z<495.)
    lit+=islandGlow(round(room),pos,N,base);
  // Earlier stable and mill rounds, a later last lamp in the inn.
  float work=smoothstep(4.75,5.25,hour)*(1.-smoothstep(20.75,21.25,hour));
  float lateInn=smoothstep(5.,5.5,hour)*(1.-smoothstep(22.75,23.25,hour));
  if(interior.w==11.) {
    vec3 q=pos-interior.xyz;
    float windowLight=.63+.28*smoothstep(1.5,6.,length(q.xz))+.09*N.y+.044*N.z;
    float warm=.27*(1.-dusk)+.34*dusk*work;
    lit=base*(ambientTint*windowLight+vec3(1.,.715,.41)*warm*(.82+.22*N.y));
    lit+=base*beam*transmitted(q,N,interior.w);
    if(type==41.) lit=base*(ambientTint*1.38+.064);
    if(type==62.) lit+=vec3(1.,.61,.16)*(q.y<1.15?1.:mix(1.,work,dusk));
    color=vec4(lit+handGlow(pos,N,base),1.);
    return;
  }
  if(interior.w==10.) {
    vec3 q=pos-interior.xyz;
    float h=mod(q.y+.01,3.1);
    float wall=abs(q.x);
    float sash=abs(fract(q.z/3.508+.5)-.5);
    float pane=(1.-smoothstep(.14,.42,sash))*exp(-.31*(6.-wall));
    float light=.57+.34*pane+.19*exp(-.35*(15.6-abs(q.z)))+.089*N.y+.053*N.x;
    float d=min(abs(q.z+12.9),min(abs(q.z+2.3),abs(q.z-6.1)));
    vec3 lamp=vec3(q.x-.28,h-2.23,d);
    vec3 drive=vec3(q.x-2.72,h-2.23,q.z-10.8);
    float glow=1.35/(1.+.32*min(dot(lamp,lamp),dot(drive,drive)));
    lit=base*(ambientTint*light+vec3(1.,.72,.43)*(.17*(1.-dusk)+glow*(.25*(1.-dusk)+1.17*dusk*work)));
    lit+=base*beam*transmitted(q,N,interior.w);
    if(type==41.) lit=base*(ambientTint*1.25+.038);
    if(type==62.) lit+=vec3(1.,.63,.19)*mix(1.,work,dusk);
    color=vec4(lit+handGlow(pos,N,base),1.);
    return;
  } else if(interior.w==9.) {
    vec3 q=pos-interior.xyz;
    vec2 uv=mat2(${Math.cos(inn[4])},${-Math.sin(inn[4])},${Math.sin(inn[4])},${Math.cos(inn[4])})*q.xz;
    bool kitchen=uv.y< -5.1;
    vec2 lamp=kitchen?vec2(-4.23,-8.43):vec2(uv.x< -8.?-10.64:uv.x< -1.?-5.48:uv.x<4.45?2.63:uv.x<8.85?6.65:11.,uv.y<0.?-2.3:2.94);
    vec2 d=uv-lamp;
    float glow=1.28/(1.+.42*(dot(d,d)+pow(abs(q.y-2.2),2.)));
    vec2 a=uv-(kitchen?vec2(-6.37,-10.2):vec2(-6.9,-.32));
    float fire=.73/(1.+1.4*dot(a,a)+1.35*pow(abs(q.y-.6),2.));
    float band=abs(fract((uv.x+.34*uv.y)/3.+.5)-.5);
    float sky=exp(-.47*abs((kitchen?11.6:4.95)-abs(uv.y)))*(.8+.28*(1.-smoothstep(.16,.29,band)));
    float wash=.52+.3*sky+.087*N.y+.054*N.z;
    lit=base*(ambientTint*wash+vec3(1.,.69,.38)*(.13*(1.-dusk)+glow*(.25*(1.-dusk)+1.09*dusk*lateInn))+fire*vec3(1.,.44,.13));
    lit+=base*beam*transmitted(q,N,interior.w);
    if(type==41.) lit=base*(ambientTint*1.19+.06);
    if(type==62.) lit+=vec3(1.,.62,.16)*mix(1.,lateInn,dusk);
    color=vec4(lit+handGlow(pos,N,base),1.);
    return;
  } else if(interior.w==8.) {
    vec3 q=pos-interior.xyz;
    vec3 a=vec3(abs(q.x)-.72,q.y-1.46,q.z+3.46);
    vec3 b=vec3(abs(q.x)-1.88,q.y-1.54,q.z-2.95);
    float glow=1.18/(1.+.53*dot(a,a))+.98/(1.+.68*dot(b,b));
    lit=base*(vec3(.43,.405,.38)+.066*N.y+glow*vec3(1.,.76,.51));
    if(type==62.) lit+=vec3(1.,.72,.23);
    color=vec4(lit+handGlow(pos,N,base),1.);
    return;
  } else if(interior.w==6.) {
    // No skylight below the sanctuary. Light the ledger stones from the
    // two shelf candles and the lantern in the stair well.
    vec3 q=pos-interior.xyz;
    vec3 a=vec3(abs(q.x)-.65,q.y-1.42,q.z+1.98);
    vec3 b=q-vec3(2.1,1.73,-.11);
    float glow=1.04/(1.+.59*dot(a,a))+.78/(1.+.93*dot(b,b));
    lit=base*(vec3(.37,.34,.31)+.065*N.y+glow*vec3(1.,.72,.41));
    if(type==62.) lit+=vec3(1.,.72,.23);
    color=vec4(lit+handGlow(pos,N,base),1.);
    return;
  } else if(interior.w==7.) {
    vec3 q=pos-interior.xyz;
    vec3 a=vec3(abs(q.x)-.68,q.y-2.13,q.z+3.72);
    float bay=min(abs(q.z),abs(abs(q.z)-2.64));
    float panes=exp(-.65*bay*bay-.28*(q.y-2.56)*(q.y-2.56));
    float light=.72+.11*N.y+.16*panes+.08*N.z;
    float candles=1.08/(1.+.52*dot(a,a));
    lit=base*(ambientTint*light+vec3(1.,.75,.45)*(.04*dusk+candles*(.34*(1.-dusk)+1.02*dusk*work)));
    lit+=base*beam*transmitted(q,N,interior.w);
    if(type==41.) lit=base*(ambientTint*1.23+.055);
    if(type==64.) lit*=.94;
    if(type==18.) lit+=base*vec3(.22,.17,.11);
    if(type==62.) lit+=vec3(1.,.72,.22)*mix(1.,work,dusk);
    color=vec4(lit+handGlow(pos,N,base),1.);
    return;
  } else if(interior.w==5.) {
    // The little chapel has its own vault, high lights and sanctuary.
    // Lateral daylight gives way to the hanging lamp and altar candles.
    vec3 q=pos-interior.xyz;
    float bay=min(abs(q.z-3.7),abs(q.z-1.));
    if(q.x>0.) bay=min(bay,abs(q.z+1.65));
    if(q.x< -4.) bay=abs(q.z+2.5);
    float panes=exp(-.64*bay*bay-.13*pow(abs(q.y-3.4),2.));
    float east=smoothstep(2.,7.,-q.z);
    float edge=1.-.21*exp(-3.4*max(0.,q.y));
    float bounce=.69+.13*N.y+.07*N.z+.16*panes+.14*east;
    float candle=length(vec3(max(0.,abs(q.x)-1.14),q.y-2.45,q.z+6.7));
    float lamp=length(q-vec3(0.,3.45,.65));
    float glow=.92/(1.+.43*lamp*lamp)+.98/(1.+.82*candle*candle);
    lit=base*(ambientTint*bounce+vec3(1.,.74,.43)*(.045*dusk+glow*(.25*(1.-dusk)+.89*dusk*work)))*edge;
    lit+=base*beam*transmitted(q,N,interior.w);
    if(type==41.) lit=base*(ambientTint*1.13+.064);
    if(type==60. || type==65. || type==18.) lit+=base*vec3(.21,.155,.08);
    if(type==62.) lit+=vec3(1.,.72,.22)*mix(1.,work,dusk);
    if(type==43.) lit+=vec3(.66,.05,.01);
    color=vec4(lit+handGlow(pos,N,base),1.);
    return;
  } else if(interior.w>=3.) {
    vec3 q=pos-interior.xyz;
    vec2 p=mat2(${Math.cos(house.angle)},${-Math.sin(house.angle)},-${-Math.sin(house.angle)},${Math.cos(house.angle)})*q.xz;
    // Exclude terrain and plinth inside the south cellar, leaving the
    // independently drawn stair and cellar mesh intact.
    if(interior.w<3.5 && q.y<-.02 && p.x< -5.25 && p.x> -25.5 && p.y<-.2 && p.y> -10.4) discard;
    if(q.y<-.02 && interior.w>3.5) lit=cellarLight(p,q.y+2.95,N,base,round(pigment.a));
    else if(abs(p.x)<25.55 && abs(p.y)<10.55 && q.y>=-.05 && q.y<7.2) {
      float window=exp(-.36*max(0.,10.4-abs(p.y)));
      lit=base*(ambientTint*(.55+.12*N.y+.34*window)+beam*transmitted(q,N,interior.w)
          +vec3(.29,.16,.08)*dusk);
      if(type==41.) lit=base*(ambientTint*1.2+.04);
      if(type==217.) lit+=vec3(1.,.72,.34)*(.28+.67*dusk);
    }
  } else if(interior.w>0.) {
    // Soft lateral light from the bays. The shoulders of the vault, skirting
    // and outer edges of the nave receive less light than the centre.
    vec3 q=pos-interior.xyz;
    bool timber=interior.w>1.;
    float side=abs(q.x), height=max(q.y,0.);
    float bay=timber?abs(abs(q.z)-2.45):abs(mod(q.z-9.49+2.46,4.92)-2.46);
    float window=exp(-.55*bay*bay-.17*(height-3.65)*(height-3.65));
    float bounce=.72+.22*window+.085*max(0.,N.y)-.23*exp(-3.5*height);
    bounce*=1.-.12*smoothstep(4.3,5.7,side);
    float east=timber?smoothstep(-2.,5.,-q.z):smoothstep(9.,17.,-q.z);
    if(type==41.) lit=base*(ambientTint*1.24+.035);
    else {
      lit=base*(ambientTint*(vec3(.86,.84,.81)*bounce+vec3(.12,.1,.07)*east)
             +beam*transmitted(q,N,interior.w));
      lit+=base*vec3(.24,.128,.049)*dusk*(.32+east);
    }
    if(type==60. || type==63. || type==64. || type==65.) lit+=base*vec3(.27,.185,.105)*(.96-.5*dusk);
    if(type==62.) lit+=vec3(1.,.69,.25);
    if(type==18.) lit+=base*vec3(.13,.095,.042);
  }
  if(type==43.) lit+=vec3(.25,.025,.005); // sanctuary lamp
  ${votiveLight}
  lit+=lamplight(type,round(room),pos,N,base);
  float damp=.35*cycle.y+.62*cycle.z+.53*snow+front.w*7.;
  float mist=aerialMist(d,1.-exp(-.00056*d*(1.+damp)-.00000125*d*d),damp);
  vec3 haze=mix(vec3(.705,.797,.836),vec3(.855,.867,.842),smoothstep(420.,1530.,d));
  haze=mix(horizonColour(-view/max(d,.001)),haze,smoothstep(.02,.35,solar.y));
  haze=mix(haze,vec3(.56,.61,.66)*ambientTint,front.x*.65);
  haze=weatherAir(haze,-view/max(d,.001),d);
  if(type==106. && (ordinal<125. || ordinal>274.)) lit+=vec3(.95,.28,.042);
  float opacity=1.;
  if(type==22.) {
    float incidence=1.-abs(dot(N,normalize(view)));
    opacity=.145+.31*incidence*incidence+.055*tex+.13*front.y+glassFilm;
    if(abs(N.y)>.45) opacity+=.26*snow;
  }
  lit+=handGlow(pos,N,base);
  lit=icyPaving(lit,type,pathCover,N,view,d,direct);
  color=vec4(lakeMist(mix(lit,woodlandAir(valleyAir(haze,d),pos,d,woods),mist),-view),opacity);
}`;

// The far plane fills only pixels left open by land and architecture.
// The horizontal water plane is reconstructed from the viewing ray.
export const screenVertex=`
out vec2 screen;
void main(){
  screen=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(screen,1.,1.);
}`;
export const screenFragment=frame+lakeMistGLSL+rainGLSL+`
in vec2 screen;
out vec4 color;
uniform sampler2D reflected;
uniform vec3 mirrorRight,mirrorUp,mirrorForward;

uniform int craftLevel;
uniform float ice,distantWater,moonGlitter;
uniform int ribbonCount;
uniform vec4 ribbons[18];
${skiffGLSL}
void main(){
  vec2 s=screen/lens;
  vec3 ray=normalize(forwardDir+s.x*rightDir+s.y*upDir);
#ifdef SKY_ONLY
  // With no gl_FragDepth writes, the depth test can reject covered sky
  // pixels before evaluating the atmospheric scattering and cloud noise.
  color=vec4(lakeMist(atmosphere(ray),ray*6000.),1.);
#else
  if(eye.y<=0. || ray.y>=-.0001){
    color=vec4(lakeMist(atmosphere(ray),ray*6000.),1.);
    gl_FragDepth=1.;
    return;
  }
  float d=-eye.y/ray.y;
  vec3 p=eye+d*ray;
  if(p.z<128. || p.z>900. || abs(p.x)>560. || (p.x< -381. && p.z<190. || p.x< -439.58 || p.x< -423. && p.z<253.)){
    color=vec4(lakeMist(atmosphere(ray),ray*6000.),1.);
    gl_FragDepth=1.;
    return;
  }
  vec2 q=p.xz;
  // The same field that governs the ice also measures the distance
  // to dry land. Clamp the sheet at the mill end to avoid wrapping it.
  vec2 shoreUV=lakeUV(q);
  float bank=127.5*textureLod(grain,shoreUV,0.).g;
  ${waterWaves}
  vec3 wash=hullWash(q,.8*(chop-capillary)+.4*ripple.x);
  ripple+=.66*drops.xy+wash.xy;
  // At a distance individual ripples and the reflected shore are narrower
  // than a pixel. Preserve the colours of dusk, cloud cover and lake ice.
  vec3 reflection=mix(horizonColour(ray),vec3(.65,.76,.86)*ambientTint,.62+.33*front.x);
  vec3 mirror=reflection;
  if(distantWater<1.) {
    vec2 uv=.5+.5*lens*vec2(dot(ray,mirrorRight),dot(ray,mirrorUp))/max(.001,dot(ray,mirrorForward));
    vec2 glancing=uv+ripple*vec2(.014,.041);
    vec3 ridge=texture(reflected,glancing).rgb;
    // Convolve across narrow wave crests only when the surface is rough.
    // Ice uses the undisturbed view below.
    if(craftLevel>0 && wind>.14 && ice<.94) {
      vec2 spread=vec2(.0014,.0042)*min(wind,1.6)*(.54+.56*chop);
      vec3 pair=texture(reflected,glancing+spread).rgb+texture(reflected,glancing-spread).rgb;
      ridge=mix(ridge,.5*pair,.48*smoothstep(.14,.68,wind));
      if(craftLevel>1) {
        vec2 fan=vec2(-spread.y*.58,spread.x)*1.55;
        vec3 outer=texture(reflected,glancing+fan).rgb+texture(reflected,glancing-fan).rgb;
        ridge=mix(ridge,.5*outer,.32*smoothstep(.28,1.07,wind));
      }
    }
    reflection=mix(ridge,reflection,distantWater);
    mirror=mix(texture(reflected,uv).rgb,mirror,distantWater);
  }
  ripple*=1.-distantWater;
  ${waterOptics}
  // An oblique path of light breaks into short, wind-driven facets.
  // The reflected skyline masks direct glitter when the Sun slips
  // behind the western woods, well before the geometric sunset.
  float grazing=sunBand.z*smoothstep(-.011,.012,solar.y);
  ${waterGlint}
  if(grazing>.001 && distantWater<1. && dot(ray.xz,solar.xz)>.75) {
    vec3 source=vec3(solar.x,-solar.y-sunBand.x,solar.z);
    vec2 uv=.5+.5*lens*vec2(dot(source,mirrorRight),dot(source,mirrorUp))
                    /max(.001,dot(source,mirrorForward));
    float sight=1.;
    if(all(lessThan(abs(uv-.5),vec2(.495)))) {
      vec3 rim=textureLod(reflected,uv,0.).rgb;
      sight=smoothstep(.59,.91,rim.r)*smoothstep(.3,.64,rim.g);
    }
    float alignment=abs(ray.x*solar.z-ray.z*solar.x);
    float lane=1.-smoothstep(.012,.081+.095*wind,alignment);
    float height=abs(ray.y+solar.y+sunBand.x);
    float tail=1.-smoothstep(.008,.076+.24*wind,height);
    float facet=smoothstep(.28,.63,chop-.7*capillary+.68*ripple.y);
    float spark=lane*tail*(.16+1.65*facet);
    vec3 tint=mix(vec3(1.,.73,.39),vec3(1.,.51,.186),sunBand.y);
    float power=grazing*sunBand.w*(.035+.965*sight)*(1.-distantWater);
    water+=power*(beam*.64*glint+tint*spark);
  }
  // Only facets whose normal bisects the directions to the Moon and
  // the observer return its light. A grazing view stretches their image
  // along the lake. At rest the path closes down to the reflected disc.
  if(moonGlitter>.0001 && distantWater<1.) {
    vec3 halfRay=moonDisc.xyz-ray;
    vec2 slope=halfRay.xz/max(.01,halfRay.y);
    float waves=min(1.,wind*(.39+.31*fetch)+.24*front.y);
    float width=.005+.175*waves;
    vec2 deviation=slope-ripple*.215;
    float spread=dot(deviation,deviation)/(width*width);
    if(spread<8.) {
      float facet=chop-.55*capillary+.38*streak+.29*ripple.x;
      float fleck=smoothstep(.49,.78,facet);
      float glitter=mix(.87,.038+1.14*fleck,smoothstep(.003,.095,waves));
      float trail=exp(-spread*.86)*glitter+.032*exp(-spread*.42);
      // The mirrored shore can hide a low Moon. The lunar aureole
      // survives filtering even when the disc is smaller than a texel.
      float openWater=1.;
      if(moonDisc.y<.25) {
        vec3 source=vec3(moonDisc.x,-moonDisc.y,moonDisc.z);
        vec2 uv=.5+.5*lens*vec2(dot(source,mirrorRight),dot(source,mirrorUp))
                       /max(.001,dot(source,mirrorForward));
        if(all(lessThan(abs(uv-.5),vec2(.495)))) {
          float light=textureLod(reflected,uv,0.).b;
          float seen=smoothstep(.065,.17,light);
          openWater=mix(seen,1.,smoothstep(.13,.25,moonDisc.y));
        }
      }
      vec3 tint=mix(vec3(1.,.73,.52),vec3(.70,.845,1.),smoothstep(.025,.205,moonDisc.y));
      water+=tint*(trail*moonGlitter*openWater*(1.-distantWater));
    }
  }
  // Restrict transparency to short downward views. Keep distant banks
  // readable and allow the submerged shingle to show below the ripples.
  float transmission=.77*shallow*(1.-fresnel)*smoothstep(.07,.49,-ray.y)
    *(1.-smoothstep(11.,33.,d))*(1.-.47*front.y)*(.48+.52*clarity.g);
  if(flashTint.r>0.) {
    vec3 wave=normalize(vec3(ripple*.28,1.).xzy);
    float glint=max(dot(reflect(ray,wave),normalize(flashOrigin-p)),0.);
    water+=burstLight(p,wave)*(.065+.72*pow(glint,32.));
  }
  vec3 fireIce=vec3(0.);
  if(ribbonCount>0 && distantWater<1.) {
    vec2 sight=q-eye.xz;
    float rough=min(1.,wind*(.39+.31*fetch)+.24*front.y);
    float facet=smoothstep(.32,.74,chop-.46*capillary+.34*streak);
    for(int i=0;i<9;i++) {
      if(i>=ribbonCount) break;
      vec4 lane=ribbons[2*i], tint=ribbons[2*i+1];
      float along=dot(sight,lane.xy);
      float u=along/lane.z;
      if(u<=0. || u>=1.06) continue;
      float side=dot(sight,vec2(-lane.y,lane.x));
      float width=.35+along*lane.w*(.64+rough);
      float sway=along*(.002*sin(clock*1.65+lane.x*29.+q.y*.08)+.035*ripple.x);
      float strip=1.-smoothstep(.0,width,abs(side+sway));
      // Measure the tail in apparent elevation. At a low landing the
      // far half of the lake occupies only a few pixels below the horizon.
      float projection=(along+2.5*eye.y*u)/(along+2.5*eye.y);
      float reach=smoothstep(1.-tint.w*(.88+.26*rough),1.,projection)*(1.-smoothstep(.91,1.06,u));
      float shards=mix(.65,.035+1.75*facet,.52+.48*rough);
      water+=tint.rgb*(strip*reach*shards*(1.-distantWater));
      if(ice>0.) fireIce+=tint.rgb*(.1*reach*(1.-smoothstep(0.,2.*width,abs(side))));
    }
  }
  // Mirror the two lanterns across lake level. Broaden along the sightline
  // only, leaving ice, banks, haze and foreground geometry to mask the trail.
  if(dusk>.04 && distantWater<1. && eye.z<487. && q.y<488. && q.y>300.) {
    float t=(q.y-eye.z)/(489.47-eye.z);
    float across=abs(q.x-eye.x*(1.-t));
    float error=abs(across-1.53*t);
    if(error<1.65) {
      float height=abs(eye.y*(1.-t)-1.75*t);
      float width=.24+.0016*d;
      float streak=1.-smoothstep(.0,width,abs(error+ripple.x*.57));
      float facet=clamp(.56+2.9*ripple.y,.13,1.);
      float power=streak*facet*(1.-smoothstep(.1,2.65,height))*smoothstep(.04,.72,dusk);
      water+=vec3(1.22,.69,.21)*power*(islandParty?1.52:1.)*(1.-distantWater);
    }
  }
  // Break the surface below the two stop-log crests. Keep the boils
  // local to the banks and let the existing ice mask cover them in winter.
  if(q.x< -328. && q.x> -456. && q.y>246. && q.y<361.) {
    bool lower=q.x< -400.;
    vec2 origin=lower?vec2(-439.58,254.545):vec2(-334.705,353.285);
    vec2 tangent=lower?vec2(-1.,0.):vec2(-.9165,-.4);
    vec2 drift=vec2(dot(q-origin,tangent),dot(q-origin,vec2(-tangent.y,tangent.x)));
    float flow=smoothstep(.52,.91,drift.x)*(1.-smoothstep(1.18,6.,drift.x))*
               (1.-smoothstep(2.9,3.64,abs(drift.y)));
    vec2 jet=vec2(drift.x-1.4*clock,drift.y+.124*swell);
    float fleck=noise(jet*vec2(2.7,9.))+.39*noise(jet*14.);
    water=mix(water,vec3(.79,.86,.8)*ambientTint,flow*smoothstep(.49,1.21,fleck));
  }
  if(q.x< -477. && q.x> -485. && q.y>247. && q.y<253.) {
    vec2 delta=q-vec2(-479.,249.);
    vec2 jet=vec2(dot(delta,vec2(-.546,.838)),dot(delta,vec2(.838,.546)));
    float apron=smoothstep(.45,.74,jet.x)*(1.-smoothstep(.9,3.8,jet.x))*
                (1.-smoothstep(1.45,2.18,abs(jet.y)));
    float froth=noise(vec2(jet.x-clock*1.48,jet.y)*vec2(4.,11.));
    water=mix(water,vec3(.83,.91,.85)*ambientTint,apron*smoothstep(.08,.92,froth+.12*swell));
  }
  water+=ambientTint*(wash.z+.24*hoofRipples(q,a));
  if(ice>0.) {
    // Sheltered margins freeze first. The same stationary contours
    // retreat in a thaw. Only the open leads retain waves and wakes.
    float floe=noise(q*.107);
    float vein=noise(q*.57)+.35*noise(q*2.7);
    float reach=ice*14.+88.*pow(max(0.,(ice-.36)/.64),1.45);
    float edge=reach-bank+(floe-.5)*min(12.,reach*.8)+(vein-.67)*1.7;
    float sheet=smoothstep(-.32,.45,edge)*smoothstep(0.,.045,ice);
    // Seal even the deepest channel at full cover.
    sheet=max(sheet,smoothstep(.96,1.,ice));
    float drift=noise(q*vec2(.057,.17)+.25*vein);
    float frost=smoothstep(.28,.76,drift+.18*floe+.14*ice-.26)
               *smoothstep(.15,5.,edge)*mix(.28+.36*ice,1.,cycle.w);
    float seam=1.-smoothstep(.003,.021,abs(vein-.65));
    vec3 blue=mix(vec3(.32,.49,.57),vec3(.63,.76,.82),floe);
    vec3 crust=mix(blue,vec3(.89,.92,.94),frost);
    crust+=.07*(vein-.65)+.095*seam+.12*(1.-smoothstep(.05,.7,abs(edge)));
    vec3 frozen=mix(crust*(.89*ambientTint+.17*beam*sun.y),mirror,
                    (.12+.36*pow(1.+ray.y,4.))*(1.-.84*frost)*(1.-.72*ice));
    water=mix(water,frozen+fireIce*(1.-distantWater),sheet);
    transmission*=1.-sheet;
  }
  vec3 air=mix(horizonColour(ray),vec3(.76,.82,.84),smoothstep(.02,.35,solar.y));
  air=mix(air,vec3(.56,.61,.66)*ambientTint,front.x*.65);
  color=vec4(lakeMist(mix(water,weatherAir(air,ray,d),aerialMist(d,0.,front.w*7.)),p-eye),1.-transmission);
  float depthZ=dot(p-eye,forwardDir);
  gl_FragDepth=.5+.5*projectedDepth(depthZ)/depthZ;
#endif
}`;

// Rain and snow use world-space positions in a repeating volume around
// the visitor. Test against the scene depth so walls occlude distant drops.
export const fallVertex=frame+`
out vec2 uv;
out float alpha;
out float snow;
void main(){
  float id=float(gl_InstanceID);
  vec3 seed=fract(vec3(id)*vec3(.1031,.1030,.0973));
  seed+=dot(seed,seed.yzx+33.33);
  seed=fract((seed.xxy+seed.yzz)*seed.zyx);
  snow=step(fract(id*.61803),front.z/max(.001,front.y+front.z));
  float size=.4+.94*seed.z;
  float scale=mix(.39,.24-.09*seed.y,snow);
  vec3 speed=vec3(breeze.xy*22.*breeze.z*scale,mix(-9.-4.*seed.x,-.38-.64*seed.x-.24*size,snow)).xzy;
  vec3 p=seed*20.-eye;
  p.y+=speed.y*clock;
  p.xz+=advection*scale+breeze.xy*breeze.z*.59*sin(.93*clock+seed.x*2.);
  p.xz+=snow*(.09+.31*seed.y)*vec2(sin(clock*(.72+seed.z)+id),cos(clock*(.56+seed.x)+id));
  p=mod(p+10.,20.)-10.;
  float d=length(p);
  alpha=smoothstep(.55,2.,d)*(1.-smoothstep(7.4,10.,d))*mix(.32,.54+.36*seed.y,snow);
  const vec2 corners[6]=vec2[6](vec2(-1.,-1.),vec2(-1.,1.),vec2(1.,1.),
    vec2(-1.,-1.),vec2(1.,1.),vec2(1.,-1.));
  uv=corners[gl_VertexID];
  float radius=mix(.007*(.75+.55*seed.z),.019*size,snow);
  p+=rightDir*radius*uv.x+mix(.012*speed,upDir*radius,snow)*uv.y;
  float z=dot(p,forwardDir);
  gl_Position=vec4(vec2(dot(p,rightDir),dot(p,upDir))*lens,projectedDepth(z),z);
}`;
export const fallFragment=`
in vec2 uv;
in float alpha;
in float snow;
uniform vec3 ambientTint;
out vec4 color;
void main(){
  float soft=1.-smoothstep(.23,1.,length(uv));
  color=vec4(mix(vec3(.69,.79,.89),vec3(.99),snow)*(.32+.68*ambientTint),alpha*soft);
}`;
