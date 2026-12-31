// A seamless strip growing away from the putty. Rasterise once and let
// mipmapping soften the fine side branches as the viewer steps back.
export const iceWidth=512,iceHeight=256;
export function iceStrip() {
  const data=new Uint8Array(iceWidth*iceHeight);
  let seed=18851213;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
  function stem(x,y,angle,len,width,depth) {
    const turn=(random()-.5)*.007, spacing=depth===2?6:4;
    const strength=170+85*random();
    for(let i=0;i<len;i++) {
      angle+=turn+(random()-.5)*.035;
      x+=Math.sin(angle); y+=Math.cos(angle);
      if(y>=iceHeight-1 || y<0) break;
      const radius=.72+width*(1-i/len);
      for(let j=Math.max(0,Math.floor(y-radius));j<=Math.min(255,y+radius);j++)
        for(let k=Math.floor(x-radius);k<=x+radius;k++) {
          const dist=(j-y)**2+(k-x)**2, at=j*iceWidth+(k&511);
          if(dist<radius*radius) data[at]=Math.max(data[at],strength*(1-dist/(radius*radius)));
        }
      if(depth && i%spacing===2) {
        const side=i%(spacing*2)<spacing?1:-1;
        stem(x,y,angle+side*(.86+.21*random()),(len-i)*(.14+.32*random()),width*.54,depth-1);
      }
    }
  }
  for(let i=0;i<59;i++) stem(i*iceWidth/59+random()*6,0,(random()-.5)*1.36,
    22+random()**2*198,1.3+random(),2);
  return data;
}
