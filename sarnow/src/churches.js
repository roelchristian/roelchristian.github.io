import {buildFuneraryExterior} from './funeraryChapel.js';
import {funeralSite} from './churchPlan.js';
import {hood,portal,marianNiche,tower,naveTrim,chancelRoof,sacristy,parishHouse,gateIron} from './parishExterior.js';
import {buildTower} from './belfry.js';
import {buildCerkiewInterior} from './cerkiew.js';
import {lantern} from './illumination.js';
import {buildNave} from './nave.js';
// Plate V at twice page size. Register the two enclosures to the well on IV.
// The buildings are drawn looking north, with their altars at the east end.
import {frame} from './buildings.js';
import {box,quad,ring,tri,tint,surface,randomStream} from './mesh.js';
import {terrain} from './estate.js';

import {churchSite as site,parsonageSites as houses,churchFences,latinBoundary,latinWalls} from './villagePlan.js';
const lime=0xfff6df,stone=0xc8b698,cream=0xf6e5bd,oak=0x996c48;
const lead=0x475255,iron=0x403831,shingle=0x70574a,glass=0x577279,brass=0xe4b254;

function local(a,b,turn=0) {
  const [x,z]=site([a,b]);
  return frame(x,terrain(x,z),z,turn-Math.PI/2);
}

// Round-headed lights, with louvres in the upper stage of the west tower.
function light({p,block},u,v,side,y,w,h,bell=false,inside=false) {
  const r=w/2, spring=y+h-r;
  const offset=t=>v+side*t;
  for(const [extra,depth,col] of [[.24,.04,stone],[.17,.065,cream],[.08,.085,iron],[0,.11,bell?0x352c26:glass]]) {
    const radius=r+extra,at=(du,dy)=>p(u+du,dy,offset(depth));
    if(!extra&&!bell) surface(inside?41:2);
    quad(at(-radius,y),at(radius,y),at(radius,spring),at(-radius,spring),col);
    const arc=j=>at(radius*Math.cos(j*Math.PI/10),spring+radius*Math.sin(j*Math.PI/10));
    for(let j=0;j<10;j++) tri(at(0,spring),arc(j),arc(j+1),col);
    surface(0);
  }
  block(u,y-.16,offset(.13),w+.6,.17,.4,stone);
  for(let i=1;i<(bell?9:5);i++) block(u,y+(spring-y)*i/(bell?9:5),offset(.145),w,bell?.14:.047,bell?.22:.046,bell?0x80654d:stone);
  block(u,y,offset(.18),.077,h,.07,bell?iron:stone);
  block(u,spring+r-.06,offset(.125),.34,.41,.23,cream);
  for(const s of [-1,1]) {
    block(u+s*(r+.14),y,offset(.082),.13,spring-y,.16,cream);
    block(u+s*(r+.14),spring-.09,offset(.12),.35,.15,.27,stone);
    if(!bell) block(u+s*r*.53,y,offset(.15),.033,h-.19,.035,iron);
  }
  if(!inside && !bell) hood({p,block},u,v,side,y,r,spring);
  if(!bell) for(let i=1;i<6;i++) {
    const ray=(a,k)=>p(u+r*k*Math.cos(a),spring+r*k*Math.sin(a),offset(.166));
    const a=i*Math.PI/6;
    tri(ray(a,0),ray(a-.023,1),ray(a+.023,1),iron);
  }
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

function westPortal(f) {
  const {block,p}=f;
  surface(16);
  for(let i=0;i<5;i++) {
    const reach=2.28-i*.36;
    block(0,-.46,17.5+reach/2,5.18-i*.19,.504+.174*i,reach,stone);
  }
  for(const s of [-1,1]) {
    block(s*1.68,.74,17.75,.51,3.42,.64,cream);
    for(const [y,h,w] of [[.74,.56,.76],[1.3,.11,.65],[3.9,.13,.64],[4.03,.18,.79]])
      block(s*1.68,y,17.82,w,h,.77,stone);
    block(s*2.96,.74,17.67,.94,.57,.7,stone);
    block(s*2.96,1.31,17.73,1.02,.12,.78,cream);
    block(s*2.96,9.57,17.73,.96,.44,.76,stone);
  }
  block(0,4.15,17.77,4.21,.31,.96,stone);
  block(0,4.46,17.82,4.61,.12,1.06,cream);
  for(const [z,w,h,c] of [[18.16,2.26,1.13,stone],[18.19,1.92,.91,cream]]) {
    tri(p(-w,4.58,z),p(w,4.58,z),p(0,4.58+h,z),c);
    for(const s of [-1,1]) quad(p(s*w,4.58,z),p(0,4.58+h,z),p(0,4.58+h,17.5),p(s*w,4.58,17.5),c);
  }
  portal(f);
  surface(0);
  for(const s of [-1,1]) {
    const x=2.38*s;
    block(x,3.26,17.81,.066,.075,.63,iron);
    surface(2,lantern(p(x,2.94,18.05),.28));
    block(x,2.67,18.05,.24,.55,.24,0xeec989);
    surface(0);
    for(const y of [2.63,3.17]) block(x,y,18.05,.33,.085,.33,iron);
    for(const k of [-1,1]) block(x+k*.12,2.69,18.18,.028,.49,.032,iron);
  }
}

function latinChurch() {
  const f=local(490,459),{p,block,roof}=f;
  const west=local(490,459,Math.PI/2);
  buildNave(f,west,light);
  surface(13);
  block(0,-1.5,0,27,2.22,12.25,stone);
  surface(0);
  block(0,9.32,0,27.4,.37,12.46,cream);
  naveTrim(f,west);
  for(const s of [-1,1]) {
    for(let i=0;i<=5;i++) {
      const u=-11.95+4.92*i;
      block(u,.69,6*s,.85,8.37,.44,cream);
      block(u,8.9,6*s,1.13,.39,.61,stone);
      if(i<5) light(f,u+2.46,6*s,s,3.19,1.93,4.58);
    }
    tri(p(s*13.5,9.8,-6),p(s*13.5,9.8,6),p(s*13.5,17.79,0),lime);
  }
  roof(0,9.98,0,28.4,13,7.91,28.4,.16,shingle,false,42);
  fleche(f,6.5,17.7,1);
  // Polygonal east end of the short chancel.

  block(16.12,-1.25,0,5.3,1.95,8.22,stone);
  for(const s of [-1,1]) {
    light(f,16.13,4*s,s,2.6,1.78,4.4);
    const a=p(18.76,0,s*4),b=p(22.4,0,s*2);
    quad([a[0],a[1]-1.25,a[2]],[b[0],b[1]-1.25,b[2]],p(22.4,8.6,2*s),p(18.76,8.6,4*s),lime);
    for(const [u,v] of [[18.76,4],[22.4,2]]) block(u,-1,s*v,.27,9.14,.32,cream);
  }
  block(22.35,-1.25,0,.1,9.85,4,lime);
  chancelRoof(f);
  sacristy(f,west);
  // The bell chamber clears the nave ridge (17.89 m) on all four sides.
  const u=-14.2, bellFloor=18.52, eaves=bellFloor+9.41;
  surface(16);
  buildTower(f,west);
  surface(0);
  for(const [y,h,col] of [[-1.55,2.27,stone],
                           [eaves-.93,.69,cream],[eaves-.24,.22,stone]])
    block(u,y,0,7.02,h,7.99,col);
  for(const s of [-1,1]) {
    for(const t of [-1,1]) {
      const start=s>0?10:.65;
      block(u+s*3,start,t*3.52,.74,eaves-.93-start,.73,cream);
    }
    light(f,-15.42,3.8*s,s,2.95,1.74,4.65);
    light(f,u-1.12,3.8*s,s,12.82,1.05,3.1);
  }
  light(west,0,17.5,1,12.82,1.25,3.1);
  marianNiche(west);
  westPortal(west);
  for(const s of [-1,1]) {
    block(0,9.54,s*6.36,28.26,.16,.2,lead);
    block(0,.74,s*6.05,27,.16,.28,stone);
    for(const x of [-12,12.56]) {
      block(x,.58,s*6.35,.12,8.98,.12,lead);
      for(const y of [1.1,4.5,7.9]) block(x,y,s*6.31,.17,.066,.24,iron);
    }
    for(let j=0;j<30;j++) block(-13.45+j*.93,9.12,s*6.12,.25,.22,.29,cream);
  }
  {
    const y=eaves-.06;
    block(u,y,0,7.31,.14,8.16,stone);
    block(u,y+.14,0,7.43,.095,8.29,lead);
  }
  roof(u,eaves,0,7.7,8.35,1.29,4.59,5,lead);
  roof(u,eaves+1.29,0,4.59,5,1.72,2.52,2.71,lead);
  roof(u,eaves+3.01,0,2.52,2.71,4.49,.12,.12,lead);
  ring(...p(u,eaves+7.5,0),.22,.4,.13,brass,8);
  cross(f,u,eaves+7.86,0,2.17);
  tower(f,west,eaves);
}

// The tripartite cerkiew. The projecting apron runs round all three log pens.
function cerkiew() {
  const f=local(709,691),{block}=f, rnd=randomStream(1895);
  buildCerkiewInterior(f);
  const roof=(...args)=>f.roof(...args,false,42);
  for(const [u,w,d,h] of [[-10,8,8,6.36],[11.5,11,8,6.36],[0,12,12,8.24]]) {
    block(u,-1.1,0,w,1.56,d,stone);
    if(u>0) block(u,.43,0,w,h-.43,d,oak);
    for(let i=0;i<4;i++) {
      const a=i%2?d:w,b=i%2?w:d;
      const face=local(709,691,i*Math.PI/2), c=Math.cos(i*Math.PI/2),s=Math.sin(i*Math.PI/2);
      const plane=b/2-u*s;
      if(u && i%2 && u*s>0) continue;
      // Hewn logs with a bevel at the bed, alternating projecting ends.
      const mid=u*c;
      surface(17);
      for(let j=0;j<(h-.5)/.265;j++) {
        const y=.47+j*.265;
        if(!u && i===1 && y<5.6) continue; // opening to the narthex
        const end=a/2+((j+i)%2?.035:.19);
        const pt=(du,dy,t)=>face.p(mid+du,y+dy,plane+t);
        const colour=tint(0x966944,.87+.25*rnd());
        // End the narthex logs at the door posts below the lintel.
        const cut=u===-10 && i===1 && y<2.62;
        for(const [a,b] of cut?[[-end,-.96],[.96,end]]:[[-end,end]]) {
          quad(pt(a,0,.008),pt(b,0,.008),pt(b,.051,.044),pt(a,.051,.044),tint(colour,.68));
          quad(pt(a,.051,.044),pt(b,.051,.044),pt(b,.25,.044),pt(a,.25,.044),colour);
        }
        for(const k of [-end,end])
          quad(pt(k,.01,-.21),pt(k,.01,.044),pt(k,.25,.044),pt(k,.25,-.21),tint(colour,1.13));
      }
      surface(0);
      for(const k of [-1,1]) {
        const x=mid+k*(a/2-.44);
        face.block(x,1.96,plane+.26,.24,.25,.63,shingle);
        face.block(x,2.11,plane+.34,.31,.18,.85,oak);
        face.block(x,h-.49,plane+.18,.25,.29,.57,oak);
      }
      if(u===-10 && i===1) {
        for(const s of [-1,1]) face.block(mid+s*2.5325,.42,plane+.055,3.145,.17,.21,shingle);
      } else if(u || i!==1) face.block(mid,.42,plane+.055,a+.21,.17,.21,shingle);
      face.block(mid,h-.28,plane+.25,a+.91,.17,.55,shingle);
      if(i%2===0) {
        for(const du of (u?[0]:[-2.45,2.45])) {
          const x=mid+du;
          face.bay(x,3.64,plane+.06,1.16,1.65,1);
          face.block(x,5.44,plane+.19,1.86,.14,.41,oak);
          face.block(x,5.58,plane+.24,1.99,.09,.55,shingle);
          for(const k of [-1,1]) face.block(x+k*.72,3.45,plane+.2,.13,2.02,.16,0xc1945f);
        }
      }
    }
    // Leave the middle open. Only the outside ledges need a soffit.
    // Skip the apron across the two internal openings.
    for(const s of [-1,1]) {
      const e=w/2,b=d/2;
      surface(42);
      quad(f.p(u-e-.905,2.3,s*(b+.925)),f.p(u+e+.905,2.3,s*(b+.925)),
           f.p(u+e,3.24,s*b),f.p(u-e,3.24,s*b),shingle);
      if(u && Math.sign(u)===s) {
        // Raise the west drip edge over the door, returning to the lower
        // apron on either side. Keep the full height of the narthex open.
        const edge=(v,y)=>f.p(u+s*(e+.905),y,v), wall=v=>f.p(u+s*e,3.24,v);
        if(s<0) {
          for(const k of [-1,1]) {
            quad(edge(k*(b+.925),2.3),edge(k*1.57,2.3),wall(k*1.57),wall(k*b),shingle);
            tri(edge(k*1.57,2.3),edge(k*1.57,2.93),wall(k*1.57),oak);
          }
          quad(edge(-1.57,2.93),edge(1.57,2.93),wall(1.57),wall(-1.57),shingle);
        } else quad(edge(-b-.925,2.3),edge(b+.925,2.3),wall(b),wall(-b),shingle);
      }
      if(!u) for(const k of [-1,1])
        quad(f.p(s*6.905,2.3,k*4),f.p(s*6.905,2.3,k*6.925),f.p(s*6,3.24,k*6),f.p(s*6,3.24,k*4),shingle);
      surface(0);
    }
    for(const s of [-1,1]) {
      block(u,2.15,s*(d/2+.46),w+1.81,.15,.93,shingle);
      if(u && Math.sign(u)===s) {
        if(s<0) for(const k of [-1,1]) block(u+s*(w/2+.45),2.15,k*(d/2+1.57)/2,.91,.15,d/2-1.57,shingle);
        block(u+s*(w/2+.45),s<0?2.78:2.15,0,.91,.15,s<0?3.14:d,shingle);
      }
      if(!u) for(const k of [-1,1]) block(s*6.45,2.15,k*5,.91,.15,2,shingle);
    }
    if(u) {
      roof(u,h,0,w+1.52,d+1.51,3.52,Math.max(1,w-d+1),.15,shingle);
      ring(...f.p(u,h+3.43,0),.28,.35,.14,lead,8);
      ring(...f.p(u,h+3.78,0),.14,.21,.08,brass,8);
      cross(f,u,h+3.97,0,1.28);
    }
    else {
      f.roof(0,h,0,13.93,13.93,2.96,7.88,7.88,shingle,false,42,false);
      block(0,11.19,0,7.88,2.14,7.88,0xbc926b);
      for(let i=-4;i<=4;i++) {
        block(i*.83,11.2,0,.056,2.11,7.95,shingle);
        block(0,11.2,i*.83,7.95,2.11,.056,shingle);
      }
      for(let i=0;i<4;i++) {
        const face=local(709,691,i*Math.PI/2);
        for(const k of [-1,1]) {
          face.bay(k*1.63,11.56,3.99,.84,1.14,1);
          face.block(3.56*k,11.18,3.96,.19,2.1,.17,oak);
        }
        face.block(0,11.2,3.96,8,.15,.21,shingle);
        face.block(0,13.01,4.02,8.31,.16,.33,oak);
      }
      roof(0,13.32,0,9.43,9.43,3.33,1.21,1.21,shingle);
      fleche(f,0,16.65,.69);
    }
  }
  const west=local(709,691,Math.PI/2);
  west.block(0,.33,14.12,1.98,.17,.34,oak);
  west.block(0,-.28,14.57,3.54,.42,1.19,stone);
  west.block(0,.14,14.36,3.19,.19,.81,oak);
  for(const s of [-1,1]) {
    west.block(1.13*s,.32,14.18,.24,2.52,.35,oak);
    west.block(1.13*s,.34,14.24,.31,.3,.41,shingle);
    west.block(1.0*s,.5,14.04,.08,2.12,.14,shingle);
    west.bay(s*1.58,3.68,14.07,.82,1.42,1);
  }
  cross(west,0,3.66,14.16,1.77,0xc39c68);
  west.block(0,2.62,14.15,2.62,.15,.25,0xc59865);
  // Detached belfry, open above the boarded lower stage.
  const bell=local(620,642);
  surface(17);
  bell.block(0,-1.2,0,5,6.57,5,oak);
  surface(0);
  bell.block(0,-.51,0,5.2,.95,5.2,stone);
  bell.roof(0,4.85,0,6.48,6.48,.58,5.21,5.21,shingle,false,42);
  for(let j=0;j<4;j++) {
    const face=local(620,642,j*Math.PI/2);
    for(const x of [-1.85,0,1.85]) for(const s of [-1,1]) {
      const a=x+s*.81,b=x+s*.19;
      quad(face.p(a,7.12,2.94),face.p(b,7.93,2.94),face.p(b+s*.22,7.93,2.94),face.p(a,7.4,2.94),shingle);
    }
    face.block(0,7.92,2.79,6.05,.24,.43,oak);
    for(let i=-9;i<=9;i++) face.block(i*.31,5.44,3,.084,.54,.07,shingle);
  }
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
    bell.block(i*1.3,7.59,0,.22,.52,.23,iron);
    ring(...bell.p(i*1.3,6.19,0),.11,.39,.1,iron,8);
    ring(...bell.p(i*1.3,6.62,0),.81,.34,.57,0x837258,12);
    ring(...bell.p(i*1.3,6.96,0),.57,.67,.44,0x716245,12);
    ring(...bell.p(i*1.3,6.49,0),.92,.14,.78,0x958260,10);
  }
  bell.roof(0,8.23,0,6.9,6.9,2.81,.15,.15,shingle,false,42);
  cross(bell,0,11.04,0,1.15);
}

function parsonages() {
  for(const [i,[u,v,w,d,turn]] of houses.entries()) {
    const f=local(u,v,turn), flank=local(u,v,turn+Math.PI/2);
    if(i<2) {
      parishHouse(f,flank,w,d,i===1);
      continue;
    }
    // Retain the separate house in the eastern precinct.
    const {block,bay,roof}=f,h=3.93;
    block(0,-1,0,w+.2,1.48,d+.21,stone);
    block(0,.46,0,w,h-.46,d,cream);
    roof(0,h,0,w+1.02,d+1.02,2.85,w-d,.12,shingle);
    block(3,h,0,.71,3.48,.71,0xbb7956);
    for(const s of [-1,1]) for(let i=-2;i<=2;i++) {
      const door=i===0&&s===1;
      bay(i*w*.19,door?.09:1.05,s*d/2,1.25,door?2.48:1.61,s,door?'door':'shutter');
    }
    for(const s of [-1,1]) for(const offset of [-1.62,1.62]) flank.bay(offset,1.05,s*w/2,1.22,1.61,s,'shutter');
  }
  for(const [u,v] of [[348,286],[1002,450]]) for(let j=0;j<4;j++) {
    for(let k=0;k<11;k++) {
      const [x,z]=site([u+j*22,v+(k-5)*4.37]);
      box(x,terrain(x,z)-.28,z,.89,.47,3.61,0x78573f);
      for(const s of [-1,1]) box(x,terrain(x,z)+.16,z+s*.83,.65,.21,1.34,k%3?0x647239:0x495f31);
    }
  }
}

// Level lengths of limewashed masonry step down towards the well.
// The slightly raised bed under the coping shows only at the joints.
function churchyardWall() {
  const rnd=randomStream(1892);
  for(const [x,z,a,b,h] of latinWalls) {
    const length=Math.hypot(a-x,b-z),angle=Math.atan2(b-z,a-x);
    const bays=Math.ceil(length/7.5),span=length/bays;
    for(let i=0;i<bays;i++) {
      const t=(i+.5)/bays,u=x+(a-x)*t,v=z+(b-z)*t;
      const y=Math.round(terrain(u,v)*20)/20;
      const {block,roof}=frame(u,y,v,angle);
      surface(51);
      block(0,-.37,0,span,.67,.46,0x998976);
      surface(16);
      block(0,.30,0,span,.055,.48,0xc3af90);
      surface(50,Math.round((y+.31+12)*2));
      block(0,.355,0,span,h-.525,.395,tint(0xf2e4ca,.976+.034*rnd()));
      surface(16);
      block(0,h-.17,0,span,.065,.475,0xa18e76);
      const n=Math.round(span/.91),w=span/n;
      for(let j=0;j<n;j++) {
        const k=(j+.5)*w-span/2,col=tint(stone,.935+.11*rnd());
        surface(16);
        block(k,h-.12,0,w-.009,.066,.55,col);
        roof(k,h-.054,0,w-.009,.55,.054,w-.009,.062,col,false,16,false);
      }
    }
  }

  // One pier at each turn and at either side of the two lesser gates.
  // The high-road gate already has its own taller, cross-topped piers.
  for(const run of latinBoundary) for(let j=0;j<run.length;j++) {
    const [x,z]=run[j],end=j===0 || j===run.length-1;
    if((run===latinBoundary[0] && j===0) || (run===latinBoundary.at(-1) && j===run.length-1)) continue;
    const [a,b]=run[Math.max(0,j-1)],[c,d]=run[Math.min(run.length-1,j+1)];
    const y=terrain(x,z),{block,roof}=frame(x,y,z,Math.atan2(d-b,c-a));
    const top=end?1.74:1.52;
    surface(51);
    block(0,-.34,0,.69,.7,.69,0xa4947f);
    surface(16);
    block(0,.36,0,.72,.062,.72,stone);
    surface(50,Math.round((y+.36+12)*2));
    block(0,.422,0,.61,top-.422,.61,lime);
    surface(16);
    block(0,top,0,.65,.054,.65,0xaf987c);
    block(0,top+.054,0,.74,.086,.74,stone);
    roof(0,top+.14,0,.74,.74,.105,.125,.125,stone,false,16,false);
  }
  surface(0);
}

// Fold each leaf against the inner face of its own adjoining wall.
function churchyardGate() {
  for(const s of [-1,1]) {
    const run=s<0?latinBoundary[0]:latinBoundary.at(-1);
    const [x,z]=s<0?run[0]:run.at(-1),[a,b]=s<0?run[1]:run.at(-2);
    const f=frame(x,terrain(x,z),z,Math.atan2(s*(b-z),s*(a-x))),{block,p}=f;
    for(const [y,h,w,c] of [
      [-.24,.61,.71,stone],[.37,.08,.67,cream],[.45,1.33,.58,lime],
      [1.78,.08,.64,stone],[1.86,.11,.76,cream]
    ]) block(0,y,0,w,h,w,c);
    f.roof(0,1.97,0,.72,.72,.15,.17,.17,stone,false,0,false);
    cross(f,0,2.12,0,.72);

    gateIron(f,s);
    const hinge=-s*.30;
    for(const y of [.3,1.4]) {
      block(hinge,y,-.30,.08,.1,.26,iron);
      block(hinge+s*1.49,y,-.40,3,.065,.06,iron);
    }
    for(let j=0;j<=17;j++) {
      const u=hinge+s*j*2.98/17, h=1.53+.21*(j/17)**2;
      block(u,.16,-.40,(j===0||j===17) ? .062 : .035,h-.16,.04,iron);
      ring(...p(u,h,-.40),.052,.12,0,iron,4);
    }
  }
}

function precincts(tree) {
  const rnd=randomStream(306);
  churchyardWall();
  churchyardGate();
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
  for(const [u,v,h] of [
    [388,400,10],[355,499,12],[486,356,9],[599,390,10],[610,538,11],[532,563,12],[635,307,12],
    [651,618,10],[691,603,15],[759,597,13],[827,625,14],[851,676,11],[829,738,15],
    [779,755,13],[735,770,16],[653,757,14],[614,736,12],[611,670,10]
  ]) tree(...site([u,v]),h,true);
}

export function buildChurches(tree) {
  latinChurch();
  cerkiew();
  parsonages();
  buildFuneraryExterior(funeralSite(terrain));
  precincts(tree);
}
