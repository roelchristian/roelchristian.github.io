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
  let printWidth=0,printHeight=0,light=1;
  function planes(p,au,av,bu,bv,cu,cv) {
    const ax=p[4]*p[8]-p[5]*p[7],ay=p[5]*p[6]-p[3]*p[8],az=p[3]*p[7]-p[4]*p[6];
    const bx=p[7]*p[2]-p[8]*p[1],by=p[8]*p[0]-p[6]*p[2],bz=p[6]*p[1]-p[7]*p[0];
    const cx=p[1]*p[5]-p[2]*p[4],cy=p[2]*p[3]-p[0]*p[5],cz=p[0]*p[4]-p[1]*p[3];
    const det=ax*p[0]+ay*p[1]+az*p[2];
    if(Math.abs(det)<1e-10) return false;
    const k=1/det;
    ux=k*(ax*au+bx*bu+cx*cu)/focal;
    uy=k*(ay*au+by*bu+cy*cu)/focal;
    uz=k*(az*au+bz*bu+cz*cu);
    vx=k*(ax*av+bx*bv+cx*cv)/focal;
    vy=k*(ay*av+by*bv+cy*cv)/focal;
    vz=k*(az*av+bz*bv+cz*cv);
    return true;
  }
  // Read the same packed UV bytes used by the palace shader. The two
  // planes remain perspective-correct when the visitor leans over a map.
  function print(p,bytes,at,plate,exposure) {
    if(!planes(p,bytes[at+16],bytes[at+17],bytes[at+36],bytes[at+37],bytes[at+56],bytes[at+57])) return;
    printWidth=plate.width;printHeight=plate.height;
    sheet=plate.data;light=exposure;
    draw(p,0);
    sheet=null;printWidth=0;
  }
  function spray(p,colour,atlas,tile,a,b,c,channel=0,mark=0) {
    const t=tileSize-1;
    if(!planes(p,t*(a&1),t*(a>>1&1),t*(b&1),t*(b>>1&1),t*(c&1),t*(c>>1&1))) return;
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
          if(printWidth) {
            const k=1/(255*z);
            const u=Math.min(printWidth-1,Math.max(0,(ux*x+uy*y+uz)*k*printWidth|0));
            const v=Math.min(printHeight-1,Math.max(0,(vx*x+vy*y+vz)*k*printHeight|0));
            const n=4*(v*printWidth+u);
            depth[i]=z;
            pixels[i]=0xff000000 | (sheet[n]*light) | (sheet[n+1]*light*.971<<8) | (sheet[n+2]*light*.904<<16);
            continue;
          }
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
  // Reciprocal depth is affine over a projected plane. Opposite samples
  // therefore cancel on a slope, but add in a concave crease. Limit the
  // reach in metres to keep foreground silhouettes off distant walls.
  function crease(i,step,z,pitch,limit) {
    const a=depth[i-step]-z,b=depth[i+step]-z;
    const bend=a+b-.055*pitch;
    if(bend<=0) return 0;
    const span=Math.max(Math.abs(a),Math.abs(b));
    if(span>=limit || span>=z) return 0;
    return Math.min(1,bend/(pitch+span))*(1-span/limit);
  }
  function contact(i,border,dx) {
    const z=depth[i];
    if(z<=1/46) return false;
    // Include the depth range of a grazing pixel, even at low resolution.
    const pitch=z*dx,limit=z*z+48*pitch;
    const r=Math.min(border,1+(.112*focal*z|0));
    const s=Math.max(1,r>>2);
    let weight=crease(i,s,z,s*pitch,.36*limit)+crease(i,width*s,z,s*pitch,.36*limit);
    if(r>s) {
      const broad=crease(i,r,z,r*pitch,.8*limit)+crease(i,width*r,z,r*pitch,.8*limit);
      weight=.58*weight+.42*broad;
    }
    if(weight<=0) return false;
    const shade=1-Math.min(.29,.245*weight)*Math.min(1,60*z-60/46);
    const c=pixels[i];
    pixels[i]=0xff000000 | ((c&255)*shade+.5) | ((((c>>8)&255)*shade+.5)<<8) |
      ((((c>>16)&255)*shade+.5)<<16);
    return true;
  }
  function contacts() {
    // Probe one pixel per 2×2 block on larger canvases. Resolve positive
    // blocks at native resolution so shadows cannot bleed onto sky or glass.
    const step=width*height>600000?2:1,dx=1/focal;
    for(let row=1;row<height-step;row+=step) {
      const edge=Math.min(row,height-step-row,14);
      for(let col=1,i=row*width+1;col<width-step;col+=step,i+=step) {
        const border=Math.min(edge,col,width-step-col);
        if(contact(i,border,dx) && step===2) {
          contact(i+1,border,dx);
          contact(i+width,border,dx);
          contact(i+width+1,border,dx);
        }
      }
    }
  }
  return {depth,draw,spray,print,contacts,begin(f,clip=.12){near=clip;focal=f;depth.fill(0);}};
}
