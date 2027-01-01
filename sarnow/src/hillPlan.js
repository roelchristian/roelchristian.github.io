// Metres south and west from the garden front. The summit is 580 m
// above sea level, 232 m above the ordinary surface of the Great Lake.
export const BELWEDER={x:770,z:-287,y:232,yaw:Math.atan2(-770,-287)};

// Round each corner in plan. Interpolate formation levels only on
// the surveyed approach. The upper traverses take their grades by distance.
function bends(line) {
  for(let i=0;i<3;i++) {
    const next=[line[0]];
    for(let j=1;j<line.length;j++) {
      const a=line[j-1],b=line[j];
      for(const t of [.25,.75]) {
        const p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
        if(a.length===3 && b.length===3)p.push(a[2]+(b[2]-a[2])*t);
        next.push(p);
      }
    }
    next.push(line.at(-1));
    line=next;
  }
  return line;
}
const ride=bends([
  [304.54545,-157.27273,28.6],[357,-121,28],[413,-119,30.8],[478,-49,36],[544,-46,42],
  [594.4,32],[615.4,50],[625.1,37.7],[599.8,16.4],[534.7,-94.3],
  [490.7,-206.3],[511.2,-218.6],[520,-158.5],[565.1,-114.3],[642.7,-61.8],
  [693.1,2.2],[795.4,22.8],[836.6,45.9],[843.6,26.4],[766,-1.9],
  [691.1,-86.2],[640.1,-124.7],[589,-187.3],[607.6,-203.8],[621.7,-162.3],
  [687.2,-117.5],[801,-71.1],[914.6,-61.3],[968.7,-77.8],[1005,-132.3],
  [987.7,-146.8],[945.8,-96.9],[828.7,-131.4],[767.6,-166.3],[699.6,-223.3],
  [712.9,-240],[741.2,-202.3],[838,-206.4],[847,-250],[825,-291],
  [818,-305],[786,-293],[776,-289.25]
]);
// Chainages follow the rounded centreline. Ease the first pitch and
// tighten the grade above the southern fold, clear of the tower court.
const top=ride.length-9;
function setGrade(line,start,end,levels) {
  let run=0;
  for(let i=start+1;i<=end;i++) {
    const [x,z]=line[i-1],p=line[i];
    run+=Math.hypot(p[0]-x,p[1]-z);
    p[2]=run;
  }
  let j=1;
  for(let i=start+1;i<=end;i++) {
    const d=line[i][2]/run*levels.at(-1)[0];
    while(d>levels[j][0])j++;
    const [a,y]=levels[j-1],[b,h]=levels[j];
    line[i][2]=y+(h-y)*(d-a)/(b-a);
  }
}
setGrade(ride,28,top,[[0,ride[28][2]],[240,48],[445,69],[575,81.5],[865,97],[1190,122],
  [1610,154],[1890,174],[2100,193],[2381,230.07],[2400,BELWEDER.y]]);
for(let i=top+1;i<ride.length;i++)ride[i][2]=BELWEDER.y;

// The stair traverses the more sheltered north face, reaching the
// gravel at the last turning place. Each flight shares the path datum.
const walk=bends([[394.73684,-251.62679,34.65],
  [450.7,-264.1],[452.4,-313.1],[465.8,-317.4],[471,-293.3],[486.5,-243.8],
  [502,-246.5],[513.1,-308.7],[542.4,-367.4],[558,-364.4],[547.2,-340.9],
  [575.4,-266.9],[591.2,-267.6],[581.7,-305.8],[649.9,-379.5],[665.3,-374.6],
  [646.9,-342.9],[644.3,-271.2],[660.1,-266.8],[661.3,-301.9],[740,-367.1],
  [770,-369.4],[736.7,-302.7],[746.3,-291.1],[759.9,-307.6],[766.2,-309.6],
  [772.9,-308.2],[778,-304.6],ride[top]]);
setGrade(walk,0,walk.length-1,[[0,walk[0][2]],[100,46],[325,93],
  [550,136],[820,188],[975,226],[1020,BELWEDER.y]]);
export const bridleway=ride.map(([x,z])=>[x,z]);
export const hillFootpath=walk.map(([x,z])=>[x,z]);

// Perpendicular crossing of the wall between (337,64) and (328,13).
const cs=51/Math.hypot(51,9),sn=-9/Math.hypot(51,9);
export const bridgePoint=(t,w=0)=>[332.5+cs*t-sn*w,38.5+sn*t+cs*w];
export const bridgeFrame=(x,z)=>[(x-332.5)*cs+(z-38.5)*sn,(z-38.5)*cs-(x-332.5)*sn];
export const retreatCentres=[[376.8,18.4],[704.8,-36.6],[695.35,-258.2]];

// The entrance is a surveyed fork on the deer walk. Straight gravel verges
// hold the path square to the coping on both sides of the iron footbridge.
const approach=bends([
  [(888-565)/1.1,(953-892)/1.1,24],[303,46,24.5],
  [...bridgePoint(-12),25.2],[...bridgePoint(12),26],
  [363,25,26.8],[375,16,27.1],[387,7,27.5],
  [401,-10,28.2],[444,-21,31.8],[468,-29,34],ride[28]
]);

// Walkers can change to the ride at each fork. Set the grade from
// the two shared stones after rounding each traverse in plan.
const woodland=[ride[28]];
function traverse(at,stations,profile=[]) {
  const a=woodland.at(-1),b=ride[at];
  const line=bends([a,...stations,b].map(([x,z])=>[x,z]));
  setGrade(line,0,line.length-1,[[0,a[2]],...profile,[100,b[2]]]);
  woodland.push(...line.slice(1));
}
traverse(79,[[486.2,-124.4],[478.6,-186.2],[471.4,-213.3],[484.7,-214.8],[490.9,-171.5]]);
traverse(109,[[534,-139],[578.8,-84.6]]);
traverse(158,[[605,-97],[669,-53],[728,-15],[760,-11]]);
traverse(207,[[705,-58],[635,-121],[588,-161],[594,-265],[608,-263],
  [614,-178],[683,-129],[719,-115]],[[29,115.5],[47,124],[65,135]]);
traverse(268,[[803,-88],[877,-78],[938,-79],[913,-97],[863,-99],
  [804,-132]],[[55,164],[76,170]]);
traverse(303,[[745,-176],[693,-226],[691,-293],[704,-295],[727,-236],
  [746,-222],[811,-220]],[[29,188],[57,204]]);
export const southernPromenade=approach.map(([x,z])=>[x,z]);
export const woodlandWalk=woodland.map(([x,z])=>[x,z]);

// Keep cut and fill local. The same index supplies distances to both
// roads for the terrain mesh and the planting clearances.
const cells=new Map();
for(const line of [walk,ride,approach,woodland]) {
  for(let i=1;i<line.length;i++) {
    const [x,z,y]=line[i-1],[a,b,h]=line[i],dx=a-x,dz=b-z;
    if(dx*dx+dz*dz<1e-8)continue;
    const segment={x,z,y,dx,dz,dy:h-y,k:1/(dx*dx+dz*dz),kind:line===ride?1:line===walk?0:2};
    segment.mass=Math.min(9,Math.sqrt(dx*dx+dz*dz))*(line===ride?2:line===walk?.55:1.2);
    for(let u=Math.floor(Math.min(x,a)/32)-1;u<=Math.floor(Math.max(x,a)/32)+1;u++)
      for(let v=Math.floor(Math.min(z,b)/32)-1;v<=Math.floor(Math.max(z,b)/32)+1;v++) {
        const id=u*128+v;
        if(!cells.has(id)) cells.set(id,[]);
        cells.get(id).push(segment);
      }
  }
}
function nearby(x,z) {
  if(x<270 || x>1100 || z< -556 || z>110) return;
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
  return segment && {d:Math.sqrt(d),y:segment.y+segment.dy*t,kind:segment.kind};
}
export function hillPathKind(x,z) {
  const cell=nearby(x,z),hit=cell && nearest(cell,x,z);
  return hit && hit.d<=3?hit.kind:-1;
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
// Distance from the keep to the foot of each slope at 22½-degree
// intervals from north through east. Interpolate around the compass so
// neither a survey seam nor a straight radial edge survives on the turf.
const toes=[380,363,365,445,540,575,550,535,618,770,802,614,490,430,394,389];
function landform(x,z) {
  const a=x-770,b=z+287,d=Math.sqrt(a*a+b*b);
  const bearing=8+Math.atan2(b,a)*8/Math.PI;
  const i=Math.floor(bearing),f=bearing-i;
  const l=toes[(i-1)&15],m=toes[i&15],n=toes[(i+1)&15],p=toes[(i+2)&15];
  const r=m+f*.5*(n-l+f*(2*l-5*m+4*n-p+f*(3*(m-n)+p-l)));
  const crest=32,foot=86;
  const run=d<crest?d*d/(2*crest):d>r-foot?r-(foot+crest)/2-Math.max(0,r-d)**2/(2*foot):d-crest/2;
  const t=run/(r-(foot+crest)/2);
  // Two shallow wooded combes, offset rather than concentric.
  const fold=(3.3*Math.sin(.027*b+.011*a)+2.1*Math.sin(.042*b-.017*a))
    *ease((d-55)/120)*ease((r-d)/112)*ease((-a+35)/188);
  // Lower the neck before the wooded crown. Leave the ride on its own
  // side of the saddle and let the contours open up beyond the last turn.
  const neck=Math.max(0,1-((a-260)/169)**2-((b-146)/146)**2);
  return 232-202*t+fold-18*neck*neck;
}
// Let the ridge turn towards the wood brook. A low col separates its
// second crown from the keep. The two eastern ribs run out across the
// long fields, losing height before the head of the farm road.
function shoulder(x,z) {
  const bank=(a,b,r,w,s)=>{
    const u=(x-a)/r,v=(z-b-(x-a)*s)/w;
    const q=Math.max(0,1-u*u-v*v);
    return q*q;
  };
  const stream=420-(x-1360)*4/11-z;
  const south=(76*bank(1182,-76,315,260,.55)+18*bank(1325,66,268,184,.47)
    +16*bank(1612,12,405,244,-.22)+8*bank(1084,208,328,146,.19))
    *ease((stream-35)/157)*ease((x-942)/174);
  const east=24*bank(930,-815,422,525,-.36)+12*bank(743,-973,260,302,.23)
    +16*bank(1370,-945,407,268,-.34);
  return south+east;
}

// Sample the untracked contours once. The table is independent of the
// number and order of hairpins. Each terrain lookup uses four corners,
// including on the software renderer and in the map's contour survey.
const originX=260,originZ=-1360,step=8,cols=223,rows=232;
const slopes=new Float32Array(cols*rows),upland=new Float32Array(cols*rows);
for(let j=0;j<slopes.length;j++) {
  const x=originX+j%cols*step,z=originZ+Math.floor(j/cols)*step;
  slopes[j]=landform(x,z);
  upland[j]=shoulder(x,z);
}
function untracked(x,z,base) {
  const u=(x-originX)/step,v=(z-originZ)/step,i=u|0,k=v|0;
  const j=i+cols*k,a=u-i,b=v-k;
  const sample=g=>(1-b)*((1-a)*g[j]+a*g[j+1])+b*((1-a)*g[j+cols]+a*g[j+cols+1]);
  const field=base+sample(upland);
  const hill=sample(slopes);
  // Blend only the lower contours, preserving both the valley survey
  // and the broad saddle. Keep the park and stream floodplain unchanged.
  const delta=hill-field;
  const raise=delta>8?delta:delta< -8?0:(delta+8)*(delta+8)/32;
  // Carry a low shoulder into the pasture below the last traverse.
  const pasture=ease((x-348)/85)*ease((565-x)/98)*ease((z+270)/90)*ease((45-z)/96);
  let h=field+raise*ease((hill-30)/9)+5*pasture*ease((48-hill)/15);
  if(z>16 && x>490 && x<1485) {
    // Continue the west-facing pasture out to the brook. The lower
    // shoulder sweeps back south, well below the first mounted traverse.
    const apron=84-.18*(z-85)+.081*(x-770)+2*Math.sin((x-770)*.019);
    const rim=ease((x-490)/265)*ease((1485-x)/174)*ease((z-16)/65)
      *ease((398-(Math.max(0,x-1360)*4/11)-z)/88);
    const rise=apron-h;
    h+=rim*(rise>8?rise:rise< -8?0:(rise+8)*(rise+8)/32);
  }
  return h;
}
const retreatLevels=[27.11,...retreatCentres.slice(1).map(([x,z])=>nearest(nearby(x,z),x,z,2).y)];
const forwardX=Math.sin(BELWEDER.yaw),forwardZ=-Math.cos(BELWEDER.yaw);
export function hillHeight(x,z,base) {
  if(x<=260 || x>=2036 || z<=-1360 || z>=488) return base;
  let h=untracked(x,z,base);
  if(x>1100 || z< -556 || z>110)return h;
  const dx=x-BELWEDER.x,dz=z-BELWEDER.z;
  const radius=Math.sqrt(dx*dx+dz*dz),front=forwardX*dx+forwardZ*dz;
  const cell=nearby(x,z);
  if(cell) {
    // Adjacent traverses may be only a few metres apart. Give each tread
    // its surveyed level, then blend all nearby banks continuously. A
    // nearest-path switch here would cut a cliff between the hairpins.
    let sum=h,total=1,hard=Infinity,pathD=Infinity,level=h;
    for(const s of cell) {
      const u=x-s.x,v=z-s.z,t=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)*s.k));
      const d2=(u-s.dx*t)**2+(v-s.dz*t)**2;
      if(d2>=324)continue;
      const d=Math.sqrt(d2),kind=s.kind;
      if(kind===2 && d<pathD)pathD=d;
      const r=kind===1?1.78:kind===2?1.04:.8;
      const edge=d-r;
      if(edge<=0) {
        if(d<hard) { hard=d;level=s.y+s.dy*t; }
        continue;
      }
      if(hard<Infinity)continue;
      // The cut tapers faster on the narrow stair path. Weight by
      // segment length so extra survey stations do not widen a bend.
      const fade=1-d/18,w=fade*fade*s.mass/(edge*edge);
      sum+=w*(s.y+s.dy*t);
      total+=w;
    }
    h=hard<Infinity?level:sum/total;
    if(pathD<18) {
      if(x>328 && x<342 && z>34 && z<43) {
        // Shallow gravel ramps meet the slightly raised deck.
        const [t,w]=bridgeFrame(x,z);
        const edge=Math.max(-1-t,t-5.5);
        h+=.072*ease(1+edge/.57)*(1-ease(edge/2.3))*(1-ease((Math.abs(w)-1.3)/.85));
      }
      for(let i=0;i<retreatCentres.length;i++) {
        const [a,b]=retreatCentres[i];
        if(Math.abs(x-a)>16 || Math.abs(z-b)>16) continue;
        const landing=i===1?3.84:2.2;
        h+=(retreatLevels[i]-h)*(1-ease((Math.hypot(x-a,z-b)-landing)/10))*ease(pathD/1.38);
      }
    }
  }
  if(radius<21) {
    const apron=BELWEDER.y-1.2*ease((radius-3)/1.6)*ease((front-.2)/2.8);
    h=apron+(h-apron)*ease((radius-7)/14);
  }
  // Dish the turf beyond the parapet so the palace and water remain
  // visible from three metres behind the centre of the terrace.
  if(front>5 && radius<30) {
    const side=forwardZ*dx-forwardX*dz;
    h-=1.55*ease((front-5)/9)*ease((30-radius)/13)*ease((12-Math.abs(side))/7);
  }
  return h;
}
