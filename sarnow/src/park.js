import {box,ring,tri,quad,randomStream,tint,surface,TAU} from './mesh.js';
import {terrain,shore,trees} from './estate.js';

import {buildHouses} from './houses.js';
import {buildCivic} from './civic.js';
import {buildCourts,frame} from './buildings.js';
import {buildFountain} from './fountain.js';
import {buildFollies} from './follies.js';
import {buildStableDetails} from './stableDetails.js';
import {buildFarm} from './farm.js';
import {buildApproach} from './approach.js';
import {buildChurches} from './churches.js';
import {buildMill} from './mill.js';
import {bank,buildBridges,channels} from './waterways.js';
import {buildLodges} from './outer.js';
import {limeDrive} from './parkroads.js';
import {roads,lodges,rectoryHedges,limeSeat} from './grounds.js';

const rng=randomStream(1895);
const pick=values=>values[Math.floor(rng()*values.length)];
const limestone=0xdacbae, pine=0x35543a, gravel=0xd9c5a2, hedge=0x4d682e;
const greens=[0x465e32,0x607b39,0x354f32,0x75873e,0x4f6b33,0x394f2f];

function meadow() {
  surface(1);
  const coords=[];
  for(let v=-1940;v<1710;) {
    coords.push(v);
    v+=v< -975 || v>860?68:v< -192 || v>179?7:4;
  }
  // Meet the edges of the raised apron exactly.
  coords.push(-36.5,13.5,20.5,36.5,87.5);
  coords.sort((a,b)=>a-b);
  const rows=coords.map(z=>coords.map(x=>[x,terrain(x,z),z]));
  for(let j=1;j<rows.length;j++) for(let i=1;i<coords.length;i++) {
    const a=rows[j-1],b=rows[j],x=coords[i],z=coords[j];
    const mown=Math.abs(x)<90 && z<107 && z> -100;
    const color=mown?0x8b984f:0x85904b;
    const grass=tint(color,.98+.04*rng());
    // Cut fine banks only along the brooks. On the outside edge of
    // the strip, interpolate to meet the adjoining coarse triangles.
    if(bank(x,z)>22) quad(a[i-1],a[i],b[i],b[i-1],grass);
    else {
      const n=5;
      const patch=(u,v)=>{
        const X=x+(1-u)*(coords[i-1]-x),Z=z+(1-v)*(coords[j-1]-z);
        const Y=(a[i-1][1]*(1-u)+a[i][1]*u)*(1-v)+(b[i-1][1]*(1-u)+b[i][1]*u)*v;
        const border=(u===0&&bank(coords[i-1],z)>22)||(v===0&&bank(x,coords[j-1])>22)
          ||(u===1&&bank(coords[i+1],z)>22)||(v===1&&bank(x,coords[j+1])>22);
        return [X,border?Y:terrain(X,Z),Z];
      };
      let prev;
      for(let v=0;v<=n;v++) {
        const row=Array.from({length:n+1},(_,u)=>patch(u/n,v/n));
        if(prev) for(let u=0;u<n;u++) quad(prev[u],prev[u+1],row[u+1],row[u],grass);
        prev=row;
      }
    }
  }
  surface(0);
  // Successive wooded ridges close the valley.
  for(let j=0;j<3;j++) {
    function edge(t,top) {
      const r=760+j*247+758*Math.max(0,-Math.sin(t));
      const y=top?88+j*46+23*Math.sin(9*t+j)+18*Math.sin(t*17)+10*Math.sin(t*41+j)+rng()*11:-5;
      return [Math.sin(t)*r,y,Math.cos(t)*r+155];
    }
    let a=edge(0,true);
    const first=a;
    for(let i=1;i<=260;i++) {
      const t=TAU*i/260,b=i===260?first:edge(t,true);
      quad([a[0],-35,a[2]],a,b,[b[0],-35,b[2]],[0x435b50,0x3a5655,0x455763][j]);
      a=b;
    }
  }
}

// Irregular polyhedra for clipped citrus, flowering shrubs and forest canopies.
function crown(x,y,z,r,h,color,n=6) {
  const a=rng()*TAU;
  const circle=(v,k)=>Array.from({length:n},(_,i)=>{
    const t=a+i*TAU/n+v*.6, radius=r*k*(.82+rng()*.34);
    return [x+Math.sin(t)*radius,y+h*(v+rng()*.24-.12),z+Math.cos(t)*radius];
  });
  const lo=circle(-.39,.93), hi=circle(.42,.86);
  for(let i=0;i<n;i++) {
    const j=(i+1)%n;
    tri(lo[i],lo[j],[x,y-h,z],tint(color,.65));
    tri(lo[i],lo[j],hi[j],tint(color,.8+.24*rng()));
    tri(lo[i],hi[i],hi[j],tint(color,.88+.24*rng()));
    tri(hi[i],hi[j],[x,y+h,z],tint(color,1.09+.16*rng()));
  }
}
function tree(x,z,h,detail=false,color=pick(greens)) {
  const y=terrain(x,z)-.32,r=h*(.22+rng()*.109);
  trees.push([x,z,h*.023+.37]);
  ring(x,y,z,h*.023,h*.64,h*.009,0x514434,detail?7:4);
  surface(3);
  crown(x,y+h*.67,z,r,h*.37,color,detail?10:5);
  if(detail) {
    for(let i=0;i<14;i++) {
      const t=i*2.4, spread=r*(.44+rng()*.56);
      const cx=x+Math.cos(t)*spread,cy=y+h*(.45+rng()*.41),cz=z+Math.sin(t)*spread;
      crown(cx,cy,cz,r*(.34+rng()*.37),h*(.1+rng()*.12),tint(color,.88+.33*rng()));
      if(i%3===0) {
        surface(0);
        tri([x-.2,y+h*.23,z],[x+.2,y+h*.23,z+.25],[cx,cy,cz],0x514434);
        surface(3);
      }
    }
  }
  surface(0);
}
function woodland() {
  // Index the walks once, then keep every new trunk out of the gravel.
  const occupied=new Set(),key=(x,z)=>Math.round(x)*4096+Math.round(z);
  for(const [path,width] of roads) {
    const r=width/2+2.1;
    for(let j=1;j<path.length;j++) {
      const [a,b]=path[j-1],[c,d]=path[j],n=Math.ceil(Math.hypot(c-a,d-b)/1.5)||1;
      for(let k=0;k<=n;k++) {
        const x=a+(c-a)*k/n,z=b+(d-b)*k/n;
        for(let i=-Math.ceil(r);i<=r;i++) for(let l=-Math.ceil(r);l<=r;l++)
          if(i*i+l*l<=r*r) occupied.add(key(x+i,z+l));
      }
    }
  }
  function plant(x,z,h,detail,color) {
    if(occupied.has(key(x,z)) || bank(x,z)<4 || shore(x,z)<5 ||
       lodges.some(([a,b,w,d])=>Math.abs(x-a)<w/2+4&&Math.abs(z-b)<d/2+4) ||
       (x< -420 && z>126 && z<293) || Math.hypot(x+27,z-255)<10 ||
       Math.hypot(x-111,z-189)<10 || Math.hypot(x-172,z-111)<13 ||
       (x>145 && x<164 && Math.abs(z-110)<6)) return;
    tree(x,z,h,detail,color);
  }
  // Group the beeches along the western slopes, leaving long stretches
  // of grass beside the circuit and broad openings across the lower park.
  for(const [u,v,a,b,n] of [[206,328,158,83,254],[162,604,47,122,96],
      [179,802,57,136,137],[407,966,70,61,77],[531,960,67,62,74],
      [661,942,76,42,74],[928,870,80,38,55],[891,773,101,67,64],
      [531,655,46,47,14],[717,660,45,40,19],[654,254,45,41,23],
      [809,194,56,35,25],[949,164,81,38,51],[1000,203,78,32,24],
      [1062,414,63,29,29],[1200,384,49,31,24],[786,348,52,61,15],
      [483,262,67,29,17],[591,347,18,118,20],[244,538,19,41,10]]) {
    for(let j=0;j<n;j++) {
      const t=TAU*rng(),r=Math.sqrt(rng());
      const x=(v-565+b*r*Math.cos(t))/1.1,z=(953-u+a*r*Math.sin(t))/1.1;
      if((x< -100 && x> -172 && z<175 && z>60) || (Math.abs(x)<34 && z<334) ||
         (x<140 && x> -105 && z<145)) continue;
      plant(x,z,10+rng()*14,j%18===0);
    }
  }
  for(let i=0;i<1280;i++) {
    const x=(rng()-.5)*1340,z=rng()*1320-410;
    if(x<508 && z<802 && z> -410 && (x> -502 || z<315)) continue;
    plant(x,z,10+rng()*18,false);
  }
  // Field boundaries beyond the village, with gaps between successive
  // copses. Keep the gardens, market and both bridge approaches open.
  const seed=randomStream(1869);
  for(const [a,b,dx,dz,count] of [[-939,-199,42,213,218],[-897,64,31,85,79],
    [-767,223,90,61,77],[-647,254,52,80,71],[-516,355,35,65,28],
    [-809,-361,51,117,69],[-735,-434,46,98,57],[-559,-465,74,29,39],
    [-458,-225,19,57,22],[-487,53,11,30,17],[-821,-248,16,14,9]]) {
    for(let j=0;j<count;j++) {
      const t=seed()*TAU,r=Math.sqrt(seed()),x=a+Math.sin(t)*r*dx,z=b+Math.cos(t)*r*dz;
      if(x> -505 && x< -460 && Math.abs(z-34)<7) continue;
      plant(x,z,7+seed()*14,false);
    }
  }
  // Alders and short patches of sedge mark the lower reach.
  const channel=channels[0][0];
  for(let j=1;j<channel.length;j++) {
    const [a,b]=channel[j-1],[x,z]=channel[j],d=Math.hypot(x-a,z-b);
    if(x> -500 || z< -457) continue;
    for(let i=0;i<d;i+=2.2) {
      const sign=seed()<.5?1:-1;
      const offset=sign*(4.2+seed()*1.8);
      const p=a+((x-a)*i-(z-b)*offset)/d,q=b+((z-b)*i+(x-a)*offset)/d;
      if(occupied.has(key(p,q)) || bank(p,q)<.45) continue;
      if(seed()<.17 && (q> -138 || q< -244) && !(p> -559 && q<14 && q> -36))
        tree(p,q,5+seed()*6,false,0x546d3d);
      for(let k=0;k<14;k++) {
        const u=p+seed()*1.3-.65,v=q+seed()*1.3-.65,y=terrain(u,v)-.12;
        tri([u-.11,y,v],[u+.08,y,v+.12],[u+seed()*.4,y+.46+seed()*.68,v],k%3?0x778040:0xa6a059);
      }
    }
  }
  // Four rows of limes take the sweep of the drive beyond the lodges.
  const drive=limeDrive;
  let next=0;
  for(let j=1;j<drive.length;j++) {
    const [x,z]=drive[j],dx=x-drive[j-1][0],dz=z-drive[j-1][1],d=Math.hypot(dx,dz);
    next-=d;
    if(next>0 || x< -449 || x> -238 || !d) continue;
    next=10;
    for(const offset of [-15,-7,7,15]) plant(x+offset*dz/d,z-offset*dx/d,13+rng()*3,j%9===0,0x657934);
  }
  for(const sign of [-1,1]) {
    for(let i=0;i<9;i++) plant(sign*(12+rng()*2),105+i*12,14+rng()*4,true);
    // The eastern approach has two rows of limes on either side.
    for(let i=0;i<7;i++) {
      const z=-77-i*6.4;
      tree(sign*6.12,z,10+rng()*2,true);
      tree(sign*11.53,z,11+rng()*2,true);
    }
    for(let i=0;i<8;i++) plant(sign*(14+rng()*16),255+i*7,11+rng()*8,true);
  }
  // Leave the principal sightlines, buildings and both open lawns clear.
  for(const [x,z,a,b,count] of [[-77,-42,16,31,26],[-136,-103,23,32,22],
      [-169,135,9,34,16],[16,-130,5,9,6],
      [-107,151,24,17,6],[149,-21,11,51,11],[-186,-6,7,75,9]]) {
    for(let i=0;i<count;i++) {
      const u=x+(rng()-.5)*a*2,v=z+(rng()-.5)*b*2;
      if(occupied.has(key(u,v))) continue;
      if(u> -146 && u< -110 && v>121 && v<169) continue;
      if(trees.some(([r,t])=>Math.hypot(u-r,v-t)<4.6)) continue;
      plant(u,v,10+rng()*8,true);
    }
  }
  // The spring is set back into a shaded hollow. Keep its entrance
  // and the approach from the landing unobstructed.
  for(const [x,z] of [[-27,243],[-33,245],[-39,253],[-17,248],[-15,259],
      [-19,267],[-40,266],[124,185],[125,192],[99,197],[96,181]])
    plant(x,z,10+rng()*7,true);
  for(let j=0;j<118;j++) {
    const a=rng()*4.9+2.3,r=4.5+rng()*5.4;
    const x=-27+r*Math.cos(a),z=255+r*Math.sin(a);
    if(Math.abs(x+27)<2.5 && z>255) continue;
    crown(x,terrain(x,z)+.48,z,.71+rng()*.62,.65+rng()*.89,pick(greens));
  }
  // Reeds at the outlets, the inlet and the narrow western bays.
  for(const [a,b] of [[-302,346],[-261,342],[-230,342],[-101,651],
      [99,555],[143,530],[246,533],[339,528],[-318,371]]) {
    for(let j=0;j<180;j++) {
      const x=a+rng()*53-26,z=b+rng()*48-24,d=shore(x,z);
      if(d< -1.2 || d>2.4 || bank(x,z)<2) continue;
      for(let k=0;k<16;k++) {
        const u=x+rng()*1.6-.8,v=z+rng()*1.6-.8;
        const y=terrain(u,v)-.19;
        tri([u-.09,y,v],[u+.09,y,v+.15],[u+rng()-.5,y+1.04+rng()*.89,v+rng()-.5],
          pick([0xa79a53,0x666a32,0x899142,0x536831]));
      }
    }
  }
  for(const sign of [-1,1]) for(let i=0;i<8;i++) {
    const u=sign*25.5,v=-47-i*1.4;
    crown(u,terrain(u,v)+1.3,v,1.6,1.66,0x516f38);
  }
  for(let i=0;i<140;i++) {
    const x=-143+rng()*102,z=401+rng()*98;
    if(Math.abs(x+9+(z-339)*.8)<13 && z<460) continue;
    if(terrain(x,z)>1.1 && Math.hypot(x+98,z-450)>12 && Math.hypot(x+98,z-450)<76)
      tree(x,z,6+rng()*10,i%3===0);
  }
}

// Plate XLV. The lime shades a seat facing the chapel forecourt.
function chapelGrounds() {
  tree(74.7,52,16,true,0x70863e);
  const [seat,start,,end]=limeSeat, level=terrain(seat,(start+end)/2);
  for(const z of [start+.4,end-.4]) box(seat,level-.12,z,.45,.52,.27,limestone);
  box(seat,level+.4,(start+end)/2,.63,.14,end-start,limestone);
  for(const [x,z] of [[67,70],[70,73],[71,69],[74,72],[85,63],[102,21],
      [101,16],[108,18],[106,23],[58,0],[93,-22],[90,-26],[96,-25],[97,-20]])
    tree(x,z,10+rng()*4,true);
  for(const [x,z] of [[80,60],[84,65],[91,62],[94,55],[71,0],[71,-5],
      [71,-10],[78,-19],[84,-20]]) tree(x,z,6.5,true,0x637b39);

  // Clipped hedge with a gap on each side for the chaplain's walk.
  for(const [a,b,c,d] of rectoryHedges) {
    const n=Math.ceil(Math.hypot(c-a,d-b)/.55);
    const w=Math.abs(c-a)/n||.6, depth=Math.abs(d-b)/n||.6;
    for(let i=0;i<n;i++) {
      const x=a+(c-a)*(i+.5)/n,z=b+(d-b)*(i+.5)/n,y=terrain(x,z);
      box(x,y-.12,z,w,1.14,depth,hedge);
      crown(x,y+.96,z,.41,.36,0x536a32);
    }
  }
}

function garden() {
  const y=terrain(0,51);
  // Keep the paths on grade, with a central oval on the entrance drive.
  surface(5);
  // The gravel apron takes up the last 42 cm below the eight risers.
  box(0,y-.24,54,73,.291,67,gravel);
  for(let z=12.5;z<20.5;z+=.5) {
    const edge=(x,v)=>[x,terrain(0,Math.max(13.5,v))+.051,v];
    quad(edge(-36.5,z),edge(36.5,z),edge(36.5,z+.5),edge(-36.5,z+.5),gravel);
  }
  surface(0);
  ring(0,21.99,-45.2,7.2,.23,7.2,limestone,42,.74);
  ring(0,22.22,-45.2,6.86,.31,6.86,hedge,42,.74);
  ring(0,22.54,-45.2,6.19,.02,6.19,0x909c51,42,.74);
  for(let i=0;i<12;i++) {
    const a=TAU*i/12;
    crown(Math.sin(a)*4,22.91,-45.2+Math.cos(a)*3,.56,.74,0x455f2f);
  }
  for(const sign of [-1,1]) {
    for(let i=0;i<12;i++) {
      const x=sign*33.36,z=16.55+i*5.97;
      trees.push([x,z,1.14]);
      const y=terrain(x,z);
      box(x,y,z,1.47,1.1,1.47,0x715034);
      for(const dy of [.13,.87]) box(x,y+dy,z,1.53,.11,1.53,0x302f24);
      ring(x,y+1,z,.1,1.62,.085,0x65412e,7);
      crown(x,y+2.79,z,1.27,1.41,0x3c622a,11);
      for(let j=0;j<15;j++) {
        const a=rng()*TAU;
        crown(x+1.11*Math.cos(a),y+2.19+rng()*1.23,z+1.11*Math.sin(a),.106,.101,0xf39823,4);
      }
    }
    for(const dir of [-1,1]) {
      const X=sign*16,Z=51+dir*17;
      box(X,y+.02,Z,26,.084,27,0x819648);
      for(const a of [-1,1]) {
        box(X+a*12.8,y+.1,Z,.52,.48,27,hedge);
        box(X,y+.1,Z+a*13.29,26,.48,.52,hedge);
        for(let i=0;i<43;i++) {
          const t=i*.118;
          const r=10.32-i*.174;
          const x=X+sign*(3+Math.cos(t+2.98)*r);
          const z=Z+a*(5.92+Math.sin(t+2.98)*r*.65);
          crown(x,y+.38,z,.68,.42,hedge,5);
        }
      }
      for(let i=0;i<165;i++) {
        const t=TAU*rng(),r=Math.sqrt(rng());
        const x=X+7.8*Math.cos(t)*r,z=Z+2.12*Math.sin(t)*r;
        crown(x,y+.31,z,.46,.43,0x586d32,4);
        crown(x,y+.78+.28*rng(),z,.23,.18,pick([0xffebd3,0xfffaf0,0xc55650,0xef9891]),4);
      }
      for(const v of [-1,1]) for(const w of [-1,1]) {
        const x=X+v*10.54,z=Z+w*10.8;
        trees.push([x,z,.88]);
        ring(x,y+.11,z,.7,1.87,.14,pine,9);
        crown(x,y+2.1,z,.36,.41,hedge);
      }
    }
    for(let i=0;i<78;i++) {
      const x=sign*(7+rng()*18), z=11.5+rng()*1.62;
      crown(x,20.72+.44,z,.48,.48,0x536528,4);
      crown(x,20.72+1.01+rng()*.21,z,.21,.18,0xfff6de,5);
    }
  }
  buildFountain();
  buildCourts(crown);
}

export function buildPark() {
  meadow(); garden(); woodland(); chapelGrounds(); buildFollies();
  buildBridges(); buildLodges(); buildMill(tree,terrain); buildFarm(tree);
  buildStableDetails(tree,terrain,frame);
  buildApproach(tree,terrain); buildChurches(tree);
  buildHouses(tree,terrain); buildCivic(tree,terrain,frame);
}
