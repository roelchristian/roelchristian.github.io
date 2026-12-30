// Compile the survey into one balanced nearest-bay lookup per facade.
// A ray tests planes, never a loop over all the windows in the palace.
const num=x=>x.toFixed(4);
function nearest(row) {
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
    const short=side==='N' && s===28 && e>22;
    const head=plan.upper?(short?4.24:4.76):s===0?4.32:4.05;
    const sill=plan.outerDoors.includes(w)?(side==='W'?3.26:head-.59):
      plan.upper?(short?2.56:1.11):1.21;
    planes.get(key).rows[+!!plan.upper].push([lateral?e:s,width/2,sill,head]);
  }
  let tests='';
  for(const {side,lateral,depth,rows} of planes.values()) {
    const axis=lateral?'y':'x',cross=lateral?'x':'y',sign='ES'.includes(side)?1:-1;
    const [low,high]=rows.map(row=>nearest(row.sort((a,b)=>a[0]-b[0])));
    tests+=`
    if(D.${axis}*${num(sign)}>.09) {
      float reach=(${num(depth)}-P.${axis})/D.${axis};
      if(reach>0. && reach<limit) {
        float u=P.${cross}+D.${cross}*reach;
        vec4 bay=upper?${high}:${low};
        if(abs(u-bay.x)<bay.y+.24) {
          float cut=thick/abs(D.${axis});
          float pass=casement(bay,u,h+reach*sun.y,vec2(D.${cross},sun.y)*cut,reach,
            ${side==='W' && depth===-12?'abs(bay.x)<10. && bay.z<2.':'false'});
          if(pass>0. && reach>cut-.08) { mask=pass; limit=reach; run=reach-cut; }
        }
      }
    }`;
  }
  return `
uniform vec3 sun;
uniform vec4 sunBand;
float casement(vec4 b,float u,float y,vec2 shift,float reach,bool arch) {
  float x=u-b.x, dx=abs(x-shift.x), h=y-shift.y;
  float rail=b.w-(arch?.75*b.y:.63);
  float edge=max(max(abs(x)-b.y,dx-b.y+.06),max(b.z-h,y-b.w));
  if(arch) edge=max(edge,length(vec2(x,max(0.,y-rail)/.75))-b.y);
  float bar=min(dx-.041,abs(h-rail)-.035);
  if(h<rail && rail>b.z) {
    float pitch=(rail-b.z)/3.;
    bar=min(bar,min(abs(dx-.5*b.y),abs(mod(h-b.z+.5*pitch,pitch)-.5*pitch))-.017);
  }
  float blur=.009+.005*reach;
  return (1.-smoothstep(-blur,blur,edge))*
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
  vec2 origin=P+vec2(15.,44.8+(upper?89.6:0.));
  float t=.15;
  for(int i=0;i<18 && t<run-.10;i++) {
    float wall=textureLod(wash,(origin+t*D)/vec2(102.4,179.2),0.).r;
    mask*=1.-smoothstep(.72,.97,wall);
    if(mask<.005) return 0.;
    t+=max(.105,-.28*log(max(wall,.009)));
  }
  return mask*smoothstep(.004,.09,sun.y)*max(0.,dot(N,sun));
}
`;
}
