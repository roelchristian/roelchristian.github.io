// Six strips hold the two principal walls, two outer wings and both court
// returns. Bake once at 12 × 14 texels per metre, including the actual projecting
// dressings, so no extra shadow pass is needed on the approach.
export const width=1536, height=6*224;
// The same six 224-row strips now reach 16 m without growing the texture.
const density=14;
const openings=[], projections=[];
export function clearOpenings() { openings.length=projections.length=0; }
function elevation(p,u) {
  const [x,,z]=p(u,0,0), [a,,b]=p(u,0,1);
  const side=Math.abs(a-x)>.5;
  const row=side?(Math.abs(x)>55?2:4)+(x>0?1:0):(b>z?1:0);
  return {row,centre:side?z+22:x};
}
export function recordOpening(p,u,sill,radius,top,rise) {
  openings.push({...elevation(p,u),sill,radius,top,rise});
}
export function recordProjection(p,u,radius,base,top) {
  projections.push({...elevation(p,u),radius,base,top});
}

export function wallWeather() {
  const data=new Uint8Array(width*height);
  for(const {row,centre,sill,radius,top,rise} of openings) {
    const cx=width/2+12*centre, foot=224*row;
    const span=12*(radius+1), r=radius+.255;
    // Water follows the two ends of the lead cap unevenly. Vary their
    // reach by bay, without changing the pattern when the scene reloads.
    const phase=centre*7.31+row*3.27+sill;
    const left=1.11+.46*Math.sin(phase),right=1.08+.44*Math.cos(phase*1.42);
    for(let j=Math.max(0,Math.floor(density*(sill-1.6)));j<Math.min(224,density*(top+1));j++) {
      const y=(j+.5)/density, below=sill-y-.12, arch=Math.max(0,y-top+rise);
      const v=rise?arch*r/(rise+.255):0;
      const drift=below>0?.024*Math.sin(phase+y*8):0;
      for(let i=Math.max(0,Math.floor(cx-span));i<=Math.min(width-1,cx+span);i++) {
        const u=Math.abs(i+.5-cx)/12;
        const margin=rise?Math.sqrt(u*u+v*v)-r:Math.max(u-r,arch-.255);
        const gap=Math.max(0,margin,below);
        let shade=81/(1+13*gap+52*gap*gap);
        if(below>0) {
          const tail=Math.max(0,1-below/(i<cx?left:right));
          const drip=1/(1+144*(u-r+.035+drift)**2);
          shade+=tail*tail*56*drip+28*Math.max(0,1-1.8*below)*Math.max(0,1-u/r);
        }
        const k=(foot+j)*width+i;
        data[k]=Math.max(data[k],Math.round(shade));
      }
    }
  }
  // The pilasters touch the plaster. Stand-off pipes shade a softer,
  // narrower strip, with a little more soil below the collecting head.
  for(const {row,centre,radius,base,top} of projections) {
    const cx=width/2+12*centre,span=12*(radius+.55),pipe=radius<.1;
    for(let j=Math.max(0,Math.floor(density*base));j<Math.min(224,density*top);j++) {
      const y=(j+.5)/density;
      const strength=pipe?26+23*Math.max(0,1-(top-y)*.68):72;
      for(let i=Math.max(0,Math.floor(cx-span));i<=Math.min(width-1,cx+span);i++) {
        const gap=Math.max(0,Math.abs(i+.5-cx)/12-radius);
        const k=(row*224+j)*width+i;
        data[k]=Math.max(data[k],Math.round(strength/(1+9*gap+54*gap*gap)));
      }
    }
  }
  return data;
}
