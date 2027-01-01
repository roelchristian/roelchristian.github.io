// The long dimension follows z. The wheel shaft enters at the west end.
// The work floors are inferred from the existing elevations and shaft.
export const mill=[-453.71,211.90,12.75,31.57];
export const [mx,mz,width,length]=mill;
export const wheel=[-454.98,4.86,230.33];
// The axle is shared with the pit gear and both renderers. Size the
// floats to enter the working race 1.65 m either side of the axle.
export const raceLevel=x=>-.022+.0022*(x+424);
export const floatRadius=Math.hypot(wheel[1]-raceLevel(wheel[0]),1.65);
export const spindle=wheel[0]-mx, gearZ=12.15, runs=[spindle-2,spindle+2];
export const base=.93,rise=3.1,bay=length/9;
export const doors=[1,-1].map(dx=>({service:'mill',label:'Lower mill',
  x:mx+dx*width/2,z:mz+(dx===1?0:-bay),dx,dz:0,width:2.71}));
export const levels=['Packing floor','Gear floor','Stone floor'];
export const levelOf=c=>Math.round(c.serviceRise/rise);
export const flights=[{x:4.91,start:-4.6,end:-9.7},{x:3.09,start:-9.7,end:-4.6}];
export const cells=[[],[],[]];
function add(i,kind,u,v,w,d,k=0) { cells[i].push({kind,u,v,w,d,k}); }
for(let i=0;i<3;i++) {
  for(const u of [-2.24,2.24]) for(const v of [-11.8,-2.25,3.54,8.5]) add(i,'post',u,v,.27,.27);
  add(i,'landing',-5.32,0,1.27,2.64);
  for(const u of [-4.73,4.68]) add(i,'stack',u,5.99,1.54,3.32,i+(u<0?0:1));
  add(i,'stack',4.58,-13.67,2.36,1.76,i);
  add(i,'chimney',.81,-length/4,.85,.94);
}
// Clerk's room and scales. The floor between the two loading doors is clear.
add(0,'wall',-1.66,-12.62,.155,5.97);
add(0,'wall',-5.45,-9.65,1.14,.16);
add(0,'wall',-2.55,-9.65,1.94,.16);
add(0,'desk',-4.02,-13.84,2.85,1.01);
add(0,'stool',-3.84,-12.76,.49,.49);
add(0,'press',-5.55,-11.74,.73,1.95);
add(0,'scale',-.15,-6.05,1.97,1.42);
add(0,'cart',4.59,2.61,1.37,1.71);
add(0,'rack',-5.48,-6.88,.87,2.9);
add(0,'rack',5.45,11.03,.85,4.45);
add(0,'stack',.17,-13.92,2.19,1.83);
for(const u of runs) {
  add(0,'packing',u,10.72,1.77,1.24);
  add(0,'stack',u,14,2.88,1.81);
  add(1,'chute',u,10.37,.67,.53);
  add(2,'stones',u,gearZ,2.22,2.22);
  add(2,'outlet',u,10.7,.45,1.02);
}
add(1,'gearing',spindle,12.65,6.04,5.57);
add(1,'bolter',-4.86,-9.88,1.64,5.82);
add(1,'rack',-5.46,-4.46,.86,2.25);
add(1,'work',-.55,5.46,2.76,1.37);
add(1,'bins',-.13,-14.12,5.45,2.02);
add(1,'stack',4.71,12.23,1.67,4.63);
add(2,'bins',-4.76,-8.1,2.14,7.89,1);
add(2,'bins',-.58,-14.09,6.59,2.09);
add(2,'hoist',-4.12,0,1.1,2.53);
add(2,'work',-.11,-4.78,2.76,1.37);
add(2,'dressing',4.29,11.68,2.37,2.42);
add(2,'rack',5.37,-1.4,.87,2.8);

export function millRoom(c) {
  const u=c.x-mx,v=c.z-mz,i=levelOf(c);
  if(Math.abs(c.serviceRise-i*rise)>.01) return 'Mill stair';
  if(!i) return v< -9.65 && u< -1.66?'Mill office':v>8?'Flour packing':'Weighing room';
  if(i===1) return v>7?'Wheel gearing':v< -4?'Bolting room':'Gear floor';
  return v>7?'Millstones':v< -3?'Grain bins':'Sack hoist';
}

// The flights turn on the far landing. Keep the two walks separate
// along the flight and disallow a sideways step into the stair well.
export function millStep(c,x,z) {
  const u=x-mx,v=z-mz,old=c.serviceRise;
  if(!Number.isFinite(old)||old<0||old>2*rise||Math.abs(u)>5.79||Math.abs(v)>15.2) return false;
  const i=levelOf(c);
  if(cells[i].some(r=>Math.abs(u-r.u)<r.w/2+.22 && Math.abs(v-r.v)<r.d/2+.22)) return false;
  let h=i*rise;
  for(const [j,run] of flights.entries()) {
    const side=Math.abs(u-run.x);
    if(side>1.035 || v< -9.7 || v> -4.6 || (j===0 && old>rise+.001) || (j===1 && old<rise-.001)) continue;
    if(side>.58) return false;
    h=(j+(v-run.start)/(run.end-run.start))*rise;
  }
  if(Math.abs(h-old)>.135) return false;
  c.serviceRise=h;
  return true;
}

export const millBounds={x:mx,z:mz,width:length,height:width};
export function millMap(ctx,col,c) {
  ctx.translate(c.z-mz,mx-c.x);
  const rect=(u,v,w,d)=>ctx.fillRect(-v-d/2,u-w/2,d,w);
  ctx.fillStyle=col.wall;rect(0,0,width,length);
  ctx.fillStyle=col.halo;rect(0,0,width-.72,length-.72);
  const i=levelOf(c);
  for(const {kind,u,v,w,d} of cells[i]) {
    ctx.fillStyle=kind==='wall'||kind==='post'?col.wall:col.stone;
    if(kind==='stones'||kind==='dressing') {
      ctx.beginPath();ctx.arc(-v,u,w/2,0,2*Math.PI);ctx.fill();
    } else rect(u,v,w,d);
  }
  for(const [j,{x,start,end}] of flights.entries()) if(i===j||i===j+1) {
    ctx.fillStyle=col.route;
    rect(x,(start+end)/2,1.61,5.1);
    ctx.fillStyle=col.wall;
    for(let k=1;k<12;k++) rect(x,start+(end-start)*k/12,1.55,.046);
  }
  ctx.fillStyle=col.route;
  if(!i) for(const door of doors) rect(door.dx*6.18,door.z-mz,.44,door.width);
}
