import {buildGreatSaloon} from './greatSaloon.js';
import {terraceDoor} from './terraceDoor.js';
import {buildLibrary,libraryGLSL} from './library.js';
import {box,quad,surface} from './mesh.js';
import {buildHalls} from './halls.js';
import {buildSalons} from './salons.js';
import {buildSouthWing,southLighting} from './southWing.js';
import {groundPlan,groundFurniture,firstFurniture} from './palacePlan.js';
import {firstPlan} from './palaceFirst.js';
import {buildPalaceRooms,palaceFloorGLSL} from './palaceRooms.js';
import {storey,buildPalaceStairs} from './palaceStairs.js';

// Inward normals in the coordinates of Plate XXXI.
const inward={E:[-1,0],W:[1,0],N:[0,1],S:[0,-1]};
function lining([e,s,side,w],door,{upper,thickness}) {
  const [de,ds]=inward[side], half=w/2;
  const frame=0xf5e7cb, shade=0xb49f7d, oak=0x73422b;
  const block=(u,y,t,b,h,d,c)=>box(s+de*u+ds*(thickness+t),22+(upper?storey:0)+y,
    -11-e+ds*u-de*(thickness+t),de?b:d,h,de?d:b,c);
  const hall=s===0;
  // Plate XXI, three higher sills in the older court return.
  const short=upper && side==='N' && s===28 && e>22;
  const sill=door?0:short?2.56:upper?1.11:1.21;
  const head=upper?(short?4.24:4.76):hall?4.32:door?3.44:4.05;
  const terrace=door && side==='W';
  const glazed=door?(terrace?1.24:head-.59):sill;
  surface(66,3);
  block(0,glazed,.056,w,head-glazed,.026,0xf2f6ef);
  surface(0,3);
  // The five garden-front bays have arched heads on the elevation.
  // Carry the moulding round the fanlight, behind the gathered silk.
  const arch=side==='W' && e===-12 && Math.abs(s)<10 && !door;
  const transom=head-(arch?w*.375:.63);
  const jamb=arch?transom:head;
  for(const sign of [-1,1]) {
    block(sign*(half+.077),sill,.082,.155,jamb-sill,.174,shade);
    block(sign*(half+.055),sill,.107,.11,jamb-sill,.159,frame);
    block(sign*(half-.031),sill,.084,.065,jamb-sill,.069,frame);
    if(!terrace && glazed<transom) {
      block(sign*w*.25,glazed,.089,.031,transom-glazed,.035,frame);
    }
  }
  if(arch) {
    const P=(u,y,t)=>[s+u,22+(upper?storey:0)+y,-11-e-thickness-t];
    const arc=(a,r,t)=>P((half+r)*Math.cos(a),transom+(.375*w+r)*Math.sin(a),t);
    const plaster=upper?0xc2cfc0:0xe1d7b9;
    for(let i=0;i<20;i++) {
      const a=i*Math.PI/20,b=(i+1)*Math.PI/20;
      // Cover the square corners of the glazing.
      quad(arc(a,0,.08),arc(b,0,.08),P(half*Math.cos(b),head+.006,.08),
        P(half*Math.cos(a),head+.006,.08),plaster);
      for(const [r,k,t,c] of [[-.052,0,.149,frame],[0,.143,.138,shade],[.019,.116,.162,frame]])
        quad(arc(a,r,t),arc(b,r,t),arc(b,k,t),arc(a,k,t),c);
      if(i%4===2) {
        const foot=t=>P(.034*Math.cos(t),transom+.04+.034*Math.sin(t),.126);
        quad(foot(a-.46),arc(a-.017,0,.126),arc(a+.017,0,.126),foot(a+.46),frame);
      }
    }
  } else {
    block(0,head,.071,w+.37,.13,.155,frame);
    block(0,head+.13,.119,w+.47,.058,.244,shade);
    block(0,head+.188,.126,w+.51,.056,.258,frame);
  }
  if(terrace) {
    block(0,0,.179,w+.04,.018,.39,oak);
    terraceDoor(block,w,head,true);
    return;
  }
  block(0,transom,.091,w,.085,.074,frame);
  block(0,glazed,.095,.078,jamb-glazed,.078,frame);
  if(!terrace && glazed<transom) {
    for(const h of [1,2]) block(0,glazed+h*(transom-glazed)/3,.09,w,.034,.047,frame);
  }
  if(!door) {
    block(0,sill-.105,.119,w+.37,.105,.27,frame);
    return;
  }
  surface(61,3);
  block(0,0,.038,w,glazed,.105,0x482e21);
  for(const sign of [-1,1]) {
    const x=sign*w/4;
    block(x,0,.109,half-.024,glazed,.061,oak);
    for(const [y,h] of [[.115,.62],[.95,glazed-1.13]]) if(h>.05) {
      block(x,y,.15,half-.195,h,.035,0x49291b);
      block(x,y+.052,.163,half-.286,h-.104,.043,0x895737);
    }
    block(sign*.108,.99,.153,.084,.24,.082,0xbe914f);
    block(sign*.169,1.113,.21,.19,.045,.066,0xe7bf70);
  }
}

export function buildInterior() {
  for(const plan of [groundPlan,firstPlan]) {
    buildPalaceRooms(plan);
    for(const window of plan.windows) lining(window,false,plan);
    for(const door of plan.outerDoors) lining(door,true,plan);
  }
  buildPalaceStairs();
  buildLibrary();
  buildHalls();
  buildGreatSaloon();
  buildSalons();
  buildSouthWing();
  surface(0);
}

// Bake the diffuse wash and contact shade in plan at 10 samples/metre.
// R measures proximity to projecting masonry, G and B the light reaching
// in from the casements, with a wider blue component for reflected light.
export function lightMap({walls,columns,windows,outerDoors,upper}=groundPlan) {
  const pixels=new Uint8Array(512*896*4);
  function paint(e,s,u,v,pad,channel,falloff) {
    const l=Math.floor((e+15-pad)*10),r=Math.ceil((u+15+pad)*10);
    const t=Math.floor((s+44.8-pad)*10),b=Math.ceil((v+44.8+pad)*10);
    for(let j=Math.max(0,t);j<Math.min(b,896);j++) for(let i=Math.max(0,l);i<Math.min(r,512);i++) {
      const x=(i+.5)/10-15,y=(j+.5)/10-44.8;
      const dx=Math.max(e-x,0,x-u),dy=Math.max(s-y,0,y-v);
      const k=(j*512+i)*4+channel;
      pixels[k]=Math.max(pixels[k],255*falloff(dx,dy));
    }
  }
  for(const rect of [...walls,...columns.map(([a,b])=>[a-.3,b-.3,a+.3,b+.3])])
    paint(...rect,1.6,0,(x,y)=>Math.exp(-3.4*Math.hypot(x,y)));
  for(const [e,s,side] of [...windows,...outerDoors]) {
    const [a,b]=inward[side];
    const u=e+a*2.1,v=s+b*2.1;
    paint(u,v,u,v,7,1,(x,y)=>Math.exp(-.55*(x*b+y*a)**2-.091*(x*a+y*b)**2));
    paint(u,v,u,v,10,2,(x,y)=>Math.exp(-.037*(x*x+y*y)));
  }
  for(const item of (upper?firstFurniture:groundFurniture))
    paint(...item,.8,3,(x,y)=>Math.exp(-5*Math.hypot(x,y)));
  return pixels;
}

// Stack both levels in a single atlas. Sampling by world height lets
// the staircases share light with the rooms at either end.
export function floorLights() {
  const pixels=new Uint8Array(512*1792*4);
  pixels.set(lightMap(groundPlan));
  pixels.set(lightMap(firstPlan),pixels.length/2);
  return pixels;
}

// Separate pass. There is no exterior terrain, sky or reflected lake in
// the palace, and its walls never contribute to the outdoor shadow map.
export const palaceFragment=`
in vec3 pos,n;
flat in vec4 pigment;
out vec4 color;
uniform vec3 eye,ambientTint,solar;
uniform float dusk;
uniform sampler2D grain,wash,surveys,collections;
in vec2 pictureUV;
float noise(vec2 p){return texture(grain,p/256.).r;}
void main() {
  vec3 view=eye-pos;
  vec3 N=dot(n,view)>0.?n:-n;
  float type=pigment.a, h=pos.y-22.;
  bool upper=h>=5.379;
  if(upper) h-=5.38;
  float tex=noise((pos.xz+pos.y*vec2(.37,.63))*13.)-.5;
  vec3 base=pigment.rgb;
  ${libraryGLSL} else if(type==66.) {
    float sky=smoothstep(1.,3.6,h);
    vec3 glass=mix(vec3(.84,.86,.71),vec3(1.,1.05,1.12),sky);
    if(abs(pos.x)<9.3 && pos.z>0.) {
      // A soft treeline across the western lights, seen through old glass.
      vec3 sight=normalize(-view);
      float x=sight.x*48.+pos.x;
      float line=.033+.11*noise(vec2(x*.36,34.))+.042*noise(vec2(x*2.3,23.));
      float trees=1.-smoothstep(line-.038,line+.038,sight.y+(pos.y-23.69)/72.);
      glass=mix(glass,vec3(.52,.61,.47)+.19*noise(vec2(x,sight.y*33.)),trees*.77);
    }
    color=vec4(glass*ambientTint*(1.-.59*dusk)+.04*tex,1.);
    return;
  } else if(type==111.) {
    // Silvered pier glasses. Project the opposite bank of five windows
    // into the plate, with a soft fall-off at the edge of the silver.
    vec2 hit=pos.xy-view.xy*(.29-pos.z)/max(.1,view.z);
    float bay=abs(mod(hit.x+2.,4.)-2.);
    float d=max(max(bay-.84,abs(hit.x)-8.84),abs(hit.y-30.31)-1.76);
    float panes=smoothstep(.015,.1,min(bay,abs(mod(hit.y-28.48,.75)-.375)));
    float gleam=(1.-smoothstep(-.1,.1,d))*(.61+.39*panes);
    base=mix(base,vec3(.55,.64,.61),.54)+.35*gleam*(1.-.8*dusk)+.04*tex;
  } else if(type==64.||type==65.) {
    ${palaceFloorGLSL}
  } else if(type==61.) {
    vec2 q=vec2(abs(N.z)>.5?pos.x:pos.z,pos.y);
    base+=vec3(1.,.7,.4)*(.11*(noise(q*vec2(116.,3.))-.5)+.042*tex);
  } else if(type==14.) {
    vec2 q=pos.xz/vec2(.68,.54);
    vec2 edge=abs(fract(q)-.5);
    base+=.05*tex+.075*(noise(floor(q)+.5)-.5)-.14*smoothstep(.48,.5,max(edge.x,edge.y));
  } else base+=.024*tex;
  vec2 p=vec2(4.-pos.z,44.8+pos.x+(upper?896.*.1:0.));
  vec4 irradiance=texture(wash,(p+vec2(-N.z,N.x)*.24)/vec2(51.2,179.2));
  vec3 light=irradiance.rgb;
  // The north wall of the state staircase spans both storeys. Keep
  // the edge shade at the real floor and soffit, off the shield.
  bool landing=pos.x< -19.68 && pos.x> -20.64 && pos.z< -12.54 && pos.z> -20.17;
  if(landing) {
    float blend=smoothstep(4.25,6.5,pos.y-22.);
    vec2 q=(vec2(4.-pos.z,44.8+pos.x)+vec2(-N.z,N.x)*.24)/vec2(51.2,179.2);
    light=mix(texture(wash,q).rgb,texture(wash,q+vec2(0.,.5)).rgb,blend);
  }
  float high=smoothstep(0.,.62,solar.y);
  float direct=light.g*(.12+.17*high)*(.8+.2*N.y);
  float edge=min(abs(h),abs((upper?5.6:4.95)-h));
  if(landing) edge=min(abs(pos.y-24.69),abs(32.98-pos.y));
  float occlusion=1.-.19*light.r*(.26+.74*abs(N.y))-.19*exp(-edge*4.);
  float relief=dot(N,vec3(-.072,.085,.096));
  vec3 tint=vec3(1.,.976,.938)*(.69+relief+.152*light.b)+vec3(1.,.96,.89)*direct;
  vec3 lit=base*(tint*ambientTint+dusk*vec3(.40,.265,.143)*(.9+relief-.34*light.g))*occlusion;
  // Keep the light cut-off inside the masonry. The exposed faces are
  // at z = -9.53 and -2.84, where interpolated positions can straddle it.
  if(!upper && pos.x< -10. && pos.x> -28. && pos.z> -9.60 && pos.z< -2.77) {
    float lamp=min(length(pos-vec3(-16.09,23.336,-6.93)),min(length(pos-vec3(-17.83,23.22,-3.84)),length(pos-vec3(-27.32,23.6,-7.76))));
    lit+=base*vec3(1.,.72,.33)*(.18+.67*dusk)/(1.+lamp*lamp*1.83);
    vec3 pendant=pos.x> -20.8?vec3(-15.93,25.34,-6.33):vec3(-24.62,25.07,-7.48);
    vec3 ray=pendant-pos;
    float pool=(.48+.52*max(0.,dot(N,normalize(ray))))/(1.+.56*dot(ray,ray));
    // The gallery shades the shelves below and the return over the door.
    if(pos.x> -20.58 && h<2.69) {
      float east=smoothstep(7.56,8.74,-pos.z)*smoothstep(13.3,14.3,-pos.x);
      float north=smoothstep(18.5,19.9,-pos.x)*smoothstep(4.13,4.87,-pos.z);
      lit*=1.-.27*max(east,north)*smoothstep(.1,2.65,h);
    }
    lit+=base*vec3(1.,.79,.55)*(.13+1.23*dusk)*pool;
  }
  if(!upper && pos.x> -10. && pos.x<28.) {
    // Light pools under the lustres and the smaller cloakroom pendant.
    float lamp=min(length(pos-vec3(0.,25.4,-17.97)),length(vec3(abs(pos.x)-5.43,pos.y-25.4,pos.z+4.77)));
    lamp=min(lamp,length(vec3(abs(pos.x)-2.264,pos.y-24.45,pos.z+22.87)));
    lamp=min(lamp,length(pos-vec3(7.99,25.5,-16.56)));
    lamp=min(lamp,length(pos-vec3(13.591,25.23,-6.243)));
    lamp=min(lamp,length(pos-vec3(22.6,25.23,-5.81)));
    lamp=min(lamp,length(pos-vec3(24.646,25.23,-18.47)));
    lit+=base*vec3(1.,.76,.43)*(.18+.79*dusk)/(1.+lamp*lamp*.29);
  }
  ${southLighting}
  if(h<.025) lit*=1.-.46*irradiance.a;
  if(upper && abs(pos.x)<10. && pos.z> -9.75) {
    // Pair of candle lustres over the two parquet stars.
    vec3 ray=vec3(abs(pos.x)-5.43,pos.y-31.16,pos.z+4.77);
    float pool=(.62-.38*dot(N,normalize(ray)))/(1.+.24*dot(ray,ray));
    lit+=base*vec3(1.,.78,.49)*(.22+1.52*dusk)*pool;
  }
  if(!upper && pos.x< -10. && pos.x> -19. && pos.z< -12.33 && pos.z> -21.) {
    vec3 ray=vec3(pos.x+12.95,pos.y-24.13,abs(pos.z+16.595)-1.34);
    lit+=base*vec3(1.,.72,.39)*(.24+1.04*dusk)/(1.+1.28*dot(ray,ray));
  }
  if(landing) {
    float lamp=length(vec3(pos.x+20.08,pos.y-27.38,abs(pos.z+16.58)-2.72));
    lit+=base*vec3(1.,.66,.3)*(.28+.88*dusk)/(1.+lamp*lamp*2.5);
  }
  color=vec4(lit,1.);
}`;
