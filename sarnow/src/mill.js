// Lower mill, Plate XXV B. Footprints registered on the western bridge.
// The plan gives no elevations. The timber framing and machinery are conjectural.
import {box,ring,quad,hip,TAU,tint,surface,randomStream} from './mesh.js';

const ranges=[
  [-453.71,211.90,12.75,31.57], // mill
  [-468.61,266.51,7.06,11.76],
  [-466.55,222.88,8.04,13.92],
  [-473.51,172.29,8.24,16.67],
  [-435.96,197.09,9.02,12.75],
  [-454.98,230.33,9.41,4.90]   // wheel
];
const timber=0x714832, oak=0x9e704b, iron=0x393c39, dark=0x483326;
const stone=0x998774, plaster=0xe7d4ae, tile=0x914f3c;
const bridgeX=-442.72727,bridgeZ=232.58;
const wellX=-468.61,wellZ=202.98;
export const millRace=[
  [-424,252],[-427,247],[-430.5,242.5],[-434.88,238.27],[-438.5,235.2],
  [bridgeX,bridgeZ],[-447,231],[-450,230.33],[-460,230.33],
  [-464,232.2],[-468.5,235.7],[-472.5,240.1],[-476,244.4],[-479,249]
];

function buildRace() {
  const rnd=randomStream(1895);
  const banks=millRace.map(([x,z],i)=>{
    const a=millRace[Math.max(0,i-1)],b=millRace[Math.min(i+1,millRace.length-1)];
    const theta=Math.atan2(b[1]-a[1],b[0]-a[0]);
    return (s,h)=>[x-s*Math.sin(theta),h,z+s*Math.cos(theta)];
  });
  for(let i=1;i<millRace.length;i++) {
    const a=banks[i-1],b=banks[i];
    quad(a(-2,.62),a(2,.62),b(2,.62),b(-2,.62),0x518688);
    for(const s of [-1,1]) {
      const y=(i===5 || i===6)?.68:.81;
      quad(a(s*1.92,-.1),a(s*1.92,y),b(s*1.92,y),b(s*1.92,-.1),dark);
      quad(a(s*1.92,y),a(s*2.14,y),b(s*2.14,y),b(s*1.92,y),oak);
      quad(a(s*2.14,-.1),a(s*2.14,y),b(s*2.14,y),b(s*2.14,-.1),timber);
      if(i!==5) box(...b(s*2.04,.35),.23,.62,.23,dark);
    }
    // Broken streaks of foam, most numerous below the wheel.
    for(let j=0;j<(i===9?61:13);j++) {
      const s=3.6*rnd()-1.8,t=rnd()*.76,d=.035+.18*rnd();
      const at=(f,w)=>a(s+w,.635).map((p,k)=>p*(1-f)+b(s+w,.635)[k]*f);
      quad(at(t,0),at(t,.035),at(t+d,.05),at(t+d,0),rnd()>.6?0xb3d1c4:0x769f99);
    }
  }
  // Let both ends down into the stream between the revetments.
  for(const end of [0,banks.length-1]) {
    const span=banks[end];
    quad(span(-2,.62),span(2,.62),span(2,-.1),span(-2,-.1),0x427574);
  }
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
  const [x,z]=ranges[5],y=4.86;
  const N=24;
  const pt=(i,r,d)=>[x+r*Math.cos(i*TAU/N),y+r*Math.sin(i*TAU/N),z+d];
  function piece(a,b,r,R,u,v,col) {
    for(const t of [u,v]) quad(pt(a,r,t),pt(b,r,t),pt(b,R,t),pt(a,R,t),col);
    for(const t of [r,R]) quad(pt(a,t,u),pt(b,t,u),pt(b,t,v),pt(a,t,v),col);
    for(const t of [a,b]) quad(pt(t,r,u),pt(t,R,u),pt(t,R,v),pt(t,r,v),col);
  }
  surface(6); // The vertex shader turns the wheel about this fixed spindle.
  for(let i=0;i<N;i++) {
    for(const s of [-1,1]) {
      const d=1.85*s;
      piece(i,i+1,3.58,3.97,d-.13,d+.13,i%2?timber:dark);
      if(i%2===0) piece(i-.15,i+.15,.46,3.77,d-.14,d+.14,oak);
      piece(i,i+1,.03,.78,d-.24,d+.24,timber);
      piece(i,i+1,.55,.65,d+.24*s,d+.29*s,iron);
    }
    piece(i,i+1,.01,.34,-3.42,3.27,iron);
    piece(i-.045,i+.045,3.67,4.59,-2.29,2.29,i%2?0x80563c:oak);
  }
  surface(0);
  box(x,.33,z+2.84,1.17,4.31,.83,stone);
  box(x,4.4,z+2.84,1.44,.31,1,dark);
  box(x,4.65,z+2.84,.86,.59,.53,iron);
}

function range([x,z,w,d],index) {
  const mill=index===0,h=mill?10.8:4.13;
  const roof=mill?4.9:3.1;
  box(x,.24,z,w+.24,1.12,d+.24,stone);
  box(x,1.36,z,w,h-1.36,d,mill?plaster:0xc6ac87);
  box(x,h-.32,z,w+.33,.34,d+.38,dark);
  box(x,h,z,w+1.28,.19,d+1.28,timber);
  surface(4);
  hip(x,h+.19,z,w+1.32,d+1.32,roof,.21,d-w*.72,index===2?0x55524b:tile);
  surface(0);
  if(index!==3) {
    box(x+.81,h+roof-1.5,z-d*.25,.8,2.52,.91,0x934e3e);
    box(x+.81,h+roof+.87,z-d*.25,1,.25,1.12,dark);
  }
  // Projecting timber frame. Treat the centre bay as a cart entrance.
  for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    const len=nx?d:w,n=mill?(nx?9:3):3;
    const part=(offset,bottom,width,height,depth,col,relief=0)=>{
      const front=(nx?w:d)/2+relief;
      box(x+nx*front+nz*offset,bottom,z+nz*front+nx*offset,nx?depth:width,height,nx?width:depth,col);
    };
    for(let i=0;i<=n;i++) part(len*(i/n-.5),1.34,.19,h-1.34,.18,timber);
    const floors=mill?3:1;
    for(let j=0;j<floors;j++) {
      const level=1.36+3.1*j;
      part(0,level,len,.19,.21,timber);
      for(let i=0;i<n;i++) {
        if(mill && nz===1 && i===1) continue;
        const offset=len*((i+.5)/n-.5);
        if(!j && nx && i===(n-1)/2) {
          part(0,.6,2.92,3.31,.25,dark,.04);
          for(let p=-1;p<=1;p+=2) {
            part(p*.632,.66,1.23,2.96,.15,timber,.12);
            for(const t of [1.15,3.14]) part(p*.79,t,.97,.12,.12,iron,.18);
          }
          continue;
        }
        part(offset,level+.64,1.52,1.81,.19,dark,.025);
        surface(2);
        part(offset,level+.76,1.3,1.57,.13,0x303f41,.08);
        surface(0);
        part(offset,level+.73,.073,1.64,.075,oak,.14);
        part(offset,level+1.68,1.39,.08,.08,oak,.14);
        part(offset,level+.58,1.73,.11,.42,stone,.12);
      }
    }
  }
}


// Plate XI, 1874. Keep the gap in the fence open on the path from the ditch.
// Hryć's mother's cottage is the proposed site shown on the earlier sheet.
const cottage=[-531,-19,6.9,12.7], leanTo=[-538,2,5.6,8.8];
const pathToShed=[[-423.64,21.818],[-455,40],[-474,91],[-479,145],
  [-485.5,169],[-483.5,190],[-476,201],[-473.5,212],[-466.5,214.5],[-466.5,227],[-464.18,227.9]];
export const millPaths=[
  [pathToShed,1.3],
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
  box(-461.3,7.12,212,2.79,.21,.19,dark);
  ring(-462.4,2.69,212,.025,4.47,.025,timber,5);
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
  buildRace();
  for(const i of [0,1,3,4]) range(ranges[i],i);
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
