// Metres from the spring. The five light sources and the glass cups share
// these positions. The datum is checked against the path elevation.
export const datum=6.942334;
export const votives=[-1,1].flatMap(s=>Array.from({length:s<0?3:2},(_,i)=>
  [s*(.843+.116*i),1.328,1.724-.041*(i%2)]));
export const rock=168, flame=169;
export const kneeler={x:-27.89,z:259.78,w:.86,d:.78};
export function atKneeler(x,z){
  const k=kneeler;
  return Math.abs(x-k.x)<k.w/2+.22 && Math.abs(z-k.z)<k.d/2+.22;
}

// A finite source softens the falloff immediately next to the wick.
// The indirect term represents light scattered back by the pale vault.
export const votiveLight=`
  if(d<54. && abs(pos.x+27.)<3.1 && abs(pos.z-256.72)<2.6){
    vec3 localShrine=pos-vec3(-27.,${datum},255.);
    if(localShrine.z>1.08 && localShrine.y<4.25){
      vec3 lamp[5]=vec3[5](${votives.map(([x,y,z])=>'vec3('+x.toFixed(3)+','+(y+.154).toFixed(3)+','+z.toFixed(3)+')').join(',')});
      float lightSum=0.;
      for(int i=0;i<5;i++){
        vec3 ray=lamp[i]-localShrine;
        float r2=dot(ray,ray);
        float pulse=1.+.046*sin(5.1*clock+float(i)*1.9)+.022*sin(12.7*clock+float(i)*4.3);
        float incidence=max(0.,dot(N,ray)*inversesqrt(r2+.0001));
        // The shelf shades the masonry underneath it. The spring catches
        // a weak amber reflection on the exposed water.
        float clear=smoothstep(1.22,1.44,localShrine.y)+.18*smoothstep(1.86,2.22,localShrine.z);
        lightSum+=pulse*(.29+.77*incidence)*min(1.,clear)/(.24+r2);
      }
      float edge=(1.-smoothstep(1.55,2.9,abs(localShrine.x)))*
        (1.-smoothstep(2.09,3.85,localShrine.z))*(1.-smoothstep(3.3,4.2,localShrine.y));
      float power=mix(.052,.74,dusk)*edge*(1.-smoothstep(32.,54.,d));
      lit+=base*vec3(1.,.604,.274)*power*lightSum/(1.+.52*lightSum);
      if(type==${flame}.) lit+=vec3(1.,.72,.31)*(.96+.047*sin(clock*9.+pos.x*28.));
    }
  }
`;

// Oblique bedding planes continue around corners. Break the faces with
// iron staining, calcite seams, damp fissures and patches of moss.
export const cragFinish=`
  }else if(type==${rock}.){
    vec3 q=pos-vec3(-27.,${datum},255.);
    vec2 st=vec2(q.x+.71*q.z,q.y+.18*q.x-.32*q.z);
    vec2 across=vec2(q.z-.48*q.x,q.y+.29*q.z+.32*q.x);
    float swell=.53*noise(st*1.68)+.47*noise(across*2.34);
    float chips=.49*noise(st*8.4+swell*1.7)+.51*noise(across*7.4+swell);
    float flecks=.5*(noise(st*32.+chips*1.8)+noise(across*38.+chips));
    float bed=q.y+.14*q.x-.11*q.z+.48*swell+.087*chips+.22*noise(across*1.13);
    float seam=abs(fract(bed*2.65)-.5);
    float footprint=max(length(dFdx(q)),length(dFdy(q)));
    float nearby=1.-smoothstep(.017,.115,footprint);
    float split=(1.-smoothstep(.008,.043+footprint,seam))*nearby*smoothstep(.34,.67,chips+.24*(swell-.5));
    float streak=noise(vec2(6.9*st.x+.52*chips,st.y*.94));
    float damp=clamp(.26*wetness+.54*(1.-smoothstep(.17,1.42,q.y))+.47*smoothstep(.59,.86,streak),0.,1.);
    float moss=smoothstep(.435,.68,.39*swell+.29*chips+.23*flecks+.26*N.y+.21*damp);
    base=mix(base,vec3(.54,.505,.433),.38);
    base+=.185*(swell-.5)+.196*(chips-.5)+.128*(flecks-.5)-.087*split;
    base+=vec3(.117,.052,.005)*(streak-.5);
    if(craftLevel>0 && nearby>0.){
      float pit=.5*(noise(st*105.+chips)+noise(across*93.+chips));
      base+=nearby*(.089*(pit-.5)-.126*smoothstep(.73,.945,pit)+.042*exp(-47.*abs(seam-.081))*smoothstep(.42,.7,swell));
      if(craftLevel>1) base+=.095*(noise(st*281.)-.5)*(1.-smoothstep(.001,.005,footprint));
    }
    base=mix(base,vec3(.179,.24,.097)+.117*chips+.076*flecks,.91*moss);
    base*=1.-.29*damp;
    base=mix(base,vec3(.812,.849,.878),smoothstep(.48,.87,snow+.41*(chips-.5))*smoothstep(.2,.81,N.y));
`;
