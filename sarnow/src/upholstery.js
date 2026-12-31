// The dye remains vertex colour. Paired tags preserve the direction of the
// warp on horizontal cushions when a frame is turned through 90 degrees.
import {quad,tri,tint} from './mesh.js';
export const covers=Object.freeze({velvet:140,damask:142,morocco:144,horsehair:146,wool:148,linen:150});
export function cover(name,p) {
  if(!Object.hasOwn(covers,name)) throw new RangeError('Unknown covering '+name);
  const a=p(0,0,0),b=p(1,0,0);
  return covers[name]+Number(Math.abs(b[2]-a[2])>Math.abs(b[0]-a[0]));
}

// Seat depth, height and outer footprint include the piping. Each section
// turns under the frame, rolls over a welt and rises to a soft crown.
export function squab(p,x,z,y,w,d,h,dye,places=1) {
  const a=w/2,b=d/2;
  const seam=tint(dye,.71),cord=tint(dye,1.12);
  const sections=[[-.93,.01],[.89,.01],[.98,.19],[.986,.51],[1,.55],
    [.998,.605],[.977,.65],[.94,.84],[.80,.94],[.38,1],[-.12,.985],[-.62,.97],[-.93,.83],[-.97,.48]];
  const n=places*4+2;
  const point=(i,k)=>{
    const u=2*i/n-1,[v,t]=sections[k];
    const edge=Math.pow(u,6),top=Math.max(0,(t-.65)/.35);
    const hollow=(.5+.5*Math.cos(Math.PI*places*u+Math.PI*(places-1)))*(1-edge);
    return p(x+a*u*(.985+.015*Math.sin(Math.PI*t)),z+b*v*(1-.045*edge),
      y+h*(t-top*(.19*edge+.075*hollow*(1-v*v))));
  };
  let prev=sections.map((_,k)=>point(0,k));
  for(let i=1;i<=n;i++){
    const row=sections.map((_,k)=>point(i,k));
    for(let k=0;k<row.length;k++){
      const j=(k+1)%row.length;
      const c=k===3||k===5?seam:k===4?cord:tint(dye,k<3?.85:k>11?.78:1-.045*Math.pow((2*i-1)/n-1,4));
      quad(prev[k],row[k],row[j],prev[j],c);
      if(i===1) tri(prev[j],prev[k],p(x-a,z,y+h*.47),tint(dye,.89));
      if(i===n) tri(row[k],row[j],p(x+a,z,y+h*.47),tint(dye,.89));
    }
    prev=row;
  }
}

// All lengths in metres. Sample the existing noise sheet and attenuate
// every fine repeat using its screen footprint before it can shimmer.
export const upholsteryGLSL=`
vec3 coverFinish(vec3 colour,float code,vec3 P,vec3 N,vec3 V,vec3 L,float lightLevel,float distanceToEye){
  int fabric=int(floor((code-140.)*.5));
  vec2 seat=mod(code,2.)<.5?P.xz:P.zx;
  vec2 uv=abs(N.y)>.65?seat:vec2(abs(N.z)>.65?P.x:P.z,P.y);
  float pixel=max(length(dFdx(uv)),length(dFdy(uv)));
  float facing=clamp(dot(N,V),0.,1.);
  float rim=(1.-facing)*(1.-facing);
  float close=1.-smoothstep(3.,12.,distanceToEye);
  float grain=noise(uv*23.)-.5;
  float glaze=pow(max(0.,dot(reflect(-V,N),L)),12.);
  float shine=0.;
  float value=1.+grain*.064;
  if(fabric==0){
    // Brushed pile has a soft, directional edge light and a deeper face.
    float nap=noise(uv*vec2(6.,16.)+grain*.42)-.5;
    value+=.155*nap-.088*facing;
    shine=.28*rim+.052*glaze;
  }else if(fabric==1){
    // Offset rows of paired leaves on a satin ground. Exchange the bright
    // and dark yarns as the viewer passes the window.
    vec2 q=uv/vec2(.104,.145);
    q.x+=.5*floor(q.y);
    vec2 a=fract(q)-.5;
    float stem=abs(a.x-.05*sin(a.y*6.283));
    float leaf=length(vec2((stem-.16+.21*a.y)*5.7,(abs(a.y)-.176)*8.8));
    float figure=(1.-smoothstep(.83,1.06,leaf))+.55*(1.-smoothstep(.011,.033,stem));
    float damask=(figure-.31)*(1.-smoothstep(.004,.023,pixel));
    value+=damask*(.15-.29*rim);
    shine=.125*rim+.085*glaze+damask*.09*glaze;
  }else if(fabric==2){
    // Pebbled skin, polished on the high points.
    float hide=noise(uv*vec2(38.,52.)+.45*grain)-.5;
    value+=.088*hide;
    shine=(.14+.072*hide)*glaze+.095*rim;
  }else if(fabric==3){
    float rib=cos(uv.x*1396.)*(1.-smoothstep(.0008,.0023,pixel));
    value+=.105*rib;
    shine=.15*rim+.105*glaze;
  }else if(fabric==4){
    float chevron=abs(fract(uv.x/.043)-.5);
    value+=.062*cos(6.283*(uv.y/.011+chevron*3.8))*(1.-smoothstep(.001,.005,pixel));
    shine=.055*rim;
  }else{
    value+=.105*(noise(uv*vec2(68.,7.))-.5);
    shine=.032*rim;
  }
  if(craftLevel>0 && close>0.){
    vec2 q=uv*vec2(231.,292.);
    float detail=1.-smoothstep(.0007,.0023,pixel);
    float fleck=noise(uv*192.)-.5;
    if(fabric==2){
      float pore=1.-smoothstep(.015,.18,abs(fleck+.22*grain));
      value+=close*detail*(.056-.16*pore);
      shine*=1.+.44*detail*fleck;
    }else{
      float yarn=sin(6.283*q.x)*cos(6.283*q.y);
      value+=detail*close*(.095*yarn+.134*fleck);
    }
    if(craftLevel>1 && pixel<.0015){
      float fibre=noise(uv*vec2(648.,346.)+.8*fleck)-.5;
      value+=.165*fibre*(1.-smoothstep(.0003,.0015,pixel));
    }
  }
  return colour*value+sqrt(max(colour,vec3(0.)))*shine*(.16+.84*lightLevel);
}
`;
