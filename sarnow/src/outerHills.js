import {TAU,randomStream} from './mesh.js';

// Interleave low wooded divides with the Carpathian ranges. Stations
// every 15 degrees from east, in metres above the lake including canopy.
// Keep the broad southern saddle open towards the higher Beskids.
const hills=[
  [4380,2048,[62,81,53,65,88,73,82,77,94,106,88,96,118,94,114,127,95,117,79,103,67,104,82,54]],
  [6900,1536,[127,96,86,93,63,95,72,88,74,109,113,74,95,157,126,173,150,124,191,166,117,155,85,131]],
  [11800,1024,[107,128,87,115,96,73,69,81,90,75,103,134,97,145,271,153,248,331,166,279,192,144,231,164]]
];

function sample(values,t) {
  const x=t*values.length,i=Math.floor(x),u=x-i;
  return values[i]+(values[(i+1)%values.length]-values[i])*u*u*(3-2*u);
}

// Compass bearings (north = 0°). The four columns are the beginning
// of a spur, its full eastern and western shoulders, and its last trace.
// The weight belongs to the land, never to the direction of the camera.
const sectors=[
  [110,167,247,310], [119,170,248,302], [125,165,265,295],
  [132,164,250,287], [140,165,259,280], [143,166,255,274], [145,163,249,265]
];
function ease(t) {
  t=Math.min(1,Math.max(0,t));
  return t*t*(3-2*t);
}
function bearing(angle) {
  return (angle/TAU*360%360+450)%360;
}
export function mountainWeight(layer,angle) {
  const [start,rise,fall,end]=sectors[layer+3],b=bearing(angle);
  return ease((b-start)/(rise-start))*ease((end-b)/(end-fall));
}

// Control heights above the lake, in order from near to far.
// Adapted from the upper part of each 15° sector of Mapzen Terrarium
// relief, tying the Rynek to 49.35136 N, 23.5061 E. Continue the lower
// slopes under the southern profiles so the mountain front fades in once.
// The foreland widens towards the Dniester and falls towards Drohobycz.
const foreland=[
  [-47,-31,-22,19,4,-27,-16,-3,4,0,22,7,12,-9,-21,-27,-17,-22,-7,-9,8,0,-20,-25],
  [-52,-27,-19,30,9,13,15,17,30,37,44,41,6,-15,-20,-37,-36,-21,-31,-24,-21,-16,-23,-34],
  [-38,-26,5,48,43,42,29,27,25,23,35,42,35,21,-19,-22,-22,-41,-59,-68,-36,-42,-27,-47],
  [-41,-30,-2,41,40,37,36,36,37,33,43,43,38,21,-18,12,-4,-15,-27,-49,-68,-52,-53,-61],
  [-49,-34,-8,91,282,41,38,39,39,44,45,40,268,102,-27,-40,-55,-72,-77,-79,-79,-78,-73,-79],
  [-59,-55,-27,105,254,39,30,46,47,34,33,40,233,106,-7,-30,-34,-65,-50,-61,-51,-79,-91,-89],
  [-75,-58,-15,103,35,41,42,37,38,34,38,33,31,40,20,-40,-68,-89,-78,-70,-66,-61,-59,-88]
];
const plainRange=[4500,6500,9500,13500,18700,26300,39000];
const easternRange=[17300,18900,21800,24700,29000,34500,39000];
export function valleyRange(angle,range,order) {
  const b=bearing(angle);
  // A common transition preserves near-to-far order at the two flanks.
  const south=ease((b-128)/36)*ease((300-b)/40);
  const plain=plainRange[order]+(order===0?530*Math.sin(2*angle)**8:0);
  const r=plain+(range-plain)*south;
  const delta=Math.abs(Math.atan2(Math.sin(angle-.34),Math.cos(angle-.34)));
  const shift=ease((.82-delta)/.47);
  return r+Math.max(0,easternRange[order]-r)*shift;
}

export function skylineHeight(layer,t,r,height,texture) {
  const order=layer<0?(layer+3)*2:Math.min(6,layer*2+1);
  const mix=mountainWeight(layer,TAU*t);
  const plain=sample(foreland[order],t)+texture;
  // All profiles share the lake's tangent plane. Keep the remote plain
  // above the strip base (-220 m) even at its lowest hollows.
  return Math.max(-216,plain+(height-plain)*mix-r*r/12742000);
}

function profile([radius,n,heights],j) {
  const rand=randomStream(189501+j);
  const wave=count=>{
    const knots=Array.from({length:count},()=>rand()*2-1);
    return t=>sample(knots,t);
  };
  const bend=wave(11),spur=wave(49),fold=wave(119),gully=wave(287),wood=wave(573);
  const row=new Float32Array(4*(n+1));
  for(let i=0;i<n;i++) {
    const k=i*4,t=i/n,a=TAU*t;
    // Clear the corners of the coarse 7 km terrain grid too, so the
    // depth-tested software renderer sees the same silhouette as WebGL.
    const range=radius*(1+.048*bend(t)+.012*spur(t));
    // Recede on the Lisznia bearing so the first skyline stays beyond
    // the monastery, with the wooded shoulders still framing the valley.
    const east=Math.max(0,Math.cos(a))**12;
    const old=j===0?range+(5030-range)*Math.sin(2*a)**8+1870*east:range+420*east;
    const r=valleyRange(a,old,2*j);
    const h=sample(heights,t);
    const relief=h*(.156*spur(t)+.082*fold(t)+.041*gully(t));
    // Each sample describes a group of crowns. Their uneven upper
    // edges become less distinct on the farther slopes.
    const crowns=(5*wood(t)+4*(rand()*2-1))*(1-.26*j);
    row[k]=r*Math.sin(a);
    row[k+1]=skylineHeight(j-3,t,r,h+relief+crowns,8*spur(t)+4*fold(t)+.74*crowns);
    row[k+2]=-r*Math.cos(a);
  }
  for(let i=0;i<n;i++) {
    const a=4*((i+n-3)%n),b=4*((i+3)%n);
    const grade=(row[a+1]-row[b+1])/Math.hypot(row[a]-row[b],row[a+2]-row[b+2]);
    row[4*i+3]=Math.max(-.85,Math.min(.85,grade*2.3));
  }
  row.copyWithin(4*n,0,4);
  return row;
}

let rows;
export function hillProfiles() {
  return rows??=hills.map(profile);
}
