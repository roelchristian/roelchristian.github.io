// Widths and offsets in the furniture frame are in metres. Each hanging
// owns two tags so a deep fold never switches the projection of its weave.
import {quad,tri,tint,TAU} from './mesh.js';
export const loom=Object.freeze({velvet:152,damask:154,taffeta:156,holland:158,rep:160,
  kilim:162,wilton:163,knotted:164,verdure:165,braid:166});
export function textile(use,p,name){
  if(!Object.hasOwn(loom,name)) throw new RangeError('Unknown textile '+name);
  const tag=loom[name];
  if(tag>=162) return use(tag);
  const a=p(0,0,0),b=p(1,0,0);
  return use(tag+Number(Math.abs(b[2]-a[2])>Math.abs(b[0]-a[0])));
}

// A continuous drop. Knots give height, centre, breadth and fold depth.
// Ease the cloth into the cord from either side, keeping every pleat
// attached to the same point on the heading. The sill remains uncovered.
export function drop(p,use,side,depth,rows,dye,fabric,trim=0xb5986c,n=16){
  const anchor=p(0,0,0),seed=anchor[0]*.79+anchor[2]*.41+side*1.23;
  const phase=u=>TAU*(u*n/4+.054*Math.sin(12*u+seed));
  const levels=[];
  for(let j=1;j<rows.length;j++){
    const a=rows[j-1],b=rows[j];
    levels.push(a);
    if(b[0]-a[0]>.76){
      const t=j===1?.59:.42;
      levels.push(a.map((v,i)=>v+(b[i]-v)*(i===0?t:t*t*(3-2*t))));
    }
  }
  levels.push(rows.at(-1));
  const [foot]=rows[0],height=rows.at(-1)[0]-foot;
  const point=(i,row)=>{
    const [y,x,w,r]=row,u=i/n,t=(y-foot)/height;
    const f=phase(u)+.42*Math.sin(5*t+seed+u*3);
    const ridge=Math.cos(f),kick=(1-t)**6;
    const sway=.009*Math.sin(8*t+seed)*Math.sin(t*Math.PI);
    return p(side*(x+(u-.5)*w+sway),depth+r*(.79*ridge+.13*Math.cos(2*f)+.08*Math.sin(11*u+seed)),
      y+kick*(.012*ridge+.007*Math.sin(14*u+seed)));
  };
  textile(use,p,fabric);
  let prev;
  for(const row of levels){
    const next=Array.from({length:n+1},(_,i)=>point(i,row));
    if(prev) for(let i=0;i<n;i++){
      const c=tint(dye,.94+.095*Math.cos(phase((i+.5)/n)+.26*Math.sin(row[0]+seed)));
      quad(prev[i],prev[i+1],next[i+1],next[i],c);
    }
    prev=next;
  }
  // Fit the braid to the actual faces, including the kick at the foot.
  use(loom.braid);
  const inset=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const off=p(0,.003,0).map((v,i)=>v-anchor[i]);
  const raised=a=>a.map((v,i)=>v+off[i]);
  for(let j=1;j<levels.length;j++){
    const edge=k=>{
      const a=point(0,levels[k]),b=point(1,levels[k]);
      return [raised(a),raised(inset(a,b,Math.min(.8,.009*n/levels[k][2])))];
    };
    const [a,b]=edge(j-1),[c,d]=edge(j);
    quad(a,b,d,c,trim);
  }
  for(let i=0;i<n;i++){
    const hem=k=>{
      const a=point(k,levels[0]),b=point(k,levels[1]);
      return [raised(a),raised(inset(a,b,Math.min(.8,.016/(levels[1][0]-foot))))];
    };
    const [a,b]=hem(i),[c,d]=hem(i+1);
    quad(a,c,d,b,trim);
  }
}

export function swag(p,use,w,z,top,h,dye,fabric,bays=3,trim=0xb79968){
  const n=9*bays;
  const point=(i,j)=>{
    const u=i/n,t=j/4,sag=Math.sin(Math.PI*u*bays)**2;
    return p(w*(u-.5),z+.014*Math.sin(u*TAU*bays*3)+.012*Math.cos(t*TAU*2+.6*sag),
      top-t*h*(.68+.32*sag));
  };
  textile(use,p,fabric);
  for(let j=0;j<4;j++) for(let i=0;i<n;i++)
    quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),tint(dye,[1,.85,1.035,.89][j]));
  use(loom.braid);
  for(let i=0;i<n;i++){
    const a=point(i,4),b=point(i+1,4),down=([x,y,z],h)=>[x,y-h,z];
    quad(a,b,down(b,.014),down(a,.014),trim);
    if(i%3===1) tri(down(a,.014),down(b,.014),a.map((x,k)=>(x+b[k])/2-(k===1?.037:0)),tint(trim,.86));
  }
}

// Draw the binding inside the footprint. Fringes are short tied groups,
// reserved for the ends of movable rugs, never laid across a threshold.
export function binding(p,use,w,d,col,fringe=true,y=.013){
  use(loom.braid);
  const a=w/2,b=d/2;
  for(const s of [-1,1]){
    const side=(x,z)=>p(s*a*x,b*z,y);
    quad(side(1,-1),side(1,1),p(s*a,b,.002),p(s*a,-b,.002),tint(col,.68));
    quad(p(-a,s*b,y),p(a,s*b,y),p(a,s*b,.002),p(-a,s*b,.002),tint(col,.75));
    if(!fringe) continue;
    const n=Math.min(88,Math.ceil(w/.041));
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5),r=.32*w/n;
      const t=.031+.009*Math.sin(j*7.43+s),lean=.007*Math.cos(j*2.14);
      quad(p(x-r,s*b,y-.002),p(x+r,s*b,y-.002),p(x+lean+r*.65,s*(b+t),.003),
        p(x+lean-r*.65,s*(b+t),.003),tint(0xbaaa87,.92+.07*Math.sin(j*4.13)));
    }
  }
}

// Screen-space attenuation keeps damask repeats, knots and ribs from
// sparkling on the move. The grain sheet and the lighting pass are shared.
export const loomGLSL=`
vec3 wovenFinish(vec3 dye,float id,vec3 P,vec3 N,vec3 V,vec3 L,float lightLevel,float metres){
  bool hanging=id>=152. && id<162.;
  vec2 uv=hanging?vec2(mod(id,2.)<.5?P.x:P.z,P.y):
    (abs(N.y)>.65?P.xz:vec2(abs(N.z)>.65?P.x:P.z,P.y));
  float px=max(length(dFdx(uv)),length(dFdy(uv)));
  float reach=1.-smoothstep(3.,13.,metres);
  float stamp=1.-smoothstep(.006,.033,px);
  float rib=1.-smoothstep(.001,.006,px);
  float nap=noise(uv*vec2(16.,33.))-.5;
  float value=1.+.047*nap;
  float rim=1.-clamp(dot(N,V),0.,1.);
  float lustre=0.;
  if(hanging){
    float glint=pow(max(0.,dot(reflect(-V,N),L)),9.);
    if(id<154.){
      value+=.13*(noise(uv*vec2(17.,5.))-.5)-.068*(1.-rim);
      lustre=.235*rim*rim+.054*glint;
    }else if(id<156.){
      vec2 q=uv/vec2(.184,.276);
      q.x+=.5*mod(floor(q.y),2.);
      vec2 f=abs(fract(q)-.5);
      float rose=length(f*vec2(1.,1.35));
      float petals=.112+.041*cos(atan(f.y,f.x+.00001)*6.);
      float figure=1.-smoothstep(.012,.036,abs(rose-petals));
      float spray=abs(f.x-.276*sin(6.283*f.y));
      figure+=.82*(1.-smoothstep(.015,.043,spray))*(1.-smoothstep(.26,.4,f.y));
      value+=stamp*(figure-.27)*(.176-.245*rim);
      lustre=.142*rim*rim+.102*glint;
    }else if(id<158.){
      value+=.072*(noise(uv*vec2(53.,3.))-.5);
      lustre=.112*rim+.188*glint;
    }else if(id<160.){
      value+=.12*(noise(uv*vec2(9.,65.))-.5);
    }else{
      value+=.082*rib*cos(uv.x*854.);
      lustre=.045*rim;
    }
  }else if(id==165.){
    // Discontinuous wool wefts with a little variation between dye lots.
    value+=.11*(noise(uv*vec2(3.,38.))-.5)+rib*.079*sin(uv.y*1080.);
    value-=.044*smoothstep(.48,.95,noise(uv*1.72));
  }else if(id==166.){
    value+=.14*rib*cos(dot(uv,vec2(754.,-519.)));
    lustre=.09*rim;
  }else{
    float dyeLot=noise(uv*vec2(1.8,10.))-.5;
    value+=.091*dyeLot+.07*nap;
    if(id==162.){
      // Stepped diamonds on a low, flat-woven ground.
      vec2 f=abs(fract(uv/vec2(.167,.21))-.5);
      float stepEdge=abs(f.x+f.y-.32);
      value+=stamp*.099*(.73-smoothstep(.012,.063,stepEdge));
    }else{
      if(id==163. || id==164.){
        vec2 q=uv/(id==164.?vec2(.325,.437):vec2(.19,.225));
        q.x+=.5*mod(floor(q.y),2.);
        vec2 f=abs(fract(q)-.5);
        float stem=abs(f.x-.27*sin(f.y*6.283));
        float bud=length((f-vec2(.162,.166))*vec2(1.,1.38));
        float sprig=1.-smoothstep(.012,.044,stem)+1.-smoothstep(.05,.085,bud);
        value+=stamp*(sprig-.23)*(id==164.?.151:.093);
      }
      value+=.064*dot(V.xz,vec2(.45,.8))+.075*(noise(uv*4.)-.5);
      lustre=.049*rim*rim;
    }
  }
  if(craftLevel>0 && reach>0.){
    float yarn=sin(1211.*uv.x)*cos(1461.*uv.y);
    float tuft=noise(uv*194.)-.5;
    float fine=reach*(1.-smoothstep(.0008,.0032,px));
    value+=fine*(.095*yarn+.19*tuft);
    if(craftLevel>1 && px<.0017){
      float fibre=noise(uv*vec2(415.,723.)+.39*tuft)-.5;
      value+=reach*.185*fibre*(1.-smoothstep(.0004,.0017,px));
    }
  }
  return dye*value+sqrt(max(dye,vec3(0.)))*lustre*(.14+.86*lightLevel);
}
`;
