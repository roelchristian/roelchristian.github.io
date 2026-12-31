// Removable furnishings. The four stations stand on the margins of the
// existing walks. Coordinates are metres in the estate's exterior frame.
import {box,ring,tri,quad,randomStream,surface,TAU} from './mesh.js';
import {terrain} from './estate.js';
import {latinApproach,funeralLot} from './villagePlan.js';
import {school} from './villageRoomsPlan.js';
import {graves} from './burialPlan.js';
import {folwarkPlans} from './folwarkPlan.js';
import {yardFloor} from './servicePlan.js';
import {gateX,gateZ} from './parkGate.js';
import {datum} from './grottoCraft.js';

const oak=0x795038,linen=0xf3ebd5,gold=0xd5a957,red=0x983836;
const colours=[0xf6ebcf,0xda8e87,0xc45454,0xe8c472,0x9e85b5];
const sides=[-1,1];

export function villageFeasts(f) {
  const rand=randomStream(188504),fine=f.detailed;
  surface(0);
  function taper(x,y,z,h,lit=true) {
    ring(x,y,z,.07,.063,.048,0x916640,7);
    ring(x,y+.063,z,.026,h,.023,0xffe3a4,6);
    if(lit){
      surface(254);
      ring(x,y+.063+h,z,.022,.08,0,0xffda82,5);
      surface(0);
    }
  }
  function bouquet(x,y,z,c,scale=1) {
    const s=scale;
    ring(x,y,z,.074*s,.15*s,.107*s,c,8);
    ring(x,y+.15*s,z,.107*s,.092*s,.061*s,c,8);
    for(let i=0;i<(fine?13:7);i++){
      const a=i*2.4,r=s*(.035+rand()*.133),h=y+s*(.56+rand()*.15)-r;
      const X=x+r*Math.cos(a),Z=z+r*Math.sin(a);
      tri([x-.025*s,y+.24*s,z],[X,h,Z],[x+.023*s,y+.24*s,z+.018*s],0x466737);
      const k=colours[i%colours.length];
      ring(X,h-.04*s,Z,.014*s,.046*s,.047*s,k,5);
      ring(X,h+.006*s,Z,.047*s,.03*s,.013*s,k,5);
      if(fine)ring(X,h+.036*s,Z,.014*s,.012*s,0,gold,5);
    }
  }
  // Cut birches with pale bark and pendant sprays.
  function birch(x,z,h) {
    const y=terrain(x,z);
    ring(x,y-.14,z,.049,h+.14,.009,0xded6be,6);
    for(let i=0;i<13;i++){
      const t=i/13,a=2.4*i,r=(.28+.24*rand())*(1-t*.7),u=Math.cos(a),v=Math.sin(a);
      const X=x+u*r,Z=z+v*r,b=y+h*(.29+.7*t);
      tri([x,b,z],[x,b+.046,z],[X,b+.34,Z],0x706143);
      for(let j=0;j<(fine?6:3);j++){
        const q=j*2.1+a,dx=.126*Math.sin(q),dz=.126*Math.cos(q);
        const k=[0x86a141,0x628634,0x99af51,0x749339][(i+j)%4];
        quad([X,b+.35,Z],[X+dx,b+.31,Z+dz],
          [X+dx*1.72,b+.04-.2*rand(),Z+dz*1.72],[X-.3*dz,b+.21,Z+.3*dx],k);
      }
    }
  }
  function station(x,z,a,cloth,rich=false) {
    const y=terrain(x,z),C=Math.cos(a),S=Math.sin(a);
    const at=(u,v)=>[x+u*C-v*S,z+u*S+v*C];
    function board(u,h,v,w,H,d,k){
      const [X,Z]=at(u,v);box(X,y+h,Z,w,H,d,k,a);
    }
    board(0,.92,0,2.48,.09,.87,oak);
    board(0,1.01,0,2.54,.025,.91,linen);
    board(0,.16,.435,2.47,.85,.024,cloth);
    board(0,.22,.457,2.46,.032,.012,rich?gold:linen);
    board(0,1.04,-.36,2.23,1.84,.045,cloth);
    board(0,2.88,-.28,2.69,.095,.44,oak);
    board(0,2.78,-.04,2.7,.165,.055,cloth);
    board(0,2.77,-.01,2.7,.036,.012,gold);
    board(0,1.38,-.306,.88,1.26,.06,rich?gold:oak);
    board(0,1.44,-.267,.76,1.14,.04,0x384854);
    board(0,1.52,-.223,.077,.99,.047,gold);
    board(0,2.18,-.223,.52,.074,.047,gold);
    for(const s of sides){
      board(s*1.09,-.23,-.35,.097,3.13,.097,oak);
      board(s*1.09,-.23,.34,.097,1.15,.097,oak);
      board(s*1.03,1.06,-.318,.044,1.76,.041,linen);
      const [X,Z]=at(s*1.02,.06);
      bouquet(X,y+1.035,Z,rich?0xd1c8af:0xa36b45);
      birch(...at(s*1.5,-.21),3+rand()*.55);
      for(let j=0;j<(rich?3:1);j++){
        const [p,q]=at(s*(.734-.133*j),.227);
        ring(p,y+1.035,q,.065,.172,.034,rich?0xd3cabb:gold,8);
        taper(p,y+1.207,q,.36-.063*j,!f.petals);
      }
      for(let j=0;j<4;j++){
        const u=s*(.18+j*.264);
        board(u,.47,.463,.02,.192,.012,rich?gold:linen);
        board(u,.59,.463,.124,.021,.012,rich?gold:linen);
      }
    }
  }
  if(f.corpus){
    station(-751,-43.52,Math.PI,0x7b2d38);
    station(school[0]+8,school[1]+5,-Math.PI/2,0x416581);
    station(gateX-6.12,gateZ+6.34,Math.PI/2,0x8b2639,true);
    station(-730,-71,0,0x506844);
  }
  if(f.petals){
    for(let j=1;j<latinApproach.length;j++){
      const [x,z]=latinApproach[j-1],[X,Z]=latinApproach[j];
      for(let i=0;i<Math.hypot(X-x,Z-z)*(fine?9:4);i++){
        const t=rand(),u=x+t*(X-x)+rand()*2-1,v=z+t*(Z-z)+rand()*2-1;
        const h=terrain(u,v)+.038;
        tri([u,h,v],[u+.042,h+.002,v-.012],[u+.016,h+.007,v+.041],colours[i%5]);
      }
    }
  }
  if(f.may||f.assumption){
    for(const s of sides){
      bouquet(-27+.577*s,datum+1.605,256.68,0xb8cbd1,.84);
      bouquet(-27+1.381*s,datum+1.328,256.71,0xb3a184,.7);
    }
  }
  if(f.souls){
    const [x,z]=funeralLot;
    for(const s of sides){
      const u=x+s*1.94,v=z+5.95;
      bouquet(u,terrain(u,v),v,0x686155,1.17);
      for(let i=0;i<3;i++)taper(u+s*(.24+.145*i),terrain(u,v),v,.18+.055*i);
    }
    for(const g of graves){
      if(g.source==='churchyard'||g.kind==='turf'||g.seed%5)continue;
      const u=g.x+g.width*.5,v=g.z-.56*g.length;
      taper(u,terrain(u,v),v,.08+.08*rand());
    }
  }
  function sheaf(x,y,z,h){
    ring(x,y,z,.21*h,.39*h,.083*h,0xb58a41,10);
    ring(x,y+.39*h,z,.083*h,.32*h,.164*h,0xe1b55d,10);
    ring(x,y+.36*h,z,.107*h,.063*h,.104*h,red,10);
    for(let i=0;i<(fine?27:14);i++){
      const a=i*2.4,r=.22*Math.sqrt(rand())*h;
      const X=x+r*Math.cos(a),Z=z+r*Math.sin(a),b=y+h*(.83+.11*rand())-.46*r;
      tri([x,y+.414*h,z],[X,b,Z],[x+.035*h,y+.414*h,z+.018*h],0xc9a14c);
      ring(X,b,Z,.022*h,.113*h,0,i%2?gold:0xe6c27c,5);
    }
  }
  if(f.harvest){
    // The presentation wreath on a linen-covered trestle by the court.
    const x=5.6,z=-27.91,y=terrain(x,z);
    for(const s of sides)box(x+.63*s,y-.04,z,.1,.86,.71,oak);
    box(x,y+.82,z,1.82,.077,1.04,linen);
    for(let j=0;j<32;j++){
      const a=j*TAU/32,X=x+.423*Math.cos(a),Z=z+.423*Math.sin(a);
      ring(X,y+.897,Z,.112,.142,.071,j%3?gold:0x71843b,6);
      ring(X,y+1.039,Z,.046,.048,.012,colours[j%5],6);
    }
    sheaf(x,y+.897,z,.76);
    for(const s of sides){
      sheaf(127+s*4.2,terrain(127+s*4.2,-265),-265,1.48);
      birch(127+s*5.29,-265,3.23);
    }
  }
  if(f.pentecost)for(const s of sides){
    birch(gateX-1.51,gateZ+s*4.31,3.37);
    birch(school[0]+6.49,school[1]-2.31+s*1.45,2.63);
    birch(-734.83,-66.33+s*2.26,2.88);
  }
  for(const p of folwarkPlans){
    if(p.kind!=='cottage')continue;
    const {x,z}=p, east=p.id==='cottage1'||p.id==='cottage3';
    if(east?f.eastPentecost:f.pentecost)for(const s of sides)birch(x-5.69,z+s*1.23,2.23);
    if(east?f.eastChristmas:f.christmas){
      // Beside the table in the heated room. The southern cottages use
      // a suspended evergreen top with apples and straw ornaments.
      if(east)sheaf(x-.87,yardFloor,z-7.84,1.28);
      else{
        const u=x-.95,v=z-6.25;
        ring(u,yardFloor+1.61,v,.013,1.24,.019,oak,5);
        for(let i=0;i<4;i++)ring(u,yardFloor+1.66+i*.159,v,.019,.255,.15+i*.104,0x335a35,8);
        for(let j=0;j<12;j++){
          const a=j*TAU/12,r=j%2?.38:.291,b=yardFloor+(j%2?2.07:1.92);
          ring(u+r*Math.sin(a),b,v+r*Math.cos(a),.053,.087,.021,j%3?red:gold,6);
        }
      }
    }
  }
}
