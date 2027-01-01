// Metres south and west from the garden front. The summit is 580 m
// above sea level, 232 m above the ordinary surface of the Great Lake.
export const BELWEDER={x:770,z:-287,y:232,yaw:Math.atan2(-770,-287)};

// Round the survey stations in all three dimensions, leaving both ends
// fixed. Last coordinate is the formation level, not a height above grass.
function bends(line) {
  for(let i=0;i<3;i++) {
    const next=[line[0]];
    for(let j=1;j<line.length;j++) {
      const a=line[j-1],b=line[j];
      for(const t of [.25,.75]) next.push(a.map((v,k)=>v+(b[k]-v)*t));
    }
    next.push(line.at(-1));
    line=next;
  }
  return line;
}
const ride=bends([
  [304.54545,-157.27273,28.6],[357,-121,28],[413,-119,30.8],[478,-49,36],[544,-46,42],
  [605,19,49],[678,12,54],[759,62,57],[866,40,60],[941,-2,65.3],[939,-64,71.3],[891,-92,77.1],
  [805,-56,81],[710,-95,85],[667,-104,87],[603,-171,91],[621,-229,96.6],
  [677,-212,101],[739,-171,104.7],[822,-167,108.8],[885,-224,115.5],[874,-298,123],
  [818,-305,128],[786,-293,132],[776,-289.25,132]
]);
// Distribute the additional rise by distance along the rounded ride.
// Keep the approach and the shared level summit turn at their old stations.
const top=ride.length-9;
let length=0;
for(let i=29;i<=top;i++) {
  const [x,z]=ride[i-1];
  length+=Math.hypot(ride[i][0]-x,ride[i][1]-z);
  ride[i][2]=length;
}
for(let i=29;i<ride.length;i++) {
  const t=i>=top?1:ride[i][2]/length;
  ride[i][2]=ride[28][2]+(BELWEDER.y-ride[28][2])*(t-.022*Math.sin(2*Math.PI*t));
}
// Take the old stair path across the face in traverses. Keep clear of
// the shelter above the woodland fork and come in behind the terrace.
const walk=incline([394.73684,-251.62679,34.65],[
  [424,-250],[457,-274],[481,-312],[494,-318],[504,-297],
  [510,-254],[533,-249],[552,-290],[562,-360],[587,-373],
  [601,-332],[594,-276],[609,-259],[633,-277],[652,-344],
  [674,-364],[699,-354],[709,-323],[730,-308],[747,-340],
  [773,-343],[787,-322],[781,-306]
],ride[top]);
export const bridleway=ride.map(([x,z])=>[x,z]);
export const hillFootpath=walk.map(([x,z])=>[x,z]);

// Perpendicular crossing of the wall between (337,64) and (328,13).
const cs=51/Math.hypot(51,9),sn=-9/Math.hypot(51,9);
export const bridgePoint=(t,w=0)=>[332.5+cs*t-sn*w,38.5+sn*t+cs*w];
export const bridgeFrame=(x,z)=>[(x-332.5)*cs+(z-38.5)*sn,(z-38.5)*cs-(x-332.5)*sn];
export const retreatCentres=[[376.8,18.4],[708,-40],[667.08,-232.79]];

// The entrance is a surveyed fork on the deer walk. Straight gravel verges
// hold the path square to the coping on both sides of the iron footbridge.
const approach=bends([
  [(888-565)/1.1,(953-892)/1.1,24],[303,46,24.5],
  [...bridgePoint(-12),25.2],[...bridgePoint(12),26],
  [363,25,26.8],[375,16,27.1],[387,7,27.5],
  [401,-10,28.2],[444,-21,31.8],[468,-29,34],ride[28]
]);

// Ease each bend in plan before setting grades so the returning branches
// of a hairpin cannot become steeper than its two tangent approaches.
function incline(a,stations,b) {
  const line=bends([a,...stations,b].map(([x,z])=>[x,z]));
  let metres=0;
  for(let i=0;i<line.length;i++) {
    const [x,z]=line[i];
    if(i) metres+=Math.hypot(x-line[i-1][0],z-line[i-1][1]);
    line[i].push(metres);
  }
  // Ease onto the first steps and into the level turning place.
  const stair=b===ride[top];
  for(const p of line) {
    const d=p[2];
    const run=stair?d-10*(1-Math.exp(-d/10))-13*Math.exp((d-metres)/15):d;
    p[2]=a[2]+(b[2]-a[2])*run/(stair?metres-23:metres);
  }
  return line;
}
// Return to the riding road at three intermediate forks. Its final few
// yards are shared, keeping the terrace and the castle approach intact.
const lower=incline(ride[28],[
  [490,-88],[489,-126],[490,-173],[484,-212],[505,-224],
  [526,-197],[536,-150],[575,-105],[621,-66],[665,-49],
  [684,-35],[722,-35],[771,-22],[831,-35],[859,-56]
],ride[96]);
const middle=incline(ride[96],[
  [806,-104],[748,-109],[723,-129],[674,-143],
  [644,-178],[647,-197]
],ride[132]);
const upper=incline(ride[132],[
  [640,-240],[655,-234.26],[677,-225.74],[694,-214],
  [726,-200],[779,-188],[823,-202],[852,-227],
  [856,-258],[841,-283],[818,-289]
],ride[184]);
const woodland=[...lower,...middle.slice(1),...upper.slice(1)];
export const southernPromenade=approach.map(([x,z])=>[x,z]);
export const woodlandWalk=woodland.map(([x,z])=>[x,z]);

// Keep cut and fill local. The same index supplies distances to both
// roads for the terrain mesh and the planting clearances.
const cells=new Map();
for(const line of [walk,ride,approach,woodland]) {
  for(let i=1;i<line.length;i++) {
    const [x,z,y]=line[i-1],[a,b,h]=line[i],dx=a-x,dz=b-z;
    const segment={x,z,y,dx,dz,dy:h-y,k:1/(dx*dx+dz*dz),kind:line===ride?1:line===walk?0:2};
    for(let u=Math.floor(Math.min(x,a)/32)-1;u<=Math.floor(Math.max(x,a)/32)+1;u++)
      for(let v=Math.floor(Math.min(z,b)/32)-1;v<=Math.floor(Math.max(z,b)/32)+1;v++) {
        const id=u*128+v;
        if(!cells.has(id)) cells.set(id,[]);
        cells.get(id).push(segment);
      }
  }
}
function nearby(x,z) {
  if(x<270 || x>990 || z< -410 || z>105) return;
  return cells.get(Math.floor(x/32)*128+Math.floor(z/32));
}
function nearest(cell,x,z,kind) {
  let segment,t,d=32*32;
  for(const s of cell) {
    if(kind!==undefined && kind!==s.kind) continue;
    const u=x-s.x,v=z-s.z,f=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)*s.k));
    const r=(u-s.dx*f)**2+(v-s.dz*f)**2;
    if(r<d) { d=r; t=f; segment=s; }
  }
  return segment && {d:Math.sqrt(d),y:segment.y+segment.dy*t};
}
// Minimum distance to paths and occupied ground within a 32 m planting buffer.
export function hillDistance(x,z) {
  const cell=nearby(x,z);
  if(!cell) return Infinity;
  let d=nearest(cell,x,z)?.d ?? Infinity;
  for(let i=0;i<retreatCentres.length;i++) {
    const [a,b]=retreatCentres[i];
    if(Math.abs(x-a)<12 && Math.abs(z-b)<12)
      d=Math.min(d,Math.max(0,Math.hypot(x-a,z-b)-(i===1?3:0)));
  }
  return d;
}
function ease(x) {
  return x<=0 ? 0 : x>=1 ? 1 : x*x*(3-2*x);
}
// A low-resolution surface carries the gradients across the intervening
// ground. Diffuse the surveyed levels once at load time, leaving only the
// narrow tread and its camber to be finished at terrain sampling time.
const originX=288,originZ=-552,step=6,cols=134,rows=123;
function hillside() {
  const n=cols*rows,weight=new Float32Array(n),sum=new Float32Array(n);
  for(const route of [ride,walk,woodland]) {
    for(let i=1;i<route.length;i++) {
      const [a,b,h]=route[i-1],[x,z,y]=route[i];
      const count=Math.ceil(Math.hypot(x-a,z-b)/2);
      for(let k=0;k<count;k++) {
        const t=k/count,u=(a+(x-a)*t-originX)/step,v=(b+(z-b)*t-originZ)/step;
        const centre=Math.round(u)+cols*Math.round(v);
        for(let dz=-2;dz<=2;dz++) for(let dx=-2;dx<=2;dx++) {
          const j=centre+dz*cols+dx;
          const w=Math.max(0,1-((Math.round(u)+dx-u)**2+(Math.round(v)+dz-v)**2)/6.25);
          sum[j]+=w*(h+(y-h)*t);
          weight[j]+=w;
        }
      }
    }
  }
  let field=new Float32Array(n),next=new Float32Array(n);
  for(let j=0;j<n;j++) {
    const x=originX+j%cols*step,z=originZ+Math.floor(j/cols)*step;
    const t=Math.min(1,Math.hypot((x-770)/425,(z+287)/(z< -287?305:470)));
    field[j]=next[j]=28+204*(1-t)*(1-t*t);
  }
  for(let pass=0;pass<320;pass++) {
    for(let j=cols+1;j<n-cols-1;j++) {
      if(j%cols===0 || j%cols===cols-1) continue;
      const mean=(field[j-1]+field[j+1]+field[j-cols]+field[j+cols])*.25;
      next[j]=(mean*2+sum[j])/(2+weight[j]);
    }
    [field,next]=[next,field];
  }
  return field;
}
const grades=hillside();
function shaped(x,z,h) {
  const u=(x-originX)/step,v=(z-originZ)/step,i=Math.floor(u),k=Math.floor(v);
  const w=ease(Math.min((u-17)/13,(cols-u-2)/18,(v-2)/14,(rows-v-2)/13));
  if(!w)return h;
  const j=i+cols*k,a=u-i,b=v-k;
  const y=(1-b)*((1-a)*grades[j]+a*grades[j+1])+b*((1-a)*grades[j+cols]+a*grades[j+cols+1]);
  // Fade out the path survey diagonally on the untracked eastern face.
  // The former rectangular boundary left a closed hollow at its corner.
  const east=ease((x-875)/158)*ease((-z-256)/126);
  return h+w*(1-east)*(y-h);
}
const retreatLevels=[27.11,...retreatCentres.slice(1).map(([x,z])=>nearest(nearby(x,z),x,z,2).y)];
const forwardX=Math.sin(BELWEDER.yaw),forwardZ=-Math.cos(BELWEDER.yaw);
export function hillHeight(x,z,base) {
  if(x<270 || x>1610 || z< -915 || z>442) return base;
  // A broad saddle runs south to the long fields, branching on either
  // side of the cart track. Leave the river valley and farmyards alone.
  const lobe=(a,b,r,w,slant)=>{
    const u=(x-a)/r,v=(z-b+slant*(x-a))/w;
    const q=Math.max(0,1-u*u-v*v);
    return q*q;
  };
  const shoulder=35*lobe(982,-241,620,438,-.09)
    +19*lobe(1080,-555,480,354,.18)+14*lobe(944,34,459,293,-.14);
  base+=shoulder;
  if(x>1210 || z< -590 || z>200) return foothills(x,z,spur(x,z,base));
  const dx=x-BELWEDER.x,dz=z-BELWEDER.z;
  const radius=Math.hypot(dx,dz),front=forwardX*dx+forwardZ*dz;
  const t=Math.hypot(dx/(dx<0?412:433),dz/(dz<0?300:466));
  let h=base;
  if(t<1) {
    h+=(BELWEDER.y-h)*(1-t)*(1-t*t);
    h+=7*ease(dx/100)*ease((-dz+160)/100)*(1-ease((t-.2)/.4));
    h+=7*ease((dx+99)/100)*ease(-dz/42)*(1-ease((-dz-44)/52))*(1-ease((dx-60)/139));
    h+=6*ease((x-490)/115)*(1-ease((x-618)/100))*ease((z+259)/69)*(1-ease((z+137)/90));

  }
  h=spur(x,z,shaped(x,z,h));
  h=foothills(x,z,h);
  const cell=nearby(x,z);
  if(cell) {
    const path=nearest(cell,x,z,2);
    const foot=nearest(cell,x,z,0);
    if(foot) h+=(foot.y-h)*(1-ease((foot.d-1)/7));
    const horse=nearest(cell,x,z,1);
    if(horse) h+=(horse.y-h)*(1-ease((horse.d-2)/(13+11*ease((radius-34)/50))));
    if(path) {
      // The stone ride keeps its crown. Narrow the blend at a crossing,
      // rather than pulling the higher footway down the full batter.
      const weight=horse?ease(horse.d/(.4+4*ease(path.d/2))):1;
      h+=(path.y-h)*(1-ease((path.d-1.45)/16))*weight;
      if(x>328 && x<342 && z>34 && z<43) {
        // Shallow gravel ramps meet the slightly raised deck.
        const [t,w]=bridgeFrame(x,z);
        const edge=Math.max(-1-t,t-5.5);
        h+=.072*ease(1+edge/.57)*(1-ease(edge/2.3))*(1-ease((Math.abs(w)-1.3)/.85));
      }
      for(let i=0;i<retreatCentres.length;i++) {
        const [a,b]=retreatCentres[i];
        if(Math.abs(x-a)>9 || Math.abs(z-b)>9) continue;
        const landing=i===1?3.84:2.2;
        h+=(retreatLevels[i]-h)*(1-ease((Math.hypot(x-a,z-b)-landing)/4))*ease(path.d/1.38);
      }
    }
  }
  if(radius<21) {
    const apron=BELWEDER.y-1.2*ease((radius-3)/1.6)*ease((front-.2)/2.8);
    h=apron+(h-apron)*ease((radius-7)/14);
  }
  return h;
}

// Raise the lower contours while retaining the levels of the summit,
// ridge and road junctions. A wider, shallower bank runs out towards
// the brook. Its upper edge follows the curve of the lowest ride.
function foothills(x,z,h) {
  if(x<390 || x>1490) return h;
  const dome=t=>t*t<1?(1-t*t)**2:0;
  if(z>0) {
    const u=(x-803)/435;
    const rim=56-65*u*u-24*ease((x-835)/115);
    // A descending profile avoids a second crest below the riding road.
    const run=z-rim;
    const toe=398-(x-1360)*4/11;
    const extent=Math.min(438-rim,toe-rim-20);
    const target=29+(52+.068*(x-770)-15*ease((770-x)/135))*(1-ease((run+63)/(extent+63)));
    const lift=target-h;
    const apron=.5*(lift+Math.sqrt(lift*lift+4))*dome(u)
      *ease(run/29)*ease((extent-run)/75);
    const skirt=11*dome((x-1190)/293)*dome((z-188)/230);
    return h+apron*ease(z/50)+(skirt*ease(z/117)*ease((Math.min(440,toe)-z)/152)*ease((117-h)/52));
  }
  if(z< -254) {
    // The outer cart road now circles beyond the eastern foot. Follow
    // the brow down to the fields without cutting into the farm lanes.
    const dx=x-782;
    const run=z+798-.0027*(x-817)**2;
    const rim=214-.0022*dx*dx;
    const length=455-.0027*(x-817)**2;
    if(run<=0 || length<=0 || rim<=53) return h;
    const fraction=Math.min(1,run/length);
    const target=52+(rim-52)*fraction*(.74+.26*fraction);
    const lift=target-h;
    return h+.5*(lift+Math.sqrt(lift*lift+9))*ease((x-508)/147)
      *ease((1070-x)/157)*ease((run-34)/124)*ease((-z-301)/62);
  }
  return h;
}

// The divide runs obliquely across the survey. Let the upper ridge
// swing towards the fields, then turn back above the brook. Its outer
// bank falls more sharply than the pasture side of the ridge.
function spur(x,z,h) {
  if(x<560 || x>1600 || z< -570 || z>430) return h;
  const a=x-900,b=z+190;
  const run=.68*a+.7332*b;
  const bend=50*ease((run-45)/214)-67*ease((run-238)/202)
    +9*ease((run-480)/198);
  const offset=.7332*a-.68*b-bend;
  const tail=ease((run-433)/365);
  const width=(offset<0?282:320)-67*ease((run-95)/221)
    +35*ease((run-320)/106)-201*tail;
  const side=offset/width;
  const q=Math.max(0,1-side*side);
  const height=158-36*ease((run+20)/222)+5*ease((run-200)/73)
    -27*ease((run-268)/170)-13*ease((run-442)/207)-36*ease((run-660)/156);
  // Blend the flanks into the existing upland. A shallow col separates
  // the two brows. The end of the ridge dies out before the stream.
  // Leave the south brook and its crossing at the original water level.
  const brook=ease((420-(x-1360)*4/11-z-22)/58);
  const approachBlend=ease((x-857-.49*(z+193))/86+ease((z-34)/130)*1.8);
  const edge=brook*approachBlend*ease((x-854)/147)*ease((1600-x)/120)
    *ease((z+570)/150)*ease((430-z)/75);
  const rise=height-h;
  const uplift=.5*(rise+Math.sqrt(rise*rise+36));
  h+=edge*uplift*q*q*ease((run+116)/150)*(1-ease((run-750)/65));

  // Short secondary ribs lose height into the fields. Between them
  // the floor of each hollow opens out and flattens downstream.
  const bank=(d,w)=>{const k=Math.max(0,1-(d/w)**2);return k*k;};
  const east=bank(x-1017+.42*(z+305)+.0009*(z+305)**2,83);
  const fields=bank(z+99-.37*(x-1160)+.0008*(x-1160)**2,137);
  const west=bank(x-963-.36*(z-115)+.0013*(z-115)**2,88);
  const foot=bank(z-200+.43*(x-1135),115);
  h+=edge*(10*fields*bank(x-1220,245)-4*east*bank(z+320,213)
    -4*west*bank(z-122,169)+6*foot*bank(x-1112,204));
  // Low bank along the inside of the brook, with a gap for drainage.
  // A wooded rib fans out below the western bend of the ride.
  const rib=z-73-.60*(x-927)+.0011*(x-927)**2;
  h+=15*bank(x-954,188)*bank(rib,137)*ease((z-32)/59);
  const t=(x-884)/324;
  const bankZ=318+32*t-49*t*t;
  h+=3*bank(t,1)*bank(z-bankZ,102)*ease((430-z)/65);
  return h;
}
