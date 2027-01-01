import {handLight} from './illumination.js';
import {curtainId,hangCurtains} from './curtains.js';
import {bookHall} from './bookHall.js';
import {buildBookStair} from './libraryGallery.js';
import {levels} from './schemePlan.js';
import {relocate} from './schemeFixtures.js';
import {e2Plan} from './e2Plan.js';
import {buildE2Interior,buildE2Panes,furnishWing} from './e2Wings.js';
import {loomGLSL} from './looms.js';
import {upholsteryGLSL} from './upholstery.js';
import {palaceTemperature} from './palaceHeat.js';
import {sash,projection,innerSetback} from './palaceSash.js';
import {palaceSun} from './windowSun.js';
import {stairLighting} from './stairLight.js';
import {libraryFunctions,libraryLighting} from './libraryLight.js';
import {privateLightGLSL,privateShading,wallSilk} from './jozefLight.js';
import {palaceFloor,palaceLift} from './palaceThresholds.js';
import {palaceLight,windowGlow,householdGLSL} from './illumination.js';
import {buildBackStairs} from './backStairs.js';
import {atticRise,cellarRise} from './backStairPlan.js';
import {cellarPlan} from './cellarPlan.js';
import {atticPlan} from './atticPlan.js';
import {atticFloorGLSL} from './attic.js';
import {buildCellars} from './cellars.js';
import {centralLighting} from './centralRooms.js';
import {passageLighting} from './mainPassage.js';
import {terraceDoor} from './terraceDoor.js';
import {libraryGLSL} from './library.js';
import {box,quad,tri,surface} from './mesh.js';
import {northLighting} from './northWing.js';
import {southLighting,wingLighting} from './southWing.js';
import {groundPlan,groundFurniture,firstFurniture} from './palacePlan.js';
import {buildPalaceRooms,palaceFloorGLSL} from './palaceRooms.js';
import {storey,buildPalaceStairs} from './palaceStairs.js';

// Inward normals in the coordinates of Plate XXXI.
const inward={E:[-1,0],W:[1,0],N:[0,1],S:[0,-1]};
function lining(opening,door,plan,panes=false) {
  const [e,s,side,w]=opening;
  const {upper,thickness}=plan, attic=plan.level===2;
  const [de,ds]=inward[side], half=w/2;
  const frame=0xf5e7cb, shade=0xb49f7d, oak=0x73422b;
  const block=(u,y,t,b,h,d,c)=>box(s+de*u+ds*(thickness+t),palaceFloor+(attic?atticRise:upper?storey:0)+y,
    -11-e+ds*u-de*(thickness+t),de?b:d,h,de?d:b,c);
  const hall=s===0;
  const light=attic?{rows:2,jamb:2.39}:door?null:sash([e,s,side,w],upper);
  const reveal=plan.finishes?.18:thickness+projection(e,s,side);
  const offset=plan.finishes?-.135:light?innerSetback-reveal-.09:0;
  const roomLight=palaceLight(s,-11-e,upper);
  const leaf=(u,y,t,b,h,d,c)=>block(u,y,offset+t,b,h,d,c);
  const sill=attic?1.04:door?0:light.sill;
  const head=attic?2.39:door?(hall?4.32:3.44):light.head;
  const terrace=door && side==='W' && e!==20;
  const glazed=door?(terrace?3.26:head-.59):sill;
  if(panes) {
    // A single transparent surface per window, with normalised pane
    // coordinates for the chilled edges. No front/back double tint.
    const pt=(u,y)=>[s+de*u+ds*(thickness+offset+.05),palaceFloor+(attic?atticRise:upper?storey:0)+y,
      -11-e+ds*u-de*(thickness+offset+.05)];
    const a=pt(-half,glazed),b=pt(half,glazed),l=pt(-half,head),r=pt(half,head);
    if(panes!==true) {
      panes.push({across:!!ds,sign:ds?-ds:de,
        l:Math.min(a[0],r[0]),r:Math.max(a[0],r[0]),b:light?.loggia?palaceFloor+storey:door&&!upper?palaceFloor:a[1],t:r[1],
        n:Math.min(a[2],r[2]),f:Math.max(a[2],r[2])});
      return;
    }
    surface(66,attic?0:palaceLight(s,-11-e,upper));
    // Leave red and green for UVs. Blue describes the glazed rectangle
    // below a fanlight and the number of rows for condensation at the bars.
    const code=light?Math.round(100*(light.jamb-sill)/(head-sill))+(light.rows===4?110:0):0;
    // Encode the room's winter heating provision along with the horizontal UV bit.
    const heat=attic?0:palaceTemperature({inPalace:true,x:s+ds*(thickness+.5),
      z:-11-e-de*(thickness+.5),palaceRise:upper?storey:0},-12,900);
    const left=light?((Math.max(0,Math.min(63,Math.round(2*(heat+8))))+(light.removable?64:0))<<16)+code:0;
    const right=light?left+0x800000:0xff0000;
    tri(a,b,r,left,right,right+0xff00);
    tri(a,r,l,left,right+0xff00,left+0xff00);
    return;
  }
  surface(113,palaceLight(s,-11-e,upper));
  // The exterior modelling includes the projecting masonry and dressings.
  for(const i of [-1,1]) block(i*(half+.016),sill,-reveal/2,.036,head-sill,reveal,shade);
  block(0,head,-reveal/2,w,.041,reveal,shade);
  if(!door) block(0,sill-.044,-reveal/2,w,.044,reveal,frame);
  if(light?.loggia) {
    for(const sign of [-1,1]) {
      block(sign*(half+.014),0,-reveal/2,.04,sill,reveal,shade);
      block(sign*(half+.071),0,.08,.142,sill,.18,frame);
    }
    block(0,-.055,-reveal/2,w+.04,.068,reveal+.06,0xd7c8ab);
  }
  const arch=!!light?.rise;
  const jamb=light?.jamb??head;
  const transom=light?jamb:head-.63;
  // A timber box joins the two stops. Line the long reveal separately
  // so that the narrow dark rebate still reads from an oblique angle.
  const P=(u,y,t)=>[s+de*u+ds*(thickness+t),palaceFloor+(attic?atticRise:upper?storey:0)+y,
    -11-e+ds*u-de*(thickness+t)];
  const insert=light?.removable;
  if(light) {
    const far=-reveal-.07, near=offset+.133;
    for(const sign of [-1,1]) {
      const stile=(u,t,h)=>P(sign*(half-u),h,t);
      const bead=(a,t,b,v,c)=>quad(stile(a,t,sill),stile(b,v,sill),stile(b,v,jamb),stile(a,t,jamb),c);
      bead(.047,far,.031,near,0xbda886);
      bead(.031,near,.017,near+.024,0x927956);
      bead(.017,near+.024,.017,.068,0xe2d1ac);
      bead(.017,.068,.035,.086,frame);
      bead(.035,.086,0,.101,0xcab891);
    }
    if(!arch) quad(P(-half,head-.034,far),P(half,head-.034,far),
      P(half,head-.034,near),P(-half,head-.034,near),shade);
    quad(P(-half,sill+.032,far),P(half,sill+.032,far),P(half,sill+.032,near),
      P(-half,sill+.032,near),0xd2bc98);
    // A French door has a fixed transom, not a projecting window stool.
    const stool=light.loggia?.09:.255;
    quad(P(-half,sill+.012,near),P(half,sill+.012,near),
      P(half,sill+.012,stool),P(-half,sill+.012,stool),0xfff3db);
    for(const [a,b,d,k,c] of [[.012,-.004,stool,stool+.022,frame],[-.004,-.03,stool+.022,stool+.022,0xd8c59f],
      [-.03,-.053,stool+.022,stool,0x997756]]) {
      const r=half+.185;
      quad(P(-r,sill+a,d),P(r,sill+a,d),P(r,sill+b,k),P(-r,sill+b,k),c);
    }
  }
  for(const sign of [-1,1]) {
    surface(113,roomLight);
    block(sign*(half+.077),sill,.082,.155,jamb-sill,.174,shade);
    block(sign*(half+.055),sill,.107,.11,jamb-sill,.159,frame);
    if(insert) surface(245,roomLight);
    leaf(sign*(half-.031),sill,.084,.065,jamb-sill,.069,frame);
    if(!terrace && glazed<transom) {
      leaf(sign*w*.25,glazed,.089,.031,transom-glazed,.035,frame);
    }
  }
  if(arch) {
    surface(113,roomLight);
    const arc=(a,r,t)=>P((half+r)*Math.cos(a),transom+(.375*w+r)*Math.sin(a),t);
    const plaster=upper?0xc2cfc0:0xe1d7b9;
    for(let i=0;i<14;i++) {
      const a=i*Math.PI/14,b=(i+1)*Math.PI/14;
      // Cover the square corners of the glazing.
      quad(arc(a,0,.08),arc(b,0,.08),P(half*Math.cos(b),head+.006,.08),
        P(half*Math.cos(a),head+.006,.08),plaster);
      quad(arc(a,0,.08),arc(b,0,.08),arc(b,0,-reveal),arc(a,0,-reveal),shade);
      for(const [r,k,t,c] of [[-.052,0,.149,frame],[0,.143,.138,shade],[.019,.116,.162,frame]])
        quad(arc(a,r,t),arc(b,r,t),arc(b,k,t),arc(a,k,t),c);
      quad(arc(a,-.052,offset+.126),arc(b,-.052,offset+.126),arc(b,0,offset+.126),arc(a,0,offset+.126),frame);
      if(i>=3 && i<=11 && i%2===1) {
        const foot=t=>P(.034*Math.cos(t),transom+.04+.034*Math.sin(t),offset+.126);
        quad(foot(a-.46),arc(a-.017,0,offset+.126),arc(a+.017,0,offset+.126),foot(a+.46),frame);
      }
    }
  } else {
    surface(113,roomLight);
    block(0,head,.071,w+.37,.13,.155,frame);
    block(0,head+.13,.119,w+.47,.058,.244,shade);
    block(0,head+.188,.126,w+.51,.056,.258,frame);
  }
  // The moving pair is at the outer face of each reveal. Continue the
  // floor to the sill. The court has a dressed stone sill.
  if(door && !hall) {
    surface(14,3);
    block(0,-.072,-reveal/2,w+.02,.088,reveal+.05,0xcab899);
    surface(113,palaceLight(s,-11-e,upper));
  }
  if(terrace) {
    block(0,0,.179,w+.04,.018,.39,oak);
    terraceDoor(block,w,head,true);
    return;
  }
  if(door) {
    block(0,transom,.091,w,.085,.074,frame);
    block(0,glazed,.095,.078,jamb-glazed,.078,frame);
    return;
  }
  // Two opening leaves, with a rebated meeting stile and a fixed head.
  // The exterior pair follows the same grid on the far face of the reveal.
  if(!light.loggia)block(0,sill-.105,.119,w+.37,.105,.27,frame);
  else block(0,sill-.067,.065,w,.067,.12,frame);
  if(insert) surface(245,roomLight);
  leaf(0,sill,.09,w,.067,.075,frame);
  leaf(0,jamb-.067,.09,w,.067,.075,frame);
  leaf(0,sill,.095,.088,jamb-sill,.078,frame);
  leaf(.009,sill+.067,.142,.032,jamb-sill-.134,.018,shade);
  for(let i=1;i<light.rows;i++) {
    const level=sill+(jamb-sill)*i/light.rows;
    leaf(0,level,.09,w,i===3&&!arch?.091:.031,.047,frame);
  }
  const latch=sill+Math.min(1.04,(jamb-sill)*.47);
  surface(insert?245:18,insert?roomLight:3);
  // Espagnolette rod and the upper and lower keeps on the meeting stile.
  leaf(.009,sill+.052,.159,.012,jamb-sill-.104,.014,0xb68d51);
  for(const y of [sill+.06,jamb-.096])
    leaf(.009,y,.167,.042,.036,.024,0x84623a);
  leaf(.009,latch-.092,.158,.044,.184,.018,0x76542d);
  leaf(.009,latch-.013,.19,.027,.026,.056,0xb38a45);
  leaf(-.038,latch-.015,.221,.123,.03,.024,0xcca85e);
  for(const sign of [-1,1]) for(const h of [sill+.19,jamb-.29])
    leaf(sign*(half-.047),h,.134,.026,.1,.028,0x927045);
  if(!attic && !light.loggia) {
    hangCurtains(curtainId(opening),(u,y,d)=>P(u,y,.213+.035*d),half+.028,sill+.025,jamb,roomLight,false);
  }
  // The outer catch remains in place when the winter pair is in store.
  if(insert) {
    surface(18,3);
    block(0,latch-.048,-reveal-.041,.038,.096,.062,0x876538);
    block(.038,latch-.01,-reveal,.097,.022,.022,0xc69954);
  }
}

function glazing(panes) {
  for(const plan of levels) {
    for(const q of plan.windows) lining(q,false,plan,panes);
    for(const q of plan.outerDoors) lining(q,true,plan,panes);
  }

  buildE2Panes(panes);
}
export const paneBounds=[];
glazing(paneBounds);
export function buildPanes() {
  glazing(true);
  surface(0);
}
export function buildInterior(deferPavilions=false) {
  for(const plan of levels) {
    buildPalaceRooms(plan);
    for(const window of plan.windows) lining(window,false,plan);
    for(const door of plan.outerDoors) lining(door,true,plan);
  }
  for(const plan of levels)plan.build();
  relocate(([x,y,z])=>[z+16.35,y,-x-39.8],()=>buildPalaceStairs(true));
  buildBackStairs();
  relocate(([x,y,z])=>[x+Math.sign(x)*4.4,y,z-9.5],()=>buildBackStairs(true));
  buildCellars();
  buildBookStair();
  bookHall(levels[2].rails);
  buildE2Interior();
  // Software rendering has no per-room GPU cache.
  if(deferPavilions!==true)for(const upper of [false,true])
    furnishWing(upper,e2Plan(upper).items.filter(([,s])=>Math.abs(s)>=90));
  surface(0);
}

// Keep the original texture budget. Seven samples/metre cover both new returns.
// R measures proximity to projecting masonry, G and B the light reaching
// in from the casements, with a wider blue component for reflected light.
export function lightMap({walls,columns,windows,outerDoors,upper,furniture}=groundPlan) {
  const pixels=new Uint8Array(512*896*4);
  function paint(e,s,u,v,pad,channel,falloff) {
    const l=Math.floor((e+15-pad)*7),r=Math.ceil((u+15+pad)*7);
    const t=Math.floor((s+64.-pad)*7),b=Math.ceil((v+64.+pad)*7);
    for(let j=Math.max(0,t);j<Math.min(b,896);j++) for(let i=Math.max(0,l);i<Math.min(r,512);i++) {
      const x=(i+.5)/7-15,y=(j+.5)/7-64.;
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
    // Centre the broad component on the glass itself. A point on the
    // sill should face the sky, even before the first patch on the floor.
    paint(e,s,e,s,10,2,(x,y)=>Math.exp(-.031*(x*x+y*y)));
  }
  for(const item of (furniture??(upper?firstFurniture:groundFurniture)))
    paint(...item,.8,3,(x,y)=>Math.exp(-5*Math.hypot(x,y)));
  return pixels;
}

// The two principal floors occupy the left column, cellars and attic
// the right. Keep both dimensions below 2048 on smaller devices.
export const washWidth=1024, washHeight=1792;
export function floorLights() {
  const pixels=new Uint8Array(washWidth*washHeight*4);
  const row=512*4;
  for(const [i,plan] of [levels[0],levels[1],cellarPlan,levels[2]].entries()) {
    const tile=lightMap(plan);
    for(let j=0;j<896;j++) pixels.set(tile.subarray(j*row,(j+1)*row),
      ((i%2*896+j)*2+(i>>1))*row);
  }
  return pixels;
}

// Restrict each fragment to its own row of pendants. The model and
// light centres share the survey, with no new sampler on mobile.
function pavilionLamps(upper,sign) {
  const lamps=e2Plan(upper).lights.filter(([,s])=>s*sign>66-1);
  const bands=[66,90,96,105,112];
  return bands.slice(1).map((edge,i)=>{
    const line=lamps.filter(([,s])=>s*sign>=bands[i] && s*sign<edge);
    return (i?'else ':'')+'if(abs(pos.x)<'+edge+'.){'+line.map(([e,s])=>
      'distanceLamp=min(distanceLamp,distance(pos.xz,vec2('+s.toFixed(3)+','+(-11-e).toFixed(3)+')));').join('')+'}';
  }).join('\n');
}

// Opaque joinery first. Draw thin glass after the landscape and sky.
const apartmentLights=levels[1].lights.filter(([e,s])=>s>=48&&s<=66&&e<.5);
const apartmentLighting=wingLighting('true',[],[{lights:apartmentLights}]);
export const palaceFragment=`
in vec3 pos,n;
in vec4 pigment;
out vec4 color;
${handLight}
uniform vec3 eye,ambientTint,solar,flashOrigin,flashTint;
uniform bool treeLit;
uniform sampler2D iceLace;
uniform vec2 glassWind;
uniform float dusk,outsideTemp,wetGlass,glassTime,fromGarden;
uniform int craftLevel;
uniform sampler2D grain,wash,surveys,collections,berghaus,ancestors,folios;
in vec2 pictureUV;
in float room;
${windowGlow}
${householdGLSL}
float noise(vec2 p){return texture(grain,p/256.).r;}
${upholsteryGLSL}
${loomGLSL}
${privateLightGLSL}
${palaceSun(levels.slice(0,2))}
${libraryFunctions}
// Lamp positions, mirror elevations and floor finishes use survey heights.
void shadePalace(vec3 pos, vec3 view) {
  vec3 N=dot(n,view)>0.?n:-n;
  float type=round(pigment.a), h=pos.y-22.;
  bool cellar=h<-.21, attic=h>=${atticRise-.21}, upper=h>=5.379;
  // The attic shell is for the occupied loft. Its square plaster ceiling
  // would otherwise show above the pitched zinc roof between the dormers.
  if(attic && fromGarden>.5) discard;
  if(cellar) {
    float ramp=pos.x<0.?.34:.51;
    h+=${-cellarRise}+.36*clamp((48.+ramp-abs(pos.x))/(2.*ramp),0.,1.);
  }
  else if(attic) h-=${atticRise};
  else if(upper) h-=5.38;
  float tex=noise((pos.xz+pos.y*vec2(.37,.63))*13.)-.5;
  vec3 base=pigment.rgb;
  ${libraryGLSL} else if(type==66.) {
    if(cellar) {
      // The low barred lights open into narrow wells below the garden.
      float cold=(1.-smoothstep(-12.,6.,outsideTemp))*(.5+.5*tex);
      vec3 light=mix(vec3(.65,.70,.69),vec3(.85,.91,.93),cold);
      color=vec4(light*ambientTint*(1.-.59*dusk)+.04*tex,1.);
      return;
    }
    vec2 uv=pictureUV, xy=vec2(abs(N.z)>.5?pos.x:pos.z,pos.y);
    float code=round(pigment.b*255.);
    vec2 pane=fract(uv*(attic?vec2(2.,3.):vec2(4.,4.)));
    if(code>0. && !attic) {
      float split=mod(code,110.)*.01;
      pane.y=fract(uv.y*(code>110.?4.:3.)/split);
      if(uv.y>split) pane=vec2(.5);
    }
    vec2 rim=min(pane,1.-pane);
    float border=min(rim.x,rim.y);
    vec2 edge=min(uv,1.-uv);
    float cold=min(edge.x,edge.y*1.75);
    float metres=length(view);
    float closeGlass=1.-smoothstep(3.,11.,metres);
    float fleck=noise(xy*89.)*.35+noise(xy*22.)*.32+noise(xy*6.)*.33;
    float warmth=attic?0.:code>0.?smoothstep(3.,19.,pigment.r*32.-8.):.48;
    bool paired=code>0. && pigment.g<.5 && !attic;
    // Moisture gathers by the lower rail and the colder outside corners.
    float chill=outsideTemp+warmth*(paired?3.6:1.4);
    float freeze=1.-smoothstep(-14.,-.65,chill);
    vec2 gap=rim*(attic?vec2(.60,.45):vec2(.38,.81));
    float foot=1.-smoothstep(.025,.23,pane.y);
    float corner=(1.-smoothstep(.01,.16,gap.x))*(1.-smoothstep(.02,.19,gap.y));
    float damp=clamp(.42*foot+.46*corner+.66*(1.-smoothstep(.01,.11,cold))+.32*(fleck-.5),0.,1.);
    float breath=(1.-smoothstep(1.,12.,chill))*(1.-.72*freeze)*damp*(1.-.47*warmth);
    float frost=0.;
    if(freeze>.001) {
      float chillMap=noise(xy*vec2(3.1,2.1)+pos.z*.17);
      float depth=freeze*(.53+.91*chillMap)*(.023+.095*damp+.054*(1.-warmth)+.035*(1.-smoothstep(-28.,-12.,outsideTemp)));
      float fog=1.-smoothstep(.0,depth,min(gap.x,gap.y)+.048*(.5-fleck));
      float needles=0.;
      if(closeGlass>.0) {
        // Independent fans from the rails and stiles. Their roots stay put as the frost deepens.
        float phase=dot(pos.xz,vec2(.137,.341));
        vec2 along=xy*vec2(1.18,.94)+phase+.005*(fleck-.5);
        vec2 reach=clamp(gap/max(.032,depth*2.21),.002,.998);
        float a=texture(iceLace,vec2(along.x+.34*step(.5,pane.y),reach.y)).r;
        float b=texture(iceLace,vec2(along.y+.53*step(.5,pane.x),reach.x)).r;
        vec2 fade=1.-smoothstep(vec2(.30),vec2(.49),rim);
        needles=max(a*fade.y,b*fade.x)*closeGlass;
        if(craftLevel>0) {
          float fine=texture(iceLace,vec2(along.x*1.82+.23,clamp(reach.y*1.42,.002,.998))).r;
          needles=max(needles,.68*fine*closeGlass*fade.y);
        }
      }
      frost=freeze*min(1.,(.15+.29*damp+.3*fleck)*fog+.92*needles);
    }
    // Wind drives rain onto the upstream elevation. A sheltered pane
    // still catches spray, especially during a downpour.
    vec2 outward=fromGarden>.5?N.xz:-N.xz;
    float wet=wetGlass*smoothstep(-1.,3.,outsideTemp)*clamp(.72-dot(outward,glassWind)*.68,.19,1.);
    float drops=0.,shine=0.;
    if(wet>.002 && metres<6.) {
      vec2 cell=xy*vec2(74.,56.);
      float lane=noise(vec2(floor(cell.x)+.5,42.5));
      cell.y+=lane*8.;
      float move=smoothstep(.76,.97,lane)*smoothstep(.07,.78,wet);
      float time=glassTime*move*(3.+7.*lane);
      cell.y+=time-.65*sin(time);
      float seed=noise(floor(cell)+.5);
      vec2 bead=fract(cell)-.5-vec2(fract(seed*21.)-.5,fract(seed*7.)-.5)*.47;
      float radius=.061+.109*seed+.048*move;
      float dist=length(bead*vec2(1.,.95-.31*move));
      float aa=clamp(fwidth(dist),.026,.14);
      float shape=1.-smoothstep(radius-aa,radius+aa,dist);
      float beadLight=1.-smoothstep(.014,.092,length(bead+vec2(.047,.052)));
      float trail=move*(1.-smoothstep(.008,.037,abs(bead.x)))*smoothstep(.04,.19,bead.y);
      float visible=smoothstep(.31,.67,seed+.28*wet-.32+.31*(fleck-.5))*(1.-smoothstep(2.,6.,metres))*sqrt(wet);
      drops=(shape+.28*trail)*visible;
      shine=beadLight*visible*.66;
      // Longer, sparse rivulets. Each follows a shallow meander, stalls
      // briefly, then gathers speed. Positive local y trails above the drop.
      if(wet>.18 && metres<4.) {
        vec2 run=xy*vec2(17.,4.6);
        float strip=noise(vec2(floor(run.x)+.5,87.5));
        float tick=glassTime*(.34+strip*.94)+strip*25.;
        run.y+=tick-.14*sin(tick*6.);
        float id=noise(floor(run)+.5);
        float x=fract(run.x)-.5+.51*(id-.5)+.038*sin(xy.y*63.+id*6.)+.019*(fleck-.5);
        float y=fract(run.y)-.19;
        float head=length(vec2(x,y*2.35));
        float rivulet=(1.-smoothstep(.004,.023,abs(x)))*smoothstep(.01,.08,y)*(1.-smoothstep(.09,.68,y));
        float strength=smoothstep(.18,.76,wet)*smoothstep(.45,.71,id)*(1.-smoothstep(2.,4.,metres));
        drops=max(drops,strength*(1.-smoothstep(.034,.074,head)+.58*rivulet));
        shine=max(shine,strength*(1.-smoothstep(.006,.041,length(vec2(x+.019,y*2.35+.021)))));
      }
    }
    float ripple=noise(xy*vec2(6.,2.))-.5;
    vec3 ray=reflect(-normalize(view),N);
    float graze=pow(1.-clamp(dot(N,normalize(view)),0.,1.),3.);
    float glint=pow(max(dot(ray,sun),0.),64.)*sunBand.w*min(1.,beam.r*1.6);
    // A wavering reflection of the lit room on both leaves. Keep dark
    // apartments dark, including when viewed through a neighbouring pane.
    vec3 lamplight=max(windowLight(round(room)),festalLight(round(room)));
    float interiorGlow=dusk*(1.-fromGarden)*smoothstep(0.,.52,lamplight.r);
    float slope=dot(ray,vec3(N.z,0.,-N.x));
    vec2 highlight=vec2(slope+.03*ripple,ray.y+.04+.012*ripple);
    float streak=0.;
    if(interiorGlow>.001) {
      vec2 point=highlight*vec2(14.,8.);
      streak=1./(1.+dot(point,point));
      if(paired) {
        point+=vec2(.68*ray.z+.26*ray.x,.31+.29*ray.y);
        streak+=.39/(1.+dot(point,point)*1.7);
      }
    }
    vec3 glass=vec3(.54,.68,.72)*(.12+.87*ambientTint);
    glass+=lamplight*interiorGlow*(.17+.83*streak);
    glass=mix(glass,vec3(.85,.91,.97)*(.12+.88*ambientTint)+.19*lamplight*interiorGlow,
      clamp(frost+.44*breath,0.,1.));
    glass=glass*(1.-.42*drops)+vec3(shine)*(.22+.78*ambientTint)+glint*(1.-.8*frost);
    // Uneven cylinder glass catches the sky in vertical streaks. Keep
    // the western prospect clear when looking straight out.
    if(craftLevel>0 && length(view)<14.) {
      float streaks=noise(xy*vec2(16.,1.4)+ripple*.25)-.5;
      float sky=smoothstep(-.18,.36,ray.y+.06*streaks);
      vec3 skyHue=mix(vec3(.23,.29,.21),vec3(.57,.72,.88),sky);
      float weight=(1.-smoothstep(5.,14.,length(view)))*(.11+.48*graze)*(1.-frost);
      glass=mix(glass,skyHue*ambientTint+.145*streaks,weight);
      if(craftLevel>1) {
        float seed=noise(floor(xy*vec2(43.,67.))+.5);
        float bubble=length(fract(xy*vec2(43.,67.))-.5);
        glass+=weight*step(.96,seed)*(1.-smoothstep(.015,.063,abs(bubble-.14)));
      }
    }
    float alpha=.072+.055*ripple+.39*graze+.23*glint+.22*streak*interiorGlow+.28*fromGarden;
    // From outdoors, cool reflections mask the unlit rooms. Hold back
    // the tint close to the glass so the joinery and drapery show through.
    if(fromGarden>0. && dusk>0. && (!attic || windowLights[0].r>0.)) {
      vec3 lamp=lamplight;
      float lit=smoothstep(0.,.43,lamp.r);
      float farPane=smoothstep(3.,26.,length(view));
      vec3 night=vec3(.039,.061,.092)+.045*streak+.023*ripple;
      night+=lamp*(.97+.17*tex-.21*graze);
      night+=vec3(.15,.19,.24)*(frost+.4*breath+drops);
      glass=mix(glass,night,dusk*fromGarden);
      alpha=mix(alpha,mix(.74,.32,lit)+farPane*mix(.14,.39,lit)+.1*graze,dusk*fromGarden);
    }
    alpha+=.07*(1.-smoothstep(0.,.09,border))+.29*breath+.81*frost+.34*drops+.19*shine;
    color=vec4(glass,clamp(alpha,.055,.91));
    return;
  } else if(type==122. || type==123.) {
    // Let fine thread and the damask repeat merge into the ground at a distance.
    vec2 cloth=abs(N.y)>.7?pos.xz:vec2(abs(N.z)>.7?pos.x:pos.z,pos.y);
    vec2 span=fwidth(cloth);
    float close=1.-smoothstep(.002,.009,max(span.x,span.y));
    base+=.042*tex+.038*close*(noise(cloth*224.)-.5);
    if(type==123.) {
      vec2 q=cloth*vec2(7.,5.);
      q.x+=.5*mod(floor(q.y),2.);
      vec2 leaf=abs(fract(q)-.5);
      float damask=1.-smoothstep(.024,.082,abs(leaf.x-.185*sin(7.8*leaf.y)));
      base*=1.+.072*damask*(1.-smoothstep(.008,.047,max(span.x,span.y)));
    }
  } else if(type==111.) {
    // The paired pier glasses look back into the court hall. Project
    // onto its floor and three elevations, softening the silvering.
    if(!upper && !cellar && abs(pos.z+31.266)<.05 && abs(pos.x)<4.36) {
      vec3 origin=vec3(pos.x,h,-31.-pos.z);
      vec3 ray=normalize(vec3(-view.x,-view.y,max(.001,abs(view.z))));
      vec3 t=abs(mix(vec3(-12.91,0.,0.),vec3(12.91,4.95,13.41),step(vec3(0.),ray))-origin)
        /max(abs(ray),vec3(.0001));
      float reach=min(t.x,min(t.y,t.z));
      vec3 hit=origin+ray*reach;
      vec3 c=vec3(.68,.63,.51);
      if(reach==t.y) {
        if(ray.y<0.) {
          float tile=sin(3.74*(hit.x+hit.z))*sin(3.74*(hit.z-hit.x));
          c=mix(vec3(.38,.34,.31),vec3(.71,.65,.55),smoothstep(-.67,.67,tile));
          c=mix(c,vec3(.41,.19,.13),1.-smoothstep(4.94,5.07,
            max(abs(hit.x),abs(hit.z-6.75)*1.365)));
        } else c=vec3(.83,.79,.71);
      } else {
        float u=reach==t.x ? hit.z : abs(hit.x);
        c*=.84+.16*smoothstep(1.,1.15,hit.y);
        if(reach==t.x) {
          vec2 panel=vec2(u-8.57,hit.y-2.77);
          c=mix(c,vec3(.44,.53,.46),1.-smoothstep(1.19,1.34,max(abs(panel.x),abs(panel.y))));
          c+=.19*(1.-smoothstep(.04,.16,abs(length(panel)-.98)));
          c=mix(c,vec3(.34,.23,.16),1.-smoothstep(.92,1.1,max(abs(panel.x),hit.y)));
          float entry=1.5;
          float opening=max(abs(u-entry)/.975,hit.y/3.24);
          c*=.48+.52*smoothstep(.93,1.04,opening);
        } else {
          float bay=26./7.;
          vec2 q=vec2(u-bay*clamp(round(u/bay),1.,3.),hit.y-1.5);
          float arch=max(abs(q.x)-.795,max(-q.y,q.y-2.39-.60*sqrt(max(0.,1.-1.58*q.x*q.x))));
          float panes=smoothstep(.008,.105,min(abs(q.x),abs(mod(q.y+.399,.798)-.399)));
          c+=vec3(.65,.79,.92)*(1.-smoothstep(-.08,.08,arch))*(.36+.64*panes)*(1.-dusk);
          c*=.55+.45*smoothstep(1.21,1.34,max(u,hit.y*.34));
          float glow=length(vec2(u-2.264,hit.y-2.45));
          c+=vec3(1.,.69,.31)*dusk/(1.+22.*glow*glow);
        }
      }
      // Shafts intervene before the plaster. Work on the illuminated
      // portion of the ray only, including views down on to the paving.
      for(int j=0;j<2;j++) {
        float travel=((j==0?2.5:11.)-origin.z)/max(ray.z,.001);
        vec3 col=origin+travel*ray;
        float r=col.y<.67?.41:col.y>4.32?.4:.30;
        float sep=abs(abs(col.x)-5.57)*ray.z/max(.001,length(ray.xz));
        float mask=(1.-smoothstep(r-.055,r+.055,sep))*step(0.,travel)*step(travel,reach);
        c=mix(c,vec3(.86,.79,.65)*(.96-.33*smoothstep(.06,.32,sep)),mask);
      }
      base=mix(c,vec3(.52,.63,.61),.32)+.036*tex;
    } else {
      // The upper hall faces seven court windows, the saloon nine garden windows.
      bool court=pos.z< -30.;
      float span=court?pos.z+44.41:2.41-pos.z;
      vec2 hit=pos.xy-view.xy*span/max(.1,court?-view.z:view.z);
      float pitch=court?26./7.:34./9.;
      float bay=abs(hit.x-pitch*round(hit.x/pitch));
      float d=max(max(bay-.84,abs(hit.x)-(court?11.91:15.88)),abs(hit.y-30.31)-1.76);
      float panes=smoothstep(.015,.1,min(bay,abs(mod(hit.y-28.48,.75)-.375)));
      float gleam=(1.-smoothstep(-.1,.1,d))*(.61+.39*panes);
      base=mix(base,vec3(.55,.64,.61),.54)+.35*gleam*(1.-.8*dusk)+.04*tex;
    }
  } else if(type==64.||type==65.) {
    ${palaceFloorGLSL}
  } else if(type==121.) {
    ${atticFloorGLSL}
  } else if(type==112.) {
    // Worn limewash with irregular courses showing through the plaster.
    vec2 q=abs(N.z)>.72?pos.xy:abs(N.x)>.72?pos.zy:pos.xz;
    q/=vec2(.34,.125);
    vec2 span=fwidth(q);
    q.x+=.5*mod(floor(q.y),2.);
    vec2 joint=smoothstep(vec2(.449,.423),vec2(.5),abs(fract(q)-.5))*
      (1.-smoothstep(vec2(.17),vec2(.84),span));
    float worn=noise(q*.23);
    base+=.065*tex+.09*(worn-.5)+.08*(noise(floor(q)+.5)-.5);
    base-=max(joint.x,joint.y)*(.055+.115*worn);
    if(cellar) {
      float tide=1.-smoothstep(.02,.62,h-.24*worn-.1*tex);
      base*=1.-tide*(.16+.16*worn);
    }
  } else if(type==114.) {
    // Over-and-under willow rods, fading out before the weave aliases.
    vec2 q=vec2((abs(N.x)>.68?pos.z:pos.x)*24.,pos.y*53.);
    float detail=1.-smoothstep(.24,.75,max(fwidth(q.x),fwidth(q.y)));
    float weave=cos(q.x*3.14159)*cos(floor(q.y)*3.14159);
    base+=.062*tex+detail*(.082*weave-.126*smoothstep(.32,.5,abs(fract(q.y)-.5)));
  } else if(type==17.) {
    // Local leaf coordinates keep quarter-sawn oak attached to the swing.
    vec2 q=pictureUV;
    float curl=noise(q*vec2(7.,1.8));
    float line=noise(vec2(112.*q.x+3.2*curl,3.*q.y));
    base*=.83+.19*line+.14*curl;
  } else if(type==132. || type==133.) {
    // Archive joinery. Stiles run vertically, shelf nosings and rails across.
    vec2 q=abs(N.y)>.7?pos.xz:vec2(abs(N.z)>.5?pos.x:pos.z,pos.y);
    if(type==133. && abs(N.y)<.7) q=q.yx;
    float curl=noise(q*vec2(7.2,1.3))-.5;
    q.x+=.014*curl+.0018*tex;
    float ringLine=noise(q*vec2(86.,2.7))-.5;
    base+=vec3(1.,.76,.51)*(.16*ringLine+.092*curl+.035*tex);
    if(craftLevel>0 && length(view)<7.) {
      float closeGrain=1.-smoothstep(.002,.012,fwidth(q.x));
      float ray=noise(q*vec2(27.,205.));
      base+=vec3(.12,.09,.054)*closeGrain*smoothstep(.68,.9,ray);
      if(craftLevel>1) base*=1.-.14*closeGrain*smoothstep(.7,.95,noise(q*vec2(354.,21.)));
    }
  } else if(type==134.) {
    // Cut edges of folded gatherings. Average away fine leaves before
    // the spacing falls below a pixel, keeping the darker signatures.
    vec2 q=abs(N.y)>.7?pos.xz:vec2(abs(N.z)>.5?pos.x:pos.z,pos.y);
    float band=q.y+.0008*sin(q.x*41.+q.y*61.)+.0004*tex;
    float px=fwidth(band);
    float section=noise(vec2(q.x*4.,band*83.))-.5;
    base*=1.+.16*section+.06*tex;
    if(craftLevel>0 && px<.009) {
      float leaf=noise(vec2(q.x*5.,band*510.))-.5;
      base*=1.+.25*leaf*(1.-smoothstep(.001,.006,px));
      if(craftLevel>1) base+=.058*(noise(q*vec2(236.,97.))-.5);
    }
  } else if(type==61.) {
    vec2 q=vec2(abs(N.z)>.5?pos.x:pos.z,pos.y);
    base+=vec3(1.,.7,.4)*(.11*(noise(q*vec2(116.,3.))-.5)+.042*tex);
  } else if(type==14.) {
    vec2 q=pos.xz/vec2(.68,.54);
    if(cellar) {
      q.x+=.5*mod(floor(q.y),2.);
      base+=.095*(noise(q*1.3)-.5)+.055*tex;
    }
    vec2 edge=abs(fract(q)-.5);
    base+=.05*tex+.075*(noise(floor(q)+.5)-.5)-.14*smoothstep(.48,.5,max(edge.x,edge.y));
  } else base+=.024*tex;
  vec2 p=vec2(4.-pos.z+((attic||cellar)?73.142857:0.),64.+pos.x+(upper?128.:0.));
  vec4 irradiance=texture(wash,(p+vec2(-N.z,N.x)*.24)/vec2(146.285714,256.));
  vec3 light=irradiance.rgb;
  // The north wall of the state staircase spans both storeys. Keep
  // the edge shade at the real floor and soffit, off the shield.
  bool landing=!attic && !cellar && pos.z> -20.12 && pos.z< -19.16 && pos.x<3.81 && pos.x> -3.82;
  if(landing) {
    float blend=smoothstep(4.25,6.5,pos.y-22.);
    vec2 q=(vec2(4.-pos.z,64.+pos.x)+vec2(-N.z,N.x)*.24)/vec2(146.285714,256.);
    light=mix(texture(wash,q).rgb,texture(wash,q+vec2(0.,.5)).rgb,blend);
  }
  float high=smoothstep(0.,.62,solar.y);
  // Follow the gradient of the sky wash towards the nearest opening.
  vec2 uv=p/vec2(146.285714,256.), stepUV=vec2(.64)/vec2(146.285714,256.);
  vec2 rise=vec2(texture(wash,uv+vec2(stepUV.x,0.)).b-texture(wash,uv-vec2(stepUV.x,0.)).b,
                 texture(wash,uv+vec2(0.,stepUV.y)).b-texture(wash,uv-vec2(0.,stepUV.y)).b);
  vec3 skyDir=normalize(vec3(rise.y,.035+.035*max(0.,2.9-h),-rise.x));
  if(type>=140. && type<152.)
    base=coverFinish(base,type,pos,N,normalize(view),skyDir,light.b*(1.-dusk),length(view));
  if((type>=152. && type<=166.) || type==101. || type==130.)
    base=wovenFinish(base,type,pos,N,normalize(view),skyDir,light.b*(1.-dusk),length(view));
  // Pale winter covers on summer seating, clear of the chapel and clergy rooms.
  if(!upper && pos.x>97.8 && pos.x<105.5 && pos.z> -11. && pos.z<16. && type>=140. && type<152.)
    base=mix(base,vec3(.81,.775,.67)*(.92+.13*tex),1.-smoothstep(0.,6.,outsideTemp));
  float face=max(0.,dot(N,skyDir));
  float direct=light.g*(.15+.12*high)*(.57+.72*face);
  float diffuseSky=light.b*(.12+.14*face);
  float edge=min(abs(h),abs((upper?5.6:4.95)-h));
  if(landing) edge=min(abs(pos.y-24.69),abs(32.98-pos.y));
  float occlusion=1.-.19*light.r*(.26+.74*abs(N.y))-.19*exp(-edge*4.);
  float relief=dot(N,vec3(-.072,.085,.096));
  vec3 tint=vec3(1.,.976,.938)*(.54+.55*relief+diffuseSky)+vec3(.93,.975,1.)*direct;
  // Keep moonlight cool at the casements. Let the pools under the
  // chandeliers and reading lamps carry the warmth of the room.
  float wickLevel=dusk>0.?householdLamp(pos.xz,upper):0.;
  float oil=dusk*wickLevel;
  float dayFill=1.-dusk;
  // In a darkened room the eye resolves more of the available sky light.
  float adaptation=1.+1.24*dusk*(1.-wickLevel);
  vec3 lit=base*(tint*ambientTint*adaptation+.11*windowLights[0]+oil*vec3(.114,.071,.033)*(.9+relief-.47*light.g))*occlusion;
  // The gallery belongs to the same window bays as the reading floor.
  // Neither the attic lanterns nor the passage sconces illuminate the presses.
  // Divide each partition at the centre of its closed leaf. The hinges
  // are set 35 mm off the wall axis, beyond the face of the door rails.
  bool longLibrary=upper && pos.x>(attic?-48.035:-47.965) && pos.x< -20.765 && pos.z> -11.535 && pos.z<0.;
  if(cellar || (attic && !longLibrary)) {
    // Keep the service levels independent of chandeliers in the halls.
    float e=-11.-pos.z,s=abs(pos.x);
    vec3 delta;
    if(cellar) {
      // Lantern centres in buildCellars. The passage is lit separately
      // from the two runs of stores, including the cross passages.
      float room=s<4.4?0.:s<10.?7.:s<19.82?14.5:s<28.?23.5:s<48.?4.+8.*floor(s/8.):51.;
      float side=e<0.?-5.5:5.5;
      if(s>56.18) {
        room=59.;
        side=e< -1.36?-6.:e<4.79?1.6:11.75;
      } else if(s>54.11) {
        room=55.2;
        side=5.6*clamp(round(e/5.6),-1.,2.);
      } else if(abs(e)<1.36) {
        side=0.;
        room=7.*round(s/7.);
      } else if(room==51.) {
        if(e>6.43) side=9.6;
        else if(e>0.) side=4.;
        else if(pos.x>0.) side=e< -6.46?-8.6:-4.;
      } else if(room==7. && e>0.) {
        side=e>5.71 && pos.x>0.?8.7:4.2;
      }
      delta=vec3(pos.x-(pos.x<0.?-room:room),pos.y-20.4,side-e);
    } else {
      // Lanterns at four metres either side of the stair axis, then
      // every eight metres. Local lights follow the room centres.
      delta=vec3(s-4.-8.*min(6.,round((s-4.)/8.)),h-2.39,e);
      if(s>53.6) {
        float bay=e<23.?6.*clamp(round(e/6.),0.,3.):27.+8.*clamp(round((e-27.)/8.),0.,2.);
        delta=vec3(s-55.2,h-2.39,e-bay);
      } else if(s<10. && abs(e)>1.23) {
        delta.x=s-(e<0.?4.75:(s<5.48?0.:7.5));
        delta.z=e-(e<0.?-6.4:7.3);
      } else if(s>=28. && s<48. && (e< -3.36 || e>1.23)) {
        delta.x=s-31.-7.*clamp(round((s-31.)/7.),0.,2.);
        delta.z=e-(e<0.?-4.94:4.4);
      } else if(s>=10. && s<28. && e>1.23) {
        delta.x=s-(s<16.?14.:s<23.?20.:25.);
        delta.z=e-4.4;
      }
    }
    float d2=dot(delta,delta);
    float pool=(.85+.31*dot(N,normalize(-delta)))/(1.+.34*d2);
    float shade=1.-.24*light.r*(.34+.66*abs(N.y))-.13*exp(-abs(h)*5.);
    vec3 day=ambientTint*((cellar?.20:.56)+relief+.22*light.b+direct);
    if(attic && s<10.) {
      // Soft daylight falls away from the five casements on each front.
      float gap=abs(s-3.71*min(2.,round(s/3.71)));
      day+=ambientTint*(.055+.24*exp(-gap*gap*.82))*smoothstep(2.,11.,abs(e))*(1.-dusk);
    }
    float rounds=windowLights[56].r/.48;
    float lamp=cellar?.095+.89*pool*(.39+.61*max(dayFill,rounds)):
      dayFill*(.07+.31*pool)+rounds*(.06+.94*pool);
    lit=base*shade*(day+lamp*vec3(1.,.736,.455));
    if(h<.025) lit*=1.-.46*irradiance.a;
    color=vec4(lit,1.);
    return;
  }
  // Keep the light cut-off inside the masonry. The exposed faces are
  // at z = -9.53 and -2.84, where interpolated positions can straddle it.
  // The library gallery and stair have bespoke two-storey projections.
  bool gallery=(!upper || pos.x> -20.8) && pos.x< -10. && pos.x> -28. && pos.z> -9.60 && pos.z< -2.77;
  // Only the west casements admit sun. The panelled wall above them is blind.
  bool shadedLibrary=longLibrary && (attic || sun.z<=0. || h>=4.76);
  float rayLight=shadedLibrary || (gallery && solar.y>0.)?0.:windowRay(pos,h,upper,N);
  vec3 daylightBeam=beam*sunBand.w;
  float reflected=light.b*max(0.,dot(skyDir,sun))*(.065+.12*face);
  lit+=base*daylightBeam*occlusion*(reflected+1.12*rayLight);
  ${libraryLighting}
  if(!upper && abs(pos.x)<17.) {
    // Three entrance pendants, two over the garden hall.
    bool entry=pos.z< -31. && abs(pos.x)<13.;
    if(entry || pos.z> -13.) {
      vec3 ray=entry?vec3(pos.x-9.*round(pos.x/9.),pos.y-25.4,pos.z+37.75):
                     vec3(abs(pos.x)-5.43,pos.y-25.4,pos.z+4.12);
      lit+=base*vec3(1.,.76,.43)*(.18*dayFill+.95*oil)/(1.+dot(ray,ray)*.29);
    }
  }
  bool familyRooms=!upper && pos.x>17. && pos.x<39. && pos.z> -11.5 && pos.z<0.;
  bool byCourt=!upper && pos.x>13. && pos.x<29.25 && pos.z< -34. && pos.z> -42.;
  bool lakeTea=!upper && pos.x>59. && pos.x<66. && pos.z> -11.5 && pos.z<2.;
  if(byCourt || lakeTea) {
    vec2 here=vec2(-11.-pos.z,pos.x);
    vec2 centre=byCourt?(pos.x<22.?vec2(27.,17.5):vec2(28.46,25.625)):
                          vec2(here.x< -6.335?-9.75:-2.92,62.5);
    vec3 delta=vec3(here-centre,h-(lakeTea && here.x>= -6.335?3.12:3.44));
    lit+=base*vec3(1.,.76,.43)*(.18*dayFill+1.28*oil)/(1.+.23*dot(delta,delta));
  } else if(familyRooms) {
    vec2 here=vec2(-11.-pos.z,pos.x);
    vec2 a=here-(pos.x<30.?vec2(-8.35,21.34):vec2(-8.51,34.5));
    vec2 b=here-(pos.x<30.?vec2(-2.65,25.8):vec2(-2.55,32.61));
    float dy=h-3.44;
    lit+=base*vec3(1.,.76,.43)*(.18*dayFill+1.28*oil)/(1.+.23*(min(dot(a,a),dot(b,b))+dy*dy));
  } else if(!upper && pos.x>10. && pos.x<28.) {
    float lamp=length(pos-vec3(13.591,25.23,-6.243));
    lamp=min(lamp,length(pos-vec3(22.6,25.23,-5.81)));
    lamp=min(lamp,length(pos-vec3(24.646,25.23,-18.47)));
    lit+=base*vec3(1.,.76,.43)*(.18*dayFill+.95*oil)/(1.+lamp*lamp*.29);
  }
  // Use the closest pendant in the dining suite without looping over the house.
  if(upper && pos.x>=13. && pos.x<57.5 && (pos.z<=-34. || (pos.x<24. && pos.z<=-31.)) && pos.z> -42.) {
    float ds=pos.x, de=-11.-pos.z;
    vec2 centre;
    if(de<23. && ds<24.) centre=vec2(ds<18.5?15.4:21.6,21.5);
    else if(ds<24.) centre=vec2(18.5,27.);
    else if(ds<44.) centre=vec2(clamp(34.+6.*round((ds-34.)/6.),28.,40.),27.);
    else if(ds<47.) centre=vec2(45.5,de<27.?25.:29.);
    else centre=vec2(ds<52.?49.5:54.75,27.);
    vec3 toLamp=vec3(vec2(ds,de)-centre,h-3.1);
    lit+=base*vec3(1.,.74,.44)*(.18*dayFill+1.28*oil)/(1.+.23*dot(toLamp,toLamp));
  } else if(upper && !attic && pos.x>=48. && pos.x<66. && pos.z> -11.5 && pos.z<2.) {
    ${apartmentLighting}
  } else if(!familyRooms && !lakeTea && !byCourt) { ${southLighting} }
  if(abs(pos.x)>66.) {
    float distanceLamp=20.;
    if(pos.x<0.) {
      if(upper){ ${pavilionLamps(true,-1)} }else{ ${pavilionLamps(false,-1)} }
    } else {
      if(upper){ ${pavilionLamps(true,1)} }else{ ${pavilionLamps(false,1)} }
    }
    float dy=h-3.35;
    lit+=base*vec3(1.,.74,.46)*(.16*dayFill+1.38*oil)/(1.+.26*(distanceLamp*distanceLamp+dy*dy));
  }
  // The wing lamps switch at the storey line, halfway up the sconces.
  if(!landing && !longLibrary) { ${northLighting} }
  // Regular spacing lets the two rows of pendants share one lookup.
  if(!longLibrary && !byCourt && !familyRooms && abs(pos.x)>=28. && (abs(pos.x)<48. || pos.z< -45.)) {
    float e=-11.-pos.z,s=abs(pos.x);
    vec2 nearest=s<48.?vec2(e< -1.25?-5.37:e>1.33?5.95:0.,clamp(30.+5.*round((s-30.)/5.),30.,45.)):
      vec2(e<41.2?37.6:45.1,s<54.04?51.:s>56.18?59.:55.11);
    if(!upper && pos.x>39. && pos.x<48. && e<.5)nearest=vec2(-5.25,43.5);
    vec3 delta=vec3(vec2(e,s)-nearest,h-3.2);
    lit+=base*vec3(1.,.74,.44)*(.18*dayFill+1.28*oil)/(1.+.23*dot(delta,delta));
  }
  ${privateShading}
  ${centralLighting}
  if(!longLibrary) { ${passageLighting} }
  if(!landing && h<.025) lit*=1.-.46*irradiance.a;
  bool hall=abs(pos.x)<13. && pos.z< -31. && pos.z> -44.5;
  if(upper && (hall || (abs(pos.x)<17. && pos.z> -13. && pos.z<2.5))) {
    // A single lustre in the hall, a pair over the saloon parquet stars.
    vec3 ray=hall?pos-vec3(0.,31.16,-36.45):vec3(abs(pos.x)-5.43,pos.y-31.16,pos.z+5.37);
    if(!hall && abs(pos.x)>8. && pos.z< -9.) {
      vec3 arm=vec3(abs(abs(pos.x)-12.98)-2.53,pos.y-30.56,pos.z+12.4);
      lit+=base*vec3(1.,.73,.4)*(.05*dayFill+.63*oil)/(1.+1.8*dot(arm,arm));
    }
    float r2=dot(ray,ray);
    float pool=(.32+.68*max(0.,-dot(N,ray)*inversesqrt(.001+r2)))/(1.+.29*r2);
    lit+=base*vec3(1.,.78,.49)*(.22*dayFill+1.74*oil)*pool;
  }
  if(!upper && abs(pos.x)<5. && pos.z< -21. && pos.z> -31.) {
    vec3 ray=vec3(abs(pos.x+.245)-1.34,pos.y-24.13,pos.z+26.85);
    lit+=base*vec3(1.,.72,.39)*(.24*dayFill+1.28*oil)/(1.+1.28*dot(ray,ray));
  }
  if(landing) {
    float lamp=length(vec3(abs(pos.x+.23)-2.72,pos.y-27.34,pos.z+19.712));
    lit+=base*vec3(1.,.66,.3)*(.28*dayFill+1.16*oil)/(1.+lamp*lamp*2.5);
  }
  ${stairLighting}
  // Furniture footprints are already baked in channel A. Carry a little
  // occlusion from the floor up the feet and into the skirting.
  if(!landing && h>=.025 && h<.32)
    lit*=1.-.24*irradiance.a*(1.-smoothstep(.025,.32,h))*(1.-.76*abs(N.y));
  float distanceToEye=length(view);
  if(craftLevel>0 && distanceToEye<16. && fromGarden<.5) {
    float nearMaterial=1.-smoothstep(4.,16.,distanceToEye);
    // The skirting, dado rail and cornice project 34, 38 and 50 mm
    // at their roots (palaceRooms). Restrict contact to the wall wash,
    // leaving the two-storey stair, furniture and open archways clear.
    if((type==0. || type==${wallSilk}.) && abs(N.y)<.05 && !landing && light.r>.28) {
      float wall=smoothstep(.28,.405,light.r);
      float below=(upper?5.6:4.95)-.29-h;
      float mould=.21*exp(-abs(below)*14.)+.17*exp(-abs(1.04-h)*27.)
                 +.091*exp(-abs(1.14-h)*36.)+.104*exp(-abs(h-.23)*43.);
      lit*=1.-nearMaterial*wall*mould;
    }
    vec3 V=normalize(view);
    vec3 ray=reflect(-V,N);
    float sheen=max(0.,dot(skyDir,ray));
    float windowArea=light.b*(1.-.9*dusk);
    vec2 plane=abs(N.y)>.7?pos.xz:vec2(dot(pos.xz,vec2(N.z,-N.x)),pos.y);
    if(type==61. || type==132. || type==133. || type==65. || type==64. || type==14. || type==17.) {
      // Open pores absorb wax along the grain. Marble shows broader veins.
      bool stone=type==64. || type==14.;
      if(type==17.) plane=pictureUV;
      if(type==133. && abs(N.y)<.7) plane=plane.yx;
      if(type==65.) {
        vec2 boards=vec2(-11.-pos.z,pos.x)/.72;
        plane=mod(floor(boards.x)+floor(boards.y),2.)>0.?boards:boards.yx;
      }
      float burl=noise(plane*vec2(4.,1.82))-.5;
      float line=noise(plane*vec2(132.,4.)+vec2(2.6*burl,.12*tex))-.5;
      float seam=1.-smoothstep(.004,.057,abs(noise(plane*2.6+burl)-.43));
      float openGrain=stone?.051*tex-.13*seam:.13*line+.05*burl;
      lit*=1.+nearMaterial*openGrain;
      // Broad, uneven wax on the parquet, a tighter image of the
      // casement on polished furniture. Keep the reflection colourless.
      bool wax=type==65.;
      float sealed=clamp(.64+.54*burl+.45*line-.23*seam,0.,1.);
      float gloss=stone?11.:wax?7.+7.*sealed:type==17.?16.:22.+32.*sealed;
      float amount=stone?.105:wax?.065+.085*sealed:type==17.?.092:.13+.21*sealed;
      if(!stone && distanceToEye<8.) {
        // Walkable gaps in the furniture plan lose wax first. Respect
        // the direction and the 12 cm width of each parquet strip.
        float close=1.-smoothstep(3.,8.,distanceToEye);
        float rubbed;
        if(wax) {
          float clear=1.-smoothstep(.06,.63,max(light.r,irradiance.a));
          float path=noise(pos.xz*vec2(1.07,1.63)+tex*.12);
          rubbed=clear*smoothstep(.22,.79,path+.13*line);
          float strip=noise(floor(plane*vec2(6.,1.))+.5);
          amount*=1.+close*(.25*(strip-.5)-.40*rubbed);
          gloss*=1.-.35*close*rubbed;
          lit*=1.+close*rubbed*vec3(.035,.047,.058);
        } else {
          // A broad rub across a working top, narrower and more
          // irregular at hand height on upright cabinet faces.
          float handling=1.-smoothstep(.08,.48,abs(h-.98));
          float contact=max(.86*max(0.,N.y),handling);
          rubbed=contact*smoothstep(.29,.82,noise(plane*vec2(5.,3.)+.31*burl));
          amount*=1.-.29*close*rubbed;
          gloss*=1.-.36*close*rubbed;
          lit*=1.+close*rubbed*vec3(.11,.083,.063);
        }
        if(craftLevel>1) {
          // Broken hairline scuffs through the finish. Average them
          // away as the camera drops towards a grazing angle.
          vec2 scratch=wax?pos.xz:plane;
          vec2 mark=vec2(scratch.x+.29*scratch.y,scratch.y-.29*scratch.x);
          float px=fwidth(mark.x);
          float stroke=noise(mark*vec2(163.,6.)+.29*burl);
          float cut=close*rubbed*(1.-smoothstep(.001,.007,px))*smoothstep(.69,.91,stroke);
          lit*=1.+cut*vec3(.18,.21,.23);
          amount*=1.-.65*cut;
        }
      }
      float graze=pow(1.-clamp(dot(N,V),0.,1.),3.);
      float polish=pow(clamp(sheen,0.,1.),gloss);
      vec3 specular=ambientTint*windowArea*(polish+graze*(wax?.54:.34));
      // Sunlight only where a ray actually passed through an opening.
      specular+=daylightBeam*rayLight*pow(clamp(dot(ray,sun),0.,1.),gloss*1.5);
      float contact=(!landing && h<.025)?1.-.46*irradiance.a:1.;
      lit+=nearMaterial*amount*specular*occlusion*contact;
      if(!stone) lit+=nearMaterial*dusk*lit*amount*graze;
      if(craftLevel>1 && distanceToEye<5.) {
        float pore=noise(plane*vec2(318.,38.)+burl);
        lit*=1.-.09*(1.-smoothstep(1.,5.,distanceToEye))*smoothstep(.64,.92,pore);
      }
    } else if(type==18. || type==69. || type==67. || type==107.) {
      bool metal=type==18. || type==69.;
      float oxide=0.;
      if(metal) {
        oxide=smoothstep(.35,.82,noise(plane*31.+.32*tex)+.2*tex);
        if(distanceToEye<6.) {
          // Repeated handling keeps the exposed parts of the fittings
          // brighter. Retain dark pinpricks in the rubbed metal.
          float handling=1.-smoothstep(.08,.51,abs(h-1.02));
          float close=1.-smoothstep(2.,6.,distanceToEye);
          float rub=close*handling*smoothstep(.22,.74,noise(plane*13.+tex*.09));
          float pits=smoothstep(.72,.93,noise(plane*171.+.6*tex))*
            (1.-smoothstep(.001,.006,max(fwidth(plane.x),fwidth(plane.y))));
          oxide=mix(oxide,1.,close*pits*.78)*(1.-rub*.81);
          lit*=1.+rub*vec3(.12,.105,.076)-close*pits*.13;
        }
        lit*=1.-nearMaterial*oxide*vec3(.22,.14,.065);
      }
      float gleam=pow(clamp(sheen,0.,1.),metal?54.-43.*oxide:12.);
      float grazing=pow(1.-clamp(dot(N,V),0.,1.),3.);
      if(type==67.) gleam*=.35+1.1*base.r;
      vec3 shine=metal?mix(base,vec3(1.,.92,.78),.46):vec3(.32,.275,.21);
      if(metal) {
        shine*=1.-oxide*vec3(.71,.62,.51);
        lit+=nearMaterial*shine*daylightBeam*rayLight*.62*
          pow(clamp(dot(ray,sun),0.,1.),68.-45.*oxide);
      }
      lit+=nearMaterial*shine*(ambientTint*windowArea*(.37*gleam+.11*grazing)
        +vec3(1.,.71,.39)*dusk*.085*grazing);
    } else if(type==122. || type==123. || type==127. || type==128. || type==109. || type==130.) {
      vec2 thread=plane*vec2(251.,197.);
      float atHand=1.-smoothstep(.21,.66,max(fwidth(thread.x),fwidth(thread.y)));
      float nap=cos(3.14159*thread.x)*cos(3.14159*thread.y);
      float loose=noise(plane*vec2(94.,9.))-.5;
      lit*=1.+nearMaterial*(.11*loose+.13*atHand*nap);
      lit+=nearMaterial*base*ambientTint*windowArea*.12*pow(1.-clamp(dot(N,V),0.,1.),2.);
    } else if(type==103. || type==105. || type==108. || type==68. || type==102.) {
      // Slightly warmer rag paper with a fine laid texture under raking light.
      float tooth=noise(plane*vec2(87.,276.))-.5;
      lit*=1.+nearMaterial*(vec3(.012,-.005,-.035)+.089*tooth);
    }
  }
  if(flashTint.r>0. && !cellar && !attic && pos.z> -12.) {
    float spill=smoothstep(-12.,0.,pos.z)*(.22+.78*light.b);
    float incidence=max(0.,dot(N,normalize(flashOrigin-pos)));
    lit+=base*flashTint*spill*(.11+.27*incidence);
  }
  // Deep jambs fill most of an oblique view. Give them the spill from
  // their own window instead of the ambient light of the occupied rooms.
  if(fromGarden>0. && dusk>0.) {
    vec3 spill=type==113.?max(windowLight(round(room)),festalLight(round(room))):vec3(0.);
    lit=mix(lit,base*(vec3(.085,.125,.19)+.91*spill)+.12*lit,dusk*fromGarden);
  }
  color=vec4(lit,1.);
}
void main() {
  shadePalace(pos-vec3(0.,${palaceLift},0.),eye-pos);
  if(color.a==1.) color.rgb+=handGlow(pos,dot(n,eye-pos)>0.?n:-n,pigment.rgb);
  if(pigment.a==254.) color=vec4(1.,.77+.09*sin(glassTime*11.+pos.y*34.),.29,1.);
  else if(treeLit) {
    vec3 offset=pos-vec3(1.84,${palaceLift+29.48},-2.12);
    float pool=max(0.,1.-length(offset*vec3(.24,.36,.24)));
    color.rgb+=pigment.rgb*vec3(1.,.55,.17)*pool*pool*(1.36+.04*sin(glassTime*7.));
  }
}`;
