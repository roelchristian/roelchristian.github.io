// A shallow contact shadow and run-off under each actual window. Six strips
// hold the two principal walls, two outer wings and both court returns.
// 16 texels per metre. This single-channel map is baked once at load time.
export const width=1536, height=6*224;
const openings=[];
export function clearOpenings() { openings.length=0; }
export function recordOpening(p,u,sill,radius,top,rise) {
  const [x,,z]=p(u,0,0), [a,,b]=p(u,0,1);
  const side=Math.abs(a-x)>.5;
  const row=side?(Math.abs(x)>36?2:4)+(x>0?1:0):(b>z?1:0);
  openings.push({row,centre:side?z+22:x,sill,radius,top,rise});
}

export function wallWeather() {
  const data=new Uint8Array(width*height);
  for(const {row,centre,sill,radius,top,rise} of openings) {
    const cx=width/2+16*centre, foot=224*row;
    const span=16*(radius+1), r=radius+.255;
    for(let j=Math.max(0,Math.floor(16*(sill-1.35)));j<16*(top+1);j++) {
      const y=(j+.5)/16, below=sill-y-.12, arch=Math.max(0,y-top+rise);
      const v=rise?arch*r/(rise+.255):0;
      for(let i=Math.floor(cx-span);i<=cx+span;i++) {
        const u=Math.abs(i+.5-cx)/16;
        const margin=rise?Math.sqrt(u*u+v*v)-r:Math.max(u-r,arch-.255);
        const gap=Math.max(0,margin,below);
        let shade=81/(1+13*gap+52*gap*gap);
        if(below>0) {
          // Rain collects at the two projecting ends of the sill.
          const tail=Math.max(0,1-below*.79);
          const drip=1/(1+76*(u-r+.09)**2);
          shade+=tail*tail*(34*drip+26*Math.max(0,1-u/r));
        }
        const k=(foot+j)*width+i;
        data[k]=Math.max(data[k],Math.round(shade));
      }
    }
  }
  return data;
}
