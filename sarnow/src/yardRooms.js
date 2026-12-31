import {box,quad,tri,surface,tint,randomStream} from './mesh.js';
import {opening} from './yardPlan.js';
import {yardFloor as floor} from './servicePlan.js';
import {buildStud} from './studRooms.js';
import {buildFolwark} from './folwarkRooms.js';

const oak=0x815634,iron=0x383934,stone=0xb2a187,cream=0xe6d9ba;

// An inward-facing local frame for each wall. v is measured from the
// exterior face, so a window sits back in its reveal by the wall thickness.
function elevation(p,side) {
  const {x,z,dx,dz}=opening(p,[side,0,0]),length=dx?p.d:p.w;
  function pt(u,y,v) {
    return [x+(dx?-dx*v:u),floor+y,z+(dz?-dz*v:u)];
  }
  function b(u,y,v,w,h,d,col,material=0) {
    surface(material);
    box(...pt(u,y,v),dx?d:w,h,dx?w:d,col);
    surface(0);
  }
  const shed=['barn','shed'].includes(p.kind),glass=p.kind==='glass';
  const colour=shed?0x99724e:p.kind==='forge'?0xb57355:cream;
  const top=glass?1.96:p.h;
  const openings=[];
  for(const [list,door] of [[p.doors,true],[p.windows,false]])
    for(const [face,u,w] of list) if(face===side) openings.push({door,u,w});
  let start=-length/2;
  function wall(end) {
    const u=(end+start)/2,w=end-start;
    if(w<=0) return;
    b(u,0,.16,w,top,.32,glass?0xa6c2ca:colour,glass?66:shed?112:p.kind==='forge'?113:114);
    b(u,0,.325,w,glass?.68:shed?.26:.43,.045,glass?0xbc775b:shed?0x62422d:0x998874,glass?113:0);
    b(u,top-.18,.34,w,.18,.135,oak,112);
    if(glass) for(let i=0;i<Math.ceil(w/1.28);i++)
      b(start+(i+.5)*w/Math.ceil(w/1.28),.64,.34,.065,1.32,.072,cream);
  }
  const random=randomStream(1895+Math.round(x-z));
  for(const {door,u,w} of openings.sort((a,b)=>a.u-b.u)) {
    wall(u-w/2);
    start=u+w/2;
    const wide=door&&w>2,home=p.kind==='cottage'||p.kind==='laundry';
    const base=door?0:home?1:1.45;
    const head=door?Math.min(top-.14,wide?w>4?4.12:3.18:2.37):Math.min(top-.19,base+1.35);
    if(base) b(u,0,.16,w,base,.32,colour,114);
    b(u,head,.16,w,top-head,.32,colour,shed?112:114);
    b(u,head-.04,.32,w+.31,.15,.18,oak,112);
    for(const s of [-1,1]) b(u+s*w/2,base,.24,.11,head-base,.26,oak,112);
    if(!door) {
      b(u,base,.22,w+.19,.1,.54,stone);
      b(u,base+.05,.077,w,head-base-.05,.05,0xb4c4c3,66);
      for(const s of [-1,0,1]) b(u+s*w*.46,base,.13,.06,head-base,.08,cream);
      for(const f of [.06,.51,.97]) b(u,base+f*(head-base),.13,w,.055,.081,cream);
      if(!home) for(const s of [-1,1]) b(u+s*w*.24,base,.24,.027,head-base,.027,iron);
      continue;
    }
    b(u,0,.19,w,.05,.43,stone);
    b(u,0,.076,w,head,.06,0x392e25);
    const count=wide?2:1,a=w/count;
    for(let i=0;i<count;i++) {
      const m=u+(i-.5*(count-1))*a,n=Math.ceil(a/.235);
      for(let j=0;j<n;j++)
        b(m+a*((j+.5)/n-.5),.04,.146,a/n-.012,head-.07,.08,
          tint(p.id==='coach'?0x466055:oak,.88+.22*random()),112);
      for(const h of [.25,head-.34,...(wide?[head*.5]:[])]) {
        b(m,h,.213,a-.06,.145,.078,0x9b7149,112);
        const dir=i===0?-1:1;
        b(m+dir*a*.305,h+.042,.26,a*.39,.066,.024,iron);
        for(const f of [.18,.31,.42]) b(m+dir*a*f,h+.058,.279,.031,.031,.016,0x746856);
      }
    }
    b(u,.98,.27,.53,.085,.095,iron);
    for(const s of [-1,1]) b(u+s*.14,.95,.315,.05,.17,.052,iron);
  }
  wall(length/2);
  if(glass && dz) {
    surface(66);
    tri(pt(-length/2,top,.22),pt(0,p.h,.22),pt(length/2,top,.22),0xb6cbcd);
    surface(0);
  }
}

export function buildYard(p,rigs) {
  const {x,z,w,d,h,kind}=p;
  const board=['granary','cottage','barn'].includes(kind);
  const stable=!kind && p.id!=='coach' && p.id!=='harness';
  surface(board?110:kind==='forge'||kind==='shed'?115:stable?116:111);
  box(x,floor-.18,z,w,.18,d,board?0xad855c:kind==='forge'?0x796d60:0xa3886e);
  if(kind==='glass') {
    surface(66);
    for(const s of [-1,1]) {
      const a=k=>[x+s*w/2,floor+1.96,z+k*d/2],b=k=>[x,floor+h,z+k*d/2];
      quad(a(-1),a(1),b(1),b(-1),0xcbdde2);
    }
  } else {
    surface(110);
    box(x,floor+h,z,w,.17,d,kind==='cottage'?0xdacbac:0x806247);
  }
  surface(0);
  for(const side of ['x+','x-','z+','z-']) elevation(p,side);
  if(kind) buildFolwark(p,floor);
  else buildStud(p,floor,rigs);
}

// Paint contact shadows, window light, lantern pools and forge glow into
// a small floor plan once. No per-frame search through the fittings.
export const washSize=256;
export function yardLight(p) {
  const n=washSize,data=new Uint8Array(n*n*4);
  const sx=n/p.w,sz=n/p.d;
  function wash(x,z,w,d,r,channel,strength=1) {
    const a=Math.max(0,Math.floor(n/2+(x-w/2-r)*sx)),b=Math.min(n,n/2+(x+w/2+r)*sx);
    const l=Math.max(0,Math.floor(n/2+(z-d/2-r)*sz)),t=Math.min(n,n/2+(z+d/2+r)*sz);
    for(let j=l;j<t;j++) for(let i=a;i<b;i++) {
      const u=Math.max(0,Math.abs((i+.5-n/2)/sx-x)-w/2);
      const v=Math.max(0,Math.abs((j+.5-n/2)/sz-z)-d/2);
      const f=Math.max(0,1-(u*u+v*v)/(r*r));
      const k=4*(j*n+i)+channel;
      data[k]=Math.max(data[k],Math.round(strength*255*f*f));
    }
  }
  for(const [name,x,z,w,d] of p.items) {
    wash(x,z,w,d,.64,0);
    if(name==='hearth') wash(x,z,w,d,4,3);
  }
  // Track mud in through the double doors, leaving the area beneath
  // the lanterns lighter. The window strips below own the outside edge.
  if(!p.kind && p.id!=='coach' && p.id!=='harness') {
    for(const door of p.doors) {
      const {x,z,dx,dz,width}=opening(p,door);
      wash(x-p.x-dx*1.95,z-p.z-dz*1.95,dx?2.95:width*.34,dz?2.95:width*.34,2.15,3,.94);
    }
    for(const [name,x,z,w,d] of p.items) if(name==='stall')
      wash(x,z,w,d,1.48,3,.82);
    for(let i=0;i<n;i++) for(const j of [i,n*(n-1)+i,n*i,n*i+n-1]) data[4*j+3]=0;
  }
  if(p.id==='coach'||p.id==='harness') {
    const coach=p.id==='coach';
    for(const door of p.doors) {
      const {x,z,dx,dz,width}=opening(p,door);
      const depth=width<2?1.36:coach?7.55:3.68;
      for(const s of width<2?[0]:[-1,1]) {
        const a=s*(coach?.9:.16);
        wash(x-p.x-dx*depth/2+dz*a,z-p.z-dz*depth/2+dx*a,
          dx?depth:.12,dz?depth:.12,coach?.49:.64,0,coach?.52:.31);
      }
    }
    for(const [name,x,z,w,d] of p.items)
      if(name==='bench') wash(x-Math.sign(x)*1.03,z,.39,d-.34,.82,0,.47);
  }
  // Re-use the floor shadow channel for broad stains. Keep window alpha
  // and the smithy heat field independent of dirt at the door.
  if(p.kind) {
    const domestic=p.kind==='cottage'||p.kind==='glass';
    for(const door of p.doors) {
      const {x,z,dx,dz,width}=opening(p,door);
      const run=width>2?2.45:1.14;
      for(const s of (width>2?[-1,1]:[0])) {
        const a=x-p.x-dx*run/2+s*dz*.74,b=z-p.z-dz*run/2+s*dx*.74;
        wash(a,b,dx?run:.1,dz?run:.1,domestic?.47:.61,0,domestic?.24:.46);
      }
    }
    for(const [name,x,z,w,d] of p.items) {
      if(['hearth','anvil','coal'].includes(name)) wash(x,z,w,d,1.42,0,.86);
      if(['copper','tub','casks'].includes(name)) wash(x,z,w,d,1.04,0,.62);
    }
  }
  // The outermost texels are outside the usable floor. Reserve their
  // alpha for the positions of the real casements on each wall.
  for(const bay of p.windows) {
    const {dx,dz,width}=opening(p,bay);
    const scale=dx?sz:sx;
    for(let i=0;i<n;i++) {
      const a=Math.abs((i+.5-n/2)/scale-bay[1]);
      if(a<width/2-.05) {
        const k=dx?i*n+(dx>0?n-1:0):i+(dz>0?n*(n-1):0);
        data[k*4+3]=a<.048 || Math.abs(a-width*.24)<.022?32:255;
      }
    }
  }
  for(const bay of [...p.windows,...p.doors]) {
    const {x,z,dx,dz,width}=opening(p,bay);
    wash(x-p.x,z-p.z,Math.abs(dz)*width,Math.abs(dx)*width,6,1,p.doors.includes(bay)?.32:1);
  }
  for(const [x,z] of p.lamps) wash(x,z,.45,.45,6.5,2);
  return data;
}

export const yardFragment=`
in vec2 pictureUV;
in vec3 pos,n;
in vec4 pigment;
in float room;
out vec4 color;
uniform vec3 eye,ambientTint,solar,beam,sun;
uniform vec4 sunBand;
uniform vec4 front,cycle,plan;
uniform float dusk,roofHeight,sill,forge;
uniform sampler2D grain,reflected;
float noise(vec2 p){return texture(grain,p/256.).r;}
void main() {
  vec3 V=normalize(eye-pos),N=dot(n,V)>0.?n:-n;
  float h=pos.y-${floor},m=round(pigment.a);
  vec2 local=pos.xz-plan.xy,uv=local/plan.zw+.5;
  vec2 q=abs(N.y)>.5?local:vec2(abs(N.x)>.5?local.y:local.x,h);
  float speck=noise(q*36.)-.5, cloud=front.x;
  vec3 base=pigment.rgb;
  if(m==66.) {
    float level=h-V.y*4.+.3*noise(q*2.)+.035*speck;
    vec3 trees=mix(vec3(.53,.48,.38),vec3(.48,.59,.35),cycle.x);
    vec3 pane=mix(mix(trees,vec3(.94),cycle.w),vec3(.98,1.07,1.18),smoothstep(.8,2.5,level));
    pane+=.105*(noise(q*3.-V.xz*5.)-.5)+.049*speck;
    color=vec4(pane*ambientTint*(1.-.68*dusk-.19*cloud),1.);
    return;
  }
  if(m==118. || m==119.) {
    float mottling=noise(pictureUV*vec2(11.,14.))-.5;
    vec2 lay=pictureUV+vec2(.015,.026)*mottling;
    float hairs=noise(lay*(m==119.?vec2(380.,12.):vec2(51.,390.)))-.5;
    float grey=(1.-smoothstep(.025,.10,abs(base.r-base.b)))*smoothstep(.35,.6,base.r);
    float dapples=smoothstep(.26,.74,mottling+.5)-.5;
    base*=1.+.13*mottling+.44*grey*dapples+(m==119.?.44:.28)*hairs;
    speck=0.;
  } else if(m==110. || m==112.) {
    vec2 plank=q;
    if(m==110. && plan.z>plan.w) plank=plank.yx;
    float row=plank.x*4.65;
    float blur=min(.42,.5*fwidth(row));
    float seam=smoothstep(.46-blur,.5,abs(fract(row)-.5))*.044/(.044+blur);
    base*=.92+.19*noise(vec2(floor(row),3.))-.27*seam;
    base+=vec3(1.,.74,.5)*(.156*(noise(plank*vec2(82.,2.8)+speck*.2)-.5)+.09*(noise(plank*vec2(19.,.7))-.5));
  } else if(m==61.) {
    base+=vec3(1.,.75,.54)*(.105*(noise(q*vec2(3.,71.)+.2*speck)-.5)+.082*(noise(q*vec2(.7,12.))-.5));
  } else if(m==111. || m==116. || m==113. || m==115. || m==37.) {
    vec2 brick=q/(m==115.?vec2(.61,.36):vec2(.286,m==37. || m==113.?.084:.143));
    brick.x+=.5*mod(floor(brick.y),2.);
    vec2 edge=abs(fract(brick)-.5);
    float joint=max(smoothstep(.461,.493,edge.x),smoothstep(.432,.488,edge.y));
    base*=.87+.24*noise(floor(brick)+.5)+.14*speck;
    base=mix(base,vec3(.31,.27,.235),joint*.67*(1.-smoothstep(.18,.7,length(fwidth(q)*6.))));
  } else if(m==114. || m==30.) {
    base*=1.-.25*(1.-smoothstep(.25,1.35,h+.45*noise(q*3.)));
    base+=.08*(noise(q*2.)-.5);
  }
  base+=.044*speck;
  vec4 wash=texture(reflected,clamp(uv,.002,.998));
  if(m==116.) {
    float muck=.48*noise(local*1.8)+.27*noise(local*6.7)+.16*speck;
    float mud=smoothstep(.21,.87,muck+.39*wash.a);
    base=mix(base,vec3(.29,.207,.129)+.093*speck,mud*.77);
  } else if(m==117.) {
    float chaff=noise(local*vec2(19.,73.))+.61*noise(local*vec2(57.,23.));
    base*=.52+.28*chaff+.45*noise(local*3.4);
  }
  float rim=min(plan.z*.5-abs(local.x),plan.w*.5-abs(local.y));
  float ao=(1.-.30*exp(-max(0.,rim-.32)*3.))*(1.-.43*wash.r*exp(-max(h,0.)*4.));
  ao*=1.-.12*exp(-min(abs(h),abs(abs(roofHeight)-h))*4.);
  float lamp=.24+.76*dusk;
  vec3 day=ambientTint*(.67+.23*wash.g+.14*N.y+.09*N.x-.065*N.z-.075*cloud);
  day+=beam*sunBand.w*(roofHeight<0.?.58:.14*wash.g)*max(0.,dot(N,sun));
  // Cast the light through the divided windows as the sun crosses the
  // court. The same ray strikes the stall fronts and the bedding.
  if(h<sill+1.35 && sun.y>.025 && roofHeight>0. && dot(N,sun)>0.) {
    vec2 dir=sun.xz;
    vec2 span=(plan.zw*.5-sign(dir)*local)/max(abs(dir),vec2(.00001));
    float t=min(span.x,span.y);
    float pane=texture(reflected,clamp(uv+t*dir/plan.zw,0.,1.)).a;
    float at=h+t*sun.y-sill;
    float light=smoothstep(.05,.19,at)*(1.-smoothstep(1.22,1.35,at))*smoothstep(.008,.075,abs(at-.69));
    day+=beam*sunBand.w*pane*light*dot(N,sun)*(1.-wash.r)*smoothstep(.025,.2,sun.y);
  }
  if(roofHeight<0.) day+=ambientTint*.21;
  vec3 warm=vec3(1.,.69,.38)*lamp*(.18+.62*wash.b)+vec3(.32,.13,.03)*wash.a*forge;
  vec3 rgb=base*(day+warm)*ao;
  if(room>120.5) rgb+=vec3(1.,.69,.32)*(.35+.65*lamp);
  else if(room>119.5) rgb+=vec3(.76,.28,.05);
  color=vec4(rgb,1.);
}`;
