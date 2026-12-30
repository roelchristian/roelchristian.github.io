import {kitchen,lower,upper,flight} from './servicePlan.js';
import {roomAt} from './illumination.js';
import {box,quad,tri,ring,tint,surface} from './mesh.js';
import {buildings,walls,crossings} from './grounds.js';
import {buildSeehaus} from './seehaus.js';
import {lakeGarden} from './lakeGarden.js';
import {yardKinds} from './glassPlan.js';
import {buildOrangery} from './orangery-detail.js';
import {buildChapel} from './chapel-detail.js';
import {buildRoseWall} from './roseWall.js';
import {buildRoseGarden} from './rose-detail.js';
import {rectory} from './chapelPlan.js';
import {terrain,trees} from './estate.js';

const cream=0xf2dfb6, trim=0xfff0cd, plinth=0xb6a48c, slate=0x525e60;
const iron=0x304b48,shutter=0x3e5844,glass=0x39515b,wood=0x765035,brick=0xac6547;

// Local coordinates keep the two fronts of the lake house on the same axis.
export function frame(x,y,z,angle=0) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const p=(u,h,v)=>[x+c*u-s*v,y+h,z+s*u+c*v];
  function block(u,h,v,w,height,d,col) {
    box(...p(u,h,v),w,height,d,col,angle);
  }
  function roof(u,h,v,w,d,rise,topW,topD,col,hole=false,material=4,soffit=true) {
    const corners=(a,b,r)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>p(u+i*a/2,h+r,v+j*b/2));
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
    const flat=(a,b,t,r,l,color)=>{
      const pt=(du,dy)=>p(u+a+du,h+b+dy,v+side*t);
      quad(pt(-r/2,0),pt(r/2,0),pt(r/2,l),pt(-r/2,l),color);
    };
    flat(0,-.11,.035,w+.35,height+.29,trim);
    flat(0,-.03,.055,w+.13,height+.1,0x493729);
    if(door||barn) {
      flat(0,0,.07,w,height,barn?0x5d4939:wood);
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

// Both elevations use the openings of the corresponding indoor plan.
function serviceFront(p) {
  const y=.29+(p.upper?flight:0);
  for(const b of [...p.windows,...p.doors]) {
    if(!b.side) continue;
    const door=p.doors.includes(b);
    const face=frame(b.x,22,b.z,b.vertical?0:Math.PI/2);
    const sill=door?0:p===kitchen?.86:.79;
    face.bay(0,y+sill,0,b.width,door?2.21:p===kitchen?2.42:1.76,
      b.vertical?b.dz:-b.dx,door?'door':'window');
    if(door) for(let i=0;i<2;i++) {
      const a=.52-i*.26;
      box(b.x+b.dx*a,22,b.z+b.dz*a,b.vertical?b.width+.36:.32,
        (i+1)*.142,b.vertical?.32:b.width+.36,plinth);
    }
  }
}
function outbuilding([kind,x,z,w,d,h,bays]) {
  const long=w>d, W=long?w:d,D=long?d:w;
  const base=terrain(x,z), angle=long?0:Math.PI/2;
  const {block,roof,bay}=frame(x,base,z,angle);
  const yard=['shed','stable','carriage','coach','harness'].includes(kind);
  const two=kind==='annexe', lime=kind==='gardener';
  if(yardKinds.includes(kind)) {
    roof(0,h,0,W+1,D+1,Math.min(3.9,D*.34),Math.max(.5,W-D*.79),.12,slate);
    const rise=Math.min(3.9,D*.34);
    if(kind!=='store') {
      block(W*.31,h-.2,.52,.75,rise+1.3,.7,brick);
      block(W*.31,h+rise+1,.52,1,.21,.97,plinth);
    }
    return;
  }
  block(0,-.52,0,W,h+.52,D,yard?0xd2b188:lime?cream:0xe5c9a6);
  block(0,-1.24,0,W+.15,1.65,D+.15,plinth);
  block(0,h-.43,0,W+.46,.33,D+.46,trim);
  if(two) block(0,3.3,0,W+.25,.19,D+.25,plinth);
  const rise=Math.min(3.9,D*.34);
  roof(0,h,0,W+1,D+1,rise,Math.max(.5,W-D*.79),.12,yard?0x625a50:slate);
  if(!yard) for(const k of (W>18?[-1,1]:[1])) {
    const a=k*W*.31;
    block(a,h+rise-2,.52,.75,3.1,.7,brick);
    block(a,h+rise+1,.52,1,.21,.97,plinth);
  }
  if(two || kind==='kitchen') {
    serviceFront(two?lower:kitchen);
    if(two) serviceFront(upper);
    return;
  }
  for(const side of [-1,1]) {
    for(let j=0;j<bays;j++) {
      const a=W*((j+.5)/bays-.5);
      const door=j===Math.floor(bays/2);
      // The detailed fronts in stableDetails.js replace this side entirely.
      if((x===61 && side===-1)||(kind==='coach' && side===1)) continue;
      if(yard && x!==61 && side===1) bay(a,.04,D/2,Math.min(W/bays-.86,4.5),h-.95,side,'barn');
      else if(door) bay(a,.05,side*D/2,1.54,2.67,side,'door');
      else bay(a,1.08,side*D/2,1.22,1.85,side,lime?'shutter':'window');
    }
    const end=frame(x,base,z,angle+Math.PI/2);
    const n=Math.max(1,Math.floor(D/3.15));
    for(let i=0;i<n;i++) {
      const a=D*((i+.5)/n-.5);
      const door=kind==='gardener' && i===Math.floor(n/2);
      end.bay(a,door?.04:1.08,side*W/2,1.22,door?2.6:1.66,side,door?'door':'window');
    }
  }
}

// The inner court is an open screen. The two high piers carry stone
// urns, while the stocks at the rose wickets finish in smaller balls.
export function finial(x,y,z,urn) {
  const profile=urn?[[.34,0],[.34,.08],[.22,.13],[.18,.25],[.26,.32],
    [.39,.39],[.51,.53],[.535,.68],[.495,.71],[.407,.9],[.355,.99],
    [.46,1.03],[.47,1.1],[.34,1.15],[.225,1.25],[.084,1.29],[.097,1.38],[.024,1.46]]:
    [[.18,0],[.18,.05],[.105,.09],[.142,.14],[.19,.24],[.168,.34],[.092,.41],[.012,.43]];
  for(let i=1;i<profile.length;i++) {
    const [r,h]=profile[i-1],[rt,top]=profile[i];
    ring(x,y+h,z,r,top-h,rt,i===3||i===11?0xb6a589:0xdccaab,urn?16:10);
  }
}
function courtPiers() {
  surface(16);
  for(const side of [-1,1]) {
    const x=side*4.3,y=terrain(x,-65);
    const {block}=frame(x,y,-65);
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
    finial(x,y+4.014,-65,true);
    trees.push([x,-65,1.24]);
  }
  surface(0);
}

function enclosures() {
  for(const side of [-1,1]) for(let i=0;i<5;i++)
    box(side*(42.2+i*.4),21.13,4.7,.41,.83-i*.093,4,plinth);
  buildRoseWall(frame,finial);
  for(const [a,b,c,d,h,kind] of walls) {
    if(kind==='rose') continue;
    // Step the coping bay by bay so the base remains bedded on the slope.
    const len=Math.hypot(c-a,d-b),angle=Math.atan2(d-b,c-a);
    const rail=kind==='iron',bays=Math.ceil(len/6.4),width=len/bays;
    const screen=rail && h===1.55;
    const point=t=>[a+(c-a)*t/bays,b+(d-b)*t/bays];
    const levels=Array.from({length:bays},(_,i)=>terrain(...point(i+.5)));
    for(let j=0;j<bays;j++) {
      surface(screen?16:0);
      const [x,z]=point(j+.5), {block,p}=frame(x,levels[j],z,angle);
      block(0,-.74,0,width,.74+(rail?.42:h),.35,rail?plinth:0xb87958);
      if(screen) {
        block(0,.36,0,width,.093,.435,0xdaccaf);
        surface(0);
        for(const k of [.52,h-.27,h-.104]) block(0,k,0,width,.05,.066,0x303a36);
        const n=Math.ceil(width/.204);
        for(let i=2;i<=n-2;i++) {
          const u=width*(i/n-.5);
          block(u,.44,0,.033,h-.432,.033,0x263833);
          ring(...p(u,h-.063,0),.047,.039,.038,iron,4);
          ring(...p(u,h-.024,0),.042,.066,.065,iron,4);
          ring(...p(u,h+.042,0),.065,.139,.004,0x384844,4);
        }
      }else if(rail) {
        for(const y of [.42,h-.17]) block(0,y,0,width,.075,.09,iron);
        for(let i=-width/2+.25;i<width/2-.2;i+=.265) {
          block(i,.39,0,.046,h-.34,.046,iron);
          block(i,h,0,.081,.087,.081,iron);
        }
      }else{
        block(0,-.56,0,width,.86,.42,0x92644c);
        block(0,h-.14,0,width,.14,.43,0x985d41);
        block(0,h,0,width,.115,.52,plinth);
      }
    }
    for(let j=0;j<=bays;j++) {
      const [x,z]=point(j), y=Math.max(levels[j-1]??-Infinity,levels[j]??-Infinity);
      const {block}=frame(x,y,z,angle);
      if(screen && Math.abs(x)<5) continue;
      surface(screen?16:0);
      block(0,-.81,0,.55,h+.95,.55,rail?cream:0xa06647);
      if(screen) {
        surface(16);
        block(0,-.15,0,.65,.46,.65,plinth);
        block(0,.31,0,.695,.101,.695,0xd4c1a3);
        block(0,h-.073,0,.574,.13,.574,0xc8b496);
      }
      block(0,h+.04,0,.61,.1,.61,rail?plinth:0x874d38);
      block(0,h+.14,0,.69,.15,.69,plinth);
      if(screen) {
        block(0,h+.29,0,.572,.075,.572,0xd5c6a7);
      }
    }
    surface(0);
  }
  courtPiers();
  for(const [x,z,w,d] of crossings) {
    const {block,roof}=frame(x,22,z);
    const long=w>d;
    block(0,2.95,0,w,.2,d,wood);
    roof(0,3.2,0,w+.31,d+.39,.93,long?w-1:.1,long?.1:d-1,slate);
    for(const i of [-1,1]) for(const j of [-1,1]) {
      const u=i*(long?3.5:.94),v=j*(long?1.39:2.74);
      block(u,-.12,v,.23,3.24,.23,wood);
      block(u,0,v,.37,.39,.37,plinth);
      trees.push([x+u,z+v,.44]);
      const pt=(r,h)=>[x+u-(long?i*r:0),22+h,z+v-(long?0:j*r)];
      quad(pt(0,2.03),pt(0,2.31),pt(.71,3),pt(.94,3),wood);
    }
  }
  // Pantry doorway, cellar slide and the wicket beside the kitchen.
  const wing=frame(42.26,22,0,-Math.PI/2);
  wing.bay(37.5,.03,0,2.03,3.18,1,'door');
  wing.bay(14.6,.03,0,1.74,2.86,1,'door');
  // Trough, cast-iron pump and the turned lip of the spout.
  const basin=terrain(84,-94),pump=terrain(84,-89);
  box(84,basin-.24,-94,1.63,.87,7.7,plinth);
  for(const s of [-1,1]) {
    box(84+s*.74,basin+.62,-94,.19,.18,7.77,trim);
    box(84,basin+.62,-94+s*3.79,1.3,.18,.19,trim);
  }
  box(84,basin+.63,-94,1.3,.055,7.43,0x659499);
  ring(84,pump-.15,-89,.26,2.42,.21,iron,10);
  for(const h of [.14,.48,1.71,2.19]) ring(84,pump+h,-89,.29,.074,.29,iron,10);
  ring(84,pump+2.26,-89,.3,.21,.045,iron,10);
  box(84,pump+1.86,-89.76,.18,.17,1.5,iron);
  ring(84,pump+1.69,-90.44,.13,.34,.096,iron,8);
  box(84,pump+1.49,-88.49,.095,.66,.09,iron);
  box(84,pump+2.12,-88.7,.098,.1,.55,iron);
  box(84,pump+1.44,-88.35,.13,.115,.39,wood);
  trees.push([84,-89,.71]);
}

function chaplainsHouse() {
  const [north,west]=rectory[0], [south,east]=rectory[2];
  const x=(north+south)/2, z=(west+east)/2, y=terrain(x,z);
  const w=south-north, d=west-east;
  const {block,roof,bay}=frame(x,y,z);
  surface(30);
  block(0,-.36,0,w,4.39,d,0xe3d3b0);
  surface(16);
  block(0,.49,0,w+.27,.088,d+.27,0xcbb99b);
  block(0,3.55,0,w+.21,.132,d+.21,0xcebc9f);
  block(0,3.86,0,w+.56,.137,d+.56,0xe6d9bf);
  block(0,-.4,0,w+.17,.91,d+.17,plinth);
  block(0,3.66,0,w+.35,.24,d+.35,trim);
  roof(0,4.03,0,w+.8,d+.8,3.24,.14,6.3,slate);
  for(const side of [-1,1]) {
    const front=side>0;
    bay(0,.22,side*(d/2+.065),front?1.27:1.06,2.42,side,'door');
    block(0,-.25,side*(d/2+.28),1.68,.32,.56,plinth);
    block(0,.07,side*(d/2+.14),1.68,.15,.28,trim);
    for(const u of [-1,1]) {
      bay(u*(front?3.03:1.8),front?.95:1.52,side*d/2,front?1.27:.71,
          front?1.84:1.11,side,front?'shutter':'window');
      block(u*(w/2-.2),.51,side*(d/2-.2),.57,3.15,.57,trim);
    }
    if(!front) bay(3.94,1.09,-d/2,1.11,1.62,-1);
    const flank=frame(x,y,z,Math.PI/2);
    const openings=front?[[4.4,1.26],[-.2,1.27],[-4.6,1.26]]:
      [[4.6,1.4],[-.2,1.35],[-3.27,.9],[-5.66,.82]];
    for(const [u,width] of openings)
      flank.bay(u,width<1?1.52:.95,-side*w/2,width,width<1?1.11:1.84,-side,width<1?'window':'shutter');
    surface(16);
    for(const u of [-1,1]) {
      block(u*(w/2+.056),.575,side*(d/2+.056),.13,3.24,.13,0x51605b);
      for(const h of [.69,2.15,3.51]) block(u*(w/2+.056),h,side*(d/2+.056),.17,.05,.17,iron);
    }
    for(const v of [-1,1]) block(v*.47,.44,side*(d/2+.184),.077,1.91,.057,0x563f2b);
    for(const h of [.37,1.26,2.304]) block(0,h,side*(d/2+.184),.98,.081,.059,0x523824);
    block(0,2.73,side*(d/2+.285),1.78,.092,.61,0xd9c8a8);
    surface(18);
    ring(x+.336,y+1.36,z+side*(d/2+.244),.046,.22,.042,0x96753e,8);
    surface(37);
    block(.9*side,5.7,2.68*side,.72,2.52,.79,brick);
    surface(16);
    block(.9*side,8.15,2.68*side,.88,.19,.97,plinth);
    for(const u of [-.18,.18]) {
      ring(x+.9*side+u,y+8.34,z+2.68*side,.154,.36,.132,0x965537,10);
      ring(x+.9*side+u,y+8.7,z+2.68*side,.156,.066,.161,0xb56e4c,10);
      ring(x+.9*side+u,y+8.766,z+2.68*side,.109,.004,.109,0x534237,10);
    }
    surface(0);
  }
}

function hillside(crown) {
  for(const points of [
    [[-97,82],[-101,72],[-108,57],[-108,42]],
    [[-98,106],[-96,100],[-98,92],[-94,89]]
  ]) {
    for(let i=1;i<points.length;i++) {
      const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(x-u,z-v)/1.48);
      for(let j=0;j<n;j++) {
        const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
        crown(a,terrain(a,b)+1,b,1.7,1.58,0x4d6c36,7);
        trees.push([a,b,.85]);
      }
    }
  }
  lakeGarden(terrain,trees);
}

export function buildCourts(crown) {
  buildings.forEach(outbuilding);
  buildSeehaus();
  buildOrangery();
  enclosures();
  buildRoseGarden();
  buildChapel();
  chaplainsHouse();
  hillside(crown);
}
