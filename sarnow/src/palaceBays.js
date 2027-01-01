import {facadeCurtain,hangCurtains} from './curtains.js';
import {upperGalleryDoors} from './palaceThresholds.js';
import {faceLights,sash} from './palaceSash.js';
import {palaceWindow,capital,register} from './exteriorDetail.js';
import {terraceDoor} from './terraceDoor.js';
import {palaceLight} from './illumination.js';
import {gardenShield} from './palaceOrnament.js';
import {quad, tri, ring, surface, tint, randomStream} from './mesh.js';
import {recordOpening,recordProjection} from './palaceWeather.js';
import {palette as C} from './palacePalette.js';

export function limewash(p,a,b,y,h,paint,width) {
  if(b-a<=.0001||h<=.0001)return;
  // Vary each lift of plaster slightly, especially sheltered
  // returns. The upper coat carries a faint wash below the eaves.
  const lime=tint(paint,1+.009*Math.sin(a*7.1+y+width));
  const shade=tint(lime,y+h>11?.957:.989);
  tri(p(a,y,0),p(b,y,0),p(b,y+h,0),lime,lime,shade);
  tri(p(a,y,0),p(b,y+h,0),p(a,y+h,0),lime,shade,shade);
}

// Court openings use the same dressings but have their own survey.
// Keep them out of the weather atlas for the six outer elevations.
export function bayCraft({p,block,panel},west=false,court=false) {
  const [x,,z]=p(0,0,0);
  const rand=randomStream(Math.round(173*x+809*z)+69121);
  const shadow=tint(C.stone,.69), lead=tint(C.slate,.81);

  function strip(a,b,t,w,col) {
    const dx=b[0]-a[0],dy=b[1]-a[1],k=w/(2*Math.hypot(dx,dy));
    const q=([u,v],s)=>p(u+s*dy*k,v-s*dx*k,t);
    quad(q(a,1),q(b,1),q(b,-1),q(a,-1),col);
  }

  // Sweep the stepped stone architrave round the opening. With a flat
  // head, the two upper mitres replace the voussoirs of the arch.
  function surround(u,v,r,y,rise) {
    const steps=rise?14:1;
    function profile(i) {
      const a=Math.PI*(1-Math.max(0,Math.min(1,i/steps)));
      const point=(dr,t)=>p(u+(r+dr)*Math.cos(a),
        i<0||i>steps?v:y+(rise?(rise+dr)*Math.sin(a):dr),t);
      return [point(0,.06),point(0,.18),point(.065,.21),
        point(.185,.21),point(.215,.25),point(.255,.25),point(.255,-.01)];
    }
    const finish=[C.recess,shadow,C.stone,C.plinth,C.ivory,C.stone];
    let a=profile(-1);
    for(let i=0;i<=steps+1;i++) {
      const b=profile(i);
      for(let j=0;j<finish.length;j++) quad(a[j],b[j],b[j+1],a[j+1],finish[j]);
      a=b;
    }
  }

  function fanlight(u,y,r,rise,glass,room) {
    const point=(i,t,s=1)=>p(u+s*r*Math.cos(i*Math.PI/14),y+s*rise*Math.sin(i*Math.PI/14),t);
    surface(15,room);
    for(let i=0;i<14;i++) tri(p(u,y,.075),point(i,.075),point(i+1,.075),glass);
    surface(16);
    for(let i=0;i<14;i++) {
      quad(point(i,.12),point(i+1,.12),point(i+1,.12,.94),point(i,.12,.94),C.frame);
      quad(point(i,.095,.48),point(i+1,.095,.48),point(i+1,.095,.44),point(i,.095,.44),C.frame);
    }
    for(const i of [3,5,7,9,11]) {
      const a=i*Math.PI/14;
      strip([u,y],[u+r*Math.cos(a),y+rise*Math.sin(a)],.11,.028,C.frame);
    }
  }

  const apertures=[[],[]];
  function window(u,v,w,upper,arch,door,ornate,top=4.79,light=null) {
    const r=w/2, rise=light?light.rise:arch?w*.375:0;
    const y=top-rise, foot=west && door?3.26:door?v+.69:v;
    const rows=y-foot<2.6 ? 3 : 4;
    const glass=tint(C.glass,.80+.31*rand());
    const loggia=!!light?.loggia,base=loggia?5.38:v;
    if(!court) recordOpening(p,u,base,r,top,rise);
    if(!court) apertures[Number(upper)].push([u-r,u+r,west && door?0:loggia?5.38:foot,y,rise]);
    surround(u,base,r,y,rise);
    palaceWindow(p,u,base,foot,w,y,rise,rows,door||loggia,ornate,upper,light?.w);
    // Only the axial bay of the garden hall reaches the pavement.
    const [sx,,sz]=p(u,v,0);
    const room=palaceLight(sx,sz,upper);
    surface(15,room);
    // A replaced light catches a different patch of sky. Retain
    // the original pane and illumination tag for all other bays.
    if(!door && Math.sin(sx*6.14+sz*3.1+v)>.57) {
      const paneH=(y-foot)/rows;
      for(let j=0;j<rows;j++)panel(u,foot+j*paneH,.075,w,paneH,
        tint(glass,j===1?1.069:j===0?.951:1));
    } else panel(u,foot,.075,w,y-foot,glass);
    // Gather the curtains at different heights in each apartment.
    surface(15,room?room+60:0);
    const draw=(upper ? .83 : .47)*rand();
    if(draw>.2 && !door && !loggia) for(const s of [-1,1]) {
      const edge=u+s*r;
      const tie=.28+.15*rand();
      const fold=(dy,k)=>p(edge-s*draw*k,foot+dy*(y-foot),.085);
      for(const [a,b,c] of [[0,.29,0x787870],[.29,.45,0x929087],[.45,.71,0x686961],
        [.71,.86,0x828377],[.86,1,0x989589]]) {
        quad(fold(0,a*.52),fold(0,b*.52),fold(tie,b*.38),fold(tie,a*.38),c);
        quad(fold(tie,a*.38),fold(tie,b*.38),fold(1,b),fold(1,a),c);
      }
    }
    if(!door && !loggia) {
      const [px,,pz]=p(u,v,1);
      const side=Math.abs(px-sx)>.5?(px>sx?'S':'N'):(pz>sz?'W':'E');
      const id=facadeCurtain(sx,sz,upper,side);
      hangCurtains(id,(a,h,d)=>p(u+a,h,.091+.005*d),light.w/2-.02,foot,y,room,true);
    }
    surface(16);
    if(arch) fanlight(u,y,r,rise,glass,room);
    else {
      block(u,y+.21,.16,w+.62,.09,.35,C.ivory);
      if(ornate) {
        tri(p(u-r-.31,y+.30,.24),p(u+r+.31,y+.30,.24),p(u,y+.7,.24),C.stone);
        for(const s of [-1,1]) {
          const end=u+s*(r+.31);
          strip([end,y+.30],[u,y+.7],.26,.13,shadow);
          strip([end,y+.34],[u,y+.74],.325,.095,C.ivory);
          quad(p(end,y+.39,.325),p(u,y+.79,.325),p(u,y+.79,0),p(end,y+.39,0),lead);
        }
      }
    }
    if(arch||!upper) {
      // Tapered keystone, with a narrow arris catching the light.
      quad(p(u-.105,top,.35),p(u+.105,top,.35),p(u+.19,top+.46,.35),p(u-.19,top+.46,.35),C.ivory);
      quad(p(u-.105,top,.35),p(u+.105,top,.35),p(u+.105,top,.11),p(u-.105,top,.11),C.stone);
      for(const s of [-1,1]) quad(p(u+s*.105,top,.35),p(u+s*.19,top+.46,.35),
        p(u+s*.19,top+.46,0),p(u+s*.105,top,0),C.stone);
      block(u,top+.46,.177,.4,.045,.36,C.ivory);
    }
    if(west && door) {
      block(u,-.044,.2,w+.49,.081,.58,C.stone);
      terraceDoor(block,w,y,false);
      return;
    }
    if(door) {
      panel(u,v,.075,w,.69,C.frame);
      for(const s of [-1,1]) {
        panel(u+s*r/2,v+.11,.09,r-.22,.47,tint(C.frame,.74));
        panel(u+s*r/2,v+.142,.105,r-.28,.406,tint(C.frame,.95));
      }
      block(u,v-.08,.18,w+.5,.08,.46,C.stone);
    } else if(!loggia) {
      if(!west||!upper) {
        panel(u,v-.36,.035,w-.12,.23,shadow);
        panel(u,v-.33,.05,w-.18,.20,upper?C.plaster:C.ground);
      }
      block(u,v-.135,.17,w+.56,.115,.43,C.stone);
      block(u,v-.035,.18,w+.6,.045,.47,lead);
    }
    // The exterior dressing surrounds the clear width of the inner pair.
    // Return the frame to that width before dividing the two casements.
    const clear=light.w;
    const edge=(w-clear)*.5+.054;
    for(const s of [-1,1]) {
      panel(u+s*(r-edge/2),foot,.115,edge,y-foot,C.frame);
      panel(u+s*clear/4,foot,.105,.028,y-foot,C.frame);
    }
    for(let i=1;i<rows;i++) panel(u,foot+(y-foot)*i/rows,.097,w,i===3&&!arch ? .091 : .031,C.frame);
    panel(u,v,.12,.088,y-v,C.frame);
    for(const level of [foot,y-.067]) panel(u,level,.14,w,.067,C.frame);
  }

  function pilaster(u) {
    capital(p,u);
    if(court){
      block(u,.055,.14,.76,1.045,.3,C.stone);
      block(u,.055,.17,.88,.165,.36,C.plinth);
      block(u,.97,.17,.8,.13,.36,C.ivory);
    }
    if(!court) recordProjection(p,u,.31,1.4,10.66);
    block(u,1.4,.16,.62,9.26,.36,C.ivory);
    // Recessed fields on the main breaks, with a cut line at the bed
    // of each drum. Use the same warm stone on both long fronts.
    for(const [v,h] of [[1.72,3.5],[5.89,4.54]]) {
      panel(u,v,.346,.451,h,tint(C.stone,.89));
      panel(u,v+.052,.351,.396,h-.104,tint(C.ivory,.97));
      panel(u-.195,v+.052,.352,.021,h-.104,C.ivory);
    }
    for(const [v,w,h,d,c] of [
      [west?0:1.1,.84,west?1.44:.34,.41,C.stone],[1.44,.9,.1,.45,C.ivory],
      [1.54,.72,.09,.39,C.stone],[10.54,.77,.1,.4,C.stone],[10.64,.7,.17,.37,C.ivory],
      [10.81,.88,.12,.44,C.stone],[10.93,1,.13,.48,C.ivory]
    ]) block(u,v,d/2,w,h,d,c);
  }
  return {apertures,strip,surround,window,pilaster,rand,shadow,lead};
}

// All dimensions are local to a face. The same opening can be set into a
// wing or into a projecting bay without changing the depth of its reveals.
export function decorateBays({p,block,panel},width,count,special='',entries=[]) {
  const east=special==='east', west=special==='west', end=special==='end'||special==='southEnd';
  const south=special==='south', outer=south||special==='north';
  const gallery=special==='gallery',oriel=special==='oriel';
  const inner=special==='southReturn'||special==='northReturn';
  const centre=east||west, pitch=width/count;
  const [x,,z]=p(0,0,0);
  const {apertures,strip,surround,window,pilaster,rand,shadow,lead}=bayCraft({p,block,panel},west);
  if(outer) {
    const [e,,,w]=upperGalleryDoors[0], u=(-11-e-z)*(south?-1:1);
    apertures[1].push([u-w/2,u+w/2,5.38,8.82,0]);
    surround(u,5.38,w/2,8.82,0);
  }
  for(const {u,court,terrace,width} of entries) {
    if(terrace) continue; // the glazed garden door uses the arched window surround
    const r=court?1.525:width/2,foot=0,y=court?3.65:3.44,rise=court?1.20:0;
    apertures[0].push([u-r,u+r,foot,y,rise]);
    recordOpening(p,u,foot,r,y+rise,rise);
  }
  function basement(u) {
    block(u,.218,.117,1.47,.734,.046,C.stone);
    panel(u,.263,.15,1.36,.644,C.recess);
    panel(u,.299,.161,1.27,.554,0x252729);
    for(let j=-3;j<=3;j++) panel(u+j*.173,.299,.18,.028,.554,C.plinth);
    panel(u,.56,.193,1.27,.029,C.plinth);
  }

  // Paired shafts bracket the three axial bays. Keep the shared pedestal
  // on the original lamp axis and split the order above the string course.
  function pairedOrder(u) {
    recordProjection(p,u,.39,1.4,10.66);
    block(u,1.36,.16,1.08,4.12,.36,C.stone);
    for(let i=0;i<7;i++){
      const y=1.47+i*.553,w=i%2?1.12:1.21;
      panel(u,y,.364,w,.525,C.ivory);
      for(const s of [-1,1]) {
        const a=u+s*w/2;
        quad(p(a,y,.364),p(a,y+.525,.364),p(a,y+.525,0),p(a,y,0),C.stone);
      }
    }
    for(const [y,w,h,d,col] of [[5.38,1.31,.18,.47,C.stone],[5.56,1.35,.125,.51,C.ivory],
      [10.9,1.34,.16,.55,C.ivory],[11.06,1.41,.12,.6,C.stone]])
      block(u,y,d/2,w,h,d,col);
    for(const s of [-1,1]) {
      const a=u+s*.319;
      block(a,5.685,.20,.485,4.89,.42,C.ivory);
      block(a,5.685,.22,.604,.17,.48,C.stone);
      block(a,10.555,.224,.56,.18,.47,C.stone);
      block(a,10.735,.24,.616,.165,.52,C.ivory);
      panel(a,6,.419,.345,4.43,shadow);
      panel(a,6.045,.426,.302,4.34,C.stone);
      register(p(a,8.3,.45),2.68,()=>{
        surface(16);
        for(let j=-1;j<=1;j++){
          const x=a+j*.095;
          panel(x,6.13,.433,.056,4.17,tint(C.stone,.85));
          panel(x-.028,6.13,.438,.012,4.17,C.ivory);
        }
      });
    }
  }

  // Returned hoods cast a second shadow over the three saloon fanlights.
  function saloonHood(u,head) {
    const at=(i,h,d)=>p(u+i*.154,head+.22-.54*(i/10)**2+h,d);
    for(let i=-10;i<10;i++){
      quad(at(i,0,.39),at(i+1,0,.39),at(i+1,.13,.39),at(i,.13,.39),C.ivory);
      for(const h of [0,.13])
        quad(at(i,h,.39),at(i+1,h,.39),at(i+1,h,.02),at(i,h,.02),h?lead:C.stone);
    }
    for(const s of [-1,1])block(u+s*1.46,head-.46,.18,.24,.19,.43,C.stone);
    block(u,head+.16,.3,.257,.26,.24,C.ivory);
  }

  function guard(u) {
    // Brass collars at the wrought-iron uprights. The scrolls are only
    // assembled in the close view, in the same cell as the window.
    register(p(u,7,.72),1.56,()=>{
      surface(18);
      for(let i=-2;i<=2;i++) {
        const a=u+i*.55;
        for(const h of [6.63,7.29]) panel(a,h,.76,.082,.06,0xa28851);
        panel(a,6.99,.758,.061,.06,0xb69a5b);
      }
      for(let i=0;i<4;i++) for(const s of [-1,1]) {
        const a=u+(i-1.5)*.55;
        const curl=j=>{
          const angle=j*Math.PI/6, r=.111-.0063*j;
          return [a+s*r*Math.cos(angle),7+s*(.108+r*Math.sin(angle))];
        };
        for(let j=0;j<14;j++) strip(curl(j),curl(j+1),.744,.021,C.iron);
      }
    });
    block(u,6.31,.36,2.45,.17,.82,C.stone);
    for(const s of [-1,1]) {
      block(u+s*.88,6.05,.22,.18,.26,.54,C.ivory);
      for(const v of [6.57,7.4]) block(u+s*1.1,v,.36,.039,.055,.72,C.iron);
      for(const t of [.28,.49,.7]) block(u+s*1.1,6.46,t,.039,.96,.039,C.iron);
    }
    for(const v of [6.57,7.4]) block(u,v,.72,2.26,.055,.055,C.iron);
    for(let j=-2;j<=2;j++) panel(u+j*.55,6.46,.72,.033,.96,C.iron);
    for(let j=0;j<4;j++) {
      const x=u+(j-1.5)*.55;
      const oval=i=>[x+.21*Math.sin(i*Math.PI/6),7+.36*Math.cos(i*Math.PI/6)];
      for(let i=0;i<12;i++) strip(oval(i),oval(i+1),.71,.027,C.iron);
      for(const s of [-1,1]) for(const d of [-1,1])
        strip([x,7+s*.22],[x+d*.26,7],.734,.023,C.iron);
    }
  }

  function pots(u) {
    for(const s of [-1,1]) {
      const x=u+s*.5;
      ring(...p(x,6.48,.43),.16,.38,.235,0xa25837,10);
      ring(...p(x,6.83,.43),.255,.085,.25,0xbf7651,10);
      for(let i=0;i<52;i++) {
        const a=i*2.4, r=.4*Math.sqrt(rand()), h=6.92+.24*(1-r/.4)+.12*rand();
        const cx=x+r*Math.cos(a), t=.49+r*Math.sin(a);
        tri(p(x,6.87,.43),p(cx-.09,h,t),p(cx+.09,h+.07,t+.07),tint(0x486028,.68+rand()*.61));
        if(i%4===0) ring(...p(cx,h,t),.045,.064,.037,i%3?0xe9bf58:0xf3e4bd,5);
      }
    }
    for(let j=0;j<3;j++) for(let i=0;i<16-j*4;i++) {
      const x=u+.69+.106*j+.055*Math.sin(i),y=6.99-.08*i,t=.846+.07*Math.cos(i);
      tri(p(x,y,t),p(x+.09,y-.11,t+.02),p(x-.09,y-.15,t+.05),tint(0x53722d,.78+.5*rand()));
    }
  }

  function balconyHood() {
    for(const s of [-1,1]) {

      block(s*1.635,9.86,.15,.28,.13,.33,C.stone);
      block(s*1.635,9.99,.18,.41,.14,.38,C.ivory);
    }
    const edge=(i,h,t)=>p(i*.17,10.1+.66*(1-i*i/100)+h,t);
    for(let i=-10;i<10;i++) {
      quad(edge(i,0,.36),edge(i+1,0,.36),edge(i+1,.15,.36),edge(i,.15,.36),C.ivory);
      for(const h of [0,.15]) quad(edge(i,h,.36),edge(i+1,h,.36),edge(i+1,h,0),edge(i,h,0),h?lead:C.stone);
    }
  }

  // The rooms retain their window schedule. Translate the older joinery
  // onto the new wall planes, adding four bays on the extended wings and
  // a pair of windows to the Saloon. Keep clear of the service doorways.
  function projected(upper) {
    const direction=Math.sign(x);
    if(oriel)return upper?[{u:.48*direction,w:1.48,...sash([-12,50.48*direction,'W',1.48],true)}]:[];
    const survey=(...a)=>{
      const q=p(...a);
      if(east) q[2]+=20;
      if(outer || end) q[0]-=direction*4;
      if(end && z< -30) q[2]+=16;
      if(gallery && z>=0) q[0]-=direction*4;
      return q;
    };
    const lights=(inner || gallery && z<0)?[]:faceLights(survey,west?26:width,upper);
    function add(u,e,s,side,w) {
      if(!upper && entries.some(d=>Math.abs(d.u-u)<d.width/2+1.09))return;
      lights.push({u,w,...sash([e,s,side,w],upper)});
    }
    if(special==='southEnd' && !upper) {
      lights.length=0;
      for(const u of [0,-4.52]) add(u,49,55-u,'E',1.48);
    }
    if(west)for(const s of [-1,1]) add(s*15.08,-12,s*11.3,'W',1.66);
    if(outer)for(let j=0;j<4;j++) add(direction*(25.5+4*j),50+4*j,direction*62,south?'S':'N',1.47);
    if(inner || gallery && z<0)for(let j=0;j<count;j++){
      const u=(j+.5)*pitch-width/2;
      if(inner)add(u,-15.5-z-direction*u,48*direction,direction<0?'S':'N',1.43);
      else add(u,10,x-u,'E',1.48);
    }
    // Keep the French door on the retained room axis. Transpose the
    // adjacent gallery light into the first bay of the widened return.
    if(upper && end && z>0)for(const q of lights)
      if(q.loggia)Object.assign(q,sash([-9,46*direction,'W',1.48],true));
    if(upper && gallery && z>=0) return lights.filter(({u})=>Math.abs(x+u)<48);
    return lights.sort((a,b)=>a.u-b.u);
  }
  const lower=projected(false),upper=projected(true);
  if(west) window(0,.1,2.54,false,true,true,false);
  for(const light of lower) {
    const {u,sill,rise,head}=light;
    if(entries.some(e=>e.arch && Math.abs(e.u-u)<2.55)) continue;
    window(u,sill,centre?1.98:1.61,false,!!rise,false,false,head,light);
    if(!inner && !(south && u> -5.5 && u<9.5)) basement(u);
  }
  for(let i=0;i<upper.length;i++) {
    const light=upper[i],{u,sill,head,rise}=light;
    const balcony=east && u===0;
    window(u,balcony?5.97:5.38+sill,balcony?2.3:centre?2.02:1.67,true,!!rise,balcony,
      !light.loggia && head>=4.6,5.38+head,light);
    if(light.loggia) {
      // Open doors folded against the reveals below a fixed transom.
      for(const sign of [-1,1]){
        const a=u+sign*.718;
        block(u+sign*.912,5.38,.12,.204,sill,.22,C.stone);
        for(const t of [.06,.747])block(a,5.38,t,.074,sill,.074,C.frame);
        for(const dy of [.42,1.28,2.14,2.91]) block(a,5.38+dy,.40,.076,.062,.67,C.frame);
        block(a,5.38,.40,.062,.42,.63,C.oak);
        block(a,5.8,.4,.043,sill-.42,.039,C.frame);
        block(a-sign*.044,6.37,.68,.068,.17,.044,0xb78842);
      }
    }
    if(west && !light.loggia) {
      guard(u);
      if(Math.abs(u)<=4) saloonHood(u,5.38+head);
    }
    if(i>0 && (centre||end)) {
      const axis=(u+upper[i-1].u)/2;
      // The inner pair sits above the porch. Leave the carriage entrance clear.
      if(east && Math.abs(axis)<pitch) {
        block(axis,5.97,.18,.54,4.58,.37,C.ivory);
        block(axis,10.55,.22,.82,.48,.46,C.stone);
        block(axis,11.03,.24,.96,.14,.49,C.ivory);
      } else if(centre && Math.abs(Math.abs(axis)-6)<.01) pairedOrder(axis);
      else pilaster(axis);
      if(centre) {
        // Carry the six axes through the attic to the five-bay pediment.
        block(axis,11.81,.12,.58,3.14,.27,C.ivory);
        block(axis,11.81,.16,.81,.25,.34,C.stone);
        block(axis,14.76,.17,.84,.23,.36,C.ivory);
      }
    }
  }
  // Perforate the outer plaster itself. Interior and exterior sight lines
  // must pass through the whole wall, even at a splayed jamb.
  surface(12);
  for(const level of [0,1]) {
    if(oriel && !level)continue;
    const bottom=level?5.38:0, top=level?11.72:5.38, paint=level?C.plaster:C.ground;
    const inset=level && gallery && z>=0?4:0;
    let start=-width/2+(x<0?inset:0);
    function fill(a,b,y,h) {
      limewash(p,a,b,y,h,paint,width);
    }
    apertures[level].sort((a,b)=>a[0]-b[0]);
    for(const [a,b,foot,head,rise] of apertures[level]) {
      fill(start,a,bottom,top-bottom);
      fill(a,b,bottom,foot-bottom);
      fill(a,b,head+rise,top-head-rise);
      if(rise) {
        const arc=i=>[(a+b)/2-(b-a)/2*Math.cos(i*Math.PI/14),head+rise*Math.sin(i*Math.PI/14)];
        for(let j=0;j<14;j++) {
          const [l,v]=arc(j),[r,u]=arc(j+1);
          if(j!==6) tri(p(l,v,0),p(r,u,0),p(r,head+rise,0),paint);
          if(j!==7) tri(p(l,v,0),p(r,head+rise,0),p(l,head+rise,0),paint);
        }
      }
      start=b;
    }
    fill(start,width/2-(x>0?inset:0),bottom,top-bottom);
  }
  surface(16);
  if(east) balconyHood();
  if(west) { pots(4); gardenShield(p); }
  // Shallow three-bay breaks articulate the long gallery ranges. Return
  // each course to the plaster, leaving every sash on its survey plane.
  if(gallery) {
    const bays=z<0?upper:lower;
    const a=(bays[2].u+bays[3].u)/2,b=(bays[5].u+bays[6].u)/2;
    for(const i of [a,b]) pilaster(i);
    for(const [v,h,d,c] of [[1.25,.15,.43,C.ivory],[5.41,.12,.4,C.stone],
      [5.53,.17,.5,C.ivory],[11.08,.16,.55,C.stone],
      [11.24,.22,.59,C.ivory],[11.46,.12,.72,C.stone],[11.58,.16,.78,C.ivory],
      [11.74,.07,.82,lead]]) {
      const gate=entries.find(e=>e.arch);
      if(v<2 && gate) {
        for(const [l,r] of [[a-.56,gate.u-1.75],[gate.u+1.75,b+.56]])
          block((l+r)/2,v,d/2,r-l,h,d,c);
      } else block((a+b)/2,v,d/2,b-a+1.12,h,d,c);
    }
  }
  if(centre) for(const s of [-1,1]) pilaster(s*(width/2-.21));
  if(end||outer||inner) for(const s of [-1,1]) for(let i=0;i<19;i++) {
    const w=i%2?.68:.89,x=s*(width/2+(end ? .225 : -.025)),q=x-s*w,y=1.34+i*.51;
    // Rubbed joints and the exposed return on the quoins. The outer
    // face meets the next wall and the back is let into the plaster.
    panel((x+q)/2,y,.225,w,.478,i%2?C.stone:C.ivory);
    quad(p(q,y,0),p(q,y,.225),p(q,y+.478,.225),p(q,y+.478,0),C.stone);
    if(end) quad(p(x,y,0),p(x,y,.225),p(x,y+.478,.225),p(x,y+.478,0),C.stone);
  }
}
