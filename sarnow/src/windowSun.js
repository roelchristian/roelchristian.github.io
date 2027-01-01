import {curtainGLSL,curtainId} from './curtains.js';
import {sash,projection,innerSetback} from './palaceSash.js';
// Compile the survey into one balanced nearest-bay lookup per facade.
// A ray tests planes, never a loop over all the windows in the palace.
const num=x=>x.toFixed(4);
function nearest(row) {
  if(!row.length)return 'vec4(0.,-1.,0.,0.)';
  if(row.length===1) return 'vec4('+row[0].map(num).join(',')+')';
  const i=row.length>>1, split=(row[i-1][0]+row[i][0])/2;
  return '(u<'+num(split)+'?'+nearest(row.slice(0,i))+':'+nearest(row.slice(i))+')';
}

export function palaceSun(plans) {
  const planes=new Map();
  for(const plan of plans) for(const w of [...plan.windows,...plan.outerDoors]) {
    const [e,s,side,width]=w, lateral=side==='N'||side==='S';
    const depth=lateral?s:e, key=side+depth;
    if(!planes.has(key)) planes.set(key,{side,lateral,depth,rows:[[],[]]});
    const head=s===0?4.32:3.44;
    const light=plan.outerDoors.includes(w)?{head,sill:side==='W'?3.26:head-.59}:sash(w,plan.upper);
    // Sills are below 8 m. Pack the curtain index above the sill
    // so the ray and the visible cloth use the same surveyed opening.
    const packed=light.sill+8*curtainId(w);
    // A negative head encodes an elliptical fanlight without another uniform.
    planes.get(key).rows[+!!plan.upper].push([lateral?e:s,width/2,packed,light.rise?-light.head:light.head]);
  }
  let tests='';
  for(const {side,lateral,depth,rows} of planes.values()) {
    const axis=lateral?'y':'x',cross=lateral?'x':'y',sign='ES'.includes(side)?1:-1;
    const [low,high]=rows.map(row=>nearest(row.sort((a,b)=>a[0]-b[0])));
    const offset=s=>num(projection(lateral?s:depth,lateral?depth:s,side));
    const extension=offset(0)===offset(35)?offset(0):'(abs(bay.x)<13.?'+offset(0)+':'+offset(35)+')';
    tests+=`
    if(D.${axis}*${num(sign)}>.09) {
      float reach=(${num(depth)}-P.${axis})/D.${axis};
      if(reach>0. && reach<limit) {
        float u=P.${cross}+D.${cross}*reach;
        vec4 bay=upper?${high}:${low};
        if(abs(u-bay.x)<bay.y+.24) {
          float cut=(thick+${extension}+.1)/abs(D.${axis});
          float outer=reach+(${extension}+.1)/abs(D.${axis});
          vec2 ray=vec2(D.${cross},sun.y);
          float gap=${num(innerSetback+.10)}/abs(D.${axis});
          float pass=casement(bay,vec2(u,h+reach*sun.y)+ray*(outer-reach),ray*cut,ray*gap,outer);
          if(pass>0. && outer>cut-.08) { mask=pass; limit=reach; run=outer-cut; }
        }
      }
    }`;
  }
  return `
${curtainGLSL}
uniform vec3 sun;
uniform vec4 sunBand;
float sashBar(vec2 p,float radius,float sill,float rail) {
  if(p.y>rail) return p.y-rail;
  float pitch=(rail-sill)/(rail-sill<2.6?3.:4.);
  float bar=min(abs(p.x)-.044,abs(abs(p.x)-.5*radius)-.016);
  return min(bar,abs(mod(p.y-sill+.5*pitch,pitch)-.5*pitch)-.017);
}
float casement(vec4 b,vec2 outerPt,vec2 shift,vec2 gap,float reach) {
  int id=int(b.z*.125);
  b.z-=8.*float(id);
  outerPt.x-=b.x;
  vec2 innerPt=outerPt-shift;
  float rail=abs(b.w)-(b.w<0.?.75*b.y:0.);
  float edge=max(max(abs(outerPt.x),abs(innerPt.x))-b.y+.054,max(b.z-innerPt.y,outerPt.y-abs(b.w)));
  if(b.w<0.) {
    edge=max(edge,length(vec2(outerPt.x,max(0.,outerPt.y-rail)/.75))-b.y);
    edge=max(edge,length(vec2(innerPt.x,max(0.,innerPt.y-rail)/.75))-b.y);
  }
  float bar=min(sashBar(outerPt,b.y,b.z,rail),sashBar(outerPt-gap,b.y,b.z,rail));
  float blur=.009+.005*reach;
  float transmission=1.;
  if(id>0 && outerPt.y<rail) {
    int state=curtainState(id);
    if(state==2) transmission=.04;
    if(state==1) transmission=1.-.84*smoothstep(-blur,blur,outerPt.y-mix(b.z,rail,.4));
  }
  return transmission*(1.-smoothstep(-blur,blur,edge))*
    mix(.18,1.,smoothstep(-blur,blur,bar))*(1.-smoothstep(10.,16.,reach));
}
float windowRay(vec3 pos,float h,bool upper,vec3 N) {
  if(beam.b<.0001 || sun.y<.004 || sunBand.w<.001 || dot(N,sun)<=0.) return 0.;
  vec2 P=vec2(-11.-pos.z,pos.x),D=vec2(-sun.z,sun.x);
  float thick=upper?.76:.89,limit=min(16.,(4.9-h)/sun.y),mask=0.,run=0.;
  ${tests}
  if(mask<=0.) return 0.;
  // The red channel is exp(-3.4 * distance to masonry). Step to
  // the next possible obstruction, stopping just inside the reveal.
  vec2 origin=P+vec2(15.,64.+(upper?128.:0.));
  float t=.15;
  for(int i=0;i<18 && t<run-.10;i++) {
    float wall=textureLod(wash,(origin+t*D)/vec2(146.285714,256.),0.).r;
    mask*=1.-smoothstep(.72,.97,wall);
    if(mask<.005) return 0.;
    t+=max(.105,-.28*log(max(wall,.009)));
  }
  return mask*smoothstep(.004,.09,sun.y)*max(0.,dot(N,sun));
}
`;
}
