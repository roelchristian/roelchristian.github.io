import {CASTLE,observingFloor} from './castlePlan.js';
import {ring,box,tri,quad,surface,tint,TAU} from './mesh.js';
import {daylight} from './daylight.js';
import {cl,sl} from './seasons.js';
import {guideStars} from './sky.js';

// The two halves of the fork carry a graduated altitude circle and
// counterweight. The long achromat rests facing the southern shutter.
export function refractor(x,y,z) {
  const limestone=0xaaa18a,slate=0x65625c,iron=0x26312e,brass=0xaa7938,
    gilt=0xe0bd72,ebony=0x201c19,glass=0x27464d;
  surface(0);
  box(x,y,z,.71,.07,.71,slate);
  for(const [h,r,l,R,c] of [
    [.07,.34,.07,.34,limestone],[.14,.34,.06,.267,slate],[.2,.267,.91,.21,limestone],
    [1.11,.21,.05,.278,slate],[1.16,.28,.078,.28,limestone],[1.238,.23,.06,.225,iron],
    [1.298,.212,.046,.21,brass],[1.344,.212,.015,.212,gilt],[1.359,.15,.085,.16,iron]
  ]) ring(x,y+h,z,r,l,R,c,12);
  for(let i=0;i<24;i++) {
    const a=i*TAU/24;
    box(x+.21*Math.sin(a),y+1.3,z+.21*Math.cos(a),.006,i%3?.018:.036,.01,ebony,-a);
  }
  for(const side of [-1,1]) {
    box(x,y+1.42,z+side*.143,.09,.36,.041,iron);
    box(x,y+1.48,z+side*.143,.096,.028,.049,gilt);
  }
  const cos=Math.cos(.61),sin=Math.sin(.61);
  function turn(start,end,r,R,colour,axis=false,lift=0,n=12) {
    const point=(angle,t,r)=>{
      const u=Math.sin(angle)*r+lift,v=Math.cos(angle)*r;
      return axis ? [x+v,y+1.76+u,z+t] : [x+t*cos-u*sin,y+1.76+t*sin+u*cos,z+v];
    };
    for(let i=0;i<n;i++) {
      const a=i*TAU/n,b=(i+1)*TAU/n;
      const A=point(a,start,r),B=point(b,start,r),C=point(b,end,R),D=point(a,end,R);
      quad(A,B,C,D,tint(colour,.91+.14*Math.cos(2*a)));
      tri(A,B,point(0,start,0),colour);
      tri(C,D,point(0,end,0),colour);
    }
  }
  surface(18);
  turn(-.24,.23,.043,.043,brass,true);
  turn(-.21,-.17,.167,.167,brass,true);
  turn(-.216,-.21,.145,.145,iron,true);
  turn(-.226,-.216,.106,.106,gilt,true);
  turn(-.265,-.226,.038,.046,ebony,true);
  turn(.17,.235,.085,.071,iron,true);
  turn(.235,.263,.042,.038,gilt,true);
  for(const segment of [
    [-.94,-.934,.023,.023,glass],[-.934,-.88,.038,.037,ebony],
    [-.88,-.704,.027,.03,gilt],[-.704,-.655,.049,.049,iron],
    [-.655,-.53,.053,.069,brass],[-.53,.864,.069,.085,0x73502f],
    [.864,1.024,.089,.092,brass],[1.024,1.059,.099,.099,gilt],
    [1.059,1.064,.09,.09,ebony],[1.064,1.067,.078,.078,glass]
  ]) turn(...segment);
  for(const t of [-.57,-.48,-.18,.12,.78,.847]) {
    const r=.078+(t+.57)*.012;
    turn(t,t+.037,r,r,brass);
    turn(t+.036,t+.044,r+.002,r+.002,gilt);
  }
  // Finder on two saddles, mounted above the main tube.
  for(const t of [-.47,-.16]) box(x+t*cos-.061,y+1.76+t*sin+.061,z,.034,.057,.032,iron);
  turn(-.59,-.035,.017,.025,brass,false,.143,8);
  turn(-.619,-.59,.015,.015,ebony,false,.143,8);
  turn(-.035,-.02,.027,.027,glass,false,.143,8);
  surface(0);
}

export function atRefractor(camera) {
  return Math.abs(camera.x-CASTLE.x)<2 && Math.abs(camera.z-CASTLE.z)<2 &&
    !camera.stair && !camera.mounted && !camera.boat && Math.abs(camera.y-CASTLE.y-observingFloor-1.7)<.95 &&
    (camera.x-CASTLE.x)**2+(camera.z-CASTLE.z)**2<1.95**2;
}

const words={
  en:['Moon','Polaris','Vega','Sirius','Mizar','Astronomical telescope','Below horizon','Daylight','Overcast','Sun shield','Below sill'],
  pl:['Księżyc','Polaris','Wega','Syriusz','Mizar','Luneta astronomiczna','Pod horyzontem','Światło dzienne','Zachmurzenie','Osłona słoneczna','Poniżej parapetu'],
  de:['Mond','Polaris','Wega','Sirius','Mizar','Astronomisches Fernrohr','Unter Horizont','Tageslicht','Bewölkt','Sonnenschutz','Unter der Brüstung']
};
const locale=()=>words[document.documentElement.lang]??words.en;

// Keep the original controls and their translation bindings intact.
export function observingPanel(panel,targets,range) {
  const lang=locale(),old=panel.getAttribute('aria-label');
  panel.setAttribute('aria-label',lang[5]);
  range.min=8;range.max=64;
  const restore=targets.map((b,i)=>{
    const nodes=Array.from(b.childNodes),title=b.getAttribute('title');
    b.textContent=lang[i];
    b.title=i===4?'Mizar · Alcor':lang[i];
    return ()=>{
      b.replaceChildren(...nodes);
      if(title===null) b.removeAttribute('title'); else b.title=title;
    };
  });
  return ()=>{
    panel.setAttribute('aria-label',old);
    range.min=2;range.max=20;
    restore.forEach(f=>f());
  };
}

export function sightVector(i,sky) {
  if(i===0) return sky.moon;
  const [a,b,c]=guideStars[i-1],u=Math.cos(sky.sidereal),v=Math.sin(sky.sidereal);
  const meridian=u*a+v*c;
  return [sl*meridian-cl*b,cl*meridian+sl*b,v*a-u*c];
}

const degrees=180/Math.PI;
// The shutter limits both manual pointing and the tracking drive.
export const lowestAltitude=Math.asin(.065);
export function observe(view,i,minutes,weather,label) {
  const sky=daylight(minutes,weather.day,weather),lang=locale();
  // The viewing ray leaves the movable roof shutters. Keep all close
  // architecture behind the field, including at very low elevations.
  view.x=CASTLE.x;view.y=CASTLE.y+observingFloor+6;view.z=CASTLE.z;
  // Acquire a visible guide on entry when the Moon has set or is new.
  // Once chosen, track that same object even as it sets.
  if(i===null) i=sky.solar[1]<-.06 && (sky.moon[1]<.065 || sky.fraction<.01)?1:0;
  let note='',altitude=view.pitch;
  if(i>=0) {
    const [x,y,z]=sightVector(i,sky);
    view.yaw=Math.atan2(x,-z);
    altitude=Math.asin(Math.max(-1,Math.min(1,y)));
    view.pitch=Math.max(lowestAltitude,altitude);
    if(y<=0) note=lang[6];
    else if(y<.065) note=lang[10];
    else if(sky.solar[1]>(i===0?.19:-.06)) note=lang[7];
    else if(weather.sky[0]>.88||weather.fog>.7) note=lang[8];
    else if(i===0) note=lang[0]+' '+Math.round(100*sky.fraction)+'%';
    else note=i===4?'Mizar · Alcor':lang[i];
  }
  const [sx,sy,sz]=sky.solar;
  const alignment=sy*Math.sin(view.pitch)+Math.cos(view.pitch)*(sx*Math.sin(view.yaw)-sz*Math.cos(view.yaw));
  const shield=alignment>.991;
  if(shield) note=lang[9];
  if(label.parentNode.style.backgroundColor!==(shield?'black':'')) label.parentNode.style.backgroundColor=shield?'black':'';
  const az=(Math.round((view.yaw*degrees+90)*10)%3600+3600)%3600/10;
  const text=(note?note+'  ·  ':'')+'Az '+az.toFixed(1)+'°  ·  Alt '+(altitude*degrees).toFixed(1)+'°';
  if(label.textContent!==text) label.textContent=text;
  return i;
}
