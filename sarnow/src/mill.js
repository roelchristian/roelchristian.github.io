// Lower mill, Plate XXV B. Footprints registered on the western bridge.
// The plan gives no elevations. The timber framing and machinery are conjectural.
import {box,ring,quad,hip,TAU,tint,surface,randomStream} from './mesh.js';

export const millBuildings=[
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
  const [x,z]=millBuildings[5],y=4.86;
  const N=24;
  const pt=(i,r,d)=>[x+r*Math.cos(i*TAU/N),y+r*Math.sin(i*TAU/N),z+d];
  function piece(a,b,r,R,u,v,col) {
    for(const t of [u,v]) quad(pt(a,r,t),pt(b,r,t),pt(b,R,t),pt(a,R,t),col);
    for(const t of [r,R]) quad(pt(a,t,u),pt(b,t,u),pt(b,t,v),pt(a,t,v),col);
    for(const t of [a,b]) quad(pt(t,r,u),pt(t,R,u),pt(t,R,v),pt(t,r,v),col);
  }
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

export function buildMill() {
  surface(0);
  buildRace();
  for(let i=0;i<5;i++) range(millBuildings[i],i);
  waterwheel();
  // Circular pump well in the yard.
  ring(wellX,.38,wellZ,1.59,1.11,1.59,stone,16);
  ring(wellX,1.49,wellZ,1.65,.16,1.65,plaster,16);
  ring(wellX,1.65,wellZ,1.2,.01,1.2,0x253839,16);
  for(const s of [-1,1]) box(wellX+s*1.4,1.61,wellZ,.17,1.54,.17,timber);
  box(wellX,2.81,wellZ,3.58,.19,.24,oak);
  ring(wellX,1.66,wellZ,.027,1.2,.027,dark,6);
}
