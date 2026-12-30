// Plate V at twice page size. Register the two enclosures to the well on IV.
// The buildings are drawn looking north, with their altars at the east end.
import {frame} from './buildings.js';
import {box,quad,ring,tri,tint,surface,randomStream} from './mesh.js';
import {terrain,trees} from './estate.js';

import {village,churchSite as site,parsonageSites as houses,churchFences} from './villagePlan.js';
const lime=0xfff6df,stone=0xc8b698,cream=0xf6e5bd,oak=0x996c48;
const lead=0x475255,iron=0x403831,shingle=0x70574a,glass=0x577279,brass=0xe4b254;

function local(a,b,turn=0) {
  const [x,z]=site([a,b]);
  return frame(x,terrain(x,z),z,turn-Math.PI/2);
}

// Round-headed lights, with louvres in the upper stage of the west tower.
function light({p,block},u,v,side,y,w,h,bell=false) {
  const r=w/2, spring=y+h-r;
  const offset=t=>v+side*t;
  for(const [extra,depth,col] of [[.24,.04,stone],[.17,.065,cream],[.08,.085,iron],[0,.11,bell?0x352c26:glass]]) {
    const radius=r+extra,at=(du,dy)=>p(u+du,dy,offset(depth));
    if(!extra&&!bell) surface(2);
    quad(at(-radius,y),at(radius,y),at(radius,spring),at(-radius,spring),col);
    const arc=j=>at(radius*Math.cos(j*Math.PI/10),spring+radius*Math.sin(j*Math.PI/10));
    for(let j=0;j<10;j++) tri(at(0,spring),arc(j),arc(j+1),col);
    surface(0);
  }
  block(u,y-.16,offset(.13),w+.6,.17,.4,stone);
  for(let i=1;i<(bell?9:5);i++) block(u,y+(spring-y)*i/(bell?9:5),offset(.145),w,bell?.14:.047,bell?.22:.046,bell?0x80654d:stone);
  block(u,y,offset(.18),.077,h,.07,bell?iron:stone);
}

function cross(f,u,h,v,size,col=iron) {
  f.block(u,h,v,.075*size,size,.075*size,col);
  f.block(u,h+size*.62,v,.64*size,.065*size,.075*size,col);
}
function fleche(f,u,y,size) {
  for(const [h,r,b,t,col] of [
    [0,.59,1.42,.59,lead],[1.42,.59,.61,.82,lead],[2.03,.82,.47,.71,lead],
    [2.5,.71,1.11,.07,lead],[3.61,.13,.22,.23,brass],[3.83,.23,.19,.09,brass]
  ]) ring(...f.p(u,y+h*size,0),r*size,b*size,t*size,col,8);
  cross(f,u,y+4*size,0,size*1.42);
}

function latinChurch() {
  const f=local(490,459),{p,block,roof}=f;
  const west=local(490,459,Math.PI/2);
  block(0,-1.5,0,27,2.24,12.25,stone);
  block(0,.72,0,27,9.24,12,lime);
  block(0,9.32,0,27.4,.37,12.46,cream);
  for(const s of [-1,1]) {
    for(let i=0;i<=5;i++) {
      const u=-11.95+4.92*i;
      block(u,.69,6*s,.85,8.37,.44,cream);
      block(u,8.9,6*s,1.13,.39,.61,stone);
      if(i<5) light(f,u+2.46,6*s,s,3.19,1.93,4.58);
    }
    tri(p(s*13.5,9.8,-6),p(s*13.5,9.8,6),p(s*13.5,17.79,0),lime);
  }
  roof(0,9.98,0,28.4,13,7.91,28.4,.16,shingle);
  fleche(f,6.5,17.7,1);
  // Polygonal east end of the short chancel.
  block(16.12,-1,0,5.28,9.56,8,lime);
  block(16.12,-1.25,0,5.3,1.95,8.22,stone);
  for(const s of [-1,1]) {
    light(f,16.13,4*s,s,2.6,1.78,4.4);
    const a=p(18.76,0,s*4),b=p(22.4,0,s*2);
    quad([a[0],a[1]-1.25,a[2]],[b[0],b[1]-1.25,b[2]],p(22.4,8.6,2*s),p(18.76,8.6,4*s),lime);
    for(const [u,v] of [[18.76,4],[22.4,2]]) block(u,-1,s*v,.27,9.14,.32,cream);
  }
  block(22.35,-1.25,0,.1,9.85,4,lime);
  roof(17.8,8.61,0,10.33,9,5.71,5.01,.14,shingle);
  block(8.94,-1,-8.39,7,5.52,5,lime);
  roof(8.94,4.52,-8.39,7.64,5.92,2.96,.12,4.4,shingle);
  f.bay(8.45,1.47,-10.89,1.06,1.94,-1);
  west.bay(-8.91,.04,-12.44,1.22,2.29,-1,'door');
  // The bell chamber clears the nave ridge (17.89 m) on all four sides.
  const u=-14.2, bellFloor=17.02, eaves=bellFloor+9.41;
  block(u,-1.55,0,6.6,eaves+1.24,7.6,lime);
  for(const [y,h,col] of [[-1.55,2.29,stone],[10.02,.42,cream],[bellFloor,.42,cream],
                           [eaves-.93,.69,cream],[eaves-.24,.22,stone]])
    block(u,y,0,7.02,h,7.99,col);
  for(const s of [-1,1]) {
    for(const t of [-1,1]) block(u+s*3,.65,t*3.52,.74,eaves-1.58,.73,cream);
    light(f,u,3.8*s,s,2.95,1.74,4.65);
    light(f,u-1.12,3.8*s,s,12.07,1.05,3.1);
    light(f,u,3.8*s,s,bellFloor+2.05,1.88,4.22,true);
    light(west,0,-u+s*3.3,s,bellFloor+2.05,1.88,4.22,true);
  }
  light(west,0,17.5,1,12.07,1.25,3.1);
  light(west,0,17.5,1,5.75,1.75,3.31);
  west.bay(0,.09,17.5,2.52,3.85,1,'door');
  for(const s of [-1,1]) west.block(s*1.64,.01,17.78,.5,4.2,.68,cream);
  west.block(0,4.16,17.81,4.16,.3,.89,stone);
  roof(u,eaves,0,7.7,8.35,1.29,4.59,5,lead);
  roof(u,eaves+1.29,0,4.59,5,1.72,2.52,2.71,lead);
  roof(u,eaves+3.01,0,2.52,2.71,4.49,.12,.12,lead);
  ring(...p(u,eaves+7.5,0),.22,.4,.13,brass,8);
  cross(f,u,eaves+7.86,0,2.17);
}

// The tripartite cerkiew. The projecting apron runs round all three log pens.
function cerkiew() {
  const f=local(709,691),{block,roof}=f;
  for(const [u,w,d,h] of [[-10,8,8,6.36],[11.5,11,8,6.36],[0,12,12,8.24]]) {
    block(u,-1.1,0,w,1.56,d,stone);
    block(u,.43,0,w,h-.43,d,oak);
    for(let i=0;i<4;i++) {
      const a=i%2?d:w,b=i%2?w:d;
      const face=local(709,691,i*Math.PI/2), c=Math.cos(i*Math.PI/2),s=Math.sin(i*Math.PI/2);
      const plane=b/2-u*s;
      if(u && i%2 && u*s>0) continue;
      for(let j=.52;j<h;j+=.24) {
        const pt=(du,y)=>face.p(u*c+du,y,plane+.018);
        quad(pt(-a/2,j),pt(a/2,j),pt(a/2,j+.046),pt(-a/2,j+.046),0x624738);
      }
      for(const k of [-1,1]) face.block(u*c+k*(a/2-.25),.4,plane,.28,h-.4,.31,0xb3875f);
      if(i%2===0) {
        for(const du of (u?[0]:[-2.45,2.45])) face.bay(u*c+du,3.49,plane,1.16,1.65,1);
      }
    }
    roof(u,2.3,0,w+1.81,d+1.85,.94,w-.05,d-.05,shingle);
    if(u) roof(u,h,0,w+1.52,d+1.51,3.52,Math.max(1,w-d+1),.15,shingle);
    else {
      roof(0,h,0,13.93,13.93,2.96,7.88,7.88,shingle);
      block(0,11.19,0,7.88,2.14,7.88,0xbc926b);
      for(let i=-4;i<=4;i++) {
        block(i*.83,11.2,0,.056,2.11,7.95,shingle);
        block(0,11.2,i*.83,7.95,2.11,.056,shingle);
      }
      roof(0,13.32,0,9.43,9.43,3.33,1.21,1.21,shingle);
      fleche(f,0,16.65,.69);
    }
  }
  const west=local(709,691,Math.PI/2);
  west.bay(0,.07,14,2.04,2.53,1,'door');
  // Detached belfry, open above the boarded lower stage.
  const bell=local(620,642);
  bell.block(0,-1.2,0,5,6.57,5,oak);
  for(let j=-7;j<=7;j++) {
    bell.block(j*.32,.1,0,.059,5.25,5.08,shingle);
    bell.block(0,.1,j*.32,5.08,5.25,.059,shingle);
  }
  bell.block(0,5.36,0,6,.66,6,0xad8964);
  for(const s of [-1,1]) for(let i=-1.5;i<=1.5;i++) {
    bell.block(i*1.85,6,s*2.78,.46,2.28,.46,oak);
    if(Math.abs(i)<1) bell.block(s*2.78,6,i*1.85,.46,2.28,.46,oak);
  }
  bell.block(0,7.92,0,5.83,.33,.38,iron);
  for(const i of [-1,1]) {
    ring(...bell.p(i*1.3,6.62,0),.82,1.13,.45,0x716245,10);
    ring(...bell.p(i*1.3,6.49,0),.92,.14,.78,0x958260,10);
  }
  bell.roof(0,8.23,0,6.9,6.9,2.81,.15,.15,shingle);
}

function parsonages() {
  for(const [u,v,w,d,turn] of houses) {
    const {block,bay,roof}=local(u,v,turn);
    const shed=w===11,h=shed?3:3.93;
    block(0,-1,0,w+.2,1.48,d+.21,stone);
    block(0,.46,0,w,h-.46,d,shed?oak:cream);
    roof(0,h,0,w+1.02,d+1.02,2.85,w-d,.12,shingle);
    if(shed) bay(0,.03,d/2,3.07,2.43,1,'barn');
    else {
      block(3,h,0,.71,3.48,.71,0xbb7956);
      for(const s of [-1,1]) for(let i=-2;i<=2;i++) {
        const door=i===0&&s===1;
        bay(i*w*.19,door?.09:1.05,s*d/2,1.25,door?2.48:1.61,s,door?'door':'shutter');
      }
      const flank=local(u,v,turn+Math.PI/2);
      for(const s of [-1,1]) for(const offset of [-1.62,1.62]) flank.bay(offset,1.05,s*w/2,1.22,1.61,s,'shutter');
    }
  }
  for(const [u,v] of [[348,286],[1002,450]]) for(let j=0;j<4;j++) {
    for(let k=0;k<11;k++) {
      const [x,z]=site([u+j*22,v+(k-5)*4.37]);
      box(x,terrain(x,z)-.28,z,.89,.47,3.61,0x78573f);
      for(const s of [-1,1]) box(x,terrain(x,z)+.16,z+s*.83,.65,.21,1.34,k%3?0x647239:0x495f31);
    }
  }
}

function precincts(tree) {
  const rnd=randomStream(306);
  // Pales and rails follow the fall towards the well.
  for(const [x,z,a,b] of churchFences) {
    const n=Math.ceil(Math.hypot(a-x,b-z)/.31);
    const pt=(i,h)=>{
      const u=x+(a-x)*i/n,v=z+(b-z)*i/n;
      return [u,terrain(u,v)+h,v];
    };
    for(let i=0;i<n;i++) {
      const col=tint(0xa08460,.88+rnd()*.19),h=1.31+rnd()*.062;
      quad(pt(i,-.2),pt(i+.78,-.2),pt(i+.78,h),pt(i,h),col);
      tri(pt(i,h),pt(i+.78,h),pt(i+.39,h+.15),col);
    }
    for(let i=0;i<n;i+=9) {
      const j=Math.min(i+9,n);
      box(...pt(i,-.3),.22,1.93,.22,shingle);
      for(const h of [.35,1.02]) {
        const p=pt(i,h),q=pt(j,h);
        box((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,Math.hypot(q[0]-p[0],q[2]-p[2]),.126,.14,shingle,Math.atan2(b-z,a-x));
      }
    }
  }
  // Burial ground on the slope behind the priest's garden, plate IV.
  for(const [u,v] of [[436,248],[459,235],[505,253],[431,284],[451,268],[478,281],[516,282],[528,281],[557,264],[585,237]]) {
    const [x,z]=village(u*.8,v*.8),f=frame(x,terrain(x,z),z);
    f.block(.84,-.17,0,2.34,.33,.99,0x706647);
    f.block(0,-.18,0,.55,.56,.75,stone);
    cross(f,0,.36,0,1.12+.66*rnd(),rnd()>.5?stone:shingle);
    trees.push([x,z,.57]);
  }
  for(const [u,v,h] of [
    [388,400,10],[360,490,12],[486,356,9],[599,390,10],[610,538,11],[532,563,12],[635,307,12],
    [651,618,10],[691,603,15],[759,597,13],[827,625,14],[851,676,11],[829,738,15],
    [779,755,13],[735,770,16],[653,757,14],[614,736,12],[611,670,10]
  ]) tree(...site([u,v]),h,true);
}

export function buildChurches(tree) {
  latinChurch();
  cerkiew();
  parsonages();
  precincts(tree);
}
