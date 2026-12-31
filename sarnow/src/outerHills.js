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

// Both the wooded divides and the Beskids must clear the lower valley.
// Alternate seven profiles in painter's order, with the last beyond the
// entire survey. Blend across north so no visible seam appears at turn 0.
export function valleyRange(angle,range,order) {
  const bearing=Math.abs(Math.atan2(Math.sin(angle-.34),Math.cos(angle-.34)));
  const shift=Math.max(0,Math.min(1,(.82-bearing)/.47));
  return range+(17300+order*1050-range)*shift*shift*(3-2*shift);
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
    row[k+1]=h+relief+crowns-r*r/12742000;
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
