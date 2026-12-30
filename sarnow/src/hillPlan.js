// Metres south and west from the garden front. The summit is 465 m
// above sea level, 117 m above the ordinary surface of the Great Lake.
export const BELWEDER={x:770,z:-287,y:117,yaw:Math.atan2(-770,-287)};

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
  [304.54545,-157.27273,25.68],[357,-121,28],[413,-119,28.8],[478,-49,32],[544,-46,39],
  [605,19,45],[678,12,48],[759,62,49],[866,40,51],[941,-2,55],[939,-64,61],[891,-92,67],
  [805,-56,70],[710,-95,73],[667,-104,74],[603,-171,77.1],[621,-229,82.4],
  [677,-212,87.2],[739,-171,92],[822,-167,95],[885,-224,101],[874,-298,108],
  [818,-305,113],[786,-293,117],[776,-289.25,117]
]);
const walk=bends([
  [394.73684,-251.62679,29.8],[427,-246,32],[467,-266,40],[498,-253,47],
  [546,-288,61],[574,-281,69],[612,-260,78],[634,-287,85],[649,-324,86],
  [680,-339,89],[724,-314,94],[744,-333,100],[775,-337,107],[786,-319,112],
  [781,-306,115.6],ride.at(-9)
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
  if(x<270 || x>1210 || z< -530 || z>200) return base;
  const dx=x-BELWEDER.x,dz=z-BELWEDER.z;
  const radius=Math.hypot(dx,dz),front=forwardX*dx+forwardZ*dz;
  const t=Math.hypot(dx/(dx<0?412:433),dz/(dz<0?218:466));
  let h=base;
  if(t<1) {
    h+=(117-h)*(1-t)*(1-t*t);
    h+=7*ease(dx/100)*ease((-dz+160)/100)*(1-ease((t-.2)/.4));
    h+=7*ease((dx+99)/100)*ease(-dz/42)*(1-ease((-dz-44)/52))*(1-ease((dx-60)/139));
    h+=6*ease((x-490)/115)*(1-ease((x-618)/100))*ease((z+259)/69)*(1-ease((z+137)/90));

  }
  // Cart track to the long fields rounds the eastern shoulder on
  // a gentler grade. Leave the level farm enclosures to valleyRelief.
  if(x>420 && x<1180 && z<0) {
    const road=x<542?-420+(542-x)*139.09/119.27:
      x<870?-420+(x-542)*40/328:-380+(x-870)*292/310;
    const grade=Math.min(40.5+(x-542)*.112,77,46.2+(1180-x)*.121);
    const q=ease((x-420)/82)*ease((1180-x)/70)*(1-ease((Math.abs(z-road)-2)/38));
    const side=z-road;
    h+=(grade+side*.32*ease((Math.abs(side)-2.5)/16)*ease((x-555)/150)*ease((1090-x)/250)-h)*q;
    if(x<585 && z< -420) {
      const d=Math.abs(x-542-(z+420)*.365);
      h+=(40.5+(z+420)*.117-h)*ease((-420-z)/22)*ease((z+529)/31)*(1-ease(d/40));
    }
  }
  const cell=nearby(x,z);
  if(cell) {
    const foot=nearest(cell,x,z,false);
    if(foot) h+=(foot.y-h)*(1-ease((foot.d-1)/16));
    const horse=nearest(cell,x,z,true);
    if(horse) h+=(horse.y-h)*(1-ease((horse.d-2)/(13+11*ease((radius-34)/50))));
  }
  if(radius<21) {
    const apron=117-1.2*ease((radius-3)/1.6)*ease((front-.2)/2.8);
    h=apron+(h-apron)*ease((radius-7)/14);
  }
  return h;
}
