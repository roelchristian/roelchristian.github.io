import {surface,box,quad,tri,hip,ring,TAU,tint,randomStream} from './mesh.js';
import {inscription} from './lettering.js';
import {strap} from './carriageView.js';
import {estateTree} from './estateTrees.js';
import {terrain} from './estate.js';
import {X,Y,Z,stationTrees,walls,lamps,benches,columns,sheds,stationRoads} from './stationPlan.js';

const iron=0x282e30,steel=0x777976,red=0x87342a,green=0x2c4940,cream=0xe9daba,
  plaster=0xd8b07c,slate=0x465258,oak=0x563829,wood=0x91613d,gold=0xba8d47,glass=0x405460;
const sides=[-1,1],p=(x,y,z)=>[X+x,Y+y,Z+z];
const b=(x,y,z,...rest)=>box(...p(x,y,z),...rest);
const turn=(x,y,z,...rest)=>ring(...p(x,y,z),...rest);
const roof=(x,y,z,...rest)=>hip(...p(x,y,z),...rest);
function sign(text,x,y,z,scale,side=1,ink=cream){
  surface(0);
  inscription(text,(u,v)=>p(x+u*side*scale,y+v*scale,z),ink,9*text.length,true);
}
// Full arch around the two open public entrances and the waiting room.
function arch(x,z,r){
  surface(16);
  for(const s of sides)b(x+s*(r+.105),0,z,.21,2.85,.57,cream);
  for(let i=0;i<16;i++){
    const point=(k,rad,d)=>p(x+rad*Math.cos(k*Math.PI/16),2.85+rad*Math.sin(k*Math.PI/16),z+d);
    for(const t of sides)quad(point(i,r,t*.29),point(i+1,r,t*.29),point(i+1,r+.21,t*.29),point(i,r+.21,t*.29),cream);
    quad(point(i,r,-.29),point(i+1,r,-.29),point(i+1,r,.29),point(i,r,.29),cream);
    for(const t of sides){
      const cap=k=>p(x+r*Math.cos(k*Math.PI/16),5.12,z+t*.2);
      quad(point(i,r,t*.2),point(i+1,r,t*.2),cap(i+1),cap(i),plaster);
    }
  }
  b(x,2.76+r,z,.32,.45,.64,cream);
}
function windowBay(x,y,z,h){
  surface(2);
  b(x,y,z,1.65,h,.46,glass);
  surface(25);
  b(x,y,z,.088,h,.53,cream);
  b(x,y+.67*h,z,1.7,.085,.54,cream);
  surface(16);
  b(x,y-.13,z,1.97,.13,.71,cream);
  b(x,y+h,z,1.91,.17,.66,cream);
}
function hall(){
  surface(16);
  b(0,0,0,48,.095,15,0xb39f82);
  b(0,5.12,0,48.9,.38,15.84,cream);
  for(const [x,z,w,d] of walls){
    surface(30);b(x,0,z,w,5.12,d,plaster);
    surface(16);b(x,0,z,w+.06,.68,d+.06,0x97836b);
  }
  b(8,3.1,0,.35,2.02,2.6,plaster);
  surface(30);
  b(0,5.48,0,16.4,4.19,15.4,plaster);
  surface(16);
  b(0,9.61,0,17,.42,16,cream);
  surface(42);
  roof(0,10,0,17.7,16.7,4.3,4.7,.22,slate);
  for(const s of sides){
    surface(42);roof(s*16,5.5,0,17.4,16.5,3.45,12.8,.18,slate);
    surface(16);
    for(const x of [4,17]){
      const h=x===4?14.2:9.55;
      b(s*x,6,.9,1.15,h-6,1.22,0x90543f);
      b(s*x,h,.9,1.39,.32,1.52,cream);
    }
    arch(0,s*7.5,1.6);arch(12.35,s*7.5,1.05);
    for(const x of [-21,-17,-13,-10,-5,-3,3,5,9.55,15.5,19,22])
      windowBay(x,1.07,s*7.5,2.49);
    for(const x of [-6,-3,0,3,6])windowBay(x,6.59,s*7.7,2.19);
    for(const x of [-23.75,-8,8,23.75]){
      surface(16);
      b(x,.65,s*7.5,.59,4.45,.74,cream);
      b(x,4.72,s*7.5,.83,.32,.9,cream);
    }
    surface(25);
    b(0,5.13,s*8.03,10.9,1.24,.24,green);
    for(const t of [5.18,6.25])b(0,t,s*8.17,10.72,.061,.04,gold);
    sign('DROHOBYCZ',0,5.355,s*8.2,.084,s);
  }
  // Canopies. Leave a continuous clear path from the vestibule to the train.
  for(const [z,w,d] of [[9.55,11,5.3],[-11.76,59,8.91]]){
    surface(42);
    roof(0,4.56,z,w,d,.52,w-.6,.14,slate);
    surface(25);b(0,4.41,z,w,.15,d,green);
    for(const t of sides)b(0,4.19,z+d*.46*t,w,.26,.12,green);
  }
  for(const [x,z] of columns){
    surface(18);turn(x,.09,z,.12,4.33,.085,green,8);
    turn(x,.09,z,.19,.54,.18,iron,8);
    turn(x,4.04,z,.121,.32,.26,green,8);
    for(const s of sides)strap(p(x,3.16,z),p(x+s*1.46,4.39,z),.13,green);
  }
  surface(25);
  b(-8,0,0,.45,1.18,15,oak);
  b(-8,2.49,0,.45,2.64,15,oak);
  b(-7.62,1.13,0,1.09,.1,10,wood);
  for(const s of sides){
    b(-8,1.17,s*5.51,.45,1.32,3.98,oak);
    b(-8,1.17,s*1.47,.45,1.32,.19,oak);
  }
  b(-8,1.17,0,.45,1.32,.21,oak);
  b(-7.67,2.83,0,.23,.78,4.15,green);
  inscription('KASA',(u,v)=>p(-7.54,3.01+v*.047,-u*.067),cream);
  b(7.71,3.38,0,.24,.71,4.84,green);
  inscription('POCZEKALNIA',(u,v)=>p(7.56,3.56+v*.039,u*.045),cream);
  // Numbered ticket drawers behind the grille and timber dado rails.
  surface(25);
  b(-10.98,.1,0,1.03,3.36,8.4,oak);
  for(let i=-6;i<=6;i++)for(let j=0;j<6;j++){
    const z=i*.63,y=1.07+j*.375;
    b(-10.43,y,z,.12,.34,.59,j%2?wood:0x764226);
    b(-10.36,y+.12,z,.036,.095,.19,gold);
  }
  for(const s of sides){
    for(const [x,width] of [[-4.79,6.26],[6.45,9.65],[18.7,10.59]]){
      b(x,.13,s*7.24,width,.72,.098,oak);
      b(x,.82,s*7.23,width,.092,.152,wood);
    }
    for(const x of [12,19])b(x,1.56,s*7.19,.74,.79,.034,cream);
  }
  for(const x of [12,19]){
    b(x,4.78,0,.19,.26,14.71,oak);
    b(x,4.95,0,.32,.16,14.72,wood);
  }
  // Suspended opal glass globes.
  surface(18);
  for(const x of [-4,4,12,19]){
    turn(x,3.75,0,.024,1.32,.024,gold,6);
    turn(x,3.72,0,.28,.18,.09,gold,8);
    turn(x,3.43,0,.33,.29,.17,0xeee5ce,9);
    turn(x,3.13,0,.075,.3,.33,0xeee5ce,9);
    turn(x,3.07,0,.049,.07,.093,gold,7);
  }
  for(const [x,z,t] of benches){
    surface(25);
    b(x,.51,z,3.25,.095,.61,wood);
    for(const s of sides){
      b(x+s*1.39,.09,z,.14,.43,.49,iron);
      b(x+s*1.39,.56,z+t*.23,.1,.69,.12,iron);
    }
    for(let i=0;i<3;i++)b(x,.69+i*.19,z+t*.27,3.25,.146,.08,wood);
  }
  // Green glazed stove and its smoke pipe.
  surface(18);
  turn(22.5,.1,0,.69,.26,.69,iron,8);turn(22.5,.36,0,.6,1.95,.57,green,12);
  turn(22.5,2.31,0,.65,.17,.66,iron,12);turn(22.5,2.48,0,.16,2.66,.16,iron,9);
  b(21.9,.55,0,.13,.65,.47,iron);
  surface(25);
  b(4.6,.11,5.9,2.4,.92,1.2,wood);
  b(-11,.45,-11.2,3.9,.19,1.58,oak);
  for(const t of sides)for(const s of sides)turn(-11+s*1.34,.1,-11.2+t*.6,.12,.39,.12,iron,6);
  for(const x of [-12,-10.8,-9.7])b(x,.64,-11.2,1,.68,1.09,x===-12?wood:oak);
}
function yard(){
  surface(5);
  b(0,-.16,25,90,.18,35,0xbfa989);
  for(const [path,w] of stationRoads){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[a,c]=path[i];
      box((x+a)/2,Y-.08,(z+c)/2,Math.abs(x-a)||w,.11,Math.abs(z-c)||w,0xb9a17e);
    }
  }
  surface(16);b(0,0,-12.14,190,.11,9.32,0xb09d80);
  b(0,0,-16.94,190,.13,.52,cream);
  for(const [x,z,w,d,h] of sheds){
    surface(16);b(x,0,z,w,h,d,0xb67b59);
    surface(42);roof(x,h,z,w+1.2,d+1,3,w-2,.22,slate);
    surface(25);
    for(const t of sides){
      b(x,0,z+t*d/2,4,h*.79,.18,oak);
      for(const s of sides)b(x+s*w*.33,h*.48,z+t*d/2,2,1.38,.12,glass);
    }
  }
  surface(16);turn(-36,0,-43,3.88,10.3,3.23,0x975c43,12);
  surface(25);turn(-36,10,-43,3.3,1,4.59,oak,12);turn(-36,11,-43,4.59,4.84,4.59,wood,12);
  surface(42);turn(-36,15.84,-43,5.12,3.59,.23,slate,12);
  for(const x of lamps){
    surface(18);
    turn(x,0,14.5,.19,.43,.19,iron,7);turn(x,.43,14.5,.09,3.56,.053,iron,7);
    turn(x,3.99,14.5,.23,.63,.32,0xf1d6a1,6);turn(x,4.62,14.5,.41,.28,.06,iron,6);
  }
  for(const x of [-128,133])for(const z of [-15,-35]){
    surface(18);
    b(x,0,z,.28,7.8,.21,cream);b(x+1,6.5,z,2.61,.51,.16,red);
    b(x+1.92,6.48,z,.25,.55,.17,cream);
  }
}
// The track gauge remains 1.435 m throughout, including the goods siding.
// Represent distant sleepers with a single upper face.
function lines(){
  for(const z of [-19.5,-25,-31]){
    surface(16);b(0,-.18,z,796,.223,3.75,0x645f56);
    surface(25);
    for(let i=-497;i<=497;i++){
      const x=i*.8;
      quad(p(x-.11,.071,z-1.29),p(x+.11,.071,z-1.29),p(x+.11,.071,z+1.29),p(x-.11,.071,z+1.29),oak);
    }
    surface(18);
    for(const s of sides)b(0,.07,z+s*.751,796,.13,.067,steel);
  }
}
// Cylinders along the line form the boiler, its bands and buffers. Rotate
// the same profile a quarter turn for the wheel rims and hubs.
function barrel(x,y,z,r,len,col,across=false,n=16){
  const q=(j,d)=>p(x+(across?r*Math.cos(j*TAU/n):d),y+r*Math.sin(j*TAU/n),z+(across?d:r*Math.cos(j*TAU/n)));
  const a=len*.5;
  for(let j=0;j<n;j++){
    quad(q(j,-a),q(j+1,-a),q(j+1,a),q(j,a),col);
    for(const s of sides)tri(q(j,s*a),q(j+1,s*a),p(x+(across?0:s*a),y,z+(across?s*a:0)),col);
  }
}
function axle(x,z,r,driver=false){
  b(x,r+.13,z,.13,.15,1.63,iron);
  for(const s of sides){
    barrel(x,r+.2,z+s*.75,r,.15,iron,true,driver?20:10);
    barrel(x,r+.2,z+s*.84,.14,.09,driver?red:steel,true,8);
  }
}
const track=-19.5,drivers=[-1.8,-.08,1.64],coaches=[-16,-29.4,-42.8,-56.2];
function train(){
  surface(18);
  const z=track;
  b(0,1.36,z,9.18,.29,2.61,iron);
  b(4.53,1,z,.27,.65,2.73,red);
  for(const x of drivers)axle(x,z,.789,true);
  axle(3.55,z,.5);
  barrel(.88,2.41,z,.812,6.42,iron,false,24);
  for(let j=0;j<5;j++)barrel(-1.82+j*1.17,2.41,z,.844,.061,j===4?gold:steel,false,20);
  barrel(4.09,2.41,z,.697,.19,steel,false,20);
  barrel(4.21,2.41,z,.631,.13,iron,false,20);
  turn(3.24,3,z,.28,1.01,.23,iron);
  turn(3.24,4.01,z,.23,.31,.46,iron);
  turn(3.24,4.32,z,.46,.14,.46,gold);
  for(const x of [-1.24,.59]){
    turn(x,3.1,z,.37,.53,.37,0x716142);
    turn(x,3.63,z,.37,.18,.15,gold);
  }
  b(-3.31,1.64,z,2.35,1.12,2.72,green);
  b(-3.31,3.89,z,2.74,.17,3.1,iron);
  roof(-3.31,4.06,z,2.78,3.18,.22,2.78,1.1,iron);
  for(const s of sides){
    for(const t of sides)b(-3.31+t*1.07,2.76,z+s*1.29,.16,1.15,.14,green);
    barrel(4.79,1.22,z+s*.83,.14,.48,iron,false,8);
    barrel(5.04,1.22,z+s*.83,.236,.1,iron,false,10);
    barrel(4.32,1.98,z+s*.91,.19,.31,gold,false,10);
    barrel(4.49,1.98,z+s*.91,.15,.034,cream,false,10);
    b(-.08,.85,z+s*.966,3.69,.135,.12,steel);
    strap(p(1.55,.9,z+s*1.05),p(3.22,1.41,z+s*1.05),.133,steel);
    barrel(3.35,1.33,z+s*1.06,.285,1.12,iron);
    b(-.02,1.66,z+s*1.28,8.94,.062,.068,gold);
  }
  // Coal tender.
  for(const x of [-8.42,-7,-5.58])axle(x,z,.52);
  b(-7,1.16,z,4.87,.36,2.55,iron);
  b(-7,1.52,z,4.58,1.27,2.51,green);
  roof(-7,2.81,z,4.24,2.3,.59,2.48,.49,iron);
  for(const [j,x] of coaches.entries()){
    surface(18);
    const paint=[green,0x693a2e,0x60442c,green][j];
    for(const k of [-4.39,0,4.39])axle(x+k,z,.52);
    b(x,1.18,z,13.39,.32,2.76,iron);
    surface(25);b(x,1.5,z,11.82,2.36,2.8,paint);
    roof(x,3.86,z,12.88,3.13,.39,12.88,1.19,slate);
    for(const s of sides){
      b(x,2.32,z+1.41*s,11.8,.047,.04,gold);
      b(x,3.59,z+1.41*s,11.8,.047,.04,gold);
      for(let k=-4;k<=4;k++){
        b(x+1.27*k,2.43,z+1.41*s,.88,1.03,.065,glass);
        b(x+1.27*k,3.19,z+1.45*s,.9,.054,.052,wood);
      }
      for(const t of sides){
        b(x+t*6.21,1.48,z+s*1.2,.081,2.34,.08,iron);
        b(x+t*6.18,1,z+s*1.46,.84,.11,.37,oak);
      }
    }
  }
  for(let i=0;i<6;i++){
    const x=31+9.82*i;
    surface(18);
    for(const s of sides)axle(x+s*2.73,-31,.48);
    b(x,1.1,-31,9.79,.29,2.78,iron);
    surface(61);
    b(x,1.39,-31,9.28,2.32,2.68,i%2?wood:0x855043);
    b(x,3.71,-31,9.52,.21,2.89,slate);
    for(let k=-2;k<=2;k++)b(x+2.21*k,1.39,-29.65,.14,2.33,.17,oak);
  }
}
export function buildStation(){
  yard();hall();lines();train();
  for(const [x,z,h] of stationTrees)estateTree(x,terrain(x,z),z,h,h*.023,'lime');
  surface(0);
}
export function stationDetail(i){
  if(i===135){
    surface(25);
    for(let k=-117;k<=117;k++)b(k*.8,.045,-31,.22,.055,2.59,oak);
    surface(0);return;
  }
  if(i!==134)return;
  surface(25);
  for(let k=-117;k<=117;k++)b(k*.8,.045,track,.22,.055,2.59,oak);
  // Ticket grilles, the tariff and the luggage scale.
  surface(18);
  for(const z of [-2.49,-.76,.76,2.49]){
    for(let j=-4;j<=4;j++)b(-7.76,1.54,z+.136*j,.029,.96,.025,gold);
    b(-7.76,1.51,z,.044,.044,1.21,gold);
  }
  b(4.6,1.04,5.9,1.85,.082,.86,iron);
  turn(4.6,1.12,5.9,.078,.5,.078,iron);
  b(4.6,1.62,5.9,1.5,.061,.8,steel);
  b(-7.73,1.19,5.9,.11,1.96,1.65,cream);
  for(let j=0;j<15;j++)b(-7.66,1.32+.115*j,5.9,.035,.027,j%4===0?1.1:1.42,oak);
  for(const s of sides){
    for(const x of drivers){
      for(let j=0;j<16;j++){
        const a=j*TAU/16;
        strap(p(x,.989,track+s*.84),p(x+.72*Math.cos(a),.989+.72*Math.sin(a),track+s*.84),.048,red);
      }
    }
    for(const x of coaches)for(const k of [-4,4])
      sign('III',x+k,1.86,track+1.42*s,.025,s,gold);
    for(const x of [0,12.35]){
      const w=x?1.05:1.6;
      b(x,2.71,s*7.5,w*2,.147,.34,oak);
      for(let j=1;j<8;j++){
        const a=j*Math.PI/8;
        strap(p(x,2.81,s*7.5),p(x+w*Math.cos(a),2.85+w*Math.sin(a),s*7.5),.061,oak);
      }
    }
  }
  for(let j=0;j<12;j++){
    const a=j*TAU/12;
    barrel(4.29,2.41+.55*Math.sin(a),track+.55*Math.cos(a),.044,.068,steel,false,6);
  }
  for(const x of coaches)for(let k=-3;k<=3;k++)
    turn(x+k*1.52,4.18,track,.132,.21,.16,iron,7);
  for(const x of [-12,-10.8,-9.7])for(const t of sides)
    b(x+.31*t,.634,-11.2,.075,.71,1.12,0x33231d);
  const rng=randomStream(1867);
  for(let j=0;j<54;j++)turn(-8.6+rng()*3.2,2.92+rng()*.31,track+rng()-.5,.22,.24,.09,tint(iron,.7+rng()*.5),5);
  surface(0);
}
