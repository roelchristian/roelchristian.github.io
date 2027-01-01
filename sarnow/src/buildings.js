import {openShell,yardShell} from './serviceLeaves.js';
import {casement as casementTrim,thresholdTrim,villageRoof} from './exteriorDetail.js';
import {elevation,doorHood,roofTrim,gardenRoof,stack} from './estateJoinery.js';
import {palaceFloor,courtGateZ} from './palaceThresholds.js';
import {kitchenFront,servingGallery,courtGates} from './kitchenExterior.js';
import {lower,upper,flight} from './servicePlan.js';
import {roomAt,lantern} from './illumination.js';
import {box,quad,ring,tint,surface} from './mesh.js';
import {buildings,walls,crossings} from './grounds.js';
import {buildSeehaus} from './seehaus.js';
import {palette as C} from './palacePalette.js';
import {dripCourse,serviceRange,annexeDetails,annexeCasement} from './serviceExterior.js';
import {lakeGarden} from './lakeGarden.js';
import {yardKinds} from './glassPlan.js';
import {buildOrangery} from './orangery-detail.js';

import {buildRoseWall} from './roseWall.js';
import {buildRoseGarden} from './rose-detail.js';

import {terrain,trees} from './estate.js';

const cream=0xf2dfb6, trim=0xfff0cd, plinth=0xb6a48c, slate=0x525e60;
const iron=0x304b48,shutter=0x3e5844,glass=0x39515b,wood=0x765035;

// Local coordinates keep the two fronts of the lake house on the same axis.
export function frame(x,y,z,angle=0) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const p=(u,h,v)=>[x+c*u-s*v,y+h,z+s*u+c*v];
  function block(u,h,v,w,height,d,col) {
    box(...p(u,h,v),w,height,d,col,angle);
  }
  function roof(u,h,v,w,d,rise,topW,topD,col,hole=false,material=4,soffit=true) {
    const corners=(a,b,r)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>p(u+i*a/2,h+r,v+j*b/2));
    if((material===42 || material===54) && topW>.5)
      villageRoof((x,y,z)=>p(u+x,y,v+z),w,d,h,rise,topW/2,.18,false,col);
    const a=corners(w,d,0),b=corners(topW,topD,rise);
    surface(material);
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      quad(a[i],a[j],b[j],b[i],col);
    }
    if(!hole) quad(...b,col);
    surface(0);
    if(soffit) block(u,h-.18,v,w,.17,d,tint(col,.8));
  }
  function bay(u,h,v,w,height,side,style='window') {
    const door=style==='door',barn=style==='barn';
    const opening=(x,y,t)=>p(u+x,h+y,v+side*t);
    if(door||barn) thresholdTrim(opening,w,height,.13,wood,barn);
    else casementTrim(opening,w,height,trim,.122);
    const flat=(a,b,t,r,l,color)=>{
      const pt=(du,dy)=>p(u+a+du,h+b+dy,v+side*t);
      quad(pt(-r/2,0),pt(r/2,0),pt(r/2,l),pt(-r/2,l),color);
    };
    flat(0,-.11,.035,w+.35,height+.29,trim);
    flat(0,-.03,.055,w+.13,height+.1,0x493729);
    if(door||barn) {
      if(barn) surface(25);
      flat(0,0,.07,w,height,barn?0x67503a:wood);
      if(barn) surface(0);
      for(let i=1;i<10;i++) flat(w*(i/10-.5),0,.085,.025,height,0x423527);
      flat(0,0,.092,.055,height,0x362918);
      for(const b of [.18,height-.28]) flat(0,b,.106,w,.105,0x372e23);
      if(barn) for(const a of [-1,1]) {
        const t=v+side*.123;
        quad(p(u,h+.25,t),p(u+a*w*.46,h+height-.29,t),
             p(u+a*w*.46,h+height-.12,t),p(u,h+.42,t),0x987550);
      }
    }else{
      // Leave the stores and farm buildings largely dark.
      surface(2,roomAt(p(u,h,v),style==='shutter' ? .41 : .14));
      flat(0,0,.08,w,height,glass);
      surface(0);
      for(const k of [-1,0,1]) flat(k*w*.25,0,.11,k?.03:.06,height,trim);
      for(let i=1;i<4;i++) flat(0,height*i/4,.115,w,.04,trim);
      if(style==='shutter') for(const a of [-1,1]) {
        flat(a*(w*.5+.255),-.025,.129,.37,height+.05,shutter);
        for(let j=1;j<8;j++) flat(a*(w*.5+.255),height*j/8,.133,.33,.033,0x698365);
      }
      block(u,h-.15,v+side*.14,w+.43,.125,.29,plinth);
    }
    block(u,h+height+.08,v+side*.12,w+.44,.13,.27,trim);
  }
  return {p,block,roof,bay};
}

// Both principal floors follow the same eleven axes as the room plans.
function serviceFront(p,base) {
  const y=.29+(p.upper?flight:0);
  for(const b of [...p.windows,...p.doors]) {
    if(!b.side) continue;
    const door=p.doors.includes(b);
    const face=elevation(b.x,base,b.z,b.vertical?'z':'x',b.dx||b.dz);
    if(!door) {
      annexeCasement(face,y+.79,b.width);
      if(p.upper || b.width<1) {
        // Holland shades sit between the panes and the outer glazing bars.
        const drop=b.width<1?1.68:.29+.075*(Math.floor(b.x*3)%7);
        for(const k of [-1,1]) {
          const u=k*b.width*.25;
          face.panel(u,y+2.51-drop,.046,b.width/2-.064,drop,0xb3ab94);
          face.panel(u,y+2.51-drop,.048,b.width/2-.064,.046,0x887c60);
        }
      }
      continue;
    }
    // Recessed oak panels and a glazed transom above the service door.
    const {block,panel}=face;
    surface(17);
    block(0,y,.044,b.width,2.21,.089,0x684b35);
    for(const k of [-1,1]) for(const [a,h] of [[.155,.709],[1.017,1.078]]) {
      panel(k*b.width/4,y+a,.094,b.width*.408,h,0x443123);
      block(k*b.width/4,y+a+.045,.107,b.width*.408-.087,h-.09,.044,0x846247);
    }
    block(0,y,.109,.058,2.21,.046,wood);
    surface(18);
    block(.104,y+1.042,.145,.163,.038,.095,0x977343);
    doorHood(face,b.width,y+(b.side==='W'?2.21:2.85),b.side!=='W',true);
    surface(15,roomAt([b.x,y,b.z]));
    block(0,y+2.464,.024,b.width,.313,.04,glass);
    surface(17);
    for(const k of [-2,-1,0,1,2]) block(k*b.width*.244,y+2.45,.077,.042,.346,.071,trim);
    block(0,y+2.78,.072,b.width+.092,.064,.08,trim);
    if(b.side!=='W') block(0,y+2.21,.097,b.width+.078,.243,.128,wood);
    surface(16);
    for(let i=0;i<2;i++) {
      const a=.52-i*.26;
      box(b.x+b.dx*a,base,b.z+b.dz*a,b.vertical?b.width+.36:.32,
        (i+1)*.142,b.vertical?.32:b.width+.36,plinth);
    }
  }
}
export function outbuilding(lot) {
  const [id,x,z]=lot, build=()=>shell(lot);
  return id==='kitchenRange'?openShell('kitchen',terrain,build):
    id==='kitchen'||id==='annexe'?openShell(id,terrain,build):yardShell(x,z,terrain,build);
}
function shell([kind,x,z,w,d,h]) {
  const long=w>d, W=long?w:d,D=long?d:w;
  const base=terrain(x,z), angle=long?0:Math.PI/2;
  const {block,roof}=frame(x,base,z,angle);
  const yard=['shed','stable','carriage','coach','harness'].includes(kind);
  const two=kind==='annexe';
  if(yardKinds.includes(kind)) return gardenRoof(kind,x,base,z,w,d,h,roof);
  if(kind==='kitchen'||kind==='kitchenRange') return kitchenFront(x,palaceFloor,z,w,d,h,frame,kind==='kitchenRange');
  dripCourse(x,base,z,w,d);
  surface(30);
  block(0,-.52,0,W,h+.52,D,yard?0xd2b188:two?C.plaster:0xe5c9a6);
  surface(13);
  const foot=yard?.108:.15;
  block(0,-1.24,0,W+foot,1.65,D+foot,plinth);
  if(two) {
    block(0,3.32,0,W+.216,.126,D+.216,0xbeb29b);
    block(0,3.446,0,W+.296,.067,D+.296,trim);
    block(0,.412,0,W+.24,.073,D+.24,0xc8bba1);
  }else if(yard && kind!=='shed'){
    surface(16);
    block(0,h-.43,0,W+.46,.33,D+.46,trim);
  }
  const rise=two?(D/2+.5)*1.06:Math.min(3.9,D*.34);
  const ridge=two?W-D:Math.max(.5,W-D*.79);
  roof(0,h,0,W+1,D+1,rise,ridge,.12,two?C.slate:yard?0x625a50:slate,false,two?11:4);
  if(!two) {
    block(0,h+rise-.065,0,W-D*.79+.35,.135,.23,yard?0x453e33:0x434f50);
    serviceRange(kind,x,base,z,w,d,h,rise,frame,trees);
    surface(0);
    return;
  }
  roofTrim(x,base,z,w,d,h);
  block(0,h+rise-.05,0,ridge+.2,.123,.23,tint(C.slate,.78));
  for(const k of [-1,1]) {
    stack(x+k*W*.24,base+h+rise-1.08,z+.37,1.99,true,true);
    for(const j of [-1,1]) {
      surface(16);
      block(k*(W/2-.216),.45,j*(D/2-.184),.51,h-.89,.487,0xeae0c9);
    }
  }
  serviceFront(lower,base);
  serviceFront(upper,base);
  annexeDetails(x,base,z,w,d,h,rise,frame);
  surface(0);
}

// The inner court is an open screen. The two high piers carry stone
// urns, while the stocks at the rose wickets finish in smaller balls.
export function finial(x,y,z,urn,scale=1) {
  const profile=urn?[[.34,0],[.34,.08],[.22,.13],[.18,.25],[.26,.32],
    [.39,.39],[.51,.53],[.535,.68],[.495,.71],[.407,.9],[.355,.99],
    [.46,1.03],[.47,1.1],[.34,1.15],[.225,1.25],[.084,1.29],[.097,1.38],[.024,1.46]]:
    [[.18,0],[.18,.05],[.105,.09],[.142,.14],[.19,.24],[.168,.34],[.092,.41],[.012,.43]];
  for(let i=1;i<profile.length;i++) {
    const [r,h]=profile[i-1],[rt,top]=profile[i];
    ring(x,y+h*scale,z,r*scale,(top-h)*scale,rt*scale,i===3||i===11?0xb6a589:0xdccaab,urn?16:10);
  }
}
// Narrow crossed faces keep the bars visible from the side walks without
// building a solid shaft and three turned castings for every picket.
const wrought=0x263832, gilt=0xc3a055;
function grille(p,width,sill,top,leaf=false) {
  const spans=8;
  surface(0);
  for(let i=0;i<spans;i++) {
    const a=width*(i/spans-.5),b=width*((i+1)/spans-.5);
    for(const [h,k] of [[sill+.1,sill+.1],[top(a)-.34,top(b)-.34],[top(a)-.17,top(b)-.17]]) {
      quad(p(a,h,0),p(b,k,0),p(b,k+.047,0),p(a,h+.047,0),wrought);
      quad(p(a,h+.034,-.035),p(b,k+.034,-.035),p(b,k+.034,.035),p(a,h+.034,.035),iron);
    }
  }
  const n=Math.ceil(width/(leaf?.16:.203));
  for(let i=1;i<n;i++) {
    const u=width*(i/n-.5),h=top(u)-.121;
    if(!leaf && width/2-Math.abs(u)<.28) continue;
    const a=i%5===0?.024:.016;
    quad(p(u-a,sill,0),p(u+a,sill,0),p(u+a,h,0),p(u-a,h,0),wrought);
    quad(p(u,sill,-a),p(u,sill,a),p(u,h,a),p(u,h,-a),iron);
    const colour=i%5===0?gilt:iron;
    for(const [x,z] of [[.058,0],[0,.045]])
      quad(p(u,h-.05,0),p(u+x,h,z),p(u,h+.121,0),p(u-x,h,-z),colour);
  }
}

// Fixed open for arrivals. Each half of the S is laid out in the closed
// position, then folded into the court with its leaf.
function openLeaf(x,y,span,side,main) {
  const {p,block}=frame(x,y,courtGateZ+span/2,Math.PI/2);
  const top=u=>(main?2.55:1.96)+(main?.94:.24)*(.5+.5*Math.sin(Math.PI*u/span));
  grille(p,span,.137,top,true);
  for(const u of [-span/2,span/2]) block(u,.106,0,.082,top(u)-.11,.092,wrought);
  block(0,.128,0,span,.066,.082,wrought);
  for(const h of [.4,1.72]) block(-span/2,h,-side*(main?.21:.067),.092,.09,main?.46:.17,iron);
  if(!main) return;
  const stroke=(a,b,w,c)=>{
    const [u,v]=a,[U,V]=b, r=w/Math.hypot(U-u,V-v),du=(V-v)*r,dv=(u-U)*r;
    for(const d of [-.061,.061])
      quad(p(u-du,v-dv,d),p(U-du,V-dv,d),p(U+du,V+dv,d),p(u+du,v+dv,d),c);
  };
  const curve=(count,at,w,c)=>{
    let prev=at(0);
    for(let i=1;i<=count;i++) {
      const next=at(i/count);
      stroke(prev,next,w,c);
      prev=next;
    }
  };
  const end=span/2;
  curve(24,t=>[end-.73*Math.sin(Math.PI*t),1.74+.91*Math.cos(Math.PI*t)],.032,iron);
  curve(16,t=>[end-.44*Math.sin(t*2.67),1.74-side*.59*(1-Math.cos(t*Math.PI))*.5],.043,gilt);
  for(let i=0;i<6;i++) curve(12,t=>[end-.94-i*.543+.225*Math.sin(t*2*Math.PI),
    .61+.337*Math.cos(t*2*Math.PI)],.019,iron);
}

function wicketLamp(x,y,z) {
  surface(0);
  ring(x,y,z,.143,.168,.065,wrought,6);
  ring(x,y+.168,z,.065,.093,.218,wrought,6);
  surface(0,lantern([x,y+.468,z],.24));
  ring(x,y+.261,z,.171,.4,.226,0xe7d8ac,6);
  surface(0);
  for(let i=0;i<6;i++) {
    const a=i*Math.PI/3;
    box(x+.194*Math.cos(a),y+.261,z+.194*Math.sin(a),.037,.4,.037,wrought);
  }
  ring(x,y+.661,z,.283,.164,.061,wrought,6);
  ring(x,y+.825,z,.07,.099,.008,gilt,6);
}

function courtPiers() {
  surface(16);
  for(const side of [-1,1]) {
    const x=side*5.15,y=terrain(x,courtGateZ);
    surface(16);
    const {block:course}=frame(x,y,courtGateZ);
    const block=(u,h,v,w,H,d,c)=>course(u*.905,h*.882,v*.905,w*.905,H*.882,d*.905,c);
    block(0,-.2,0,1.36,4.06,1.36,0xab987e);
    for(const [base,h,w] of [[-.22,.35,1.79],[.13,.29,1.64],[.42,.093,1.73],
      [.513,.081,1.56],[3.18,.087,1.57],[3.267,.24,1.47],[3.507,.085,1.58],
      [3.592,.085,1.69],[3.677,.116,1.84],[3.793,.116,1.73],[3.909,.105,1.3]])
      block(0,base,0,w,h,w,h>.19?0xcabd9f:0xe2d3b6);
    for(let k=0;k<7;k++) block(0,.594+k*.37,0,1.44,.354,1.44,k%3?0xdacaad:0xd4c4a6);
    for(const s of [-1,1]) {
      block(0,.923,s*.739,1.12,1.983,.068,0xb9a687);
      block(0,1.006,s*.785,.983,1.816,.04,0xe1d3b7);
      block(0,1.087,s*.808,.826,1.654,.032,0xcab89a);
      for(const a of [-1,1]) block(a*.49,.982,s*.784,.062,1.877,.089,0xeee0c6);
      for(const h of [.96,2.824]) block(0,h,s*.79,1.07,.069,.101,0xecdbbd);
    }
    finial(x,y+4.014*.882,courtGateZ,true,.83);
    openLeaf(side*4.15,y,4.12,side,true);
    for(const edge of [-1,1]) {
      const hinge=side*(16+edge*1.34);
      openLeaf(hinge,terrain(hinge,courtGateZ),1.32,side*edge,false);
    }
  }
  surface(0);
}

function enclosures() {
  for(const side of [-1,1]) for(let i=0;i<5;i++)
    box(side*(66.2+i*.4),21.13,4.7,.41,.83-i*.093,4,plinth);
  buildRoseWall(frame,finial);
  for(const [a,b,c,d,h,kind] of walls) {
    if(kind==='hornbeam'||kind==='gallery' || kind==='rose' || kind==='churchyard') continue;
    // Step the coping bay by bay so the base remains bedded on the slope.
    const len=Math.hypot(c-a,d-b),angle=Math.atan2(d-b,c-a);
    const rail=kind==='iron',bays=Math.ceil(len/6.4),width=len/bays;
    const screen=rail && h===1.55;
    const kitchenWall=!rail && Math.min(a,c)>=65 && Math.max(a,c)<=142 && Math.min(b,d)>=-69.5 && Math.max(b,d)<=-16;
    const point=t=>[a+(c-a)*t/bays,b+(d-b)*t/bays];
    const levels=Array.from({length:bays},(_,i)=>terrain(...point(i+.5)));
    for(let j=0;j<bays;j++) {
      surface(screen?16:kitchenWall?30:0);
      const [x,z]=point(j+.5), {block,p}=frame(x,levels[j],z,angle);
      block(0,-.74,0,width,.74+(rail?.42:h),.35,rail?plinth:kitchenWall?0xcdbea2:0xb87958);
      if(screen) {
        block(0,.36,0,width,.093,.435,0xdaccaf);
        surface(0);
        const inner=Math.abs(a)<6 && b===courtGateZ;
        grille(p,width,.44,u=>{
          if(!inner) return 1.75;
          const t=Math.max(0,Math.min(1,(Math.abs(p(u,0,0)[0])-5.8)/8.2));
          return 1.75+.48*(1-t*t*(3-2*t));
        });
      }else if(rail) {
        for(const y of [.42,h-.17]) block(0,y,0,width,.075,.09,iron);
        for(let i=-width/2+.25;i<width/2-.2;i+=.265) {
          block(i,.39,0,.046,h-.34,.046,iron);
          block(i,h,0,.081,.087,.081,iron);
        }
      }else{
        if(kitchenWall) surface(16);
        block(0,-.56,0,width,.86,.42,kitchenWall?0xa79b87:0x92644c);
        block(0,h-.14,0,width,.14,.43,kitchenWall?0xbaa98e:0x985d41);
        if(kitchenWall) block(0,h-.033,0,width,.065,.473,trim);
        block(0,h,0,width,.115,.52,plinth);
      }
    }
    for(let j=0;j<=bays;j++) {
      const [x,z]=point(j), y=Math.max(levels[j-1]??-Infinity,levels[j]??-Infinity);
      const {block}=frame(x,y,z,angle);
      if(screen && Math.abs(x)<5.2) continue;
      if(screen && z===courtGateZ && Math.abs(Math.abs(x)-16)<1.71) {
        surface(16);
        block(0,-.35,0,.65,.75,.65,plinth);
        block(0,.4,0,.51,1.72,.51,0xdacaad);
        block(0,2.12,0,.563,.08,.563,0xbba88c);
        block(0,2.2,0,.668,.15,.668,0xe3d3b6);
        wicketLamp(x,y+2.35,z);
        continue;
      }
      surface(screen?16:kitchenWall?30:0);
      block(0,-.81,0,.55,h+.95,.55,rail?cream:kitchenWall?0xdfd2b6:0xa06647);
      if(screen) {
        surface(16);
        block(0,-.15,0,.65,.46,.65,plinth);
        block(0,.31,0,.695,.101,.695,0xd4c1a3);
        block(0,h-.073,0,.574,.13,.574,0xc8b496);
      }
      block(0,h+.04,0,.61,.1,.61,rail||kitchenWall?plinth:0x874d38);
      block(0,h+.14,0,.69,.15,.69,plinth);
      if(screen) {
        block(0,h+.29,0,.572,.075,.572,0xd5c6a7);
      }
    }
    surface(0);
  }
  courtPiers();
  for(const [x,z,w,d] of crossings) servingGallery(x,palaceFloor,z,w,d,frame);
  courtGates(terrain);
  surface(0);
  // Trough, cast-iron pump and the turned lip of the spout.
  const basin=terrain(257,-273),pump=terrain(257,-268);
  box(257,basin-.24,-273,1.63,.87,7.7,plinth);
  for(const s of [-1,1]) {
    box(257+s*.74,basin+.62,-273,.19,.18,7.77,trim);
    box(257,basin+.62,-273+s*3.79,1.3,.18,.19,trim);
  }
  box(257,basin+.63,-273,1.3,.055,7.43,0x659499);
  ring(257,pump-.15,-268,.26,2.42,.21,iron,10);
  for(const h of [.14,.48,1.71,2.19]) ring(257,pump+h,-268,.29,.074,.29,iron,10);
  ring(257,pump+2.26,-268,.3,.21,.045,iron,10);
  box(257,pump+1.86,-268.76,.18,.17,1.5,iron);
  ring(257,pump+1.69,-269.44,.13,.34,.096,iron,8);
  box(257,pump+1.49,-267.49,.095,.66,.09,iron);
  box(257,pump+2.12,-267.7,.098,.1,.55,iron);
  box(257,pump+1.44,-267.35,.13,.115,.39,wood);
  // Two outlets share the cast-iron riser. The lower brass tap feeds
  // a small drinking bowl on the stable side, clear of passing wheels.
  const brass=0xc29d52;
  box(256.64,pump+1.47,-268,.47,.074,.074,brass);
  ring(256.42,pump+1.35,-268,.052,.19,.046,brass,8);
  box(256.62,pump+.79,-268,.56,.097,.13,iron);
  ring(256.42,pump+.87,-268,.13,.19,.35,iron,14);
  ring(256.42,pump+1.06,-268,.36,.05,.36,brass,14);
  ring(256.42,pump+1.11,-268,.305,.005,.305,0x659499,14);
  trees.push([257,-268,.97]);
}

export function buildCourts(crown) {
  // All three blocks share one set of door cuts and jamb linings.
  for(const lot of buildings) {
    if(lot[0]==='kitchen') openShell('kitchen',terrain,()=>{
      shell(lot);
      for(const wing of buildings)if(wing[0]==='kitchenRange')shell(wing);
    });
    else if(lot[0]!=='kitchenRange')outbuilding(lot);
  }
  buildSeehaus();
  buildOrangery();
  enclosures();
  buildRoseGarden();
  lakeGarden(terrain,trees);
}
