// Metres south and west from the garden front. The summit is 480 m
// above sea level, 132 m above the ordinary surface of the Great Lake.
export const BELWEDER={x:770,z:-287,y:132,yaw:Math.atan2(-770,-287)};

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
  [304.54545,-157.27273,25.68],[357,-121,28],[413,-119,30.8],[478,-49,36],[544,-46,42],
  [605,19,49],[678,12,54],[759,62,57],[866,40,60],[941,-2,65.3],[939,-64,71.3],[891,-92,77.1],
  [805,-56,81],[710,-95,85],[667,-104,87],[603,-171,91],[621,-229,96.6],
  [677,-212,101],[739,-171,104.7],[822,-167,108.8],[885,-224,115.5],[874,-298,123],
  [818,-305,128],[786,-293,132],[776,-289.25,132]
]);
const walk=bends([
  [394.73684,-251.62679,29.8],[427,-246,34],[467,-266,44],[498,-253,52],
  [546,-288,68],[574,-281,76.7],[612,-260,88.7],[634,-287,96],[649,-324,101],
  [680,-339,104],[724,-314,109],[744,-333,115],[775,-337,122],[786,-319,127],
  [781,-306,130.6],ride.at(-9)
]);
export const bridleway=ride.map(([x,z])=>[x,z]);
export const hillFootpath=walk.map(([x,z])=>[x,z]);

// Keep cut and fill local. The same index supplies distances to both
// roads for the terrain mesh and the planting clearances.
const cells=new Map();
for(const line of [walk,ride]) {
  for(let i=1;i<line.length;i++) {
    const [x,z,y]=line[i-1],[a,b,h]=line[i],dx=a-x,dz=b-z;
    const segment={x,z,y,dx,dz,dy:h-y,k:1/(dx*dx+dz*dz),horse:line===ride};
    for(let u=Math.floor(Math.min(x,a)/32)-1;u<=Math.floor(Math.max(x,a)/32)+1;u++)
      for(let v=Math.floor(Math.min(z,b)/32)-1;v<=Math.floor(Math.max(z,b)/32)+1;v++) {
        const id=u*128+v;
        if(!cells.has(id)) cells.set(id,[]);
        cells.get(id).push(segment);
      }
  }
}
function nearby(x,z) {
  if(x<270 || x>990 || z< -390 || z>105) return;
  return cells.get(Math.floor(x/32)*128+Math.floor(z/32));
}
function nearest(cell,x,z,horse) {
  let segment,t,d=32*32;
  for(const s of cell) {
    if(horse!==undefined && horse!==s.horse) continue;
    const u=x-s.x,v=z-s.z,f=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)*s.k));
    const r=(u-s.dx*f)**2+(v-s.dz*f)**2;
    if(r<d) { d=r; t=f; segment=s; }
  }
  return segment && {d:Math.sqrt(d),y:segment.y+segment.dy*t};
}
// Minimum distance to either ascent within a 32 m planting buffer.
export function hillDistance(x,z) {
  const cell=nearby(x,z);
  return cell ? nearest(cell,x,z)?.d ?? Infinity : Infinity;
}
function ease(x) {
  return x<=0 ? 0 : x>=1 ? 1 : x*x*(3-2*x);
}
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
  const shoulder=20*lobe(982,-241,620,438,-.09)
    +11*lobe(1080,-555,480,354,.18)+8*lobe(944,34,459,293,-.14);
  base+=shoulder;
  if(x>1210 || z< -530 || z>200) return spur(x,z,base);
  const dx=x-BELWEDER.x,dz=z-BELWEDER.z;
  const radius=Math.hypot(dx,dz),front=forwardX*dx+forwardZ*dz;
  const t=Math.hypot(dx/(dx<0?412:433),dz/(dz<0?218:466));
  let h=base;
  if(t<1) {
    h+=(BELWEDER.y-h)*(1-t)*(1-t*t);
    h+=7*ease(dx/100)*ease((-dz+160)/100)*(1-ease((t-.2)/.4));
    h+=7*ease((dx+99)/100)*ease(-dz/42)*(1-ease((-dz-44)/52))*(1-ease((dx-60)/139));
    h+=6*ease((x-490)/115)*(1-ease((x-618)/100))*ease((z+259)/69)*(1-ease((z+137)/90));

  }
  h=spur(x,z,h);
  const cell=nearby(x,z);
  if(cell) {
    const foot=nearest(cell,x,z,false);
    if(foot) h+=(foot.y-h)*(1-ease((foot.d-1)/16));
    const horse=nearest(cell,x,z,true);
    if(horse) h+=(horse.y-h)*(1-ease((horse.d-2)/(13+11*ease((radius-34)/50))));
  }
  if(radius<21) {
    const apron=BELWEDER.y-1.2*ease((radius-3)/1.6)*ease((front-.2)/2.8);
    h=apron+(h-apron)*ease((radius-7)/14);
  }
  return h;
}

// The spur curves round the head of the long fields. All levels are in
// metres above the lake. Keep the stream bed and farm platforms clear.
function spur(x,z,h) {
  if(x<500 || x>1600 || z< -575 || z>442) return h;
  if(x>820 && z<180) {
    const a=x-1168,b=z+93-.24*a;
    const u=a/(a<0?161:258),v=b/(b<0?184:254);
    const crown=Math.max(0,1-u*u-v*v);
    h+=35*crown*crown;
    // The first hollow opens towards the east above the long fields.
    const d=z+175, g=(x-1014+.54*d)/92;
    const cut=Math.max(0,1-g*g);
    h-=cut*cut*(9+4*ease(-d/170))*ease((z+575)/196)*ease((5-z)/155);
  }
  if(z<0) return h;
  const u=(x-1392)/157,v=(z-218+.18*(x-1392))/166;
  const knoll=Math.max(0,1-u*u-v*v);
  h+=18*knoll*knoll;
  // The lower hollow drains north-west, just inside the last rise.
  if(x>880 && x<1400) {
    const a=(x-1130)/250,b=(z-226+.54*(x-1130)+.0016*(x-1130)**2)/64;
    const cut=Math.max(0,1-a*a-b*b);
    h-=(4.6-1.9*a)*cut*cut*ease(z/65);
  }
  // The terminal slope turns back along the near bank of the brook.
  const t=1400-x;
  if(t<0 || t>900) return h;
  const axis=220+142*ease(t/257)-42*ease((t-350)/410)-50*ease((t-725)/200);
  const dz=(z-axis)/116;
  if(dz*dz>=1) return h;
  const level=65-t*(.071-.0000289*t);
  const mask=ease((442-z)/64)*ease(t/65)*ease((900-t)/95)*ease((1-dz*dz)*1.2);
  return h+(level-4*dz*dz-h)*mask;
}
