import {hillProfiles,valleyRange,skylineHeight,mountainWeight} from './outerHills.js';

// An interpreted Sambor–Drohobycz prospect. The cadastral location of
// Sarnów is unspecified. Bearings follow the walk (east 0°, south 90°,
// west 180°). Heights are metres above ordinary water level, 348 m.
// Stagger the spurs and saddles. The upper Beskids only show through
// breaks in the nearer divides, especially above the southern meadows.
export const prospect={yaw:100*Math.PI/180,pitch:.014};
const belts=[
  [5510,[78,98,135,120,166,122,163,113,115,174,96,128,97,60,104,63,92,71,60,87,76,116,74,93]],
  [9470,[145,172,157,247,212,280,225,258,288,206,263,140,165,123,100,97,70,93,64,104,79,124,98,138]],
  [16500,[114,134,229,330,392,527,344,458,462,343,461,334,263,148,89,72,65,108,74,66,52,70,53,81]],
  [28800,[62,100,273,480,708,851,698,821,614,783,757,568,451,223,147,68,34,64,56,60,63,48,72,52]]
];
// Angular position, left and right flanks (degrees), local rise (m).
// A wooded spur to the east and a pass give way to two higher shoulders.
const spurs=[
  [[70,6,3,-31],[82,3,6,36],[93.1,3.7,2.7,38],[96.8,1.8,2.2,-14],[126,4,7,-43]],
  [[67,9,4,33],[78,3,6,-50],[99.9,3.8,5.4,57],[96.2,2.3,1.8,-21],[119,6,3,-83],[137,6,9,56]],
  [[73,4,8,-48],[83,6,4,-62],[96.7,3.1,2.4,77],[100.2,2.6,2.8,-45],[114,3,7,-75],[144,9,4,-63]],
  [[80,4,3,-63],[87,3,4,42],[97.1,3.8,2.1,-92],[100.1,2.6,4,-23],[102.3,1.5,2.1,-42],[129,7,3,-81]]
];
const tau=2*Math.PI,steps=4096;
const clamp=x=>Math.max(0,Math.min(1,x));
function noise(i,k) {
  let n=Math.imul(i+1,139121)+Math.imul(k+177,15212171);
  n=Math.imul(n^(n>>>15),0x45d9f3b);
  return ((n^(n>>>16))>>>0)/2147483648-1;
}
function roll(x,n,s,samples) {
  const f=x*n,i=Math.floor(f),u=f-i;
  const a=samples?samples[i%n]:noise(i%n,s);
  const b=samples?samples[(i+1)%n]:noise((i+1)%n,s);
  return a+(b-a)*u*u*(3-2*u);
}

export function ridgePoint(layer,turn) {
  const t=turn-Math.floor(turn),angle=t*tau;
  const [radius,heights]=belts[layer];
  // Approximate Paraszka from the Drohobycz market-square tie. Recede
  // into the longer divide before lifting its rounded summit to 1268.5 m.
  const delta=t*360-83.6;
  const divide=layer===3?clamp(1-(delta/11)**2)**2:0;
  const summit=divide?clamp(1-(delta/(delta<0?3.1:2.4))**2)**2:0;
  const radiusHere=radius*(1+.052*roll(t,13,layer+27)+.025*roll(t,35,layer+8));
  const natural=radiusHere+(35900-radiusHere)*divide;
  const range=valleyRange(angle,natural,Math.min(6,2*layer+1));
  const shoulder=roll(t,heights.length,0,heights);
  const relief=roll(t,57,layer)*.091+roll(t,132,layer+9)*.041+
    roll(t,331,layer+12)*.018+roll(t,825,layer+18)*.007;
  // The sampled skyline already includes woodland. Vary the residual
  // height by stand, retaining the low saddles. Wind-exposed crests
  // carry less timber than the folds below them.
  const fold=roll(t,193,layer+94);
  const sheltered=clamp(.53+.38*fold-2.2*relief);
  const high=clamp((shoulder-490)/380);
  const crowns=3.1*roll(t,1981,layer+71)+1.45*roll(t,steps,layer+88);
  const canopy=(1-.52*high)*((.8+.64*sheltered)*crowns+
    6*(sheltered-.5)+3*roll(t,481,layer+42));
  // Shorter transverse spurs overlap the long NW–SE divides. Different
  // widths and phases keep their saddles from lining up in the eyepiece.
  const spur=roll(t,73,layer+301)*.093+roll(t,174,layer+457)*.044+
    roll(t,393,layer+104)*.019+roll(t,792,layer+52)*.008;
  let accent=0;
  for(const [centre,left,right,rise] of spurs[layer]) {
    const delta=t*360-centre,u=Math.abs(delta)/(delta<0?left:right);
    if(u<1) accent+=rise*(1-u*u)*(1-u*u);
  }
  const back=accent+shoulder+canopy+(1-.1*layer)*(
    Math.min(540,shoulder+51)*relief+Math.min(shoulder+18,range*.037)*spur);
  const height=back+(920.5-back)*summit;
  const y=skylineHeight(layer,t,range,height,70*relief+38*spur+canopy);
  return [range*Math.sin(angle),y,-range*Math.cos(angle)];
}

// Estimate the snow edge above the lake before the optical drop. The
// valley's ten-hour soil history damps short frosts. Old banks linger
// through the thaw, while the first dry autumn frosts leave bare woods.
export function mountainWeather(weather) {
  const {day=180,mean=14,groundTemp=mean,cover=weather.cycle?.[3]??0,sky:[cloud,rain,flakes,haze]}=weather;
  const thaw=clamp((day-45)/33)*clamp((144-day)/34);
  const firstFrost=clamp((day-245)/45)*clamp((351-day)/32);
  const pack=clamp(3*cover+2*flakes);
  const thermal=(.72*groundTemp+.28*mean-1.35*thaw-1.3*flakes)/.0063;
  const line=Math.max(thermal+190*firstFrost*(1-pack),185+180*firstFrost-435*pack);
  const wet=rain+flakes;
  const base=1080-530*cloud-390*wet-210*haze;
  const scud=clamp((cloud-.19)*1.32+.48*wet+.24*haze);
  const valley=clamp(.47*(weather.mist??0)+1.17*haze+.57*wet+.19*cloud);
  return [line,base,scud,valley];
}

// Integrate the actual breeze once per rendered frame. Changes of wind
// veer the banks gradually, without rotating the entire sky or resetting
// their position at the wind oscillator's wrap or on a change of date.
export function mountainDrift() {
  const offset=new Float32Array(2);
  let last;
  return (seconds,breeze)=>{
    const dt=Math.min(.5,Math.max(0,seconds-(last??seconds)));
    last=seconds;
    for(let i=0;i<2;i++) offset[i]+=dt*breeze[i]*22*breeze[2];
    return offset;
  };
}

// Clear ridges remain visible above a valley inversion. Rain and heat
// haze reach much higher. A telescope magnifies the same air column.
export function ridgeVisibility(y,{sky:[cloud,rain,snow,haze],heat=0,fog=0,
  mean=0,temp=mean,mist=0,wet=0}) {
  const high=clamp((y-18)/114);
  // A warm afternoon can hide the last divide under a clear sky. Wet
  // ground after a passing front is a short-lived proxy for washed air.
  // Never lift actual fog, precipitation or the low lake inversion.
  const washed=clamp(2*wet)*clamp(1-5*(rain+snow))*clamp(1-.8*cloud);
  const summer=clamp((mean-7)/11);
  const dust=summer*(.045+.145*clamp((temp-12)/12))*(1-.93*washed);
  const bank=Math.min(haze,.43*mist);
  const veil=clamp(fog+.70*haze-.39*high*bank+.13*mist*(1-high)+
    1.65*Math.max(0,haze-.65)+.44*rain+.57*snow+
    .16*heat+.18*Math.max(0,cloud-.36)+dust);
  return [.61,.49,.36,.235].map((alpha,i)=>{
    const v=clamp(1-veil*(1.02+i*.49));
    return alpha*(.58+.42*high)*v*v*(3-2*v);
  });
}

// Negative IDs are the wooded slopes between the four mountain profiles.
// Fade the intervening slopes with their neighbours in both renderers.
function hillVisibility([first,second,third]) {
  return [first*1.19,(first+second)*.5,(second+third)*.5];
}
const nearToFar=[-3,0,-2,1,-1,2,3];
const profile=j=>j<0?hillProfiles()[j+3]:ranges()[j];

// The more distant strips exceed the 6 km clipping plane. Project real
// world positions for parallax, painting only pixels at sky depth, from
// far to near. No change to depth precision at doors or in the eyepiece.
export const ridgeVertex=`
layout(location=0) in vec4 crest;
layout(location=1) in vec3 slope;
out float mountainShare;
uniform vec4 visibility;
uniform vec3 hillVisibility;
out vec3 site;
out vec4 face;
void main(){
  vec3 v=crest.xyz-eye;
  float z=dot(v,forwardDir);
  gl_Position=vec4(vec2(dot(v,rightDir),dot(v,upDir))*lens,z,z);
  site=crest.xyz;
  int j=int(crest.w);
  float strength=j<0?hillVisibility[j+3]:visibility[j];
  face=vec4(slope.xy,crest.w,strength);
  mountainShare=slope.z;
}`;
export const ridgeFragment=`
uniform vec4 mountain;
uniform vec2 travel;
in vec3 site;
in vec4 face;
in float mountainShare;
out vec4 color;
void main(){
  float fall=face.x,layer=face.z;
  float footprint=(length(fwidth(site.xz))+6.*fwidth(face.x))*.009;
  // Keep scud on the mountain front. Over open country the sky already
  // supplies the clouds, so no translucent wall should rise from a field.
  if(fall<0. && (mountainShare<=0. || mountain.z+mountain.w<=.045)) discard;
  vec2 radial=normalize(site.xz);
  vec2 side=vec2(-radial.y,radial.x);
  float fold=face.y;
  // Negative indices mark the three lower, wooded divides. In depth
  // order these alternate with the existing Carpathian profiles.
  bool wooded=layer<0.;
  float depth=wooded?layer+3.:layer+.5;
  vec2 p=site.xz+side*fall*(fold*.65-.34);
  // Lay the texture over a receding flank. The old projection onto
  // one fixed axis collapsed the grain at two bearings. Keep the long
  // gullies running downhill, with shorter stands across their sides.
  vec2 flank=site.xz+side*fall*(.22*fold-.12)-radial*fall*(wooded?1.65:1.38);
  float rock=noise(flank*.003)-.5;
  vec2 drainage=flank+side*(rock*81.)+radial*fall*.38;
  float gully=noise(drainage*.012)-.5;
  float wood=(noise((flank+side*gully*15.)*.085)-.5)*(1.-.22*depth);
  // Break up long slopes with shelves that follow the local contours.
  float shelf=noise(flank*.006+radial*site.y*.021+.62*gully)-.5;
  float ravine=smoothstep(.18,.44,-gully-.32*rock-.31*shelf);
  float aspect=fold+.76*gully+.34*rock+.44*shelf;
  float basin=smoothstep(0.,90.+depth*70.,fall);
  vec3 N=normalize(vec3(-radial.x+side.x*aspect,.53+rock*.29,-radial.y+side.y*aspect));
  float day=smoothstep(-.14,.14,solar.y);
  float light=max(0.,dot(N,sun));
  vec3 trees=mix(vec3(.145,.237,.19),vec3(.205,.284,.346),clamp((depth-.5)*.55,0.,1.));
  trees+=vec3(.081,.023,-.031)*cycle.z*(1.-depth*.24);
  float altitude=site.y+dot(site.xz,site.xz)/12742000.;
  float bank=altitude-mountain.x+155.*rock+45.*gully+88.*ravine+74.*wood+58.*(1.-light)-35.;
  // Dark firs break through snow even high on the divide. Drifts
  // persist down shaded incisions and on open shelves after the thaw.
  float opening=smoothstep(.04,.32,shelf+.38*rock+.46*wood);
  float snow=smoothstep(-105.,110.,bank+48.*opening)
    *(.24+.39*opening+.24*ravine+.07*smoothstep(400.,800.,altitude));
  if(wooded) {
    // Gaps amongst the firs and deciduous stands follow the valley's
    // accumulation and thaw, with less snow showing through dense woods.
    float grove=smoothstep(-.32,.28,gully+.42*rock+.27*wood);
    trees+=vec3(.043,.055,.007)*cycle.y*grove;
    trees+=vec3(.09,.028,.015)*(1.-cycle.x)*grove;
    snow=cycle.w*(.18+.37*grove);
  }
  // Hay clearings stop short of the skyline and the shaded stream
  // beds. Their warm cut grass shows between darker evergreen tongues.
  float clearing=smoothstep(.24,.41,rock+.31*gully+.14*wood+.35*shelf)
    *smoothstep(9.,36.,fall)*(1.-smoothstep(170.,350.,altitude));
  float hay=smoothstep(160.,211.,ordinal);
  vec3 meadow=mix(vec3(.34,.31,.21),vec3(.38,.49,.22)+hay*vec3(.14,-.035,.012),cycle.x);
  trees=mix(trees,meadow,.78*clearing);
  snow=mix(snow,cycle.w*.93,clearing);
  trees=mix(trees,vec3(.91,.946,.97),snow*.96);
  vec3 ridge=trees*(ambientTint*(.85+.26*rock+.12*wood)+beam*light*.56);
  ridge+=ambientTint*(.15*rock+.12*gully+.086*wood+.115*shelf)*(1.-depth*.16);
  ridge*=1.-.22*ravine*(1.-snow);
  if(mountainShare<1.) {
    // Broad arable strips on a shallow slope. The same winding drainage
    // trace carries alders and occasional clusters of orchard roofs.
    vec2 plain=p-radial*fall*6.;
    vec2 field=vec2(dot(plain,vec2(.86,.51)),dot(plain,vec2(-.51,.86)));
    float course=noise(plain*.0013)-.5+.21*rock;
    vec2 parcel=field*vec2(.009,.0025)+vec2(.68*course,.23*rock);
    // The noise texels are centred on half-integers. Flatten each
    // holding towards its centre and leave a narrow grassy baulk on
    // occasional long boundaries. Average these away in the wide view.
    float resolved=1.-smoothstep(.045,.24,footprint);
    float edge=abs(fract(parcel.x+.5)-.5);
    float baulk=(1.-smoothstep(.012,.043+footprint,edge))*resolved;
    float plot=noise(parcel+(.10+.052*resolved)*sin(6.283185*parcel));
    float cereal=smoothstep(.39,.65,plot);
    float ripe=smoothstep(155.,194.,ordinal-17.*plot);
    float ploughed=smoothstep(263.,287.,ordinal-17.*plot);
    vec3 grass=vec3(.36,.466,.25)+cycle.y*vec3(.071,.089,.006);
    vec3 grainField=mix(vec3(.355,.45,.215),vec3(.692,.566,.302),ripe);
    vec3 farm=mix(grass,grainField,cereal)+.107*rock+.092*(plot-.5);
    farm=mix(vec3(.39,.323,.231),farm,cycle.x*(1.-ploughed*cereal));
    float belt=1.-smoothstep(.023,.084,abs(course+.044*gully));
    float stand=max(belt,smoothstep(.092,.32,rock+.33*gully+.12*wood));
    vec3 leaves=vec3(.156,.255,.19)+cycle.z*vec3(.157,.051,-.033)
      +(1.-cycle.x)*vec3(.09,-.013,-.002)+.08*wood;
    farm=mix(farm,leaves,baulk*smoothstep(-.23,.16,gully)*.46);
    farm=mix(farm,leaves,stand);
    float roofs=smoothstep(.17,.39,gully)*smoothstep(.12,.29,wood)
      *(1.-smoothstep(.026,.095,abs(course-.11)));
    farm=mix(farm,vec3(.61,.45,.348),roofs);
    farm=mix(farm,vec3(.903,.927,.95),cycle.w*(.91-.53*stand));
    // A gently undulating field receives sunlight from above, even
    // when the viewer is looking straight into the morning sun.
    float sunlit=max(0.,sun.y+.24*rock*dot(sun.xz,radial));
    ridge=mix(farm*(ambientTint*(.94+.16*rock)+beam*sunlit*.67),ridge,mountainShare);
  }
  ridge=mix(ridge,vec3(.032,.042,.066),.44*(1.-day));
  float haze=.26*basin+.16*smoothstep(0.,230.,fall);
  // The remote valley floor disappears into the same air as the edge
  // of the modelled woods. Do not leave a hard cut at the last tree.
  vec3 ray=normalize(site-eye);
  vec3 air=mix(horizonColour(ray),vec3(.855,.867,.842),smoothstep(.02,.35,solar.y));
  air=mix(air,vec3(.56,.61,.66)*ambientTint,front.x*.65);
  // Atmospheric perspective lightens a slope without letting the next
  // crest show through it. Blend into the live sky only as it vanishes.
  float cover=smoothstep(.0,.22,face.w);
  air=weatherAir(air,ray,6000.);
  vec3 mist=mix(air,horizonColour(ray),.15*(1.-smoothstep(.04,.48,front.w+front.y+front.z)));
  float contrast=min(1.,face.w*(wooded?.94:1.06))*(1.-haze*.68);
  float distanceToHill=length(site-eye);
  float farAir=smoothstep(6900.,35500.,distanceToHill)*mountainShare;
  mist+=vec3(-.049,-.016,.021)*farAir*day;
  contrast*=1.-.16*farAir;
  contrast*=mix(1.14-.84*smoothstep(3500.,32000.,distanceToHill),1.,mountainShare);
  ridge=mix(mist,ridge,contrast);
  air=valleyAir(air,3200.);
  // Pool haze by *height* and descent from the local crest. A fixed
  // depression angle erased every saddle at the same row of pixels
  // from the Belweder. Only the nearest foot meets the modelled woods.
  float floorLevel=mix(88.,19.,smoothstep(0.,1.,depth))+52.*rock+24.*gully;
  float low=smoothstep(3.,89.,fall)*(1.-smoothstep(floorLevel-66.,floorLevel+43.,altitude));
  // The road descends below lake level. Keep the lower flanks visible
  // through clear air there, while allowing a wet inversion to fill them.
  float clear=1.-smoothstep(.04,.65,front.w+front.y+front.z+fogDensity*6.+front.x*.44);
  low*=1.-.64*clear;
  air+=ambientTint*(.052*rock+.024*gully+.018*wood);
  // Two moving layers. A low ribbon collects in the gaps. Broken
  // clouds higher up can hide a summit or pass clear above its crest.
  // World-space coordinates keep both fixed when turning or zooming.
  float veil=0.;
  if(mountain.z+mountain.w>.045) {
    vec2 axis=vec2(.31,.95);
    float cap=0.,billow=.5,wisp=0.;
    if(!wooded && mountainShare>0.) {
      vec2 uv=vec2(dot(site.xz-travel,axis),altitude);
      vec2 flow=vec2(dot(site.xz-travel,vec2(.93,.37)),altitude);
      float eddy=noise(flow*vec2(.0019,.004));
      float body=noise(uv*vec2(.0023,.005)+.61*eddy);
      wisp=noise(uv*vec2(.009,.022)+flow*.002);
      billow=.44*eddy+.38*body+.18*wisp;
      float cloudBand=1.-smoothstep(75.,330.,abs(altitude-mountain.y+320.*(eddy-.5)));
      cap=smoothstep(.79-.51*mountain.z,.94-.36*mountain.z,billow)*cloudBand*mountainShare;
    }
    vec2 pool=vec2(dot(site.xz-.32*travel,axis),altitude);
    float curl=noise(pool*vec2(.004,.015)+.6*noise((site.xz-.32*travel)*.0025));
    float mistBand=1.-smoothstep(20.,175.,abs(altitude-85.-160.*mountain.w+95.*(curl-.5)));
    veil=clamp(cap*mountain.z*1.35+mistBand*mountain.w*smoothstep(.22,.69,curl)*1.2,0.,.96);
    air=mix(air,mist,.64*veil);
    mist+=ambientTint*(.19*(billow-.5)+.058*wisp);
  }
  float opacity=fall<0.?cover*mountainShare*veil*(1.-smoothstep(50.,380.,-fall)):cover;
  vec3 faceColour=mix(mix(ridge,air,low),mist,veil);
  color=vec4(fall<0.?mist:faceColour,opacity);
}`;

let profiles;
function ranges() {
  if(profiles) return profiles;
  profiles=belts.map((_,j)=>{
    const row=new Float32Array(4*(steps+1));
    for(let i=0;i<=steps;i++) row.set(ridgePoint(j,i/steps),4*i);
    for(let i=0;i<=steps;i++) {
      const k=4*i,a=4*((i+steps-5)%steps),b=4*((i+5)%steps);
      const grade=(row[a+1]-row[b+1])/Math.hypot(row[a]-row[b],row[a+2]-row[b+2]);
      row[k+3]=Math.max(-.85,Math.min(.85,grade*2.3));
    }
    return row;
  });
  return profiles;
}

export function ridgeRenderer(gl,program,commands) {
  // Two duplicate vertices between strips keep all seven in one draw.
  const vertices=nearToFar.reduce((n,j)=>n+profile(j).length/2+2,-2);
  const vao=gl.createVertexArray(),data=new Float32Array(vertices*7);
  const starts=[];
  let count=0;
  for(let i=nearToFar.length-1;i>=0;i--) {
    const j=nearToFar[i],row=profile(j),top=j<0?0:-380,last=row.length-4;
    // Compute the blend once per station, in estate coordinates. Both
    // ends of a column must agree even when seen from the station road.
    const share=k=>mountainWeight(j,k/last*tau);
    const vertex=(k,fall,weight)=>{
      data[count++]=row[k];data[count++]=row[k+1]-fall;data[count++]=row[k+2];
      data[count++]=j;data[count++]=fall;data[count++]=row[k+3];data[count++]=weight;
    };
    if(count) vertex(0,top*share(0),share(0));
    starts[i]=count/7;
    for(let k=0;k<row.length;k+=4) {
      const weight=share(k);
      // Only the high ranges need triangles for summit cloud above them.
      vertex(k,top*weight,weight);
      vertex(k,row[k+1]+220,weight);
    }
    if(i) vertex(last,row[last+1]+220,share(last));
  }
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(let i=0;i<2;i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,i?3:4,gl.FLOAT,false,28,i*16);
  }
  gl.bindVertexArray(null);
  return (set,visibility,conditions,offset)=>{
    if(visibility[0]<.005) return;
    set(program);
    gl.uniform4fv(program.u.visibility,visibility);
    // Skip the hidden prefix of the far-to-near strip on hazy days.
    const hills=hillVisibility(visibility);
    let i=nearToFar.length-1;
    for(;i>0;i--) {
      const j=nearToFar[i];
      if((j<0?hills[j+3]:visibility[j])>=.005) break;
    }
    gl.uniform3fv(program.u.hillVisibility,hills);
    gl.uniform4fv(program.u.mountain,conditions);
    gl.uniform2fv(program.u.travel,offset);
    gl.bindVertexArray(vao);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    commands.drawArrays(gl.TRIANGLE_STRIP,starts[i],count/7-starts[i]);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  };
}

// Reuse the same crests and ordinary depth buffer in the CPU fallback.
// Reserve the finest sampling for the much narrower telescope view.
export function softwareRidges(camera,weather,sky,project,p,buffer,rgb,tanHalfWidth,contrast) {
  const visibility=ridgeVisibility(camera.y,weather);
  if(visibility[0]<.005) return;
  const hills=hillVisibility(visibility);
  const {ambient,sun,beam}=sky;
  const {x,z,yaw}=camera,s=Math.sin(yaw),c=Math.cos(yaw);
  for(const j of nearToFar) {
    const a=j<0?hills[j+3]:visibility[j];
    if(a<.005) continue;
    if(contrast) contrast[j+3]=a;
    const row=profile(j),stride=camera.scope?4:j<0?8:16;
    const depth=j<0?j+3:j+.5;
    const base=[40+3*depth,66+2*depth,52+11*depth];
    const dark=base.map((v,l)=>ambient[l]*([198,211,217][l]*(1-a)+a*v));
    const light=base.map((v,l)=>.39*a*v*beam[l]);
    for(let k=stride;k<row.length;k+=stride) {
      const i=k-stride,X=row[k],Z=row[k+2];
      const forward=(X-x)*s-(Z-z)*c;
      if(forward<0 || Math.abs((X-x)*c+(Z-z)*s)>forward*tanHalfWidth+300) continue;
      const r=Math.hypot(X,Z),f=row[k+3];
      const lit=Math.max(0,(-X/r-f*Z/r)*sun[0]+.52*sun[1]+(-Z/r+f*X/r)*sun[2]);
      // Alpha 244–250 marks the seven divides. Reserve 252 for the fountain.
      const colour=rgb(dark[0]+light[0]*lit,dark[1]+light[1]*lit,dark[2]+light[2]*lit) & ((247-j)<<24|0xffffff);
      project(0,row[i],row[i+1],row[i+2]);
      project(3,X,row[k+1],Z);
      project(6,X,-220,Z);
      buffer.draw(p,colour);
      project(3,row[i],-220,row[i+2]);
      buffer.draw(p,colour);
    }
  }
}
