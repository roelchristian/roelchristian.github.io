// The regional survey covers seven kilometres, too coarse to resolve
// separate wheel marks. Store only occupied 21 m squares in B/A of
// woodFloor. The first 111 rows are a directory. Each tile has one
// sample beyond every edge, so bilinear filtering crosses joins cleanly.
import {roads,privateWalks} from './grounds.js';
import {hillRoads} from './hillWalk.js';
const side=1024,rows=111,across=336,pitch=13,columns=Math.floor(side/pitch);
// Fit the additional farm tracks in the same 1024² texture. Keep the
// original texture size and a full texel of overlap around every tile.
const cell=21,step=cell/(pitch-2),offset=across*cell/2;
// Keep a full diagonal of bilinear samples past each verge without
// spending scarce tiles on the unused outer bank.
const verge=2.75;
// Only the riding road carries wheels above the southern lane. The wide
// turning aprons beside the terrace stay free of painted wheel tracks.
const lines=[...roads,hillRoads[0]];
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
    let start=row?4*(col*pitch+(rows+(row-1)*pitch)*side)+2:0;
    const a=i*cell-offset-.5*step-x,b=j*cell-offset-.5*step-z;
    for(let v=0;v<pitch;v++) for(let u=0;u<pitch;u++) {
      const X=a+u*step,Z=b+v*step;
      const t=Math.max(0,Math.min(1,(X*dx+Z*dz)/len2));
      const d2=(X-t*dx)**2+(Z-t*dz)**2;
      if(d2>(half+verge)**2) continue;
      // The coarse bounds also touch empty corners. Reserve a tile
      // only when the first sample actually reaches the road verge.
      if(!start) {
        col=count%columns;row=1+Math.floor(count/columns);
        if(rows+row*pitch>side) return;
        data[key]=col;data[key+1]=row;count++;
        start=4*(col*pitch+(rows+(row-1)*pitch)*side)+2;
      }
      const k=start+4*(v*side+u),q=Math.min(127,Math.round(16*Math.sqrt(d2)));
      if(data[k+1] && Math.abs(data[k]-128)<=q) continue;
      data[k]=128+(Z*dx-X*dz<0?-q:q);
      data[k+1]=Math.round(32*half);
    }
  }
  for(const [line,width] of lines) {
    if(privateWalks.has(line) || width<2.8 || width>8) continue;
    for(let n=1;n<line.length;n++) {
      const [x,z]=line[n-1],[u,v]=line[n],dx=u-x,dz=v-z,len2=dx*dx+dz*dz;
      if(len2<.0001) continue;
      const r=width*.5+verge+step*.5;
      const index=t=>Math.floor((t+offset)/cell);
      const i0=index(Math.min(x,u)-r),i1=index(Math.max(x,u)+r);
      const j0=index(Math.min(z,v)-r),j1=index(Math.max(z,v)+r);
      // Reject empty tiles along the diagonal of long straight roads.
      for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++) {
        const a=(i+.5)*cell-offset-x,b=(j+.5)*cell-offset-z;
        const t=Math.max(0,Math.min(1,(a*dx+b*dz)/len2));
        if((a-t*dx)**2+(b-t*dz)**2>(r+cell*Math.SQRT1_2)**2) continue;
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
  mat2 lay=mat2(.276,.163,-.163,.276);
  vec2 uv=lay*p+.019*grit;
  vec2 pieces=texture(grain,uv).ba-.5;
  if(d<5.) {
    // Reuse the aggregate height map for the sunward edges of chips.
    float relief=texture(grain,uv+lay*sun.xz*.014).b-.5;
    float rim=(pieces.x-relief)*smoothstep(.01,.16,solar.y);
    float pit=1.-smoothstep(-.26,-.035,pieces.x);
    pieces.x+=(1.-smoothstep(2.5,5.,d))*(.74*rim-.19*pit);
  }
  return (.39*grit.x+.26*grit.y+.29*pieces.x+.18*pieces.y)*(1.-smoothstep(19.,38.,d));
}
// Decode the filtered material only on the road. The survey outside
// the local sheet defaults to an estate track, with a metalled high road.
vec3 roadTypes(vec2 lane,float central,float walk) {
  float code=mix(.432,lane.g/max(.002,lane.r),central*smoothstep(.01,.16,lane.r));
  float foot=max(walk,1.-smoothstep(.06,.34,code));
  float lime=smoothstep(.76,.96,code)*(1.-foot);
  float village=smoothstep(.48,.64,code)*(1.-foot-lime);
  return vec3(lime,village,foot);
}
vec3 roadColour(vec3 kind,float forest,float walk) {
  vec3 track=mix(vec3(.606,.503,.371),vec3(.445,.355,.239),forest);
  vec3 path=mix(vec3(.55,.428,.277),vec3(.70,.605,.444),walk);
  return track*(1.-kind.x-kind.y-kind.z)+vec3(.727,.659,.551)*kind.x
        +vec3(.494,.387,.29)*kind.y+path*kind.z;
}
// Read the existing premultiplied finish channel. No extra atlas, texture
// samples or geometry per brick. Let joints disappear before they alias.
// Keep the flagged family walks and the household service ways swept.
float householdPath(vec2 lane) {
  float code=255.*lane.g/lane.r;
  return (abs(code-65.)<6. || abs(code-86.)<6. || abs(code-202.)<7.)?1.:0.;
}
vec3 parkPaving(vec3 base,vec2 lane,float local,vec2 p,float d) {
  if(local<.99 || lane.r<.1) return base;
  float code=255.*lane.g/lane.r;
  if(abs(code-34.)<7.) return mix(base,vec3(.757,.663,.503),.89);
  if(abs(code-133.)<7.) return mix(base,vec3(.609,.552,.472),.8);
  bool flag=abs(code-65.)<6., brick=abs(code-86.)<6.;
  if(!flag && !brick && abs(code-202.)>=7.) return base;
  vec3 stone=flag?vec3(.745,.688,.59):brick?vec3(.568,.337,.233):vec3(.452,.439,.422);
  if(d<20.) {
    vec2 cell=p/(flag?vec2(.81,.56):brick?vec2(.264,.132):vec2(.225,.163));
    cell.x+=.5*mod(floor(cell.y),2.);
    vec2 rim=abs(fract(cell)-.5);
    float joint=smoothstep(.427,.499,max(rim.x,rim.y));
    stone+=(1.-smoothstep(6.,20.,d))*(.095*(fract(dot(floor(cell),vec2(.613,.379)))-.5)
        -joint*(.105+.035*weatherFx.y));
  }
  return stone;
}
vec3 roadFinishAt(vec2 p,float d,float forest,float wear,inout float path,vec3 colour,vec3 kind,float central) {
  if(path<.006 || d>225.) return colour;
  float near=1.-smoothstep(105.,225.,d);
  float rough=noise(p*.48)-.5, soil=noise(p*.095)-.5;
  float chip=flint(p,d);
  float mottle=rough+.62*soil+chip;
  float formal=(1.-smoothstep(79.,132.,abs(p.x)))*(1.-smoothstep(85.,154.,abs(p.y)));
  float broken=4.*path*(1.-path);
  // Formal borders retain their cut line. Earth verges break up at
  // two scales, with finer grit and darker exposed soil at the edge.
  float loose=(1.-.68*kind.x)*(1.-.6*formal);
  float shift=(.16+.58*loose)*(mottle-.066+.64*chip);
  float edge=clamp(path+broken*shift,0.,1.);
  path=mix(path,smoothstep(.05,.96,edge),near);
  colour+=near*(chip*(.84+.46*broken+.12*kind.x-.35*kind.z)
          +(.095+.083*kind.y)*rough+.075*soil);
  colour-=vec3(.116,.102,.083)*broken*near*(.52+.53*loose+.38*kind.z+.42*weatherFx.y);
  if(d<5. && broken>.025) {
    // Isolated stones spill out of the compacted edge and collect in
    // damp pockets. Keep formal garden borders neatly cut.
    vec2 scatter=texture(grain,mat2(.21,-.09,.09,.21)*p).ba;
    float pebble=smoothstep(.56,.76,scatter.x);
    float focus=broken*loose*(1.-smoothstep(2.3,5.,d))*(1.-cycle.w);
    path=clamp(path+focus*(.56*pebble-.19*(1.-pebble)),0.,1.);
    colour+=focus*(pebble*vec3(.19,.17,.14)*(.65+scatter.y)
             -(1.-pebble)*vec3(.06,.045,.03)*(1.+weatherFx.y));
  }
  float carriage=max(0.,1.-kind.x-kind.y-kind.z);
  // Village lanes and the main drive already have dedicated rut
  // surveys. Do not superimpose a second pair across their junctions.
  if(d<110. && formal<.95 && carriage>.015) {
    vec2 road=sectionAt(p);
    float radius=road.y;
    if(radius>1.27) {
      float fade=(1.-smoothstep(49.,110.,d))*(1.-formal)*smoothstep(.29,.89,path)*carriage*(1.-abs(wear));
      float across=abs(road.x+.24*soil+.11*rough);
      float wide=smoothstep(3.35,3.73,radius);
      float axle=mix(across,abs(across-1.56-.16*soil),wide);
      float rut=abs(axle-.733+.068*mottle);
      float worn=(1.-smoothstep(.036,.26,rut))*smoothstep(-.43,.28,.15+mottle);
      float lip=1.-smoothstep(.0,.09,abs(rut-.225));
      float seam=smoothstep(.47,.95,across/radius+.068*mottle);
      float centre=(1.-smoothstep(.057,.52,axle))*smoothstep(-.23,.38,mottle);
      float stain=worn*(.135+.116*weatherFx.y)-.032*lip;
      colour-=fade*(vec3(.078,.082,.073)*seam+stain+vec3(.11,.116,.081)*wide*(1.-central));
      colour=mix(colour,vec3(.405,.416,.225)+.149*mottle,
        fade*centre*(.53+.25*forest)*(1.-.91*wide)*(.45+.55*cycle.x));
    } else {
      // Beyond the village the sparse section sheet contains all cart
      // roads. The remaining lines are narrow paths across the fields.
      colour-=vec3(.054,.075,.094)*(1.-central)*(1.-smoothstep(49.,110.,d))*(1.-forest);
    }
  }
  return colour;
}`;
