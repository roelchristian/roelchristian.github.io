import {openShell} from './serviceLeaves.js';
// Lower mill, Plate XXV B. Footprints registered on the western bridge.
// The plan gives no elevations. The timber framing and machinery are conjectural.
import {sedgeWind} from './herbs.js';
import {mill as mainMill,wheel,floatRadius,raceLevel} from './millPlan.js';
import {ribbon,spray} from './current.js';
import {roomAt} from './illumination.js';
import {inscription} from './lettering.js';
import {box,ring,quad,tri,hip,TAU,tint,surface,randomStream} from './mesh.js';

const ranges=[
  mainMill,
  [-468.61,266.51,7.06,11.76],
  [-466.55,222.88,8.04,13.92],
  [-473.51,172.29,8.24,16.67],
  [-435.96,197.09,9.02,12.75],
  [wheel[0],wheel[2],2*floatRadius+.25,4.90]   // wheel
];
const timber=0x714832, oak=0x9e704b, walnut=0x785237, iron=0x393c39, dark=0x483326;
const stone=0x998774, plaster=0xe7d4ae, tile=0x914f3c;
const bridgeX=-442.72727,bridgeZ=232.58;
const wellX=-468.61,wellZ=202.98;
export const millRace=[
  [-424,255],[-427,247],[-430.5,242.5],[-434.88,238.27],[-438.5,235.2],
  [bridgeX,bridgeZ],[-447,231],[-450,230.33],[-460,230.33],
  [-464,232.2],[-468.5,235.7],[-472.5,240.1],[-476,244.4],[-479,249]
];

// Recess the timber race into the yard, keeping the existing bridge
// deck and the dry bearings on their original levels. A narrow berm
// behind each cheek separates the race from the natural channel.
const raceSegments=millRace.slice(1).map(([u,v],i)=>{
  const [x,z]=millRace[i],dx=u-x,dz=v-z;
  return {x,z,dx,dz,k:1/(dx*dx+dz*dz)};
});
export function raceBed(x,z,h) {
  if(x< -482 || x> -421 || z<227.4 || z>257.5) return h;
  let q=6.25;
  for(const a of raceSegments) {
    const m=x-a.x,n=z-a.z;
    if(Math.abs(m)>13 || Math.abs(n)>8) continue;
    const t=Math.max(0,Math.min(1,(m*a.dx+n*a.dz)*a.k));
    q=Math.min(q,(m-t*a.dx)**2+(n-t*a.dz)**2);
  }
  if(q>=6.25)return h;
  const t=Math.min(1,(2.5-Math.sqrt(q))/.54);
  return h+Math.min(0,raceLevel(x)-.74-h)*t*t*(3-2*t);
}

function buildRace(terrain) {
  const rnd=randomStream(1895);
  const banks=millRace.map(([x,z],i)=>{
    const a=millRace[Math.max(0,i-1)],b=millRace[Math.min(i+1,millRace.length-1)];
    const theta=Math.atan2(b[1]-a[1],b[0]-a[0]);
    return (s,h)=>[x-s*Math.sin(theta),h,z+s*Math.cos(theta)];
  });
  const flow=ribbon(true);
  for(const [i,at] of banks.entries()) {
    const h=raceLevel(millRace[i][0]);
    flow(at(-2,h),at(2,h));
  }
  // The headrace starts just below the pound and drops another 12 cm
  // before its free overfall into the bypass below the stop logs.
  const outlet=banks.at(-1),tail=raceLevel(millRace.at(-1)[0]);
  for(let i=1;i<=6;i++) {
    const t=i*.066;
    const jet=s=>{
      const [x,y,z]=outlet(s,tail);
      return [x-.971*t,y-4.905*t*t,z+1.49*t];
    };
    flow(jet(-2),jet(2));
  }
  spray();
  for(let i=1;i<millRace.length;i++) {
    const a=banks[i-1],b=banks[i];
    for(const s of [-1,1]) {
      const y=(i===5 || i===6)?.68:.81;
      quad(a(s*1.92,-.96),a(s*1.92,y),b(s*1.92,y),b(s*1.92,-.96),dark);
      quad(a(s*1.92,y),a(s*2.14,y),b(s*2.14,y),b(s*1.92,y),oak);
      quad(a(s*2.14,-.96),a(s*2.14,y),b(s*2.14,y),b(s*2.14,-.96),timber);
      if(i!==5) box(...b(s*2.04,.35),.23,.62,.23,dark);
    }
  }
  // Sedges take root at the back of the boards. Leave the bridge approaches
  // and the bearing pier clear, with the densest tufts on the outer bank.
  for(let i=1;i<banks.length;i++) for(const side of [-1,1]) {
    const count=side<0?8:4;
    for(let j=0;j<count;j++) {
      const s=side*(2.28+.64*rnd()),t=(j+rnd())/count;
      const a=banks[i-1](s,0),b=banks[i](s,0);
      const x=a[0]+t*(b[0]-a[0]),z=a[2]+t*(b[2]-a[2]);
      if(Math.abs(x-bridgeX)<2.48 || Math.abs(x-wheel[0])<.88 ||
         (z<228 && x< -447 && x> -461) || rnd()<.29) continue;
      const y=terrain(x,z)-.055,h=.24+.38*rnd();
      if(j%4===0) ring(x,y,z,h*.398,h*.237,h*.208,tint(stone,.62+.35*rnd()),6);
      sedgeWind(3,y);
      for(let k=0;k<12;k++) {
        const angle=rnd()*TAU,u=Math.cos(angle),v=Math.sin(angle);
        const point=(r,w,H)=>[x+u*r+v*w,y+H,z+v*r-u*w];
        tri(point(.081,-.031,0),point(.081,.031,0),point(.08+rnd()*.31,0,h*(.53+.71*rnd())),
          tint(k%4?0x737735:0xab904a,.72+.37*rnd()));
      }
      surface(0);
    }
  }
  // Timber sill beneath the overfall and an iron trash rack at the
  // upper entrance. The headworks mask the joint with the pond plane.
  quad(outlet(-2,tail),outlet(2,tail),outlet(2,-.96),outlet(-2,-.96),dark);
  const head=banks[0],yaw=Math.atan2(-3,8);
  box(...head(0,-.93),4.18,.43,.31,dark,yaw);
  for(const side of [-1,1]) box(...head(2.04*side,-.64),.34,2.19,.41,oak,yaw);
  for(let j=-8;j<=8;j++) box(...head(j*.217,-.5),.052,1.59,.09,iron,yaw);
  for(const h of [.59,1.066]) box(...head(0,h),4.37,.151,.51,timber,yaw);
  // Sluice cheeks, sliding boards, lifting screw and handle.
  const [x,z]=millRace[3],theta=Math.atan2(-7.3,-8)+Math.PI/2;
  for(const s of [-1,1]) {
    box(x+s*2.08*Math.cos(theta),.24,z+s*2.08*Math.sin(theta),.32,3.46,.43,dark,theta);
  }
  for(let j=0;j<5;j++) box(x,.61+.245*j,z,3.93,.232,.18,timber,theta);
  box(x,3.19,z,4.96,.29,.37,oak,theta);
  ring(x,1.8,z,.07,2.12,.07,iron,8);
  box(x,3.82,z,1.41,.09,.09,iron,theta);
  // Plank crossing on trestles.
  for(let i=0;i<24;i++) box(bridgeX,.69,bridgeZ-4.3125+i*.375,4.4,.16,.364,tint(oak,.9+.16*rnd()));
  for(const s of [-1,1]) {
    const u=bridgeX+s*2.13;
    box(u,.54,bridgeZ,.26,.24,9.2,dark);
    for(let i=-2;i<=2;i++) box(u,.38,bridgeZ+i*2.15,.17,1.59,.17,timber);
    for(const h of [1.24,1.81]) box(u,h,bridgeZ,.16,.12,9.1,oak);
  }
}

// Axle runs east–west. Build annular felloes, spokes and transverse floats
// in the same cylindrical frame so the spaces between paddles remain open.
function waterwheel() {
  const [x,y,z]=wheel;
  const N=24;
  const pt=(i,r,d)=>{
    // The inner hub still fits the pit shaft. Extend only the spokes,
    // rim and paddles to meet the lower surface of the running water.
    const R=r+Math.max(0,r-.98)*(floatRadius-4.579)/(4.579-.98);
    return [x+R*Math.cos(i*TAU/N),y+R*Math.sin(i*TAU/N),z+d];
  };
  function piece(a,b,r,R,u,v,col) {
    for(const t of [u,v]) quad(pt(a,r,t),pt(b,r,t),pt(b,R,t),pt(a,R,t),col);
    for(const t of [r,R]) quad(pt(a,t,u),pt(b,t,u),pt(b,t,v),pt(a,t,v),col);
    for(const t of [a,b]) quad(pt(t,r,u),pt(t,R,u),pt(t,R,v),pt(t,r,v),col);
  }
  surface(6); // The vertex shader turns the wheel about this fixed spindle.
  for(let i=0;i<N;i++) {
    for(const s of [-1,1]) {
      const d=1.35*s;
      piece(i,i+1,3.58,3.97,d-.13,d+.13,i%2?timber:dark);
      if(i%2===0) piece(i-.15,i+.15,.46,3.77,d-.14,d+.14,oak);
      piece(i,i+1,.03,.78,d-.24,d+.24,timber);
      piece(i,i+1,.55,.65,d+.24*s,d+.29*s,iron);
    }
    piece(i,i+1,.01,.34,-3.42,3.27,iron);
    // Float ends clear both cheeks of the 3.84 m channel.
    for(let j=0;j<3;j++) piece(i-.04,i+.04,3.67+.306*j,3.967+.306*j,-1.69,1.69,
      tint(j===2?0x654331:oak,.82+(i%5)*.047));
    for(const s of [-1,1]) {
      piece(i-.069,i+.069,3.73,4.49,1.48*s,1.565*s,dark);
      piece(i-.065,i+.065,3.782,3.9,1.566*s,1.637*s,iron);
      if(i%2===0) piece(i-.176,i+.176,.746,.981,1.16*s,1.54*s,iron);
    }
  }
  surface(0);
  surface(16);
  box(x,.33,z+2.84,1.17,4.31,.83,stone);
  for(let i=0;i<8;i++) box(x,.603+i*.471,z+2.84,1.255-i*.008,.431,.908,tint(stone,i%2?1:.86));
  surface(61);
  box(x,4.4,z+2.84,1.44,.31,1,dark);
  box(x,4.65,z+2.84,.86,.59,.53,iron);
  box(x,5.228,z+2.84,.997,.109,.69,oak);
  for(const t of [-1,1]) {
    ring(x+t*.401,4.54,z+2.84,.058,.891,.058,iron,7);
    box(x+t*.394,1.037,z+3.263,.14,3.31,.115,dark);
  }
  surface(0);
}

function range([x,z,w,d],index) {
  const mill=index===0,h=mill?10.8:4.13;
  const roof=mill?4.9:3.1;
  surface(16);
  box(x,.24,z,w+.24,1.12,d+.24,stone);
  surface(30);
  box(x,1.36,z,w,h-1.36,d,mill?plaster:0xc6ac87);
  surface(61);
  box(x,h-.32,z,w+.33,.34,d+.38,dark);
  box(x,h,z,w+1.28,.19,d+1.28,timber);
  surface(mill?4:42);
  hip(x,h+.19,z,w+1.32,d+1.32,roof,.21,d-w*.72,index===2?0x55524b:tile);
  surface(0);
  if(index!==3) {
    box(x+.81,h+roof-1.5,z-d*.25,.8,2.52,.91,0x934e3e);
    box(x+.81,h+roof+.87,z-d*.25,1,.25,1.12,dark);
  }
  surface(61);
  box(x,h+roof+.123,z,.371,.221,d-w*.72+.43,dark);
  if(mill) {
    // Ventilated sack loft, pegged rafter tails and rain gutters.
    for(const t of [-1,1]) {
      box(x+6.904*t,10.64,z,.16,.172,32.91,iron);
      for(let j=-15;j<=15;j++) box(x+6.46*t,10.39,z+j*1.047,1.08,.244,.127,oak);
      for(const j of [-1,1]) {
        const a=x+t*4.11,b=z+j*7.07;
        box(a,12.09,b,2.407,1.693,2.35,walnut);
        for(let n=0;n<6;n++) box(a+t*1.22,12.33+.211*n,b,.11,.124,1.92,dark);
        for(const k of [-1,1]) {
          box(a+t*1.24,12.189,b+k*1.044,.135,1.556,.137,oak);
          quad([a+t*1.445,13.79,b+k*1.4],[a+t*1.445,14.71,b],[a-t*2.24,14.71,b],[a-t*2.24,13.79,b+k*1.4],0x743e2b);
        }
        tri([a+t*1.231,13.75,b-1.32],[a+t*1.231,13.75,b+1.32],[a+t*1.231,14.68,b],timber);
        ring(x+t*6.84,.39,z+j*14.81,.091,10.39,.091,iron,8);
      }
    }
  }
  // Projecting timber frame. Treat the centre bay as a cart entrance.
  for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    const len=nx?d:w,n=mill?(nx?9:3):3;
    const part=(offset,bottom,width,height,depth,col,relief=0)=>{
      const front=(nx?w:d)/2+relief;
      box(x+nx*front+nz*offset,bottom,z+nz*front+nx*offset,nx?depth:width,height,nx?width:depth,col);
    };
    const point=(u,y,r)=>[x+nx*((nx?w:d)/2+r)+nz*u,y,z+nz*((nx?w:d)/2+r)+nx*u];
    surface(61);
    for(let i=0;i<=n;i++) {
      const a=len*(i/n-.5);
      part(a,1.34,.19,h-1.34,.18,timber);
      if(mill) for(let j=0;j<3;j++) for(const k of [-1,1]) {
        if(i===0 && k<0 || i===n && k>0) continue;
        const y=4.414+j*3.1;
        quad(point(a,y-.93,.108),point(a,y-.661,.108),point(a+k*.738,y,.108),point(a+k*.997,y,.108),walnut);
      }
    }
    if(mill) {
      surface(16);
      for(let j=0;j<2;j++) {
        const count=Math.ceil(len/1.14)+j;
        for(let p=0;p<count;p++) part(len*((p+.5)/count-.5),.63+j*.342,len/count-.019,.317,.054,
          tint(stone,.85+.058*((p+3*j)%5)),.133);
      }
    }
    const floors=mill?3:1;
    for(let j=0;j<floors;j++) {
      const level=1.36+3.1*j;
      part(0,level,len,.19,.21,timber);
      for(let i=0;i<n;i++) {
        if(mill && nz===1 && i===1) continue;
        const offset=len*((i+.5)/n-.5);
        const cart=!j && nx && i===(n-1)/2-(mill&&nx<0?1:0);
        const lift=mill && nx<0 && i===4;
        if(cart||lift) {
          const sill=lift?.93+3.1*j:.914;
          surface(61);
          part(offset,sill-.093,2.969,2.988,.22,dark,.073);
          for(let m=-5;m<=5;m++) part(offset+m*.246,sill,.235,2.61,.123,
            tint(timber,.91+.054*((m+7)%4)),.167);
          for(const k of [-1,1]) {
            const u=offset+k*1.407;
            part(u,sill-.061,.139,2.837,.218,oak,.239);
            for(const h of [.29,2.19]) part(offset+.907*k,sill+h,.921,.097,.07,iron,.26);
            quad(point(offset+.14*k,sill+.37,.241),point(offset+.14*k,sill+.574,.241),
              point(offset+1.24*k,sill+2.17,.241),point(offset+1.24*k,sill+1.967,.241),oak);
            part(offset+k*.137,sill+1.146,.062,.3,.103,iron,.274);
          }
          part(offset,sill+2.674,3.2,.187,.331,oak,.198);
          if(cart) {
            surface(16);
            for(let k=0;k<2;k++) part(offset,.438,3.32-.19*k,.324+.151*k,.966-.356*k,stone,.497-.178*k);
            if(mill) {
              surface(61);
              part(offset,3.98,1.99,.485,.098,0x384838,.272);
              surface(0);
              inscription('MŁYN',(a,h)=>point(offset-a*.041*nx,4.095+h*.029,.338),plaster);
            }
          }
          continue;
        }
        surface(61);
        part(offset,level+.64,1.52,1.81,.19,dark,.025);
        surface(2,roomAt(point(offset,level+1.48,.1),mill?.59:.17));
        part(offset,level+.76,1.3,1.57,.13,0x303f41,.08);
        surface(61);
        if(mill) {
          for(const k of [-1,1]) {
            part(offset+k*.679,level+.719,.091,1.64,.111,oak,.135);
            part(offset,level+1.529+k*.265,1.361,.048,.09,oak,.139);
            if(j===0 && nx && i!==3 && i!==4) {
              const u=offset+k*1.102;
              for(let m=-1;m<=1;m++) part(u+m*.187,level+.698,.181,1.688,.081,
                tint(0x526251,.93+.075*m),.094);
              for(const h of [.829,2.097]) part(u,level+h,.53,.087,.066,iron,.161);
            }
          }
        }
        part(offset,level+.73,.073,1.64,.075,oak,.14);
        if(!mill) part(offset,level+1.68,1.39,.08,.08,oak,.14);
        part(offset,level+.58,1.73,.11,.42,stone,.12);
      }
    }
  }
  surface(0);
}


// Plate XI, 1874. Keep the gap in the fence open on the path from the ditch.
// Hryć's mother's cottage is the proposed site shown on the earlier sheet.
const cottage=[-531,-19,6.9,12.7], leanTo=[-538,2,5.6,8.8];
const pathToShed=[[-423.64,21.818],[-455,40],[-474,91],[-479,145],
  [-485.5,169],[-483.5,190],[-476,201],[-473.5,212],[-466.5,214.5],[-466.5,227],[-464.18,227.9]];
export const millPaths=[
  [pathToShed,1.3],
  [[[-442.73,227.91],[-443.3,219.3],[-444.47,213.27],[-446.18,211.9]],3.13],
  [[[-469,197],[-465.3,200.4],[-463.8,206.72],[-461.61,208.39]],2.72],
  [[[-464.12,206.36],[-463.63,211.93],[-466.53,214.42]],2.35],
  [[[-515,-46],[-514,-27],[-509,-10],[-497,16],[-477,31],[-423.64,21.818]],3.45],
  [[[-512,-20],[-527,-19]],1.45],
  [[[-518,6],[-534.5,2]],1.1],
  [[[-446,185],[-460,191],[-469,197],[-476,201]],2.2],
  [[[-468.6,175],[-466,190],[-469,197]],1.6],
  [[[-442.73,265],[-463,266.5]],2.85]
];

// Split the byre footprint into walls, allowing passage down the centre
// aisle to the opening overlooking the paddles.
const byre=ranges[2];
const [bx,bz,bw,bd]=byre;
const oldStone=[[419.8,530,.6,12],[424,535.7,8,.6],[428.2,532,.6,8],
  [428.2,524.9,.6,1.8],[423,524.3,6,.6],[422,530,1.9,1.9]];
export const millFences=[[-496,153,-480.7,145.85],[-477.3,144.15,-463,137],
  [-553,-30,-553,10],[-553,10,-518,10],[-553,-30,-518,-30],
  [-518,-30,-518,-22],[-518,-16,-518,3],[-518,8,-518,10]];
export const millBuildings=[...ranges.filter((_,i)=>i!==2),cottage,leanTo,...oldStone,[bx,bz+bd/2,bw,.2],
  [bx-3.1,bz-bd/2,1.9,.2],[bx+3.1,bz-bd/2,1.9,.2],
  [bx-bw/2,bz,.2,bd],[bx+bw/2,bz,.2,bd],[bx-2.8,bz,2.1,bd],[bx+2.9,bz-1.65,2,bd-3.3],
  [-461,212,1.4,4],[-541,-9,.16,8],[-548,-9,.16,8]];

// Low masonry on the former mill site by the inlet. The atlas gives a
// footprint only. Leave the remnant open, with the runner stone on the turf.
function oldMill() {
  const rng=randomStream(1674);
  for(const [x,z,w,d] of oldStone.slice(0,-1)) {
    const along=w>d,n=Math.round(Math.max(w,d)/.89);
    for(let j=0;j<n;j++) {
      const offset=(j+.5)/n-.5,h=.31+rng()*.61;
      for(let k=0;k<2;k++)
        box(x+(along?offset*w:0),.12+k*.67,z+(along?0:offset*d),
          along?w/n-.012:w,k?h:.67,along?d:d/n-.012,tint(stone,.76+rng()*.36),rng()*.08);
    }
  }
  ring(422,.51,530,.95,.43,.92,0xaca08b,18);
  ring(422,.94,530,.16,.015,.16,dark,8);
  for(let i=0;i<10;i++) {
    const a=i*TAU/10;
    box(422+.55*Math.cos(a),.94,530+.55*Math.sin(a),.68,.01,.027,stone,a+.35);
  }
}

function cowShed() {
  const rnd=randomStream(1844);
  const local=(x,h,z,w,y,d,col)=>box(bx+x,h,bz+z,w,y,d,col);
  local(0,3.67,0,bw+1,.21,bd+1,dark);
  hip(bx,3.87,bz,bw+1,bd+1,2.8,.15,bd-bw,0x5d5342);
  for(const s of [-1,1]) {
    for(let j=0;j<48;j++) {
      const z=bd*((j+.5)/48-.5);
      local(s*bw/2,.54,z,.16,3.14,bd/48-.014,tint(timber,.56+.33*rnd()));
    }
    for(let j=0;j<=4;j++) {
      const z=bd*(j/4-.5);
      local(s*3.81,.45,z,.31,3.28,.26,dark);
      local(0,3.3,z,bw,.32,.19,timber);
      if(j<4 && !(s===1&&j===3)) {
        local(s*1.91,.57,z,.15,1.9,.16,timber);
        for(const h of [1,1.65]) local(s*2.89,h,z,1.93,.16,.14,oak);
        local(s*2.9,.53,z+1.72,1.63,.39,3.32,tint(0xb29557,.73+.25*rnd()));
      }
    }
    local(s*3.03,.52,-bd/2,1.99,3.17,.18,timber);
    local(s*1.98,.54,-bd/2,.19,3.14,.29,dark);
    local(s*3,1.24,-bd/2,1.86,.17,.27,oak);
  }
  for(let i=0;i<24;i++) {
    const off=bw*((i+.5)/24-.5);
    // A single loose shutter has been drawn back at the wheel end.
    if(i>=17&&i<=21) continue;
    local(off,.53,bd/2,bw/24-.013,3.15,.17,tint(timber,.64+.3*rnd()));
  }
  const front=bd/2;
  local(2.5,.53,front,1.71,1.05,.16,dark);
  local(2.5,3.05,front,1.71,.64,.16,dark);
  local(.8,1.58,front-.16,1.69,1.47,.14,oak);
  for(const y of [1.46,3.04]) local(1.66,y,front-.19,4.19,.13,.19,timber);
  local(1.49,2.19,front-.26,.09,.29,.08,iron);
}

function washingYard(tree,terrain) {
  for(const [x,z,w,d] of [cottage,leanTo]) {
    const y=terrain(x,z),house=x===cottage[0],h=house?3.6:2.78;
    box(x,y-2,z,w+.14,2.3,d+.14,stone);
    box(x,y+.29,z,w,h-.29,d,house?0xe3d6b6:timber);
    box(x,y+h-.22,z,w+.74,.25,d+.74,dark);
    hip(x,y+h,z,w+1.34,d+1.34,h*.83,.31,d-w*.68,house?0xa78652:0x675345);
    box(x+w/2,y+.14,z, .18,2.36,house?1.43:2.4,dark);
    box(x+w/2+.08,y+.22,z,.12,2.15,house?1.24:2.22,oak);
    if(!house) continue;
    box(x,y+h+1,z-2.1,.76,2.93,.81,0xb57b5e);
    box(x,y+h+3.91,z-2.1,.96,.19,1.03,dark);
    for(const s of [-1,1]) {
      box(x+w/2,y+1.19,z+s*3.62,.22,1.38,1.12,0x39494e);
      for(const i of [-1,1]) box(x+w/2,y+1.19,z+s*3.62+i*.88,.17,1.38,.52,0x50736a);
      box(x+w/2+.11,y+1.82,z+s*3.62,.09,.08,1.12,plaster);
      box(x+w/2+.11,y+1.19,z+s*3.62,.09,1.38,.08,plaster);
    }
  }
  for(const [a,b,c,d] of millFences) {
    const n=Math.ceil(Math.hypot(c-a,d-b)/2.65);
    for(let j=0;j<=n;j++) {
      const x=a+(c-a)*j/n,z=b+(d-b)*j/n,y=terrain(x,z);
      box(x,y-.3,z,.16,1.61,.16,dark);
      if(j===n) break;
      const u=x+(c-a)/n,v=z+(d-b)/n,t=terrain(u,v);
      for(const h of [.48,1.06]) quad([x,y+h,z],[u,t+h,v],[u,t+h+.14,v],[x,y+h+.14,z],timber);
    }
  }
  for(const x of [-541,-548]) {
    const y=terrain(x,-9)+2.05;
    for(const z of [-13,-5]) box(x,terrain(x,z)-.3,z,.1,y-terrain(x,z)+.49,.1,oak);
    box(x,y,-9,.04,.045,8,dark);
    for(let i=0;i<6;i++) {
      const z=-12.8+i*1.29,edge=y-.87-.23*(i%3);
      quad([x,y,z],[x,y,z+1.15],[x+.31,edge+.15,z+1.14],[x+.21,edge,z],i%2?0xe4dbc7:0xbfcac8);
    }
  }
  for(const [x,z] of [[-548,-23],[-526,6],[-546,5],[-523,-26]]) tree(x,z,7.8,true,0x667c34);
}

function millYard(tree) {
  for(const [x,z,h] of [[-476.6,195.8,8.1],[-469.7,190,7.6],[-462.4,184.1,8.6]])
    tree(x,z,h,true,0x768334);
  // Grain sacks under the hoist on the north side.
  box(-461,.52,212,1.46,.44,4.1,timber);
  surface(61);
  box(-461.36,9.904,212,3.12,.217,.224,dark);
  for(const k of [-1,1]) {
    box(-461.34,10.125,212+k*1.349,3.01,.171,.158,oak);
    quad([-462.96,10.27,212+k*1.563],[-462.96,11.071,212],[-459.84,11.071,212],[-459.84,10.27,212+k*1.563],tile);
    const a=212+k*.114;
    quad([-460.23,8.14,a],[-460.23,8.416,a],[-461.634,9.937,a],[-461.91,9.937,a],oak);
  }
  box(-462.39,9.48,212,.361,.465,.296,iron);
  ring(-462.39,2.27,212,.024,7.33,.024,0xb69761,7);
  for(let j=0;j<6;j++) {
    const pt=(i,r)=>[-462.39+r*Math.cos(i*TAU/8),2.149+r*Math.sin(i*TAU/8),212];
    quad(pt(j,.096),pt(j,.143),pt(j+1,.143),pt(j+1,.096),iron);
  }
  surface(0);
  for(let i=0;i<5;i++) {
    const z=210.48+i*.78,x=-461+.13*Math.sin(i*5);
    ring(x,.96,z,.24,.51,.34,0xc3af87,9);
    ring(x,1.47,z,.34,.39,.081,0xceba93,9);
    ring(x,1.86,z,.08,.13,.15,0xd4c59c,7);
  }
  // The little flock between the well and the shed on XI B.
  for(const [x,z,s] of [[-475,214,1],[-473,215,-1],[-472,211,1],[-474,211.5,1],[-476,212,-1],[-474,216,-1]]) {
    for(const side of [-1,1]) ring(x,.57,z+side*.08,.022,.21,.022,0xd29044,5);
    ring(x,.76,z,.25,.14,.39,0xddd6c8,8,.53);
    ring(x,.9,z,.39,.17,.16,0xf9f2e6,8,.53);
    ring(x+s*.26,.89,z,.093,.45,.061,0xf0eadb,7);
    ring(x+s*.26,1.31,z,.107,.13,.087,0xf5f0e2,7);
    box(x+s*.403,1.33,z,.14,.056,.071,0xd68938);
  }
}

export function buildMill(tree,terrain) {
  surface(0);
  buildRace(terrain);
  openShell('mill',terrain,()=>range(ranges[0],0));
  for(const i of [1,3,4]) range(ranges[i],i);
  oldMill(); cowShed(); millYard(tree); washingYard(tree,terrain);
  waterwheel();
  // Circular pump well in the yard.
  ring(wellX,.38,wellZ,1.59,1.11,1.59,stone,16);
  ring(wellX,1.49,wellZ,1.65,.16,1.65,plaster,16);
  ring(wellX,1.65,wellZ,1.2,.01,1.2,0x253839,16);
  for(const s of [-1,1]) box(wellX+s*1.4,1.61,wellZ,.17,1.54,.17,timber);
  box(wellX,2.81,wellZ,3.58,.19,.24,oak);
  ring(wellX,1.66,wellZ,.027,1.2,.027,dark,6);
}
