// Two small retreats opening off the gallery walks. The pavilion
// windows look across low planting to the opposite arcade.
import {gardenAxis,salonTerrace} from './palaceThresholds.js';
import {box,ring,surface,quad,tri,tint,TAU} from './mesh.js';
import {boxSprig,flowers} from './botany.js';
import {gardenSurface} from './gardenYear.js';
const {cos,sin}=Math,stone=0xd9cbaa,shade=0xad9e83,brass=0xb89955;
const north=[-gardenAxis-6.4,4.3],south=[gardenAxis+6.4,4.3];
const yews=[[-67,-4.4,2.27,.8],[-72.3,1.5,1.76,.71],[-72.2,7.2,1.29,.61]];
// The open sector faces the gallery path. The north seat stands inside
// the curved screen. The southern borders leave two crossing grass walks.
function arc([x,z],r,start,end,n) {
  return Array.from({length:n+1},(_,i)=>{
    const a=start+(end-start)*i/n;
    return [x+r*cos(a),z+r*sin(a)];
  });
}
const screen=arc(north,4.4,.65,TAU-.65,32);
const beds=Array.from({length:4},(_,i)=>{
  const start=i*TAU/4+.23,end=(i+1)*TAU/4-.23;
  return [arc(south,3.1,start,end,9),arc(south,4.62,start,end,9)];
});
const seat=north[0]-3.05;
const petals=beds.map(([inside,outside])=>[...inside,...outside.slice().reverse()]);
export function drawCabinetGardens({ellipse,rect,line,hedge,stone,rose,gravel}) {
  const {back,front,half}=salonTerrace;
  for(const x of [-gardenAxis,gardenAxis]){
    rect(x-half,back,2*half,front-back,gravel);
    line([[x-half,back],[x-half,front],[x+half,front],[x+half,back]],stone,.42);
  }
  rect(north[0],north[1]-.77,-gardenAxis-north[0],1.54,gravel,gravel);
  ellipse(...north,3.91,3.91,gravel,gravel);
  line(screen,hedge,1.4);
  rect(seat-.31,north[1]-1.3,.62,2.6,stone);
  ellipse(...north,.93,.93,stone);
  for(const [x,z,,r] of yews)ellipse(x,z,r,r,hedge);
  ellipse(...south,.62,.62,stone);
  for(const petal of petals)line(petal,hedge,.5,rose);
}
// Both ornaments are level and stand on a footing let into the bank.
// A shallow stone cup north, a brass horizontal dial to the south.
function ornament([x,z],y,dial) {
  surface(16);
  ring(x,y-.31,z,.59,.47,.59,shade,8);
  ring(x,y+.16,z,.48,.12,.41,stone,8);
  ring(x,y+.28,z,.31,.54,.215,stone,8,1,false);
  ring(x,y+.82,z,.22,.12,.33,shade,8);
  if(!dial) {
    ring(x,y+.94,z,.33,.25,.93,stone,20,1,false);
    ring(x,y+1.19,z,.97,.09,.97,shade,20);
    ring(x,y+1.28,z,.88,.008,.88,0x638587,20);
    return;
  }
  ring(x,y+.94,z,.43,.103,.43,stone,16);
  surface(18);
  ring(x,y+1.043,z,.405,.017,.405,brass,20);
  // In the survey north is -x. Incline the style to the local latitude.
  const pt=(a,r)=>[x-r*cos(a),y+1.064,z+r*sin(a)];
  const lat=49.36*Math.PI/180;
  for(let i=-6;i<=6;i++){
    const a=Math.atan(sin(lat)*Math.tan(i*Math.PI/12));
    quad(pt(a-.017,.36),pt(a+.017,.36),pt(a+.012,.25),pt(a-.012,.25),0x5b4b35);
  }
  tri(pt(0,0),pt(0,.23),[x-.23,y+1.064+.23*Math.tan(lat),z],0x635637);
}
export function buildCabinetGardens(g,trees,cone) {
  const block=(x,z,r)=>trees.push([x,z,r,'fixture']);
  const p=([x,z],h)=>[x,g(x,z)+h,z];
  const [x,z]=north;
  for(const args of yews)cone(...args,g);
  surface(5);
  // Broken-stone circle following the bank in concentric strips.
  const gravel=0xcbbb9c;
  let previous;
  for(const r of [1,2,3,3.91,4.02]){
    const row=arc(north,r,0,TAU,32).map(q=>p(q,r>4?-.055:.047));
    for(let i=0;i<32;i++){
      if(previous)quad(previous[i],row[i],row[i+1],previous[i+1],gravel);
      else tri(p(north,.047),row[i],row[i+1],gravel);
    }
    previous=row;
  }
  for(let i=0;i<5;i++){
    const q=(j,s)=>p([x+3.72+.57*j,z+.77*s],.053);
    quad(q(i,-1),q(i+1,-1),q(i+1,1),q(i,1),gravel);
  }
  surface(34);
  let prev;
  for(const [i,[u,v]] of screen.entries()){
    const a=(u-x)/4.4,b=(v-z)/4.4,h=1.15-.51*a;
    const row=[[-.35,-.11],[-.28,h],[.28,h],[.35,-.11]].map(([d,k])=>p([u+a*d,v+b*d],k));
    if(prev)for(let j=0;j<3;j++)quad(prev[j],prev[j+1],row[j+1],row[j],tint(0x344e2e,j===1?1.36:1+.073*sin(i*14)));
    if(!i || i===screen.length-1)quad(...row,0x3a5830);
    block(u,v,.63);
    boxSprig(u,g(u,v)+h,v,1.4);
    prev=row;
  }
  surface(16);
  const y=g(seat,z);
  for(const d of [-.95,.95]) {
    box(seat,y-.20,z+d,.5,.64,.27,shade);
    box(seat,y+.06,z+d,.58,.07,.36,stone);
  }
  box(seat,y+.44,z,.62,.11,2.6,stone);
  for(let i=-2;i<=2;i++)block(seat,z+.52*i,.56);
  ornament(north,g(x,z),false);
  block(x,z,1.19);
  ornament(south,g(...south),true);
  block(...south,.84);

  // Soft drifts of white and mauve, with the dark earth left when the
  // summer flowers are lifted. Keep the dial visible from the gallery.
  for(const [k,[inside,outside]] of beds.entries()) {
    let last;
    for(let i=0;i<inside.length;i++){
      const at=t=>inside[i].map((u,j)=>u+t*(outside[i][j]-u));
      const row=[p(at(0),-.062),p(at(.07),.086),p(at(.93),.086),p(at(1),-.062)];
      surface(36);
      if(last)for(let j=0;j<3;j++)quad(last[j],row[j],row[j+1],last[j+1],j===1?0x594432:0x8c7651);
      if(!i || i===inside.length-1)quad(...row,0x735a42);
      for(const t of [.27,.73]) {
        const [u,v]=at(t);
        block(u,v,.6);
        const h=g(u,v)+.08;
        flowers(u,h,v,.72,k%2);
        gardenSurface(3,'summer');
        ring(u,h,v,.32,.22+.08*sin(i),.36,0x557043,6);
        for(let j=0;j<4;j++){
          const a=j*2.4+i,b=[u+.24*cos(a),h+.24+.08*sin(i)+.023*cos(j+i),v+.24*sin(a)];
          const petal=(r,s)=>[b[0]+r,b[1]+.044,b[2]+s];
          tri([u,h+.05,v],[u+.06,h+.06,v+.13],b,0x457339);
          tri(petal(-.109,-.051),petal(.09,-.059),b,k%2?0xaf91bd:0xe2d6b5);
          tri(petal(.09,-.059),petal(0,.131),b,k%2?0xd7bddb:0xffefdf);
        }
      }
      last=row;
    }
  }
  surface(0);
}
