// A small, seamless relief tile. The red channel of the wall atlas is
// untouched. Its green channel repeats this tile four times on each axis.
import {randomStream} from './mesh.js';
export const turfWidth=384,turfHeight=336;
export function turfTile() {
  const w=turfWidth,h=turfHeight,rng=randomStream(31087);
  const tile=new Uint8Array(w*h);
  for(let i=0;i<tile.length;i++) tile[i]=67+54*rng();
  // Fans of tapering leaves. A blade casts a narrow shadow on earlier
  // leaves and catches more light as its tip turns towards the surface.
  for(let i=0;i<1890;i++) {
    const x=w*rng(),y=h*rng(),angle=6.283*rng(),size=6+12*rng(),tone=51*rng();
    for(let j=0;j<7;j++) {
      const a=angle+3.6*(rng()-.5),u=Math.cos(a),v=Math.sin(a);
      const len=size*(.45+.77*rng()),bend=(rng()-.5)*len*.6;
      const light=94+tone+74*rng(),wide=.68+.69*rng();
      for(let k=0;k<len;k++) {
        const t=k/len,b=bend*t*t;
        const X=x+u*k-v*b,Y=y+v*k+u*b;
        const l=Math.floor(X),m=Math.floor(Y);
        const radius=wide*(1-.68*t);
        for(let n=m;n<=m+1;n++) for(let o=l;o<=l+1;o++) {
          const f=Math.min(1,Math.max(0,radius+.35-Math.sqrt((X-o)**2+(Y-n)**2)));
          if(f<=0) continue;
          const p=(o+w)%w+w*((n+h)%h),q=(o+w+1)%w+w*((n+h+1)%h);
          tile[q]*=1-.29*f;
          tile[p]+=(light*(.51+.64*t)-tile[p])*f;
        }
      }
    }
  }
  return tile;
}
export function turfAtlas(w,h,wall) {
  const tile=turfTile(),data=new Uint8Array(2*w*h);
  for(let y=0,i=0;y<h;y++) {
    const row=y%turfHeight*turfWidth;
    for(let x=0;x<w;x++,i++) {
      if(wall) data[2*i]=wall[i];
      data[2*i+1]=tile[row+x%turfWidth];
    }
  }
  return data;
}

export const turfGLSL=`
vec3 turfDetail(vec3 base,vec2 p,float d,float cover) {
  if(d>46. || cover<.02 || cycle.w>.99) return base;
  // Two unrelated orientations avoid a repeated patch at walking height.
  vec2 texel=1./vec2(textureSize(weather,0));
  float roots=noise(p*2.43)-.5;
  float clump=noise(p*.61+.28*roots)-.5;
  vec2 q=p+vec2(.061*roots,.117*clump);
  float longLeaf=texture(weather,(mat2(115.,79.,-79.,115.)*q)*texel).g;
  float tips=texture(weather,(mat2(228.,-104.,104.,228.)*q)*texel).g;
  float blades=.81*(longLeaf-.37)+.57*(tips-.37);
  float seed=smoothstep(.19,.57,clump+.56*roots);
  float wet=weatherFx.y;
  vec3 hue=mix(vec3(.06,.08,.025),vec3(.144,.165,.043),cycle.x);
  vec3 lay=hue*(clump+.58*roots)+vec3(.091,.062,.019)*seed;
  lay+=vec3(.94,1.,.61)*blades*(1.-.38*wet);
  lay-=vec3(.091,.078,.037)*wet;
  return base+lay*(1.-smoothstep(18.,46.,d))*cover*(1.-cycle.w);
}`;

// At the lower pixel density of the CPU walk, prefilter the blades
// once. Wrap with a bit mask in the ground loop, including at negative X.
export function softTurf() {
  const full=turfTile(),small=new Int8Array(256*256);
  for(let j=0;j<256;j++) for(let i=0;i<256;i++) {
    const x=Math.floor(i*turfWidth/256),y=Math.floor(j*turfHeight/256);
    const a=y*turfWidth+x,b=((y+1)%turfHeight)*turfWidth+x;
    small[j*256+i]=(full[a]+full[a+1]+full[b]+full[b+1]-376)*.24;
  }
  return small;
}
