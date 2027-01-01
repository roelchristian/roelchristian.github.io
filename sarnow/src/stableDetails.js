// The grand stables. Only loose fittings and fence lines need separate collision.
import {box,ring,quad,tri,TAU,tint,randomStream,surface} from './mesh.js';
import {register} from './exteriorDetail.js';
import {yardLamp} from './yardDetails.js';
import {studPlans} from './studPlan.js';

const iron=0x343631, oak=0x875830, ash=0xc49560, stone=0xc5b39c;
const chalk=0xf5e4c2, brass=0xc59a55, pine=0x415749, glass=0x384a4c;
const brick=0xa46649, leather=0x573423, lead=0x505351;
export const stableLots=[
  [163,-268,2.17,6.15],[127,-226,1.25,1.12],
  [133,-227,.28,4.9],[158,-227,.28,3.75],
  [138,-225,1.25,1.15],[137,-284,1.28,1.24],
  [145,-225,6.68,1.7],[145,-285,6.68,1.7],
  [140.87,-225,.86,.86],[140.87,-285,.86,.86],
  [103.5,-248.5,1,7],[103.5,-261.5,1,7],
  [122.5,-248.5,1,7],[122.5,-261.5,1,7],
];

// A narrow strip in the vertical plane of the door or wheel.
function strap(f,x,y,a,b,v,w,col) {
  const r=w/(2*Math.hypot(a-x,b-y)),dx=(b-y)*r,dy=(x-a)*r;
  quad(f.p(x-dx,y-dy,v),f.p(x+dx,y+dy,v),f.p(a+dx,b+dy,v),f.p(a-dx,b-dy,v),col);
}
function loop(f,x,y,v,w,h,thickness,col) {
  const pt=(i,d)=>f.p(x+(w+d)*Math.cos(i*TAU/20),y+(h+d)*Math.sin(i*TAU/20),v);
  for(let j=0;j<20;j++) quad(pt(j,0),pt(j+1,0),pt(j+1,thickness),pt(j,thickness),col);
}

// The three depths of the stone surround are independent of the glass.
// Use the same ellipse as the fanlight, including the shallow coach heads.
function archivolt(f,u,spring,r,rise,n,width,grand) {
  const {p}=f,front=n===18?.153:.12;
  const at=(i,k,v)=>p(u+(r+k)*Math.cos(i*Math.PI/n),spring+(rise+k)*Math.sin(i*Math.PI/n),v);
  const lip=width+.052;
  surface(16);
  for(let i=0;i<n;i++){
    quad(at(i,width,front),at(i+1,width,front),at(i+1,width,.006),at(i,width,.006),0x98846b);
    quad(at(i,0,front),at(i+1,0,front),at(i+1,0,.053),at(i,0,.053),0x796853);
  }
  surface(0);
  register(p(u,spring+rise/2,0),r+.52,()=>{
    surface(16);
    for(let i=0;i<n;i++){
      quad(at(i,width,front+.013),at(i+1,width,front+.013),at(i+1,lip,.077),at(i,lip,.077),grand?chalk:0xd2b992);
      quad(at(i,lip,.077),at(i+1,lip,.077),at(i+1,lip,0),at(i,lip,0),0x927c63);
      if(i)quad(at(i-.033,0,front+.006),at(i+.033,0,front+.006),
        at(i+.024,width,front+.006),at(i-.024,width,front+.006),0x86715c);
    }
    surface(0);
  },()=>{
    for(let i=0;i<n;i++)quad(at(i,.008,front+.009),at(i+1,.008,front+.009),
      at(i+1,.032,front+.009),at(i,.032,front+.009),grand?chalk:0xd9bc95);
  });
}

// Divide long eaves into short sections so the fascia brackets and
// gutter clips are collected in the cell above the observer.
function eaves({p,block},mid,length,h,depth) {
  surface(16);
  block(mid,h-.31,depth+.14,length,.084,.35,0xb7a489);
  block(mid,h-.226,depth+.18,length,.046,.41,chalk);
  surface(0);
  block(mid,h-.067,depth+.408,length,.108,.106,lead);
  const runs=Math.ceil(length/8);
  for(let j=0;j<runs;j++){
    const span=length/runs,c=mid-length/2+span*(j+.5);
    register(p(c,h,depth),span/2+.6,()=>{
      const count=Math.round(span/.69);
      for(let i=0;i<count;i++){
        const x=c+span*((i+.5)/count-.5);
        block(x,h-.418,depth+.175,.165,.112,.21,stone);
        if(i%3===0)block(x,h-.096,depth+.41,.047,.149,.139,iron);
      }
    },()=>{
      strap({p},c-span/2,h-.005,c+span/2,h-.005,depth+.467,.023,0x929890);
    });
  }
}

function rangeFace(f,span,openings,end) {
  const {p,block}=f;
  eaves(f,0,span,5.6,0);
  for(const s of [-1,1]){
    const u=s*(span/2-.35);
    surface(16);
    block(u,.67,.067,.7,4.51,.167,stone);
    block(u,4.93,.09,.81,.25,.22,chalk);
    surface(0);
    register(p(u,2.9,0),2.85,()=>{
      surface(16);
      for(let j=0;j<9;j++){
        const w=j%2?.57:.73;
        block(s*(span/2-w/2),.71+j*.466,.141,w,.443,.071,tint(chalk,j%3===1?.93:.99));
      }
      surface(0);
    });
  }
  // The order on the working fronts is shallower than the gate piers.
  // Keep the lantern side of each opening clear of the pilaster cap.
  for(let i=1;i<openings.length;i++){
    const [a,wa]=openings[i-1],[b,wb]=openings[i];
    const left=a+wa/2+(wa>2?1:.36),right=b-wb/2-.36;
    if(right-left<.84 || right-left>4.1)continue;
    const u=(left+right)/2;
    surface(16);
    block(u,.69,.043,.41,4.46,.126,0xf3deb9);
    block(u,4.93,.082,.65,.244,.197,chalk);
    surface(0);
    register(p(u,2.94,0),2.56,()=>{
      surface(16);
      block(u,.71,.097,.57,.31,.164,stone);
      block(u,1.02,.104,.54,.088,.183,chalk);
      block(u,4.83,.1,.5,.092,.174,stone);
      for(const s of [-1,1])block(u+s*.162,1.15,.111,.034,3.65,.023,stone);
      surface(0);
    });
  }
  // Blind masonry bays on the returns, with high slatted air inlets.
  // Work only in the clear intervals between the actual plan openings.
  const edges=[-span/2+.87,...openings.flatMap(([u,w])=>[u-w/2-.42,u+w/2+.42]),span/2-.87];
  for(let j=0;j<edges.length;j+=2){
    const len=edges[j+1]-edges[j],count=Math.max(1,Math.round(len/5));
    if(len<2.9)continue;
    for(let k=0;k<count;k++){
      const u=edges[j]+len*(k+.5)/count;
      if(!end && len<5)continue;
      const w=Math.min(3.72,len/count-.42);
      surface(37);
      block(u,3.37,.036,1.79,.94,.096,brick);
      surface(0);
      block(u,3.49,.092,1.46,.68,.06,iron);
      for(let i=0;i<4;i++)block(u,3.52+i*.165,.14,1.43,.079,.114,pine);
      surface(16);
      block(u,3.29,.088,1.96,.144,.26,stone);
      surface(0);
      register(p(u,2.8,0),3.36,()=>{
        surface(16);
        for(const s of [-1,1]){
          block(u+s*w/2,.7,.043,.136,4.47,.13,0xf0dcb6);
          block(u+s*.73,3.46,.125,.071,.739,.087,oak);
        }
        block(u,1.04,.042,w,.095,.11,stone);
        block(u,4.61,.042,w,.095,.11,chalk);
        surface(0);
      });
    }
  }
}

function doubleDoor(f,u,height,coach,w) {
  const {p,block}=f,h=height-(coach?1.24:1.06),rise=coach?.52:.37;

  block(u,-.21,.14,2*w+.17,.25,.37,stone);
  // The tall carriage stable has a fixed ventilator between the
  // moving leaves and the springing of the fanlight.
  if(!coach && h>3.3) {
    block(u,3.22,.074,2*w,h-3.22,.128,0x322c25);
    for(let i=0;i<4;i++) block(u,3.24+i*.126,.144,2*w,.058,.065,oak);
  }
  for(const s of [-1,1]) {
    const a=u+s*(w+.11);
    surface(37);
    block(a,.03,.09,.26,h+.02,.21,brick);
    surface(16);
    block(a,-.39,.1,.39,.84,.35,stone);
    block(a,h-.17,.09,.36,.2,.28,chalk);
    surface(0);
  }
  // Shallow segmental head with radial glazing bars and inset keystone.
  const arch=(i,r)=>p(u+Math.cos(i*Math.PI/18)*(w+r),h+(rise+r)*Math.sin(i*Math.PI/18),.153);
  for(let i=0;i<18;i++) {
    tri(p(u,h,.153),arch(i,0),arch(i+1,0),glass);
    quad(arch(i,0),arch(i+1,0),arch(i+1,.215),arch(i,.215),tint(brick,i%2?.94:1.08));
    if(i%3===0 && i) {
      const [x,y]=[w*Math.cos(i*Math.PI/18),rise*Math.sin(i*Math.PI/18)];
      strap(f,u,h,u+x,h+y,.167,.047,chalk);
    }
  }
  archivolt(f,u,h,w,rise,18,.215,false);
  register(p(u,h/2,0),Math.hypot(w+.38,h/2+.15),()=>{
    for(const s of [-1,1]){
      const x=u+s*(w+.11);
      for(let y=.52;y<h-.21;y+=.165)strap(f,x-.128,y,x+.128,y,.201,.014,0xc7ad91);
      block(x,.39,.125,.38,.078,.311,chalk);
      block(x,h-.225,.104,.31,.057,.25,stone);
    }
  });
  block(u,h-.038,.17,2*w,.067,.04,chalk);
  block(u,h+rise-.044,.17,.32,.29,.085,chalk);
}

function vent(f,u,h) {
  const {block,roof,p}=f;
  block(u,h-.54,0,1.63,.89,1.63,lead);
  block(u,h+.27,0,1.41,1.06,1.41,iron);
  for(const i of [-1,1]) for(const j of [-1,1]) block(u+i*.69,h+.26,j*.69,.14,1.16,.14,chalk);
  for(let j=0;j<5;j++) block(u,h+.31+j*.19,0,1.54,.086,1.54,pine);
  roof(u,h+1.33,0,2.01,2.01,.94,.2,.2,lead);
  ring(...p(u,h+2.26,0),.067,.33,.045,iron,6);
  ring(...p(u,h+2.57,0),.119,.17,.089,brass,7);
}

// Axles run across the yard, with the shafts pointing towards the fork.
function wagon(terrain,frame) {
  const [x,centre]=stableLots[0],z=centre+1.2;
  // Bed the iron tyres into the gravel on the crossfall of the yard.
  const bed=Math.min(...[-1,1].flatMap(s=>[-1,1].map(t=>terrain(x+s*.875,z+t*1.06))));
  const {p,block}=frame(x,bed,z,-Math.PI/2);
  const beam=0x80472d,paint=0x435443;
  for(const [u,r] of [[-1.02,.692],[1.08,.521]]) {
    block(u,r-.067,0,.15,.134,1.9,iron);
    block(u,r,.0,.25,.81-r,1.22,beam);
    for(const s of [-1,1]) {
      const v=s*.875;
      const rim=(i,k,d)=>p(u+Math.cos(i*TAU/24)*k,r+Math.sin(i*TAU/24)*k,v+d);
      for(let i=0;i<24;i++) {
        for(const k of [r-.085,r])
          quad(rim(i,k,-.049),rim(i+1,k,-.049),rim(i+1,k,.049),rim(i,k,.049),k===r?iron:beam);
        for(const d of [-.05,.05]) {
          quad(rim(i,r-.085,d),rim(i+1,r-.085,d),rim(i+1,r,d),rim(i,r,d),beam);
          if(i%2===0) strap({p},u,r,u+Math.cos(i*TAU/24)*(r-.074),r+Math.sin(i*TAU/24)*(r-.074),v+d*.61,.052,oak);
        }
      }
      block(u,r-.107,v,.22,.214,.294,beam);
      block(u,r-.06,v+s*.156,.12,.12,.055,iron);
    }
  }
  for(let i=-3;i<=3;i++) block(0,.8,i*.197,3.34,.069,.19,ash);
  for(const s of [-1,1]) {
    block(2.61,.655,s*.504,3.2,.084,.073,oak);
    block(4.05,.651,s*.504,.165,.094,.078,iron);
    for(let j=0;j<4;j++) {
      block(0,.877+j*.148,s*.689,3.28,.134,.065,tint(paint,j%2?1:.92));
      block(s*1.59,.877+j*.148,0,.076,.134,1.32,oak);
    }
    for(let j=-2;j<=2;j++) block(j*.768,.71,s*.734,.092,.832,.053,beam);
    block(0,1.469,s*.701,3.46,.052,.1,ash);
    for(let k=0;k<3;k++) {
      const pt=p(-1.1+k*.57,.85,s*.27);
      ring(...pt,.238,.39,.262,0xcab380,7);
      ring(pt[0],pt[1]+.39,pt[2],.262,.18,.066,0xc0a16e,7);
      ring(pt[0],pt[1]+.57,pt[2],.061,.06,.092,0xd4bc89,6);
    }
  }
  block(1.16,1.51,0,.48,.087,1.58,ash);
}

// Open timber leaves are cut by yardShell. Each wall has the outward +v
// normal, so the plan's signed offset is reversed on two of the faces.
function casement(f,u,y,w,h,grand=false) {
  const {block,p}=f,r=w/2,rise=Math.min(r,h*.4),spring=y+h-rise;
  surface(15);
  quad(p(u-r,y,.056),p(u+r,y,.056),p(u+r,spring,.056),p(u-r,spring,.056),glass);
  const edge=(i,k,v)=>p(u+(r+k)*Math.cos(i*Math.PI/12),spring+(rise+k)*Math.sin(i*Math.PI/12),v);
  for(let i=0;i<12;i++)tri(p(u,spring,.056),edge(i,0,.056),edge(i+1,0,.056),glass);
  surface(0);
  for(let i=0;i<12;i++)quad(edge(i,0,.12),edge(i+1,0,.12),edge(i+1,.18,.12),edge(i,.18,.12),grand?chalk:stone);
  archivolt(f,u,spring,r,rise,12,.18,grand);
  surface(16);
  for(const s of [-1,1])block(u+s*(r+.09),y,.086,.185,spring-y,.17,grand?chalk:stone);
  block(u,y-.15,.093,w+.53,.17,.32,stone);
  block(u,spring-.07,.103,w+.37,.102,.134,chalk);
  surface(0);
  block(u,y,.083,.062,spring-y,.072,pine);
  register(p(u,y+h/2,0),h*.74+.71,()=>{
    block(u,y-.06,.178,w+.59,.062,.19,chalk);
    for(const s of [-1,1]){
      block(u+s*r,y-.266,.087,.185,.124,.188,stone);
      block(u+s*(r-.027),y,.087,.053,spring-y,.072,pine);
    }
    for(let j=1;j<6;j++)strap(f,u,spring,u+r*Math.cos(j*Math.PI/6),spring+rise*Math.sin(j*Math.PI/6),.098,.04,chalk);
    for(const s of [-1,1])block(u+s*w*.25,y,.083,.043,spring-y,.073,pine);
    for(const t of [.33,.67])block(u,y+t*(spring-y),.082,w,.05,.067,pine);
  });
}

const ochre=0xe8ce9f,slate=0x505e62;
export function grandShell(q,terrain,frame) {
  const {x,z,w,d,id,windows,doors}=q,base=terrain(x,z)+.04;
  const f=frame(x,base,z),{block,roof}=f;
  const front=id==='harness'||id==='orders',h=5.6;
  surface(30);block(0,-.3,0,w,h+.3,d,ochre);
  surface(13);block(0,-1,0,w+.14,1.57,d+.14,stone);
  surface(0);
  block(0,.55,0,w+.25,.15,d+.25,chalk);
  block(0,h-.42,0,w+.29,.22,d+.29,chalk);
  roof(0,h,0,w+.82,d+.82,3.52,w>d?w-13:.16,d>w?d-13:.16,slate);
  // Folded lead ridges, with collars set over the joints.
  const ridge=frame(x,base,z,w>d?0:Math.PI/2),length=Math.max(w,d)-13;
  ridge.block(0,9.047,0,length+.21,.146,.314,lead);
  for(let u=-length/2;u<length/2;u+=2.1)ridge.block(u,9.072,0,.062,.14,.346,0x787b76);
  if(front){
    const s=id==='harness'?1:-1;
    surface(30);
    block(0,4,s*21,w+.14,2.85,10,ochre);
    surface(16);
    block(0,6.51,s*21,w+.55,.22,10.43,chalk);
    roof(0,6.85,s*21,w+1,10.96,3.68,10,.12,slate);
    vent(f,0,9.05);
  }else for(const s of [-1,1]){
    const along=w>d;
    vent(frame(x+(along?s*w*.23:0),base,z+(along?0:s*d*.23)),0,h+(3.52));
  }
  function plane([side,a]){
    const dx=side==='x+'?1:side==='x-'?-1:0,dz=side==='z+'?1:side==='z-'?-1:0;
    return [frame(x+dx*w/2,base,z+dz*d/2,Math.atan2(-dx,dz)),a*(dz||-dx)];
  }
  for(const side of ['x-','x+','z-','z+']){
    const [g]=plane([side,0]),span=side[0]==='x'?d:w;
    // Skip party walls. The gatehouse and raised end pavilions have
    // their own cornices and the same two clear entrance faces.
    if(front && side===(id==='harness'?'z-':'z+'))continue;
    if(w>d && side[0]==='x')continue;
    const bays=[...doors,...windows].filter(b=>b[0]===side)
      .map(b=>[plane(b)[1],b[2]]).sort((a,b)=>a[0]-b[0]);
    if(front && side[0]==='x'){
      const sign=(id==='harness'?1:-1)*(side==='x-'?1:-1);
      eaves(g,sign*21,10,6.85,.07);
      eaves(g,-sign*1.5,35,h,0);
      continue;
    }
    rangeFace(g,span,bays,span===Math.min(w,d));
  }
  for(const bay of windows){
    const [g,u]=plane(bay),grand=front&&bay[0]==='x-',large=bay[2]>3;
    casement(g,u,grand?large?.89:1.03:1.48,bay[2],grand?large?4.68:3.21:1.91,grand);
    if(grand&&!large)g.block(u+(id==='harness'?2.03:-2.03),.71,.086,.3,4.46,.21,chalk);
  }
  for(const door of doors){
    const [g,u]=plane(door),wide=door[2]>2,coach=id==='coach'&&door[2]>4;
    const h=coach?3.62:door[2]>4?4.12:wide?3.18:2.37;
    doubleDoor(g,u,h+(coach?1.24:1.06),coach,door[2]/2);
    // Small round loft grilles over the carriage and riding aisles.
    if(wide && h<=3.62){
      const y=coach?4.79:4.53,r=coach?.232:.326;
      const arc=(i,d,v)=>g.p(u+(r+d)*Math.cos(i*TAU/20),y+(r+d)*Math.sin(i*TAU/20),v);
      for(let i=0;i<20;i++){
        tri(g.p(u,y,.033),arc(i,0,.033),arc(i+1,0,.033),iron);
        quad(arc(i,0,.033),arc(i+1,0,.033),arc(i+1,.111,.142),arc(i,.111,.142),i%5?stone:chalk);
        quad(arc(i,.111,.142),arc(i+1,.111,.142),arc(i+1,.111,0),arc(i,.111,0),0x99846a);
      }
      register(g.p(u,y,0),.56,()=>{
        for(let i=-2;i<=2;i++){
          const a=i*r*.347,b=Math.sqrt(r*r-a*a);
          g.block(u,y+a-.017,.067,b*2,.034,.045,0x78806b);
        }
      });
    }
    if(wide)yardLamp(g,u+door[2]/2+.64,2.84,0,1);
    const row=v=>(a,t=0)=>g.p(u+a-door[2]/2,.025+t,v);
    surface(14);
    quad(row(.1)(0),row(.1)(door[2]),row(1.57)(door[2]),row(1.57)(0),stone);
    surface(0);wornEntry(g.p,u,door[2],coach,row(.1),row(1.57));
  }
}

function clockArch(terrain,frame) {
  const y=terrain(113,-255)+.04;
  const f=frame(113,y,-255,Math.PI/2),{block,roof,p}=f;
  surface(30);
  block(0,6,0,20,5.15,20,ochre);
  for(const s of [-1,1]) {
    surface(30);
    block(6.5*s,-.26,0,7,6.26,20,ochre);
    surface(16);
    block(6.5*s,-.35,0,7,.97,20.15,stone);
    block(6.5*s,2.86,0,7.19,.19,20.24,chalk);
  }
  for(const h of [6.79,10.78])block(0,h,0,20.47,.26,20.47,chalk);
  surface(0);
  roof(0,11.15,0,20.83,20.83,2.95,13,4,slate);
  const arc=(j,r,d)=>p(Math.cos(Math.PI*j/24)*r,3+Math.sin(Math.PI*j/24)*r,d);
  for(let i=0;i<24;i++) {
    quad(arc(i,3,-10),arc(i+1,3,-10),arc(i+1,3,10),arc(i,3,10),0xb39e7b);
    for(const t of [-10,10]){
      const a=arc(i,3,t),b=arc(i+1,3,t);
      quad(a,b,[b[0],y+6,b[2]],[a[0],y+6,a[2]],ochre);
      const v=t*1.025;
      quad(arc(i,3,v),arc(i+1,3,v),arc(i+1,3.75,v),arc(i,3.75,v),tint(chalk,i%2?.95:1.04));
    }
  }
  for(const s of [-1,1]){
    const face=frame(113-s*10,y,-255,s*Math.PI/2);
    eaves(face,0,20,11.15,0);
    register(face.p(0,4.8,0),4.5,()=>{
      const at=(j,r,v)=>face.p(Math.cos(j*Math.PI/24)*r,3+Math.sin(j*Math.PI/24)*r,v);
      surface(16);
      for(let i=0;i<24;i++){
        for(const r of [3,3.75])quad(at(i,r,0),at(i+1,r,0),at(i+1,r,.25),at(i,r,.25),0x958266);
        quad(at(i,3.75,.271),at(i+1,3.75,.271),at(i+1,3.85,.12),at(i,3.85,.12),chalk);
        if(i)quad(at(i-.024,3,.256),at(i+.024,3,.256),at(i+.024,3.75,.256),at(i-.024,3.75,.256),0x927d64);
      }
      surface(0);
      for(const k of [-1,1]){
        face.block(k*3.44,2.78,.153,.88,.19,.34,chalk);
        for(let j=1;j<6;j++)strap(face,k*3,.46*j,k*3.8,.46*j,.276,.024,0xa0896b);
      }
    });
    for(const k of [-1,1]){
      face.block(k*3.4,0,.129,.8,3,.28,chalk);
      face.block(k*9.5,.51,.114,.92,10.22,.24,chalk);
      casement(face,k*6.39,1.47,1.93,3.12,true);
      casement(face,k*6.39,7.52,1.84,2.77,true);
      yardLamp(face,k*4.34,3.84,.06,1);
      for(let i=1;i<=10;i++)face.block(k*9.5,i*.62,.242,.93,.034,.03,stone);
    }
    casement(face,0,7.47,2.66,2.87,true);
    face.block(0,6.16,.3,1.07,1.07,.26,stone);
    const g=(u,h)=>face.p(u,h,.45);
    quad(g(-.46,7.17),g(.46,7.17),g(.36,6.55),g(-.36,6.55),pine);
    tri(g(-.36,6.55),g(.36,6.55),g(0,6.27),pine);
    strap(face,-.32,6.85,.32,6.85,.472,.109,brass);
    strap(face,0,6.47,0,7.08,.472,.102,brass);
  }
  surface(30);
  block(0,13.47,0,4.13,4.04,4.13,ochre);
  surface(16);
  for(const a of [-1,1])for(const b of [-1,1]){
    block(a*1.956,14.03,b*1.956,.332,3.37,.332,chalk);
    block(a*1.956,17.11,b*1.956,.446,.236,.446,stone);
  }
  block(0,14.04,0,4.32,.136,4.32,chalk);
  block(0,17.31,0,4.42,.086,4.42,stone);
  surface(0);
  block(0,17.4,0,4.63,.25,4.63,chalk);
  const copper=0x49675c;
  roof(0,17.65,0,4.94,4.94,.53,3.38,3.38,copper);
  roof(0,18.18,0,3.38,3.38,.84,1.6,1.6,copper,false,4,false);
  roof(0,19.02,0,1.6,1.6,1.53,.17,.17,copper,false,4,false);
  ring(...p(0,20.55,0),.19,.28,.19,brass,8);
  block(0,20.68,0,.084,1.26,.084,brass);
  block(0,21.42,0,1.51,.09,.073,brass);
  tri(p(.44,21.18,0),p(.44,21.73,0),p(1.02,21.48,0),brass);
  for(const side of [-1,1]){
    const g=frame(113,y+15.48,-255,side*Math.PI/2);
    register(g.p(0,0,2.12),1.74,()=>{
      loop(g,0,0,2.127,1.28,1.28,.036,iron);
      loop(g,0,0,2.187,1.5,1.5,.046,lead);
      for(let i=0;i<60;i++)if(i%5){
        const a=i*TAU/60;
        strap(g,1.17*Math.sin(a),1.17*Math.cos(a),1.238*Math.sin(a),1.238*Math.cos(a),2.116,.024,iron);
      }
      g.block(0,-.074,2.2,.148,.148,.061,brass);
    });
    const at=(a,r,v)=>g.p(Math.sin(a)*r,Math.cos(a)*r,v);
    for(let j=0;j<36;j++){
      const a=j*TAU/36,b=(j+1)*TAU/36;
      tri(g.p(0,0,2.09),at(a,1.34,2.09),at(b,1.34,2.09),chalk);
      quad(at(a,1.34,2.09),at(b,1.34,2.09),at(b,1.53,2.18),at(a,1.53,2.18),brass);
      if(j%3===0)strap(g,.98*Math.sin(a),.98*Math.cos(a),1.25*Math.sin(a),1.25*Math.cos(a),2.13,.084,iron);
    }
    for(const [a,r] of [[-1,.84],[.49,1.09]])strap(g,0,0,r*Math.sin(a),r*Math.cos(a),2.18,.09,iron);
  }
}

export function buildStableDetails(tree,terrain,frame) {
  const rnd=randomStream(1889);
  clockArch(terrain,frame);
  for(const [x,z,w,d] of stableLots.slice(6,8)){
    const y=terrain(x,z);
    const a=x-4.13;
    ring(a,y-.15,z,.26,2.42,.21,iron,10);
    for(const h of [.14,.48,1.71,2.19])ring(a,y+h,z,.29,.074,.29,iron,10);
    ring(a,y+2.26,z,.3,.21,.045,iron,10);
    box(a+.76,y+1.86,z,1.5,.17,.18,iron);
    ring(a+1.44,y+1.69,z,.13,.34,.096,iron,8);
    box(a-.51,y+1.49,z,.09,.66,.095,iron);
    box(a-.3,y+2.12,z,.55,.1,.098,iron);
    box(a-.65,y+1.44,z,.39,.115,.13,oak);
    box(x,y-.15,z,w,.88,d,stone);
    box(x,y+.74,z,w-.27,.023,d-.27,0x547876);
    for(const s of [-1,1]){
      box(x+s*(w-.15)/2,y+.73,z,.16,.18,d,stone);
      box(x,y+.73,z+s*(d-.15)/2,w,.18,.16,stone);
    }
  }
  wagon(terrain,frame);
  for(const [x,z,w,d] of stableLots.slice(2,4)) {
    const y=terrain(x,z), {block,p}=frame(x,y,z,-Math.PI/2);
    for(const s of [-1,1]) {
      const u=s*(d/2-.11);
      block(u,-.26,0,.185,1.57,.185,oak);
      block(u,1.29,0,.204,.052,.204,iron);
      loop({p},u,.973,.129,.066,.066,.02,iron);
    }
    block(0,1.05,0,d,.153,.144,oak);
    if(x===stableLots[2][0]) block(.57,1.211,0,1.18,.024,.28,pine);
    railWear({p,block},d);
    // A lead shank hitched to the rail and the loose end coiled clear
    // of the path. The leather keeper sits over the horizontal bar.
    const tie=-d*.27;
    for(const a of [-.022,.022]) {
      block(tie+a,1.204,0,.039,.026,.19,leather);
      block(tie+a,1.014,.089,.039,.208,.027,leather);
    }
    block(tie,1.07,.112,.097,.054,.019,brass);
    for(let i=0;i<3;i++) loop({p},tie+.043*i,.704+.026*i,.113+i*.008,.146+i*.027,.316,.021,i===1?0x967143:0xad8956);
    strap({p},tie+.106,.992,tie+.45,.264,.139,.031,0x9e7847);
    // Folded woollen saddlecloth.
    if(x===stableLots[2][0]) for(const s of [-1,1]) {
      block(.57,.42,s*.106,1.18,.81,.045,pine);

      const fold=(i,b)=>p(.57+i*.049,b,s*(.147+.015*Math.cos(i*1.46)+.009*Math.sin(i*.52+b*4)));
      for(let i=-12;i<12;i++) {
        const hem=j=>.424+.018*Math.sin(j*.63);
        const col=tint(pine,.94+.18*Math.sin(i*1.46));
        quad(fold(i,hem(i)),fold(i+1,hem(i+1)),fold(i+1,1.212),fold(i,1.212),col);
        const line=(j,b)=>p(.57+j*.049,hem(j)+b,s*(.155+.015*Math.cos(j*1.46)+.009*Math.sin(j*.52+2)));
        quad(line(i,.068),line(i+1,.068),line(i+1,.102),line(i,.102),ash);
      }
    }
  }
  const [sx,sz]=stableLots[1],step=frame(sx,terrain(sx,sz),sz);
  for(let i=0;i<3;i++)step.block(0,-.22,(1-i)*.36,1.23,.45+i*.22,.36,stone);
  for(let i=0;i<3;i++) {
    const y=.233+i*.22,z=(1-i)*.36;
    for(let j=0;j<26;j++) {
      const a=(rnd()-.5)*.89,b=z+.012+.127*rnd();
      tri(step.p(a,y,b),step.p(a+.08,y,b+.007),step.p(a+.023,y,b-.056),
        j%4?0x9f907c:0xd1bfa2);
    }
  }
  for(const [x,z] of stableLots.slice(4,6)) {
    const y=terrain(x,z);
    ring(x,y-.14,z,.394,.68,.458,oak,12);
    ring(x,y+.54,z,.458,.55,.395,oak,12);
    ring(x,y+1.093,z,.352,.01,.352,0x4d625e);
    register([x,y+.7,z],1.3,()=>{
      for(let i=0;i<12;i++) {
        const a=i*TAU/12;
        const at=(b,r,t)=>[x+r*Math.cos(a+t),y+b,z+r*Math.sin(a+t)];
        for(const [b,r,h,R] of [[0,.41,.54,.462],[.54,.462,1.09,.399]])
          quad(at(b,r,0),at(b,r,.023),at(h,R,.023),at(h,R,0),0x503725);
        if(i%3===0) tri(at(1.09,.402,0),at(1.09,.402,.15),at(.59,.46,.046),0x67492f);
      }
    });
    for(const h of [.08,.28,.81,1.02]) {
      const r=.411+.067*Math.min(h,1.09-h)/.54;
      ring(x,y+h,z,r,.046,r,iron,12);
    }
  }
}

// All chipping is fixed to a particular leaf or flagstone. Interpolate
// the sloping aprons so hoof marks do not detach on the uphill side.
function wornEntry(p,u,w,coach,top,edge) {
  const [x,,z]=p(u,0,0),seed=Math.round(8191*x+509*z);
  const rng=randomStream(seed),half=w/2;
  const flag=(a,t,h=.006)=>{
    const A=top(a+half,.025),B=edge(a+half);
    return A.map((v,i)=>v+(B[i]-v)*t+(i===1?h:0));
  };
  surface(0);
  const n=Math.ceil(w/.76);
  for(let i=1;i<n;i++) {
    const a=w*i/n-half;
    quad(flag(a,0),flag(a+.014,0),flag(a+.014,1),flag(a,1),0x776a56);
  }
  for(const s of [-1,1]) {
    const a=s*(half-.058);
    for(let j=0;j<7;j++) {
      const b=.11+j*.042,delta=.024+.067*rng();
      tri(p(u+a,b,.279),p(u+a+s*delta,b+.024,.279),p(u+a-s*.05,b+.074,.279),0x948369);
    }
    if(coach) {
      const a=.895*s;
      for(let j=0;j<7;j++) {
        const b=j/7,t=a+(rng()-.5)*.042;
        quad(flag(t-.05,b),flag(t+.034,b),flag(t+.043,b+.13),flag(t-.042,b+.13),tint(0x968369,.92+.12*rng()));
      }
    } else {
      const a=s*(.19+.082*rng()),b=.45+.205*s;
      const toe=(i,r)=>flag(a+Math.sin(i*.45)*r,b+Math.cos(i*.45)*r,.008);
      for(let j=-5;j<5;j++) if(rng()>.19)
        quad(toe(j,.072),toe(j+1,.072),toe(j+1,.095),toe(j,.095),0x877358);
    }
  }
  register(p(u,1,.3),w*.68+1,()=>{
    const r=randomStream(seed+497);
    for(const s of [-1,1]) {
      for(let i=0;i<27;i++) {
        const t=s*(half-.09)*r(),b=.954-.14*r();
        tri(flag(t,b,.011),flag(t+.016,b,.011),flag(t+.111,b+.037,.017),i%4?0x9f854f:0x655741);
      }
    }
  });
}
function railWear({p,block},length) {
  const [x,,z]=p(0,0,0),rnd=randomStream(Math.round(x*2017-z*31));
  for(const s of [-1,1]) {
    const u=s*(length/2-.38);
    // Repeated turns of the lead rope burnish the rail.
    for(let j=0;j<16;j++) {
      const a=u+(rnd()-.5)*.295;
      quad(p(a,1.206,-.069),p(a+.014,1.206,-.069),p(a+.026,1.206,.072),p(a+.01,1.206,.072),
        j%3?0xb48a58:0x674226);
    }
    block(s*(length/2-.11),.036,0,.194,.129,.194,iron);
  }
}

// Hinge-local coordinates. Both hands use the same mesh. The renderer
// mirrors the horizontal axis and swings the complete leaf as one piece.
export function stableLeaf(w,h,coach,plain) {
  const colour=coach?pine:0x70503a,mid=1.34;
  const f={p:(x,y,z)=>[x,y,z]};
  const rand=randomStream(coach?1861:1889);
  surface(25);
  box(w/2,.018,0,w-.008,h-.018,.068,plain?colour:0x483323);
  if(!plain) for(let j=0;j<9;j++) {
    const l=w*j/9+.006,r=w*(j+1)/9-.006;
    quad([l,.026,.04],[r,.026,.04],[r,h-.02,.04],[l,h-.02,.04],tint(colour,.88+.22*rand()));
  }
  surface(0);
  if(coach) {
    for(const t of [.27,.73]) {
      box(w*t,h-.91,.053,.86,.59,.032,glass);
      if(!plain) {
        for(const i of [-1,0,1]) box(w*t+i*.425,h-.92,.077,.04,.61,.035,ash);
        for(const i of [-1,1]) box(w*t,h-.626+i*.297,.077,.89,.04,.036,ash);
      }
    }
  } else {
    box(w/2,mid-.13,.052,w-.023,.19,.042,oak);
    box(w/2,mid+.37,.053,w*.72,h-mid-.86,.061,0x281f1b);
    if(!plain) {
      for(let k=-4;k<=4;k++) box(w*(.5+k*.073),mid+.33,.091,.028,h-mid-.78,.038,iron);
      box(w/2,mid+.31,.094,w*.77,.08,.085,ash);
    }
  }
  if(plain) return;
  for(const y of [.065,h-.16]) box(w/2,y,.055,w-.025,.105,.046,colour);
  box(w-.052,.04,.059,.084,h-.07,.042,colour);
  strap(f,.08,.23,w-.09,coach?h-1.06:mid-.17,.069,.095,tint(colour,1.35));
  for(const y of coach?[.32,h-1.09,h-.23]:[.27,mid-.19,mid+.17,h-.27]) {
    box(w*.24,y,.087,w*.47,.07,.042,iron);
    for(const t of [.08,.29]) box(w*t,y+.009,.113,.039,.05,.022,0x918571);
  }
  for(const side of [-1,1]) {
    box(w-.17,1.09,side*.09,.12,.17,.06,iron);
    loop(f,w-.17,1.09,side*.124,.048,.072,.021,brass);
  }
  for(let i=0;i<13;i++) {
    const x=.14+rand()*(w-.38);
    tri([x,.205,.046],[x+.042,.205,.046],[x+.013,.247+rand()*.163,.046],coach?0x856044:0xa3774c);
  }
}
