import {sheetSize,tileSize} from './canopy.js';
// Software projection for browsers which cannot keep a WebGL context.
// Coordinates are measured at pixel centres. Interpolate reciprocal depth
// across a span so thin mouldings and distant hills share a single depth test.
export function raster(width,height,pixels) {
  const depth=new Float32Array(width*height);
  let near=.12;
  let focal=1;
  // In camera space the two gradients satisfy dot(gradient, vertex)
  // = its texture coordinate. The same planes hold after near clipping.
  let sheet,origin,ux,uy,uz,vx,vy,vz,mask,accent,shade;
  function spray(p,colour,atlas,tile,a,b,c,channel=0,mark=0) {
    const ax=p[4]*p[8]-p[5]*p[7],ay=p[5]*p[6]-p[3]*p[8],az=p[3]*p[7]-p[4]*p[6];
    const bx=p[7]*p[2]-p[8]*p[1],by=p[8]*p[0]-p[6]*p[2],bz=p[6]*p[1]-p[7]*p[0];
    const cx=p[1]*p[5]-p[2]*p[4],cy=p[2]*p[3]-p[0]*p[5],cz=p[0]*p[4]-p[1]*p[3];
    const det=ax*p[0]+ay*p[1]+az*p[2];
    if(Math.abs(det)<1e-10) return;
    const k=(tileSize-1)/det;
    ux=k*(ax*(a&1)+bx*(b&1)+cx*(c&1))/focal;
    uy=k*(ay*(a&1)+by*(b&1)+cy*(c&1))/focal;
    uz=k*(az*(a&1)+bz*(b&1)+cz*(c&1));
    vx=k*(ax*(a>>1&1)+bx*(b>>1&1)+cx*(c>>1&1))/focal;
    vy=k*(ay*(a>>1&1)+by*(b>>1&1)+cy*(c>>1&1))/focal;
    vz=k*(az*(a>>1&1)+bz*(b>>1&1)+cz*(c>>1&1));
    origin=(tile&3)*tileSize+(tile>>2)*tileSize*sheetSize;
    sheet=atlas;mask=channel;accent=mark;
    // Precompute a cooler shadow colour per triangle for the dark halves
    // of the leaves. The software path needs only one extra byte lookup.
    shade=colour-((colour&0xf8f8f8)>>>3)-((colour&0x00f8f8)>>>3);
    draw(p,colour);
    sheet=null;
  }
  function triangle(x0,y0,z0,x1,y1,z1,x2,y2,z2,colour) {
    const cx=(width-1)*.5,cy=(height-1)*.5;
    z0=1/z0; z1=1/z1; z2=1/z2;
    x0=cx+x0*focal*z0; x1=cx+x1*focal*z1; x2=cx+x2*focal*z2;
    y0=cy-y0*focal*z0; y1=cy-y1*focal*z1; y2=cy-y2*focal*z2;
    if(Math.max(x0,x1,x2)<0 || Math.min(x0,x1,x2)>=width) return;
    let t;
    if(y1<y0) {t=y0;y0=y1;y1=t;t=x0;x0=x1;x1=t;t=z0;z0=z1;z1=t;}
    if(y2<y0) {t=y0;y0=y2;y2=t;t=x0;x0=x2;x2=t;t=z0;z0=z2;z2=t;}
    if(y2<y1) {t=y1;y1=y2;y2=t;t=x1;x1=x2;x2=t;t=z1;z1=z2;z2=t;}
    const top=Math.max(0,Math.ceil(y0)),bottom=Math.min(height,Math.ceil(y2));
    if(top>=bottom) return;
    const area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);
    if(Math.abs(area)<.015) return;
    const dz=((z1-z0)*(y2-y0)-(z2-z0)*(y1-y0))/area;
    const dx=(x2-x0)/(y2-y0),dy=(z2-z0)/(y2-y0);
    const a=(x1-x0)/(y1-y0),b=(x2-x1)/(y2-y1);
    for(let row=top;row<bottom;row++) {
      const u=x0+dx*(row-y0),v=row<y1?x0+a*(row-y0):x1+b*(row-y1);
      const start=Math.max(0,Math.ceil(Math.min(u,v))),end=Math.min(width,Math.ceil(Math.max(u,v)));
      let z=z0+dy*(row-y0)+dz*(start-u);
      for(let i=row*width+start,stop=row*width+end;i<stop;i++,z+=dz) {
        if(z<depth[i]) continue;
        if(sheet) {
          const x=i-row*width-cx,y=cy-row;
          const u=(ux*x+uy*y+uz)/z|0,v=(vx*x+vy*y+vz)/z|0;
          const index=4*(origin+v*sheetSize+u);
          if(sheet[index+3]<100) continue;
          depth[i]=z;
          pixels[i]=mask && sheet[index+mask]>110?accent:
            sheet[index] && sheet[index]<112?shade:colour;
          continue;
        }
        depth[i]=z;pixels[i]=colour;
      }
    }
  }
  // Clip in camera space before division, including the floor underfoot.
  const clipped=new Float64Array(12);
  function draw(p,colour) {
    if(p[2]>=near && p[5]>=near && p[8]>=near)
      return triangle(p[0],p[1],p[2],p[3],p[4],p[5],p[6],p[7],p[8],colour);
    if(p[2]<near && p[5]<near && p[8]<near) return;
    const q=clipped;
    let n=0;
    for(let i=0,j=6;i<9;j=i,i+=3) {
      const z=p[i+2],old=p[j+2];
      if((z>=near)!==(old>=near)) {
        const t=(near-old)/(z-old);
        q[n++]=p[j]+t*(p[i]-p[j]);q[n++]=p[j+1]+t*(p[i+1]-p[j+1]);q[n++]=near;
      }
      if(z>=near) {q[n++]=p[i];q[n++]=p[i+1];q[n++]=z;}
    }
    for(let i=6;i<n;i+=3) triangle(q[0],q[1],q[2],q[i-3],q[i-2],q[i-1],q[i],q[i+1],q[i+2],colour);
  }
  return {depth,draw,spray,begin(f,clip=.12){near=clip;focal=f;depth.fill(0);}};
}
