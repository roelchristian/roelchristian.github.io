// The regional survey covers seven kilometres, too coarse to resolve
// separate wheel marks. Store only occupied 20 m squares in B/A of
// woodFloor. The first 122 rows are a directory. Each tile has one
// sample beyond every edge, so bilinear filtering crosses joins cleanly.
import {roads} from './grounds.js';
import {hillRoads} from './hillWalk.js';
const side=1024,rows=122,across=352,pitch=16,columns=Math.floor(side/pitch);
const cell=20,step=cell/(pitch-2),offset=across*cell/2;
const lines=roads.concat(hillRoads);
export function roadSheet(forest) {
  const data=new Uint8Array(side*side*4);
  if(forest) for(let i=0;i<side*side;i++) {
    data[4*i]=forest[2*i];data[4*i+1]=forest[2*i+1];
  }
  let count=0;
  // Each sample is signed lateral distance, then half the road width,
  // both measured on the same line as the map and the riding guide.
  function mark(i,j,x,z,dx,dz,len2,half) {
    if(i<0 || i>=across || j<0 || j>=across) return;
    const key=4*(i+j*across)+2;
    let col=data[key],row=data[key+1];
    if(!row) {
      col=count%columns;row=1+Math.floor(count/columns);
      if(rows+row*pitch>side) return;
      data[key]=col;data[key+1]=row;count++;
    }
    const start=4*(col*pitch+(rows+(row-1)*pitch)*side)+2;
    const a=i*cell-offset-.5*step-x,b=j*cell-offset-.5*step-z;
    for(let v=0;v<pitch;v++) for(let u=0;u<pitch;u++) {
      const X=a+u*step,Z=b+v*step;
      const t=Math.max(0,Math.min(1,(X*dx+Z*dz)/len2));
      const d2=(X-t*dx)**2+(Z-t*dz)**2;
      if(d2>(half+3)**2) continue;
      const k=start+4*(v*side+u),q=Math.min(127,Math.round(16*Math.sqrt(d2)));
      if(data[k+1] && Math.abs(data[k]-128)<=q) continue;
      data[k]=128+(Z*dx-X*dz<0?-q:q);
      data[k+1]=Math.round(32*half);
    }
  }
  for(const [line,width] of lines) {
    if(width<2.8 || width>8) continue;
    for(let n=1;n<line.length;n++) {
      const [x,z]=line[n-1],[u,v]=line[n],dx=u-x,dz=v-z,len2=dx*dx+dz*dz;
      if(len2<.0001) continue;
      const r=width*.5+3+step*.5;
      const index=t=>Math.floor((t+offset)/cell);
      const i0=index(Math.min(x,u)-r),i1=index(Math.max(x,u)+r);
      const j0=index(Math.min(z,v)-r),j1=index(Math.max(z,v)+r);
      // Reject empty tiles along the diagonal of long straight roads.
      for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++) {
        const a=(i+.5)*cell-offset-x,b=(j+.5)*cell-offset-z;
        const t=Math.max(0,Math.min(1,(a*dx+b*dz)/len2));
        if((a-t*dx)**2+(b-t*dz)**2>(r+14.15)**2) continue;
        mark(i,j,x,z,dx,dz,len2,width*.5);
      }
    }
  }
  return data;
}

export function roadSection(data,x,z,out) {
  const a=(x+offset)/cell,b=(z+offset)/cell;
  const i=Math.floor(a),j=Math.floor(b);
  if(i<0 || j<0 || i>=across || j>=across) return false;
  const key=4*(i+j*across)+2;
  if(!data[key+1]) return false;
  const u=(a-i)*(pitch-2)+.5,v=(b-j)*(pitch-2)+.5;
  const m=Math.floor(u),n=Math.floor(v);
  const start=4*(data[key]*pitch+m+(rows+(data[key+1]-1)*pitch+n)*side)+2;
  for(let s=0;s<2;s++) {
    const k=start+s,l=k+4*side;
    const p=data[k]+(data[k+4]-data[k])*(u-m),q=data[l]+(data[l+4]-data[l])*(u-m);
    out[s]=(p+(q-p)*(v-n)-(s?0:128))/(s?32:16);
  }
  return out[1]>1.25;
}

export const roadFinish=`
vec2 sectionAt(vec2 p) {
  vec2 uv=(p+${offset}.)/${cell}.;
  ivec2 tile=ivec2(floor(uv));
  if(any(lessThan(tile,ivec2(0))) || any(greaterThanEqual(tile,ivec2(${across})))) return vec2(0.);
  int key=tile.x+tile.y*${across};
  vec2 id=floor(texelFetch(woodFloor,ivec2(key%1024,key/1024),0).ba*255.+.5);
  if(id.y<.5) return vec2(0.);
  vec2 point=id*${pitch}.+vec2(1.,${rows-pitch+1}.)+fract(uv)*${pitch-2}.;
  return (textureLod(woodFloor,point/1024.,0.).ba*255.-vec2(128.,0.))/vec2(16.,32.);
}
float flint(vec2 p,float d) {
  if(d>38.) return 0.;
  vec2 grit=texture(grain,p*.873).ba-.5;
  vec2 pieces=texture(grain,mat2(.276,.163,-.163,.276)*p+.019*grit).ba-.5;
  return (.39*grit.x+.26*grit.y+.29*pieces.x+.18*pieces.y)*(1.-smoothstep(19.,38.,d));
}
vec3 roadFinishAt(vec2 p,float d,float forest,float wear,inout float path,vec3 colour) {
  if(path<.006 || d>225.) return colour;
  float near=1.-smoothstep(105.,225.,d);
  float rough=noise(p*.48)-.5, soil=noise(p*.095)-.5;
  float chip=flint(p,d);
  float mottle=rough+.62*soil+chip;
  float formal=(1.-smoothstep(79.,132.,abs(p.x)))*(1.-smoothstep(85.,154.,abs(p.y)));
  float outside=smoothstep(408.,800.,max(abs(p.x),abs(p.y)));
  float rural=max(forest,max(outside,.79*smoothstep(390.,485.,-p.x)));
  // The finer rolled gravel near the house becomes a warmer sandy
  // macadam along the high road and compact earth on field tracks.
  colour-=vec3(.142,.157,.157)*rural*(1.-.74*forest);
  float broken=4.*path*(1.-path);
  float shift=(.16+.46*(1.-formal))*mottle;
  float edge=clamp(path+broken*shift,0.,1.);
  path=mix(path,smoothstep(.075,.938,edge),near);
  colour+=near*(chip*(.78+.46*broken-.23*formal)+.106*rough+.066*soil);
  colour-=vec3(.113,.104,.087)*broken*near*(1.-.57*formal);
  if(d<110. && formal<.95) {
    vec2 road=sectionAt(p);
    float radius=road.y;
    if(radius>1.27) {
      float fade=(1.-smoothstep(49.,110.,d))*(1.-formal)*smoothstep(.29,.89,path);
      // The long high road carries two pairs of tracks. Leave the
      // specialised marks on the avenue, farm and village sheets intact.
      float across=abs(road.x+.24*soil+.11*rough);
      float wide=smoothstep(3.35,3.73,radius);
      float axle=mix(across,abs(across-1.56-.16*soil),wide);
      float rut=abs(axle-.733+.068*mottle);
      float worn=(1.-smoothstep(.036,.24,rut))*smoothstep(-.43,.28,.15+mottle);
      float lip=1.-smoothstep(.0,.09,abs(rut-.225));
      float seam=smoothstep(.47,.95,across/radius+.068*mottle);
      float centre=(1.-smoothstep(.057,.48,axle))*smoothstep(-.21,.36,mottle);
      float garden=(1.-smoothstep(384.,480.,abs(p.x)))*(1.-smoothstep(165.,219.,-p.y))
        *(1.-smoothstep(129.,213.,p.y));
      float local=max(garden,max(abs(wear),wide*(1.-outside)));
      float earth=(1.-local)*(.51+.49*rural);
      float stain=(worn*(.137+.116*weatherFx.y)-.034*lip)*(1.-.9*local);
      colour+=fade*(vec3(-.11,-.117,-.111)*seam*(.46+.56*earth)-stain);
      colour=mix(colour,vec3(.405,.416,.225)+.149*mottle,
        fade*earth*centre*(.36+.45*forest)*(1.-.83*wide)*(.45+.55*cycle.x));
    }
  }
  return colour;
}`;
