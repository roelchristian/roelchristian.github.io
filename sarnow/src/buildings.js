import {box,quad,tri,ring,TAU,randomStream,tint,surface} from './mesh.js';
import {buildings,housesUnderGlass,house,toHill,walls,crossings,roses} from './grounds.js';
import {face} from './palace.js';
import {chapel,porch,sacristy,rectory} from './chapelPlan.js';
import {terrain,trees} from './estate.js';

const cream=0xf2dfb6, trim=0xfff0cd, plinth=0xb6a48c, slate=0x525e60;
const iron=0x304b48,shutter=0x3e5844,glass=0x39515b,wood=0x765035,brick=0xac6547;
const rnd=randomStream(239);

// Local coordinates keep the two fronts of the lake house on the same axis.
export function frame(x,y,z,angle=0) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const p=(u,h,v)=>[x+c*u-s*v,y+h,z+s*u+c*v];
  function block(u,h,v,w,height,d,col) {
    box(...p(u,h,v),w,height,d,col,angle);
  }
  function roof(u,h,v,w,d,rise,topW,topD,col,hole=false) {
    const corners=(a,b,r)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>p(u+i*a/2,h+r,v+j*b/2));
    const a=corners(w,d,0),b=corners(topW,topD,rise);
    surface(4);
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      quad(a[i],a[j],b[j],b[i],col);
    }
    if(!hole) quad(...b,col);
    surface(0);
    block(u,h-.18,v,w,.17,d,tint(col,.8));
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
      surface(2);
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

function outbuilding([kind,x,z,w,d,h,bays]) {
  const long=w>d, W=long?w:d,D=long?d:w;
  const base=terrain(x,z), angle=long?0:Math.PI/2;
  const {block,roof,bay}=frame(x,base,z,angle);
  const yard=['shed','stable','carriage','coach','harness'].includes(kind);
  const two=kind==='annexe', lime=kind==='gardener';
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
  for(const side of [-1,1]) {
    for(let j=0;j<bays;j++) {
      const a=W*((j+.5)/bays-.5);
      const door=kind==='kitchen'?(side===1?j===1||j===5:j===3):
        two?j===0&&side===1:j===Math.floor(bays/2);
      // The detailed fronts in stableDetails.js replace this side entirely.
      if((x===61 && side===-1)||(kind==='coach' && side===1)) continue;
      if(yard && x!==61 && side===1) bay(a,.04,D/2,Math.min(W/bays-.86,4.5),h-.95,side,'barn');
      else if(door) bay(a,.05,side*D/2,1.54,2.67,side,'door');
      else bay(a,1.08,side*D/2,1.22,two?1.65:1.85,side,lime?'shutter':'window');
      if(two) bay(a,4.04,side*D/2,1.22,1.74,side);
    }
    const end=frame(x,base,z,angle+Math.PI/2);
    const n=Math.max(1,Math.floor(D/3.15));
    for(let i=0;i<n;i++) {
      const a=D*((i+.5)/n-.5);
      const door=(two || kind==='kitchen' || kind==='gardener') && i===Math.floor(n/2);
      end.bay(a,door?.04:1.08,side*W/2,1.22,door?2.6:1.66,side,door?'door':'window');
      if(two) end.bay(a,4.04,side*W/2,1.22,1.74,side);
    }
  }
}

function lakeHouse() {
  const {p,block,roof,bay}=frame(house.x,house.floor,house.z,house.angle);
  const roofCol=0x685b54;
  block(0,-1.46,0,51,.77,20.8,plinth);
  block(0,-.82,0,51,.7,20.8,plinth);
  block(0,-1.74,12.8,51,1.62,4.8,plinth);
  block(0,-.25,12.8,51.2,.13,4.92,trim);
  for(let i=0;i<5;i++) {
    block(25.71+i*.43,-1,12.8,.44,.87-i*.15,4.78,plinth);
    block(0,-.87,-10.62-i*.45,10.4,.75-i*.14,.46,plinth);
    block(0,-1,15.42+i*.43,10.5,.87-i*.15,.45,plinth);
  }
  for(const sign of [-1,1]) {
    const a=sign*15.375;
    block(a,0,0,20.25,7.15,20.8,cream);
    for(const [h,l,col] of [[-.17,.28,trim],[.1,.2,plinth],[3.84,.2,plinth],[4.04,.15,trim],[6.87,.25,trim]])
      block(a,h,0,20.57,l,21.15,col);
    roof(a,7.17,0,21.14,21.62,3.61,8.7,8.95,roofCol,true);
    block(a,7.15,0,8.7,.5,8.95,0x49443a);
    for(const j of [-1,1]) {
      block(a+4.85*j,9,j*3.4,.87,2.89,.78,cream);
      block(a+4.85*j,11.8,j*3.4,1.1,.21,.97,plinth);
    }
    for(const side of [-1,1]) {
      const offsets=side>0?[7.67,10.42,14.25,17.08,20.87,23.53]:[7.5,12.1,15.85,18.52,22.92];
      for(const u of offsets) {
        bay(sign*u,.92,side*10.4,1.42,2.49,side,'shutter');
        bay(sign*u,4.76,side*10.4,1.27,1.55,side,'shutter');
      }
      block(a+side*9.87,.12,0,.45,6.73,21.09,trim);
    }
    const flank=frame(house.x,house.floor,house.z,house.angle+Math.PI/2);
    for(let j=-2;j<=2;j++) {
      flank.bay(j*3.78,.91,-sign*25.5,1.48,2.5,-sign,'shutter');
      flank.bay(j*3.78,4.78,-sign*25.5,1.31,1.57,-sign,'shutter');
    }
  }
  // Deep loggias. Three open round arches to the water, a straight
  // entablature and piers on the carriage side.
  block(0,-.1,0,10.5,5.79,12.8,cream);
  roof(0,5.87,0,10.97,21.34,2.66,3.72,14.1,roofCol);
  for(const side of [-1,1]) {
    const v=side*10.02;
    block(0,5.26,8.3*side,10.54,.55,4.02,cream);
    block(0,5.46,v,10.99,.18,1.1,trim);
    for(const u of [-5.04,-1.68,1.68,5.04]) {
      block(u,-.12,v,.56,5.43,.69,cream);
      for(const y of [0,.23,side===1?3.02:4.36]) block(u,y,v,.87,.21,.91,plinth);
    }
    for(const u of [-3.36,0,3.36]) {
      bay(u,.04,side*6.4,1.98,3.28,side,side<0&&u===0?'door':'window');
      if(side<0) continue;
      for(let i=0;i<18;i++) {
        const at=(j,r,d)=>p(u+r*Math.cos(j*Math.PI/18),3.25+r*Math.sin(j*Math.PI/18),d);
        const a=at(i,1.405,10.37),b=at(i+1,1.405,10.37);
        quad(a,b,[b[0],house.floor+5.29,b[2]],[a[0],house.floor+5.29,a[2]],cream);
        quad(a,b,at(i+1,1.405,9.67),at(i,1.405,9.67),plinth);
        quad(at(i,1.405,10.42),at(i+1,1.405,10.42),at(i+1,1.65,10.42),at(i,1.65,10.42),i%2?trim:plinth);
      }
    }
    if(side===-1) {
      block(0,4.55,v,10.7,.78,.92,cream);
      tri(p(-.74,5.58,-10.58),p(.74,5.58,-10.58),p(0,4.29,-10.58),0x966c40);
    }
  }
  for(const u of [-23,-12,-6.3,6.3,12,23]) {
    const [x,y,z]=p(u,-.12,13.65);
    ring(x,y,z,.46,.81,.64,brick);
    ring(x,y+.8,z,.41,.55,.8,shutter);
    ring(x,y+1.35,z,.8,.66,.21,0x62804a);
    trees.push([x,z,.92]);
  }
}

function orangery() {
  const y=20.72,z=49.5,steel=0x344e4c, pale=0x97babe;
  for(const [x,v,w,d] of housesUnderGlass) {
    const y=terrain(x,v), {block,roof}=frame(x,y,v);
    block(0,-.78,0,w,2.10,d,0x869892);
    roof(0,1.32,0,w+.21,d+.12,1.48,.12,d,pale);
    for(let j=-8;j<=8;j+=2) {
      for(const sign of [-1,1]) {
        quad([x,y+2.84,v+j],[x,y+2.84,v+j+.08],[x+sign*3.6,y+1.36,v+j+.08],[x+sign*3.6,y+1.36,v+j],steel);
      }
    }
  }
  for(const side of [-1,1]) {
    const mid=z+side*20;
    const {block,roof}=frame(-54.5,y,mid);
    block(0,-.5,0,13,1.37,24,plinth);
    surface(2);block(0,.87,0,13,5,24,0x719196);surface(0);
    roof(0,5.91,0,13.4,24.15,2.05,2,24,pale);
    for(let j=-12;j<=12;j++) {
      for(const sign of [-1,1]) {
        block(sign*6.57,.7,j,.13,5.41,j%4===0?.19:.07,steel);
        quad([-54.5+sign*6.7,y+5.95,mid+j],[-54.5+sign*6.7,y+5.95,mid+j+.077],
             [-54.5+sign,y+8,mid+j+.077],[-54.5+sign,y+8,mid+j],steel);
      }
    }
    for(let j=-6;j<=6;j++) block(j,.7,side*12.06,.09,5,.15,steel);
    for(const dy of [1.91,3.16,4.41,5.15,5.63]) block(0,dy,0,13.31,.075,24.24,steel);
    block(0,5.72,0,13.55,.21,24.39,cream);
  }
  const x=-54;
  box(x,y-.4,z,16,8.8,16,0x769797);
  for(const u of [-1,1]) for(let i=-8;i<=8;i++) {
    box(x+i,y,z+u*8.05,.1,8.32,.18,steel);
    box(x+8.05*u,y,z+i,.19,8.32,.086,steel);
  }
  for(let i=0;i<7;i++) box(x,y+.8+i*1.25,z,16.27,.084,16.27,steel);
  // Curved glazed projection with paired pilasters and a ribbed dome.
  for(let i=0;i<32;i++) {
    const pt=(j,h,r=8.35)=>[x+Math.cos(j*TAU/32)*r,y+h,z+Math.sin(j*TAU/32)*r];
    const a=pt(i,0),b=pt(i+1,0);
    surface(2);quad(a,b,pt(i+1,8.5),pt(i,8.5),0x739b9b);surface(0);
    ring(...a,.116,8.53,.111,steel,6);
    for(let j=0;j<7;j++) {
      const dome=(step,k,pad=0)=>pt(k,8.45+7.55*Math.sin(step*.195),8.47*Math.cos(step*.195)+pad);
      quad(dome(j,i),dome(j,i+1),dome(j+1,i+1),dome(j+1,i),tint(pale,.96+.05*rnd()));
      quad(dome(j,i,.045),dome(j,i+.068,.045),dome(j+1,i+.068,.045),dome(j+1,i,.045),steel);
      quad(dome(j,i,.04),dome(j,i+1,.04),dome(j+.039,i+1,.04),dome(j+.039,i,.04),steel);
    }
  }
  for(const h of [.6,2.39,4.16,6.06,7.21,8.31]) ring(x,y+h,z,8.49,.12,8.49,steel,32);
  ring(x,y+15.78,z,1.84,.91,1.84,steel,20);
  ring(x,y+16.69,z,2,.6,.15,0x728e81,20);
  ring(x,y+17.29,z,.16,.91,.04,0xce9f4a);
  const front=frame(-45.42,y,z,-Math.PI/2);
  front.bay(0,.07,0,3.02,4.92,1);
  for(const j of [-1,1]) ring(-45.7,y,z+1.97,.25,8.32,.18,plinth);
}

function enclosures() {
  for(const side of [-1,1]) for(let i=0;i<5;i++)
    box(side*(42.2+i*.4),21.13,4.7,.41,.83-i*.093,4,plinth);
  for(const [a,b,c,d,h,kind] of walls) {
    // Step the coping bay by bay so the base remains bedded on the slope.
    const len=Math.hypot(c-a,d-b),angle=Math.atan2(d-b,c-a);
    const rail=kind==='iron',bays=Math.ceil(len/6.4),width=len/bays;
    const point=t=>[a+(c-a)*t/bays,b+(d-b)*t/bays];
    const levels=Array.from({length:bays},(_,i)=>terrain(...point(i+.5)));
    for(let j=0;j<bays;j++) {
      const [x,z]=point(j+.5), {block}=frame(x,levels[j],z,angle);
      block(0,-.74,0,width,.74+(rail?.42:h),.35,rail?plinth:0xb87958);
      if(rail) {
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
      block(0,-.81,0,.55,h+.95,.55,rail?cream:0xa06647);
      block(0,h+.04,0,.61,.1,.61,rail?plinth:0x874d38);
      block(0,h+.14,0,.69,.15,.69,plinth);
    }
  }
  // The gate piers are just outside the width of the main drive.
  for(const side of [-1,1]) {
    const x=side*4.3, y=terrain(x,-65);
    box(x,y-.25,-65,1.43,4.09,1.43,cream);
    for(const h of [0,.32,3.36,3.78]) box(x,y+h,-65,1.71,.19,1.71,plinth);
    for(let k=0;k<7;k++) box(x,y+.6+k*.396,-65,1.47,.37,1.47,cream);
    ring(x,y+4,-65,.38,.66,.67,cream,10);
    ring(x,y+4.66,-65,.69,.54,.09,plinth,10);
    trees.push([x,-65,1.24]);
  }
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

function roseGarden(crown) {
  for(const [x,z] of roses) {
    ring(x,20.71,z,2.93,.17,3.02,0x8b6344,22);
    for(let j=0;j<7;j++) {
      const a=j*TAU/6,r=j===6?0:1.95;
      const u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;
      ring(u,20.76,v,1.14,.12,1.14,0x65472f,10);
      crown(u,21.47,v,1.04,.83,0x536736,7);
      for(let i=0;i<9;i++) {
        const t=i*2.42;
        crown(u+.74*Math.cos(t),21.86+rnd()*.38,v+.74*Math.sin(t),.27,.21,
          [0xcd4d54,0xffb2a5,0xf1a094,0xb2354a][(i+j)%4],4);
      }
    }
    trees.push([x,z,2.75]);
  }
  for(const z of [26.4,52.4]) {
    for(const s of [-1,1]) {
      box(54.5,20.72,z+s*2.09,.9,.61,.27,plinth);
      box(54.16,21.26,z+s*2.09,.17,.87,.16,iron);
    }
    for(let i=0;i<4;i++) box(54.19+i*.21,21.33,z,.18,.09,5.22,wood);
    for(let i=0;i<3;i++) box(54.15,21.65+i*.17,z,.11,.14,5.22,wood);
  }
}

// XLVI. The nave and three facets of the sanctuary share a single roof.
// Heights and trim follow the old house where the plans give no elevation.
function gardenChapel() {
  const ivory=0xfff3d8, sandstone=0xd3b893, darkRoof=0x394650;
  const [north,west]=chapel[0], south=chapel[5][0], east=chapel[2][1];
  const x=(north+south)/2, y=terrain(x,west);
  const {block,p}=frame(x,y,west);
  const eastRidge=p(0,10.85,-11),westRidge=p(0,10.85,-3);
  const ridge=[westRidge,eastRidge,eastRidge,eastRidge,eastRidge,westRidge];
  const edge=(i,h,lip=0)=>{
    const [u,v]=chapel[i];
    return [u+Math.sign(u-x)*lip,y+h,v+(v===west?lip:v===east?-lip:0)];
  };
  for(let i=0;i<chapel.length;i++) {
    const j=(i+1)%chapel.length;
    const band=(bottom,top,lip,col)=>{
      quad(edge(i,bottom,lip),edge(j,bottom,lip),edge(j,top,lip),edge(i,top,lip),col);
      if(lip) for(const h of [bottom,top])
        quad(edge(i,h),edge(j,h),edge(j,h,lip),edge(i,h,lip),col);
    };
    band(-.25,6.35,0,ivory);
    band(-.27,.56,.105,sandstone);
    band(5.89,6.25,.18,trim);
    band(6.25,6.38,.36,darkRoof);
    surface(4);
    tri(edge(i,6.38,.36),edge(j,6.38,.36),ridge[j],darkRoof);
    if(ridge[i]!==ridge[j]) tri(edge(i,6.38,.36),ridge[j],ridge[i],darkRoof);
    surface(0);
  }
  // Across the nave the third northern window gives way to the sacristy.
  for(const sign of [-1,1]) {
    const flank=face(x+sign*4,west,-sign*Math.PI/2,y);
    for(const d of sign<0?[2.3,5]:[2.3,5,7.65]) flank.window(sign*d,1.53,3.69,1.32,true);
    for(const d of [-.38,-3.65,-6.34,-10.6]) {
      if(sign<0 && d < -6) continue;
      block(sign*4,.56,d,.28,5.33,.36,trim);
      for(const h of [.55,5.67]) block(sign*4,h,d,.41,.22,.52,sandstone);
    }
    block(sign*3.65,.55,0,.41,5.36,.31,trim);
    face(x,east,Math.PI,y).window(sign*1.22,1.82,3.18,.81,true);
  }
  // Enclosed west porch, with a small oculus above its pediment.
  const front=porch[0][1]-west, w=porch[2][0]-porch[0][0];
  block(0,-.21,front/2,w,3.65,front,ivory);
  block(0,-.22,front/2,w+.16,.55,front+.16,sandstone);
  block(0,3.24,front/2,w+.34,.24,front+.4,trim);
  tri(p(-1.83,3.48,front+.15),p(1.83,3.48,front+.15),p(0,4.49,front+.15),trim);
  for(const sign of [-1,1])
    quad(p(0,4.52,0),p(0,4.52,front+.32),p(sign*2,3.45,front+.32),p(sign*2,3.45,0),darkRoof);
  face(x,west+front,0,y).window(0,.24,2.65,1.7,true,true);
  block(0,-.09,front+.28,w,.21,.56,sandstone);
  block(0,.12,front+.15,w,.12,.3,trim);
  const rim=(i,r)=>p(r*Math.cos(i*TAU/24),5.25+r*Math.sin(i*TAU/24),.08);
  for(let i=0;i<24;i++) {
    quad(rim(i,.42),rim(i,.59),rim(i+1,.59),rim(i+1,.42),trim);
    tri(p(0,5.25,.08),rim(i,.42),rim(i+1,.42),glass);
  }
  block(0,4.83,.11,.05,.84,.05,trim);
  block(0,5.22,.11,.84,.05,.05,trim);
  // The small copper sygnaturka stands over the west end of the ridge.
  const copper=0x517a70;
  const cap=(h,r,rise,top,col=copper)=>ring(...p(0,h,-3.2),r,rise,top,col,8);
  cap(9.72,.72,1.2,.72);
  cap(10.92,.81,.18,.69);
  cap(11.1,.48,.94,.48,iron);
  for(let j=0;j<8;j++) {
    const a=j*TAU/8;
    ring(...p(.61*Math.cos(a),11.1,-3.2+.61*Math.sin(a)),.065,.94,.065,copper,6);
  }
  cap(12.04,.84,.17,.74);
  cap(12.21,.74,.32,.66);
  cap(12.53,.66,.42,.26);
  cap(12.95,.26,.48,.08);
  cap(13.43,.14,.2,.14,0xd1a457);
  block(0,13.61,-3.2,.085,1.03,.085,iron);
  block(0,14.26,-3.2,.7,.085,.085,iron);
  const [a,b]=sacristy[0], [c,d]=sacristy[2];
  const vestry=frame((a+c)/2,y,(b+d)/2);
  vestry.block(0,-.19,0,c-a,3.78,b-d,ivory);
  vestry.block(0,-.2,0,c-a+.14,.57,b-d+.14,sandstone);
  vestry.block(0,3.26,0,c-a+.25,.22,b-d+.25,trim);
  vestry.roof(0,3.6,0,c-a+.5,b-d+.55,1.38,.14,2,darkRoof);
  vestry.bay(0,.09,(d-b)/2-.05,1.07,2.32,-1,'door');
  frame(a,y,(b+d)/2,Math.PI/2).bay(.05,.99,0,1.44,1.64,1);
}

// XLVII. Front passage through to the kitchen yard. The two little windows
// in the east wall light the linen store and larder.
function chaplainsHouse() {
  const [north,west]=rectory[0], [south,east]=rectory[2];
  const x=(north+south)/2, z=(west+east)/2, y=terrain(x,z);
  const w=south-north, d=west-east;
  const {block,roof,bay}=frame(x,y,z);
  block(0,-.36,0,w,4.39,d,0xe8d2ab);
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
    block(.9*side,5.7,2.68*side,.72,2.52,.79,brick);
    block(.9*side,8.15,2.68*side,.88,.19,.97,plinth);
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
  for(const u of [-21,-13,13,21]) {
    for(let i=-3;i<=3;i++) {
      const [x,z]=toHill(u+i*.76,17.6),y=terrain(x,z);
      crown(x,y+.6,z,.9,.69,0x536633);
      crown(x,y+1.18,z,.55,.43,i%2?0xd57e82:0xffd8b7);
    }
  }
  for(const [x,z] of [[-40,13],[-40,78],[-69,106],[-102,113],[-144,130]]) {
    const y=terrain(x,z);
    ring(x,y,z,.24,3.16,.075,iron,7);
    ring(x,y+3.16,z,.17,.54,.3,0xfde9b2,6);
    ring(x,y+3.7,z,.36,.39,.03,iron,6);
    trees.push([x,z,.48]);
  }
}

export function buildCourts(crown) {
  buildings.forEach(outbuilding);
  lakeHouse();
  orangery();
  enclosures();
  roseGarden(crown);
  gardenChapel();
  chaplainsHouse();
  hillside(crown);
}
