// Stations measured from the preceding bend on the high road. Leave gaps
// at entrances, at the smithy, in the market widening and on the bridge.
import {coachTurn,outerCart,approachRoads} from './approach.js';
import {highRoad,villageRoads} from './villagePlan.js';
import {housePaths} from './houses.js';
import {edgeRoads} from './villageEdgesPlan.js';
import {farmRoads} from './farmPlan.js';
import {studPlans} from './studPlan.js';
import {officeLane,quartersLane} from './economyWorksPlan.js';
import {upperRoad,lowerRoad} from './valleyPlan.js';

export const drains=[
  [1,-1,6,56],[1,-1,73,93],[1,1,56,92],[2,1,22,36],
  [3,1,4,32],[4,1,8,31],[4,-1,16,32],[11,1,9,19],
  // Anchor the far ditches to the last three reaches, beyond the curves.
  [highRoad.length-4,-1,0,20,5],[highRoad.length-3,-1,3,35],
  [highRoad.length-3,1,16,43],[highRoad.length-1,1,15,58]
].map(([i,side,start,end,steps=1])=>{
  const [x,z]=highRoad[i-steps],[a,b]=highRoad[i];
  const l=Math.hypot(a-x,b-z),u=(a-x)/l,v=(b-z)/l;
  const post=t=>[x+u*t-v*5*side,z+v*t+u*5*side];
  const [X,Z]=post(start),[A,B]=post(end);
  return {x:X,z:Z,u,v,length:end-start,l:Math.min(X,A)-1,r:Math.max(X,A)+1,
    n:Math.min(Z,B)-1,f:Math.max(Z,B)+1};
});
// Cut short grips on either side of selected cart entrances. Keep
// the crossing itself at the road grade, with room for both wheels.
// These stations are measured from the bend at the start of each reach.
export const vergeDrains=[];
for(const [road,station,side,before,after] of [
  [upperRoad,152,1,10,13],[upperRoad,342,-1,14,8],
  [lowerRoad,167,1,9,13],[lowerRoad,480,-1,12,10]
]) {
  let gate=station,i=1;
  while(i<road.length) {
    const [x,z]=road[i-1],[a,b]=road[i],len=Math.hypot(a-x,b-z);
    if(gate>len) {gate-=len;i++;continue;}
    const u=(a-x)/len,v=(b-z)/len;
    for(const sign of [-1,1]) {
      const t=gate+sign*1.8,X=x+t*u-5.16*v*side,Z=z+t*v+5.16*u*side;
      const length=sign<0?before:after,A=X+sign*u*length,B=Z+sign*v*length;
      vergeDrains.push({x:X,z:Z,u:u*sign,v:v*sign,length,
        l:Math.min(X,A)-1,r:Math.max(X,A)+1,n:Math.min(Z,B)-1,f:Math.max(Z,B)+1});
    }
    break;
  }
}
const empty=[];
function nearby(x,z,r) {
  if((x> -988-r && x< -795+r && z>250-r && z<465+r) ||
     (x> -492-r && x< -275+r && z> -890-r && z< -504+r)) return vergeDrains;
  return x< -485+r && x> -765-r && z<150+r && z> -405-r ? drains:empty;
}
export function nearDrain(x,z,r=0) {
  return nearby(x,z,r).some(d=>x>=d.l-r && x<=d.r+r && z>=d.n-r && z<=d.f+r &&
      Math.abs((x-d.x)*d.v-(z-d.z)*d.u)<r+1);
}
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export function cut(x,z) {
  const candidates=nearby(x,z,0);
  if(candidates===empty) return 0;
  for(const d of candidates) {
    if(x<d.l || x>d.r || z<d.n || z>d.f) continue;
    const a=x-d.x,b=z-d.z,t=a*d.u+b*d.v;
    if(t<=0 || t>=d.length) continue;
    const bank=Math.abs(a*d.v-b*d.u+.09*Math.sin(t*.81)+.08*Math.sin(t*.37));
    const depth=ease((.8-bank)*1.66)*ease(t*(candidates===vergeDrains?1.45:.38))*ease((d.length-t)*.38);
    return depth*(.31+.032*Math.cos(t*1.28));
  }
  return 0;
}

// A second channel in the existing garden texture. Two independent rectangles
// retain the width of the iron tyres without adding a sampler or draw calls.
// Encode distance to the axle's centre, then resolve each tyre after
// interpolation. This avoids regularly spaced gaps on diagonal roads.
const sheets=[[-960,-970,590,1441,0,.5],[-370,-784,659,767,.5,.5]];
// Tyre sweeps on existing hardstanding only. These are marks left by
// turning carts, never extra roads for the riding or map graph.
const yardTracks=[
  // Loading stage, threshing floor and tyre-bending shed on the three benches.
  // Pull parallel to the dais, then swing back into the cart lane.
  [[-92,-610],[-91.8,-615],[-90.6,-620],[-90.55,-626],[-90.63,-635],[-91.8,-642],[-92,-649]],
  [[-190,-586],[-178,-587],[-169,-588],[-161,-587.7],[-157,-587.67]],
  [[-190,-544],[-183,-540],[-175,-539],[-168,-535],[-164,-532]],
  [[-231,-602],[-230.7,-594],[-229,-589],[-227.55,-587]],
  [[-231,-644],[-229,-636],[-227,-632],[-223,-628],[-218,-626],[-213,-626]]
];
// Follow the gate mouths used by the joinery. The narrow, canted hoof
// trails lead south to the open yard. Coach wheels turn the other way.
const hoofTracks=[];
for(const {doors,x,z,w,d,id} of studPlans) {
  if(w>d)continue;
  const coach=id==='coach',front=x+(coach?-w:w)/2;
  for(const [face,u] of doors) {
    if(face!==doors[0][0])continue;
    const t=z+u;
    if(coach) {
      yardTracks.push([[248,t+12],[248.3,t+8],[250,t+4.1],[253,t+1.3],[256,t],[front-.45,t]]);
    } else {
      const skew=2.1*Math.sin(u*.37+.54);
      hoofTracks.push([[front,t],[front+3,t+skew*.22],[245,t+skew],[248,t+skew*1.8]]);
    }
  }
}
export function wearMask(walks,size) {
  const packed=new Uint8Array(2*walks.length);
  for(let i=0;i<walks.length;i++) {
    packed[2*i]=walks[i]; packed[2*i+1]=128;
  }
  function stroke([points,width],sheet) {
    const [left,top,w,h,offset,portion]=sheet;
    const k=size*portion/w,m=size/h,ox=size*offset;
    const foot=width<2.5,wide=width>=6;
    let run=0;
    for(let i=1;i<points.length;i++) {
      const [x,z]=points[i-1],[a,b]=points[i];
      const l=Math.hypot(a-x,b-z);
      if(l<.01) continue;
      const u=(a-x)/l,v=(b-z)/l,r=width/2+1;
      const i0=Math.max(Math.ceil(ox),Math.floor(ox+(Math.min(x,a)-left-r)*k));
      const i1=Math.min(Math.floor(ox+size*portion),Math.ceil(ox+(Math.max(x,a)-left+r)*k));
      const j0=Math.max(0,Math.floor((Math.min(z,b)-top-r)*m));
      const j1=Math.min(size,Math.ceil((Math.max(z,b)-top+r)*m));
      for(let j=j0;j<j1;j++) for(let p=i0;p<i1;p++) {
        const X=left+(p-ox+.5)/k-x,Z=top+(j+.5)/m-z;
        const t=X*u+Z*v;
        if(t<-.36 || t>l+.36) continue;
        const s=run+t,drift=.13*Math.sin(.17*s)+.07*Math.sin(.41*s);
        const cross=X*v-Z*u-drift;
        const axle=wide?Math.abs(cross)-1.56-.14*Math.sin(.083*s):cross;
        const distance=Math.abs(foot?cross:axle);
        const value=Math.round(127*Math.max(0,1-distance/(foot?.93:1.56)));
        const idx=2*(j*size+p)+1;
        if(foot && packed[idx]<=128) packed[idx]=Math.min(packed[idx],128-value);
        else if(!foot && value) packed[idx]=Math.max(packed[idx],128+value);
      }
      run+=l;
    }
  }
  for(const route of [...villageRoads,...housePaths,...edgeRoads,[upperRoad,7.6],[lowerRoad,7.6]]) stroke(route,sheets[0]);
  // Continue the paired marks round the tight eastbound turn at the bridge.
  stroke([coachTurn,4.8],sheets[0]);
  // A single pair of wheel marks on the rolled drive. Interrupt them
  // at repairs and stop short of the open gravel in front of the gate.
  const drive=approachRoads[0][0].filter(([x])=>x> -618&&x< -521);
  for(const portion of [drive.filter(([x])=>x< -585),
    drive.filter(([x])=>x> -582&&x< -556),drive.filter(([x])=>x> -552)])
    stroke([portion,4.9],sheets[0]);
  for(const sheet of sheets)stroke([outerCart,4.8],sheet);
  stroke([officeLane,4.6],sheets[1]);
  stroke([quartersLane,3.75],sheets[1]);
  for(const route of farmRoads) stroke(route,sheets[1]);
  for(const points of yardTracks) stroke([points,3.1],sheets[1]);
  for(const points of hoofTracks) stroke([points,1.65],sheets[1]);
  return packed;
}
export const wearGLSL=`
float wearAt(vec2 p) {
  ${sheets.map(([x,z,w,h,offset,portion])=>`{
    vec2 uv=(p-vec2(${x}.,${z}.))/vec2(${w}.,${h}.);
    float edge=max(abs(uv.x-.5),abs(uv.y-.5));
    if(edge<.499) {
      uv.x=${offset.toFixed(2)}+${portion}*uv.x;
      float line=texture(walks,uv).g*2.-1.004;
      float rut=1.-smoothstep(.029,.26,abs(1.56*(1.-line)-.734));
      return (min(line,0.)+rut)*(1.-smoothstep(.467,.499,edge));
    }
  }`).join('\n')}
  return 0.;
}
`;

// Reduce the mask to a single channel for the software renderer.
export function softwareWear(sample) {
  const size=1280,packed=wearMask(new Uint8Array(size*size),size);
  const map=new Uint8Array(size*size);
  for(let i=0;i<map.length;i++) map[i]=packed[2*i+1];
  return (x,z)=>{
    const [left,top,w,h,offset,portion]=sheets[x<sheets[1][0]?0:1];
    const u=(x-left)/w,v=(z-top)/h;
    if(u<=.002 || u>=.998 || v<=.002 || v>=.998) return 0;
    const d=2*sample(map,size,(offset+u*portion)*size-.5,v*size-.5)-1.004;
    return Math.max(0,-d-.28,.73-3*Math.abs(1.56*(1-d)-.734));
  };
}
