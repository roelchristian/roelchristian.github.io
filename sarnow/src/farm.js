import {box,quad,hip,tint,surface,randomStream} from './mesh.js';
import {terrain} from './estate.js';
import {frame} from './buildings.js';
import {ranges,farmBeds} from './farmPlan.js';

const cream=0xe9d4ad,brick=0xb57355,wood=0x855e40,stone=0xae9d82;
const rnd=randomStream(1896);

function range([x,z,w,d,kind]) {
  const W=Math.max(w,d),D=Math.min(w,d), angle=w>d?0:Math.PI/2;
  const y=terrain(x,z),{block,roof,bay}=frame(x,y,z,angle);
  if(kind==='glass') {
    block(0,-.2,0,W,.96,D,brick);
    surface(2);
    block(0,.76,0,W,1.2,D,0x71939a);
    hip(x,y+1.96,z,w,d,1.64,.08,d,0x8caeb2);
    surface(0);
    block(0,3.56,0,W+.3,.17,.19,cream);
    for(const side of [-1,1]) {
      block(0,1.94,side*D/2,W+.3,.13,.2,cream);
      for(let i=0;i<=24;i++) {
        const u=W*(i/24-.5);
        block(u,.72,side*D/2,.09,1.27,.14,cream);
        const pt=(a,v)=>[x+side*v,y+3.67-1.64*v/(D/2),z+u+a];
        quad(pt(-.055,0),pt(.055,0),pt(.055,D/2),pt(-.055,D/2),cream);
      }
    }
    bay(0,.04,D/2,1.5,1.76,1,'door');
    return;
  }
  const home=kind==='cottage', laundry=kind==='laundry', forge=kind==='forge';
  const grain=kind==='granary', barn=kind==='barn', shed=kind==='shed';
  const h=home?3.35:grain?7.4:forge||barn?5.2:4.05;
  const rise=Math.min(5.2,D*.36);
  const wall=home||laundry?cream:forge?brick:barn||shed?wood:0xd4b18a;
  block(0,-.35,0,W,h+.35,D,wall);
  block(0,-.15,0,W+.15,.59,D+.15,stone);
  block(0,h-.36,0,W+.28,.23,D+.28,barn||shed?0x564331:cream);
  roof(0,h,0,W+1,D+1,rise,W-D*.72,.13,home?0x8a644c:forge?0x585954:0x675c4e);
  if(home||laundry||forge) for(const i of (home?[1]:[-1,1])) {
    const t=forge?1.45:.8, top=h+rise+(forge?3.1:1.05);
    block(i*W*.25,h,0,t,top-h,t,brick);
    block(i*W*.25,top,0,t+.23,.21,t+.23,stone);
  }
  const n=home||laundry?5:2*Math.floor(W/12)+1;
  for(const side of [-1,1]) {
    const v=side*D/2;
    for(let j=0;j<n;j++) {
      const u=W*((j+.5)/n-.5),centre=j===(n-1)/2;
      if((centre || (barn||forge)&&Math.abs(j-(n-1)/2)===3) && !home && !laundry)
        bay(u,.04,v,Math.min(4.4,W/n-.7),Math.min(4.2,h-.66),side,'barn');
      else if(centre) bay(u,.03,v,1.31,2.42,side,'door');
      else if(home||laundry) bay(u,1,v,1.04,1.39,side,'shutter');
      else if(!barn&&!shed) bay(u,1.48,v,1.17,1.34,side);
      if(grain||barn||shed) {
        block(u,h-1.53,v,1.44,.81,.1,0x43342a);
        for(const k of [-1,0,1]) block(u,h-1.43+k*.21+.27,v+side*.064,1.45,.09,.09,wood);
      }
      if(barn||shed) block(u-W/(2*n),.42,v,.14,h-.61,.19,0x574332);
    }
    const end=frame(x,y,z,angle+Math.PI/2);
    if(barn||shed) end.bay(0,.03,side*W/2,3.52,h-.74,side,'barn');
    else for(const i of [-1,1]) end.bay(i*D*.22,1.18,side*W/2,1.11,1.38,side,home?'shutter':'window');
  }
}

// White linen on the drying ground east of the laundry.
function laundryLines() {
  for(let i=0;i<4;i++) {
    const x=61+2.7*i,z=-196,y=terrain(x,z);
    for(const k of [-1,1]) box(x,y,z+3.3*k,.12,2.38,.12,wood);
    box(x,y+2.13,z,.046,.046,6.62,wood);
    for(let j=0;j<3;j++) {
      const a=z-3+j*2.1, b=a+1.79, c=x+.12+rnd()*.38;
      quad([x,y+2.13,a],[x,y+2.13,b],[c,y+.6,b+.12],[c,y+.53,a],0xf8f4da);
    }
  }
}

function row(x,y,z,d,colour) {
  const leaves=tint(colour,.85+rnd()*.28);
  hip(x,y,z,1.13,d-.4,.19,.49,d-1,leaves);
  for(let i=1;i<d;i++) {
    const u=x+.17*(rnd()-.5),v=z-d/2+i+.14*rnd(),r=.31+.17*rnd();
    const stem=[u,y+.18,v],angle=rnd()*Math.PI;
    for(let k=0;k<4;k++) {
      const a=angle+k*Math.PI/2,dx=r*Math.cos(a),dz=r*Math.sin(a);
      const side=s=>[u+dx*.59+dz*s,y+.31,v+dz*.59-dx*s];
      quad(stem,side(-.49),[u+dx,y+.33+.19*rnd(),v+dz],side(.49),tint(leaves,.93+.29*rnd()));
    }
  }
}

export function buildFarm(tree) {
  for(const [x,z,w,d] of [[22,-280,62,70],[117,-282,102,82],[116,-342,83,35]]) {
    surface(5);
    box(x,terrain(x,z)-.11,z,w,.14,d,0xcbb697);
    surface(0);
  }
  ranges.forEach(range);
  laundryLines();
  const crops=[0x719348,0x6c833b,0x687041,0x63763b,0x819647,0x607a36,0x588044,0x7d9044];
  farmBeds.forEach(([x,z,w,d],i)=>{
    const y=terrain(x,z), n=i<8?12:5;
    box(x,y-.04,z,w,.14,d,0x815c40);
    surface(3);
    for(let j=0;j<n;j++) row(x+w*((j+.5)/n-.5),y+.1,z,d,crops[i%8]);
    surface(0);
  });
  for(let i=0;i<9;i++) for(let j=0;j<9;j++)
    tree(111+i*6.05,-173-j*6.05,5.95+rnd()*1.55,false,0x668235);
  for(let i=0;i<6;i++) tree(173.2,-229-i*8.46,7+rnd()*2);
  for(let i=0;i<13;i++) tree(276,-202-i*10.35,7+rnd()*2);
}
