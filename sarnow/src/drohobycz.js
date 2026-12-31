import {townLots,townRoads,streetFurniture} from './drohobyczPlan.js';
import {terrain} from './estate.js';
import {roadX} from './regionPlan.js';
import {box,hip,quad,ring,tri,surface,randomStream,tint} from './mesh.js';
import {inscription} from './lettering.js';
import {estateTree} from './estateTrees.js';

const lime=0xeadfc7,ochre=0xc5aa79,slate=0x4e5251,oxide=0x80513c,iron=0x343738,
  timber=0x735033,oak=0x4b3427,glass=0x36444a,stone=0x8d8172;
const colours=[0xddcaac,0xceae88,0xdac6b3,0xc2c2ae,0xd4b780,0xb2b7ab,0xe1d6bf];
const signs=[-1,1];
function street(line,width,yOffset,col){
  surface(5);
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],u=a-x,v=b-z,l=Math.hypot(u,v);
    if(!l)continue;
    const n=Math.ceil(l/4);
    const p=(t,s)=>{
      const xx=x+t*u/n+s*width*v/(2*l),zz=z+t*v/n-s*width*u/(2*l);
      return [xx,terrain(xx,zz)+yOffset,zz];
    };
    for(let j=0;j<n;j++)quad(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),col);
  }
}
function yard(){
  surface(16);
  const y=terrain(4380,-10550)+.065;
  for(let i=0;i<14;i++)for(let j=0;j<12;j++){
    const x=4309+i*10,z=-10490-j*10;
    quad([x,y,z],[x+10,y,z],[x+10,y,z-10],[x,y,z-10],tint(0xa49781,.96+.04*Math.cos(i*j)));
  }
  for(const [line,width] of townRoads)street(line,width,.082,0xafa085);
  // Continuous paved shoulders below the shop fronts.
  for(const side of signs){
    const line=[];
    for(let e=10000;e<=12650;e+=5){
      const z=-e,slope=Math.hypot(1,(roadX(z+1)-roadX(z-1))/2);
      line.push([roadX(z)+side*6.4*slope,z]);
    }
    street(line,5.5,.029,0x948775);
  }
}
// Normal and tangent coordinates allow both the long and short shop
// fronts to share a single bay rhythm, including the transverse streets.
function frontage(b,detail){
  const {x,z,w,d,turned,face,style,levels,sign,back}=b;
  const y=terrain(x,z),span=turned?w:d,depth=turned?d:w,h=levels*3.56+.67;
  const p=(a,t,v)=>turned?[x+face*v,y+t,z+face*(depth/2+a)]:[x+face*(depth/2+a),y+t,z-face*v];
  const block=(a,t,v,l,height,r,c)=>box(...p(a,t,v),turned?r:l,height,turned?l:r,c);
  function panel(a,t,v,r,height,c){
    quad(p(a,t,v-r/2),p(a,t,v+r/2),p(a,t+height,v+r/2),p(a,t+height,v-r/2),c);
  }
  const wall=colours[style%colours.length],roof=[oxide,slate,0x63584b,0x86503c][style%4];
  if(!detail){
    surface(30);
    box(x,y-5,z,w,h+5,d,wall);
    surface(42);
    hip(x,y+h,z,w+.57,d+.57,2.9+style%3*.47,turned?w-4:.15,turned?.15:d-4,roof);
    surface(16);
    box(x+2,y+h+1,z-2,.83,3.65,1.13,oxide);
    if(!back){
      block(0,-1.32,0,.25,1.83,span,stone);
      block(0,h-.29,0,.55,.29,span+.23,lime);
      if(levels>1)block(0,3.89,0,.39,.18,span,lime);
    }
  }
  const n=span>16?5:3,bay=span/n;
  surface(25);
  for(let i=0;i<n;i++){
    const v=bay*(i-(n-1)/2);
    for(let j=0;j<levels;j++){
      const door=j===0&&i===(n-1)/2;
      const a=door?-.53:j*3.56+.88,r=j===0&&sign?2.32:1.48,t=door?3.55:2.07;
      if(!detail){
        panel(.028,a-.09,v,r+.22,t+.18,lime);
        panel(.051,a,v,r,t,door?oak:glass);
        if(!back)panel(.066,Math.max(.12,a)+1.3,v,r,.094,lime);
      }else{
        block(.092,a,v,.078,t,.075,door?timber:lime);
        block(.11,a+t+.11,v,.26,.136,r+.46,lime);
        if(!door)block(.105,a-.14,v,.26,.16,r+.33,stone);
        else for(const s of signs)panel(.16,.45,s*r*.25,r*.39,1.53,timber);
      }
    }
  }
  if(back)return;
  if(sign&&!detail){
    const c=style%2?0x28403a:0x653c2e;
    block(.125,3.12,0,.13,.7,6.5,c);
    if(style%3===0)quad(p(.19,3.09,-3),p(.19,3.09,3),p(1.62,2.66,3),p(1.62,2.66,-3),c);
  }
  if(!detail)return;
  if(sign)inscription(sign,(u,v)=>p(.205,3.26+.044*v,u*.071),lime,9*sign.length-3,true);
  surface(30);
  for(const s of signs){
    block(.09,.5,s*(span/2-.32),.22,h-.58,.47,lime);
    for(let i=0;i<5;i++)block(.2,.63+i*.65,s*(span/2-.32),.11,.53,.55,0xd2c4a8);
  }
  if(levels>1&&style%3===1){
    surface(18);
    block(.58,4.14,0,1.17,.18,3.4,stone);
    block(1.11,5.16,0,.09,.085,3.36,iron);
    for(let k=-8;k<=8;k++)block(1.11,4.29,k*.2,.044,.89,.044,iron);
  }
}
function hall({x,z,w,d},y){
  // The pre-1914 ratusz had a balustraded clock stage and a short lantern.
  surface(30);
  box(x,y-.5,z,w,10.5,d,0xd5bf96);
  for(const t of [0,4.84,9.56])box(x,y+t,z,w+.54,.44,d+.54,t===0?stone:lime);
  for(const s of signs){
    for(let j=-5;j<=5;j++)for(const t of [1.14,5.77]){
      const u=x+s*w/2,v=z+j*3.39,door=j===0&&t<3;
      box(u,y+(door?0:t-.12),v,.24,door?4.1:2.96,1.92,lime);
      box(u+s*.14,y+(door?0:t),v,.13,door?3.88:2.72,1.56,door?oak:glass);
      box(u+s*.24,y+t+1.82,v,.06,.087,1.61,lime);
      box(u+s*.24,y+t,v,.067,2.72,.082,lime);
    }
    for(let j=-2;j<=2;j++)for(const t of [1.14,5.77]){
      box(x+3.48*j,y+t-.12,z+s*d/2,1.95,2.95,.27,lime);
      box(x+3.48*j,y+t,z+s*d/2+s*.17,1.58,2.72,.13,glass);
    }
    for(const i of [-1,1])box(x+s*9.97,y+.4,z+i*18.92,1.36,9.3,1.36,lime);
  }
  surface(42);
  hip(x,y+10,z,w+1.3,d+1.3,6,.2,23,slate);
  surface(30);
  box(x,y+13,z,7.7,15.2,7.7,0xdac39b);
  box(x,y+17,z,10,.45,10,stone);
  box(x,y+28,z,8.4,.63,8.4,lime);
  surface(18);
  for(let f=0;f<4;f++){
    const c=Math.cos(f*Math.PI/2),s=Math.sin(f*Math.PI/2);
    const p=(u,v,t)=>[x+c*u-s*v,y+t,z+s*u+c*v];
    box(...p(4.86,0,18.53),.1,.11,9.8,iron,f*Math.PI/2);
    for(let k=-12;k<=12;k++)box(...p(4.86,k*.4,17.45),.062,1.1,.062,iron);
    for(const i of signs)box(...p(3.86,i*3.24,17.5),.35,10.6,.35,lime);
    box(...p(3.89,0,19.25),.74,3.4,.74,iron);
    const dial=(a,r,u)=>p(u,r*Math.sin(a),25.34+r*Math.cos(a));
    for(let j=0;j<24;j++){
      const a=j*Math.PI/12,b=(j+1)*Math.PI/12;
      tri(p(3.96,0,25.34),dial(a,1.88,3.96),dial(b,1.88,3.96),lime);
      quad(dial(a,1.88,4),dial(b,1.88,4),dial(b,2.01,4),dial(a,2.01,4),iron);
      if(j%2===0)quad(dial(a,1.43,4),dial(a+.057,1.43,4),dial(a+.057,1.78,4),dial(a,1.78,4),iron);
    }
    for(const a of [1.04,-1.04])tri(p(4.03,-.13,25.34),p(4.03,.13,25.34),dial(a,a>0?1.52:1.08,4.03),iron);
  }
  for(const [t,r,h,b] of [[28.6,4.71,1.6,4.52],[30.2,4.72,1.9,3.62],[32.1,3.62,1.5,1.34],[33.6,1.31,2.1,1.29],[35.7,1.62,1.44,.13],[37.14,.1,1.4,.1]])
    ring(x,y+t,z,r,h,b,slate,8);
}
function temple({kind,x,z,w,d},y){
  const shul=kind==='synagogue',tower=kind==='belfry',h=tower?19:shul?17:14;
  surface(16);
  box(x,y-.3,z,w,h+.3,d,shul?0xe4cfaa:0xaa6b4e);
  for(const s of signs){
    for(let j=-2;j<=2;j++){
      const n=shul?4:5,v=z+j*d*.18,u=x+s*w/2;
      if(tower&&j!==0)continue;
      const a=tower?12:n;
      box(u,y+a,v,.38,h-a-2,2.87,lime);
      box(u+s*.22,y+a+.25,v,.16,h-a-2.44,2.4,glass);
      box(u+s*.33,y+a+.2,v,.11,h-a-2.3,.13,lime);
      if(shul)box(u,y+.78,v,.32,2.08,1.44,oak);
      if(!tower)box(u,y,v+d*.09,1.19,h-.2,1.09,shul?lime:oxide);
    }
    for(const j of signs){
      const a=x+j*(w/2-.6),v=z+s*(d/2-.56);
      box(a,y,v,2.64,h+2,2.64,shul?ochre:oxide);
      hip(a,y+h+2,v,3.1,3.1,2.1,.17,.17,slate);
    }
    box(x,y,z+s*d/2,3.8,5.72,.42,oak);
    for(let j=-1;j<=1;j++)box(x+2.52*j,y+7,z+s*d/2,1.76,h-9,.34,glass);
  }
  box(x,y+h-.45,z,w+.91,.49,d+.91,lime);
  surface(42);
  hip(x,y+h,z,w+1.14,d+1.14,tower?12:shul?4:10,.18,tower?.18:shul?18:d-1,slate);
  if(!tower&&!shul){
    ring(x,y+23,z,1.74,4.4,1.74,oak,8);
    ring(x,y+27.4,z,2.4,7.7,.08,slate,8);
    box(x,y+34.9,z,.12,2.5,.12,iron);
    box(x-.01,y+36.5,z,1.43,.14,.14,iron);
  }
}
function furniture({x,z,kind},rng){
  const y=terrain(x,z);
  if(kind==='garden-wall'){
    surface(16);
    const a=terrain(x-13,z),b=terrain(x+13,z);
    for(let j=0;j<4;j++){
      const u=x-9.75+j*6.5,h=terrain(u,z);
      box(u,h-.63,z,6.5,1.82,.36,oxide);
      box(u,h+1.19,z,6.5,.13,.45,stone);
    }
    for(const [u,h] of [[x-13,a],[x+13,b]])box(u,h-.44,z,.52,1.96,.52,oxide);
    return;
  }
  if(kind==='apple'||kind==='pear'||kind==='walnut'){
    estateTree(x,y,z,kind==='walnut'?11:5+2*rng(),.21,kind);
    return;
  }
  if(kind==='lime'){estateTree(x,y,z,8+4*rng(),.24,'lime');return;}
  if(kind==='lamp'){
    surface(18);
    ring(x,y,z,.2,1,.12,iron,7);ring(x,y+1,z,.092,3.75,.075,iron,7);
    ring(x,y+4.75,z,.22,.65,.39,lime,4);
    ring(x,y+5.4,z,.48,.39,.035,iron,4);
  }else if(kind==='well'){
    surface(16);
    ring(x,y,z,1.58,.86,1.56,stone,16);
    ring(x,y+.86,z,1.29,.011,1.29,glass,16);
    for(const s of signs)box(x,y,z+s*1.42,.19,3.31,.21,oak);
    hip(x,y+3.24,z,3.13,4.17,1.1,.1,3.4,oak);
  }else{
    surface(25);
    box(x,y,z,2.91,.94,4.21,timber);
    for(const s of signs)for(const t of signs)box(x+s*1.52,y,z+t*2.29,.1,2.44,.1,oak);
    const c=[0x804136,0x3d5b57,0xb19058,0xb3a67d][Math.floor(rng()*4)];
    for(const s of signs)for(let j=0;j<8;j++){
      const v=z-2.52+j*.63;
      quad([x,y+3.17,v],[x,y+3.17,v+.63],[x+s*1.74,y+2.44,v+.63],[x+s*1.74,y+2.44,v],j%2?lime:c);
    }
    for(let k=-1;k<=1;k++)for(const s of signs){
      box(x+s*.72,y+.94,z+k*1.31,1.25,.22,1.23,ochre);
      ring(x+s*.72,y+1.16,z+k*1.31,.54,.36,.12,[0x9a432e,0x849049,0xbe873c][Math.floor(rng()*3)],7);
    }
  }
}
export function buildTown(){
  yard();
  for(const b of townLots){
    if(b.kind==='house')frontage(b,false);
    else if(b.kind==='hall')hall(b,terrain(b.x,b.z));
    else temple(b,terrain(b.x,b.z));
  }
  const rng=randomStream(73925);
  for(const b of streetFurniture)furniture(b,rng);
  surface(0);
}
export function townDetail(i){
  for(const b of townLots)if(b.kind==='house'&&!b.back&&Math.floor(-b.z/96)===i)frontage(b,true);
  surface(0);
}
