import {box,hip,ring,tri,quad,randomStream,tint,surface,TAU} from './mesh.js';
import {terrain,shore,trees} from './estate.js';

import {buildCourts} from './buildings.js';
import {roads} from './grounds.js';

const rng=randomStream(1895);
const pick=values=>values[Math.floor(rng()*values.length)];
const limestone=0xdacbae, pine=0x35543a, gravel=0xd9c5a2, hedge=0x4d682e;
const greens=[0x465e32,0x607b39,0x354f32,0x75873e,0x4f6b33,0x394f2f];

function meadow() {
  surface(1);
  const coords=[];
  for(let v=-1350;v<1710;) {
    coords.push(v);
    v+=v< -440 || v>830?68:v< -192 || v>179?7:4;
  }
  const rows=coords.map(z=>coords.map(x=>[x,terrain(x,z),z]));
  for(let j=1;j<rows.length;j++) for(let i=1;i<coords.length;i++) {
    const a=rows[j-1],b=rows[j],x=coords[i],z=coords[j];
    const mown=Math.abs(x)<90 && z<107 && z> -100;
    const color=mown?0x8b984f:0x85904b;
    quad(a[i-1],a[i],b[i],b[i-1],tint(color,.98+.04*rng()));
  }
  surface(0);
  // Successive wooded ridges close the valley.
  for(let j=0;j<3;j++) {
    function edge(t,top) {
      const r=760+j*247;
      const y=top?88+j*46+23*Math.sin(9*t+j)+18*Math.sin(t*17)+10*Math.sin(t*41+j)+rng()*11:-5;
      return [Math.sin(t)*r,y,Math.cos(t)*r+155];
    }
    let a=edge(0,true);
    const first=a;
    for(let i=1;i<=260;i++) {
      const t=TAU*i/260,b=i===260?first:edge(t,true);
      quad([a[0],-5,a[2]],a,b,[b[0],-5,b[2]],[0x435b50,0x3a5655,0x455763][j]);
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
  for(let i=0;i<2850;i++) {
    const x=(rng()-.5)*1150,z=rng()*1110-238;
    if((x> -202 && x<162 && z<177 && z> -195) || Math.abs(x)<30 && z<326 ||
       (Math.abs(x)<105 && z<0) || (x< -10 && z>285 && z<335 && x> -48)) continue;
    const d=shore(x,z);
    if(d<6 || (d<24 && rng()<.68)) continue;
    tree(x,z,10+rng()*17,Math.hypot(x,z)<180 || (d<46 && rng()<.27));
  }
  for(const sign of [-1,1]) {
    for(let i=0;i<9;i++) tree(sign*(12+rng()*2),105+i*12,14+rng()*4,true);
    // The eastern approach has two rows of limes on either side.
    for(let i=0;i<7;i++) {
      const z=-77-i*6.4;
      tree(sign*6.12,z,10+rng()*2,true);
      tree(sign*11.53,z,11+rng()*2,true);
    }
    for(let i=0;i<8;i++) tree(sign*(14+rng()*16),255+i*7,11+rng()*8,true);
  }
  // Leave the principal sightlines, buildings and both open lawns clear.
  for(const [x,z,a,b,count] of [[-77,-42,16,31,26],[-136,-103,23,32,22],
      [-169,135,9,34,16],[96,42,16,26,18],[16,-130,5,9,6],
      [-107,151,24,17,6],[149,-21,11,51,11],[-186,-6,7,75,9]]) {
    for(let i=0;i<count;i++) {
      const u=x+(rng()-.5)*a*2,v=z+(rng()-.5)*b*2;
      if(roads.some(([path,width])=>path.some(([r,t])=>Math.hypot(u-r,v-t)<width/2+3.6))) continue;
      if(u> -146 && u< -110 && v>121 && v<169) continue;
      if(trees.some(([r,t])=>Math.hypot(u-r,v-t)<4.6)) continue;
      tree(u,v,10+rng()*8,true);
    }
  }
  for(const sign of [-1,1]) for(let i=0;i<8;i++) {
    const u=sign*25.5,v=-47-i*1.4;
    crown(u,23.3,v,1.6,1.66,0x516f38);
  }
  for(let i=0;i<140;i++) {
    const x=-143+rng()*102,z=401+rng()*98;
    if(Math.abs(x+9+(z-339)*.8)<13 && z<460) continue;
    if(terrain(x,z)>1.1 && Math.hypot(x+98,z-450)>12 && Math.hypot(x+98,z-450)<76)
      tree(x,z,6+rng()*10,i%3===0);
  }
}

function garden() {
  const y=20.72;
  // Keep the paths on grade, with a central oval on the entrance drive.
  surface(5);
  box(0,y-.04,50,73,.091,75,gravel);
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
      crown(x,y+.44,z,.48,.48,0x536528,4);
      crown(x,y+1.01+rng()*.21,z,.21,.18,0xfff6de,5);
    }
  }
  // Fountain and two scalloped bowls.
  ring(0,y,51,5.43,.46,5.56,limestone,40);
  ring(0,y+.46,51,5.54,.2,5.63,0xffedce,40);
  ring(0,y+.665,51,5.09,.018,5.09,0x549294,40);
  for(const [v,r,h,top] of [[.69,1.6,.47,1.22],[1.16,.86,1.54,.48],[2.7,.48,.56,2.38],
      [3.26,2.38,.17,2.43],[3.43,.54,1.31,.25],[4.74,.25,.41,1.29],[5.15,1.29,.14,1.32],
      [5.29,.25,.87,.09],[6.16,.11,.21,.21],[6.37,.21,.24,.01]]) ring(0,y+v,51,r,h,top,limestone,20);
  for(let i=0;i<16;i++) {
    const t=i*TAU/16;
    const drop=u=>[Math.cos(t)*(2.39+u*.84),y+3.43-u*u*2.74,51+Math.sin(t)*(2.39+u*.84)];
    for(let j=0;j<6;j++) {
      const a=drop(j/6),b=drop((j+1)/6);
      quad(a,b,[b[0]+.04,b[1],b[2]+.04],[a[0]+.04,a[1],a[2]+.04],0xc8eff4);
    }
  }
  buildCourts(crown);
}
function landing() {
  for(let i=0;i<104;i++) box(-9,.73,311.8+i*.30,3.46,.21,.284,tint(0x986f4d,.88+rng()*.21));
  for(const sign of [-1,1]) for(let i=0;i<7;i++) {
    const z=313+i*4.86;
    ring(-9+sign*1.54,-3,z,.19,4.69,.17,0x54412f,8);
    ring(-9+sign*1.54,1.69,z,.197,.07,.197,0xc6b396,8);
  }
  for(const x of [-36,-26]) {
    box(x,-2,309,.42,7.3,19,0x6b4e38);
    box(x,4.69,309,.58,.37,19,limestone);
  }
  box(-31,0,299.5,10,5.3,.45,0x573c28);
  hip(-31,5.28,309,12.3,21,3.31,.2,16,0x414e50);
  // Open rotunda at the crown of the island.
  const x=-98,z=450;
  ring(x,-2,z,7,7.4,6.6,limestone,24);
  for(let i=0;i<10;i++) {
    const a=TAU*i/10;
    ring(x+5.26*Math.cos(a),5.4,z+5.26*Math.sin(a),.48,7.6,.36,0xffebba,10);
  }
  ring(x,13,z,6.49,1.1,6.49,limestone,28);
  ring(x,14.1,z,6.74,2.58,4.69,0x41726a,28);
  ring(x,16.68,z,4.69,1.84,.45,0x41726a,28);
  ring(x,18.52,z,.44,1.29,.02,0xc29a53,9);
}

export function buildPark() {
  meadow(); garden(); woodland(); landing();
}
