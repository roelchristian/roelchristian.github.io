// The pose buffer is rebuilt on every step. Cache two signed fixed-point
// coordinates per rest vertex, indexed by the same offsets as the pose.
// A unit is one trunk length. The fourth colour byte selects the pattern.
const coats={rabbit:3,squirrel:4,roe:1,boar:2,hare:3,fox:4,cat:5,dog:6};
function pack(u,v) {
  const fixed=x=>Math.max(-32767,Math.min(32767,Math.round(x*4096)))&65535;
  return fixed(u)|(fixed(v)<<16);
}

export function furMap(points,ends,kind,length,height,variant,radius) {
  const uv=new Uint32Array(points.length/3);
  for(let i=0;i<points.length;i+=3) {
    const x=points[i],y=points[i+1],z=points[i+2];
    // A slight crosswise bias carries the grain across the ridge of the back.
    if(i>=ends[1] && i<ends[2]) uv[i/3]=pack(.1*z/radius,.1*y/radius);
    else uv[i/3]=pack((z+.07*x)/length,(y+.36*x-(i<ends[0]?height:0))/length);
  }
  return {uv,body:ends[0],muzzle:ends[1],ears:ends[2],type:kind==='cat' && variant===1?7:coats[kind]};
}

export function featherMap(points,trunk,wings,neck,kind) {
  const uv=new Uint32Array(points.length/6);
  for(let i=0;i<points.length;i+=6) {
    const j=i/6;
    // Lay the flight feathers out with the wing fully spread. Folding
    // compresses the same pattern, without sliding over the coverts.
    uv[j]=j>=trunk && j<wings?pack(Math.abs(points[i+3]),points[i+5]):
      pack(points[i+2],points[i+1]+.39*points[i]);
  }
  return {uv,body:3*trunk,wing:3*wings,neck:3*neck,hen:kind==='hen'};
}

export const animalSurface=`
float fleck(vec2 p) {return texture(grain,p/256.).r-.5;}
vec3 coatColour(vec3 c,vec2 st,float id) {
  if(id<.5) return c;
  vec2 footprint=fwidth(st);
  float width=max(footprint.x,footprint.y);
  float visible=1.-smoothstep(.035,.14,width);
  if(visible<=0.) return c;
  float mottle=fleck(st*vec2(9.,13.));
  float fine=fleck(st*vec2(52.,93.));
  if(id>=12.) {
    // Coordinates relative to the skull keep the pale eye surround,
    // dark tear line and light muzzle clear of the moving neck.
    vec2 p=st*10.;
    float socket=length((p-vec2(.41,.156))*vec2(.84,1.))+.038*fine;
    float brow=(1.-smoothstep(.21,.49,socket))*smoothstep(.12,.22,socket);
    float chin=smoothstep(.41,.94,p.x)*smoothstep(.08,.45,-p.y+.1*mottle);
    float dark=1.-smoothstep(.11,.24,socket);
    if(id==13.) return c*(1.+visible*(.14*mottle+.25*fine-.31*dark));
    float tear=(1.-smoothstep(.04,.15,abs(p.y+.41*p.x-.32)))*smoothstep(.52,.68,p.x)*(1.-smoothstep(.76,1.2,p.x));
    c=mix(c,vec3(.92,.84,.70),visible*(.36*brow+.52*chin));
    return c*(1.+visible*(.11*mottle+.16*fine-.46*dark-.39*tear));
  }
  if(id>=8.) {
    // Alternating rows with a paler scalloped edge and darker shaft.
    bool wing=id==9.;
    if(id==10.) return c*(1.+visible*(.095*mottle+.16*fine));
    vec2 tile=st*(wing?vec2(15.,9.):vec2(16.,19.));
    tile+=vec2(.44*mottle,.27*mottle+.1*fine);
    tile.y+=.28*tile.x;
    // Offset the rows continuously so no seams cut across the breast.
    float across=abs(fract(tile.x+.28*cos(3.14159*tile.y))-.5);
    float edge=fract(tile.y+.94*across*across);
    float shaft=1.-smoothstep(.018,.095,across);
    float border=smoothstep(.63,.95,edge)-.53*(1.-smoothstep(.0,.27,edge));
    float veil=1.-smoothstep(.012,.052,width);
    float vane=fleck(vec2(tile.x*8.,tile.y*23.+across*12.));
    float down=.14*mottle+.14*fine;
    if(id==11.) down+=.35*mottle+.32*fine-.15*veil*shaft;
    return c*(1.+visible*(down+veil*((wing?.19:.096)*border-.07*shaft+.21*vane)));
  }
  // Coarse guard hairs break up the undercoat. Bristles on boar stand
  // steeper, while the fox's brush and the flank hair lie along the body.
  vec2 flow=vec2(st.x,st.y+st.x*(id==2.?.73:.21)+.018*mottle);
  float hair=fleck(flow*vec2(69.,id==2.?218.:420.));
  float value=.13*mottle+.18*fine+.32*hair;
  float back=smoothstep(-.13,.15,st.y);
  if(id==1.) {
    value+=.095-.20*back;
    float rump=1.-smoothstep(.105,.155,length((st+vec2(.43,.04))*vec2(1.35,.86))+.024*fine);
    c=mix(c,vec3(.89,.83,.68),rump*.87);
  } else if(id==2. || id==3.) {
    value+=.31*fine+.17*mottle-.12*back;
  } else if(id==4.) {
    c=mix(c,vec3(.90,.82,.70),.72*(1.-smoothstep(-.17,-.07,st.y+.035*mottle)));
  } else if(id==5.) {
    float bars=cos(49.*st.x+3.6*sin(st.y*8.)+2.5*mottle+.44*fine);
    value-=.48*smoothstep(.26,.93,bars)*smoothstep(-.21,.04,st.y)*(1.-smoothstep(.035,.083,width));
  } else if(id==6.) {
    float saddle=length((st-vec2(-.07,.22))*vec2(.84,1.1))+.088*mottle+.024*fine;
    value-=.39*(1.-smoothstep(.265,.34,saddle));
  }
  return c*(1.+visible*value);
}`;
