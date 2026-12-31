import {surface,box,quad,tri,hip,ring,TAU,tint,randomStream} from './mesh.js';
import {inscription} from './lettering.js';
import {strap} from './carriageView.js';
import {estateTree} from './estateTrees.js';
import {terrain} from './estate.js';
import {covers,squab} from "./upholstery.js";
import {X,Y,Z,rail,consist,engine,stationTrees,fittings,walls,lamps,benches,columns,sheds,stationRoads} from './stationPlan.js';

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
  b(-8,0,-.85,.45,1.18,13.3,oak);
  b(-8,2.49,-.85,.45,2.64,13.3,oak);
  b(-7.62,1.13,0,1.09,.1,10,wood);
  for(const s of sides){
    b(-8,1.17,s>0?4.66:-5.51,.45,1.32,s>0?2.28:3.98,oak);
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
    
  }
  for(const x of [12,19]){
    b(x,4.78,0,.19,.26,14.71,oak);
    b(x,4.95,0,.32,.16,14.72,wood);
  }
  // Suspended opal glass globes.
  surface(18);
  for(const x of [-17,-4,4,12,19]){
    const offset=x===-4?-1.65:0;
    turn(x,3.75,offset,.024,1.32,.024,gold,6);
    turn(x,3.72,offset,.28,.18,.09,gold,8);
    turn(x,3.43,offset,.33,.29,.17,0xeee5ce,9);
    turn(x,3.13,offset,.075,.3,.33,0xeee5ce,9);
    turn(x,3.07,offset,.049,.07,.093,gold,7);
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
  surface(5);
  b(0,-.17,-25.4,415,.197,17.25,0x74695c);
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
    if(driver){
      // Hollow driving wheels. The steel tread, cast rim, spokes and
      // crankpin share an axle, with a quarter turn between the cranks.
      const point=(a,radius,d)=>p(x+radius*Math.cos(a),r+.2+radius*Math.sin(a),z+s*d);
      for(let j=0;j<32;j++){
        const a=j*TAU/32,c=(j+1)*TAU/32;
        for(const radius of [r,r-.105])
          quad(point(a,radius,.675),point(c,radius,.675),point(c,radius,.825),point(a,radius,.825),radius===r?steel:iron);
        for(const d of [.675,.825])
          quad(point(a,r,d),point(c,r,d),point(c,r-.105,d),point(a,r-.105,d),iron);
        if(j%2===0)for(const d of [.712,.794])
          quad(point(a-.24,.09,d),point(a+.24,.09,d),point(a+.047,r-.101,d),point(a-.047,r-.101,d),red);
      }
      barrel(x,r+.2,z+s*.75,.143,.19,red,true,12);
      barrel(x+(s>0?0:.29),r+.2-(s>0?.29:0),z+s*.87,.109,.34,steel,true,10);
    }else barrel(x,r+.2,z+s*.75,r,.15,iron,true,12);
    barrel(x,r+.2,z+s*.84,.14,.09,driver?red:steel,true,8);
  }
}
const track=rail,drivers=[-1.8,-.08,1.64];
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
  cab();
  surface(18);
  for(const s of sides){
    barrel(4.79,1.22,z+s*.83,.14,.48,iron,false,8);
    barrel(5.04,1.22,z+s*.83,.236,.1,iron,false,10);
    barrel(4.32,1.98,z+s*.91,.19,.31,gold,false,10);
    barrel(4.49,1.98,z+s*.91,.15,.034,cream,false,10);
    b(-.08+(s>0?0:.29),s>0?.637:.927,z+s*.966,3.69,.125,.12,steel);
    strap(p(s>0?1.64:1.93,s>0?.699:.989,z+s*1.05),p(3.22,1.41,z+s*1.05),.133,steel);
    barrel(3.35,1.33,z+s*1.06,.285,1.12,iron);
    b(1.16,1.66,z+s*1.28,6.58,.062,.068,gold);
  }
  // Coal tender.
  for(const x of [-8.42,-7,-5.58])axle(x,z,.52);
  b(-7,1.16,z,4.87,.36,2.55,iron);
  b(-7,1.52,z,4.58,1.27,2.51,green);
  roof(-7,2.81,z,4.24,2.3,.59,2.48,.49,iron);
  for(const car of consist)passenger(car);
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
  rooms();goods();
  for(const [x,z,h] of stationTrees)estateTree(x,terrain(x,z),z,h,h*.023,'lime');
  surface(0);
}
export function stationDetail(i){
  if(i===135){
    goodsTrim();
    surface(25);
    for(let k=-117;k<=117;k++)b(k*.8,.045,-31,.22,.055,2.59,oak);
    surface(0);return;
  }
  if(i!==134)return;
  joinery();
  trainTrim();
  // Stanchions, handrails, smokebox latch, coupling and vacuum pipes.
  surface(18);
  for(const s of sides){
    const z=track+s*.914;
    barrel(.89,2.59,z,.037,6.41,steel,false,6);
    for(let i=0;i<6;i++)barrel(-2.08+i*1.18,2.59,z-s*.081,.048,.21,iron,true,6);
    barrel(1.14,1.94,z,.066,4.62,0x987349,false,7);
    turn(3.45,1.53,z,.064,.43,.064,0x987349,7);

    for(let j=0;j<7;j++)barrel(4.686,1.46,track+s*(.23+.134*j),.047,.053,iron,false,6);
    strap(p(4.71,1.25,track+s*.36),p(4.96,.67,track+s*.33),.081,iron);
  }
  barrel(4.33,2.41,track,.103,.18,gold,false,10);
  strap(p(4.43,2.17,track-.19),p(4.43,2.65,track+.19),.06,steel);
  b(4.82,1.16,track,.39,.15,.16,iron);
  for(const s of sides)strap(p(4.96,1.18,track+.087*s),p(4.87,.74,track+.11*s),.062,iron);
  b(4.87,.71,track,.075,.069,.26,iron);
  // Broken ash and ballast on the shoulders, below the sleeper tops.
  const ash=randomStream(1895);
  surface(16);
  for(let j=0;j<740;j++){
    const x=ash()*112-56,z=track+(ash()<.5?-1:1)*(1.28+ash()*.58),r=.034+ash()*.11;
    tri(p(x-r,.046,z),p(x+.01,.074,z-r),p(x+r,.046,z+.037),tint(0x807366,.55+ash()*.89));
  }
  for(let j=-36;j<=36;j++)b(j*1.52,.131,-16.94,.019,.006,.5,0x827360);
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
  surface(25);
  b(-7.68,1.29,4.65,.15,1.93,1.73,wood);
  surface(0);b(-7.59,1.34,4.65,.058,1.82,1.59,cream);
  for(let j=0;j<15;j++)b(-7.547,1.41+.111*j,4.65,.035,.027,j%4===0?1.1:1.42,oak);
  for(const s of sides){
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
  for(const {x} of consist)for(let k=-3;k<=3;k++)
    turn(x+k*1.52,4.18,track,.132,.21,.16,iron,7);
  for(const x of [-12,-10.8,-9.7])for(const t of sides)
    b(x+.31*t,.634,-11.2,.075,.71,1.12,0x33231d);
  const rng=randomStream(1867);
  for(let j=0;j<54;j++)turn(-8.6+rng()*3.2,2.92+rng()*.31,track+rng()-.5,.22,.24,.09,tint(iron,.7+rng()*.5),5);
  surface(0);
}

// A writing table, baggage desk, sorting bench and shelves. Footprints are
// shared with the pedestrian collision plan, even on the lowest tier.
function parcel(x,y,z,w,h,d,col){
  surface(25);
  b(x,y,z,w,h,d,col);
  for(const s of sides)b(x+s*w*.32,y-.004,z,.045,h+.014,d+.018,oak);
  b(x+.04,y+h+.003,z,w*.23,.014,d*.31,cream);
}
function rooms(){
  surface(25);
  b(-8,3.05,6.65,.45,2.07,1.7,oak);
  b(-7.74,3.16,6.58,.1,.53,1.6,green);
  inscription('SPEDYCYA',(u,v)=>p(-7.68,3.3+v*.028,6.58-u*.021),cream);
  for(const i of [0,4,5]){
    const [x,z,w,d]=fittings[i];
    b(x,.9,z,w,.11,d,wood);
    b(x,.7,z,w-.15,.21,d-.16,oak);
    for(const a of sides)for(const t of sides)b(x+a*(w/2-.16),.09,z+t*(d/2-.16),.12,.63,.12,oak);
    b(x+.31,1.019,z,.69,.057,.43,red);
    b(x+.31,1.078,z,.66,.017,.42,cream);
    turn(x-.42,1.02,z-.18,.074,.14,.053,iron,7);
  }
  for(const i of [1,2,3,6,7]){
    const [x,z,w,d]=fittings[i],along=w>d;
    for(const t of sides)b(x+(along?t*(w/2-.06):0),.09,z+(along?0:t*(d/2-.06)),along?.12:w,2.32,along?d:.12,oak);
    for(let j=0;j<4;j++){
      const y=.21+.72*j;
      b(x,y,z,w,.08,d,wood);
      if(j===3)break;
      for(let k=-1;k<=1;k++){
        if((i+j+k)%4===0)continue;
        parcel(x+(along?k*1.19:0),y+.08,z+(along?0:k*(d-.42)/3),along?.98:.73,.36+.09*(k+1),along?.76:.66,[0xa37650,0x70402a,0xb19a71][k+1]);
      }
    }
  }
  parcel(-20.6,1.01,1,1.21,.52,.91,0xb59160);
  parcel(-17.4,1.01,.86,.83,.26,.62,0xc3a87b);
  // Inlaid borders to the terrazzo, interrupted at the thresholds.
  surface(16);
  for(const s of sides){
    for(const [x,w] of [[-12.8,22.4],[6.45,9.7],[18.7,10.6]])
      b(x,.096,6.89*s,w,.009,.21,0x754939);
    b(7.6,.096,4.28*s,.18,.009,5.32,0x754939);
    b(23.51,.096,3.49*s,.18,.009,6.98,0x754939);
    surface(25);
    if(s===1)for(const x of [-8,8,24])b(x-.23,4.81,0,.23,.27,14.65,oak);
    if(s===1)for(const x of [-6,6])b(x,4.9,0,.22,.2,14.75,wood);
    for(const [x,w] of [[-12.8,22.4],[6.45,9.7],[18.7,10.6]])b(x,4.74,s*7.19,w,.25,.17,oak);
    surface(16);
  }
  // The direction board is independent of the simulation clock.
  surface(25);
  b(-7.71,3.78,0,.18,.91,6.78,wood);
  b(-7.6,3.85,0,.06,.76,6.61,green);
  for(const [z,name] of [[2.15,'SAMBOR'],[0,'STRYJ'],[-2.15,'BORYSŁAW']])
    inscription(name,(u,v)=>p(-7.55,4.08+v*.029,z-u*.029),cream,60,true);
  for(const z of [-3.24,-1.06,1.06,3.24])b(-7.55,3.87,z,.05,.73,.043,gold);
  for(const z of [-3.54,-1.47,0,1.47,3.54]){
    b(-7.7,.1,z,.22,2.51,.15,wood);
    b(-7.66,2.51,z,.32,.17,.32,gold);
  }
  for(const y of [.19,1.01,2.52,4.79])b(-7.68,y,y===2.52?-1.96:-.85,.26,.09,y===2.52?11.02:13.24,wood);
}
function joinery(){
  // Flush tile inserts cost two triangles each.
  surface(16);
  for(let j=-8;j<=8;j++)for(let k=-9;k<=9;k++){
    const x=k*.76,z=j*.76,r=.094;
    quad(p(x-r,.108,z),p(x,.108,z+r),p(x+r,.108,z),p(x,.108,z-r),j%2?0x62463a:green);
  }
  surface(25);
  for(let j=-8;j<=8;j++){
    const z=j*.59;
    b(-7.76,.32,z,.06,.58,.49,wood);
    b(-7.718,.37,z,.04,.48,.4,0x6e4026);
  }
  for(const z of [-2.49,-.76,.76,2.49]){
    b(-7.39,1.236,z,.48,.025,.36,gold);
    b(-7.39,1.263,z,.37,.013,.29,oak);
  }
  for(const s of sides){
    for(const x of [-21,-17,-13,-10,-5,-3,3,5,9.55,15.5,19,22]){
      for(const a of sides)b(x+a*.82,1,s*7.5,.105,2.64,.55,wood);
      b(x,1.82,s*7.5,1.62,.044,.54,cream);
      b(x,3.77,s*7.5,2.15,.084,.8,cream);
    }
    for(const [x,z,t] of benches){
      b(x+s*1.39,.81,z,.102,.084,.61,oak);
      strap(p(x+s*1.39,.56,z-.23*t),p(x+s*1.39,.83,z-.23*t),.066,iron);
    }
    for(const z of [-7.5,7.5])for(const x of [-23.75,-8,8,23.75])
      for(let j=0;j<8;j++)b(x,.79+j*.49,z,.64,.075,.79,cream);
  }
  for(let j=0;j<6;j++)turn(22.5,.45+j*.31,0,.612,.045,.61,0x577564,12);
  b(21.82,.77,0,.08,.082,.31,gold);
  for(const [x,z] of columns){
    for(const y of [.66,3.08,3.99])turn(x,y,z,.15,.08,.15,gold,8);
    for(const t of sides)strap(p(x,3.53,z),p(x+t*.97,4.16,z),.071,green);
  }
}

// Goods platforms face the third road. Leave the running line clear.
function goods(){
  // S-shaped crossovers outside the standing stock. All three road
  // centres retain their original spacing and rail-head height.
  for(const side of sides){
    const start=side<0?track:-25, delta=side<0?-5.5:-6;
    const centre=t=>start+delta*t*t*(3-2*t);
    surface(16);
    for(let k=0;k<20;k++){
      const z=centre(k/20),next=centre((k+1)/20);
      const x=side*(116+4*k),angle=Math.atan((next-z)/(4*side)),len=Math.hypot(4,next-z);
      b(x+2*side,-.16,(z+next)/2,len+.08,.2,3.6,0x645f56,angle);
      for(const t of sides)b(x+2*side,.072,(z+next)/2+t*.751,len+.01,.13,.067,steel,angle);
      for(let j=0;j<5;j++){
        const u=x+side*.8*j,v=centre((k+j/5)/20);
        quad(p(u-.11,.073,v-1.29),p(u+.11,.073,v-1.29),p(u+.11,.073,v+1.29),p(u-.11,.073,v+1.29),oak);
      }
    }
  }
  for(const [x,z,w,d] of fittings.slice(-2)){
    surface(16);b(x,0,z,w,1.06,d,0x88715d);
    surface(25);b(x,1.06,z,w,.16,d,wood);
    for(const s of sides){
      for(let k=0;k<3;k++)parcel(x+s*(4+k*1.61),1.22,z,1.5,.97,1.35,0xa67b4a);
      parcel(x+s*4.6,2.19,z,1.38,.79,1.24,wood);
    }
  }
  // Pole line behind the siding. Wires are confined to the near mesh.
  surface(25);
  for(let x=-150;x<=150;x+=30){
    turn(x,0,-33.5,.155,7.1,.09,oak,7);
    for(const y of [6.1,6.77]){
      b(x,y,-33.5,.14,.12,2.1,wood);
      for(const s of sides)turn(x,y+.11,-33.5+s*.89,.086,.18,.065,cream,6);
    }
  }
  // Cast iron water crane, drain and swinging arm.
  surface(18);
  turn(20,.11,-16.18,.44,.55,.34,iron,10);
  turn(20,.66,-16.18,.22,4.33,.17,green,10);
  barrel(20,4.86,-17.81,.165,3.59,green,true,10);
  turn(20,4.55,-19.46,.17,.47,.17,iron,9);
  strap(p(20,3.35,-16.18),p(20,4.79,-18.41),.094,iron);
  for(const y of [.69,3.21,4.52])turn(20,y,-16.18,.26,.11,.26,iron,10);
  // Two riveted cistern wagons following the covered vans.
  for(const x of [89.74,99.56]){
    for(const s of sides)axle(x+s*2.73,-31,.48);
    b(x,1.1,-31,9.79,.29,2.78,iron);
    for(const s of sides)b(x+s*2.7,1.39,-31,.58,.52,2.23,oak);
    barrel(x,2.59,-31,1.12,8.68,0x565b56,false,16);
    for(const k of [-3.9,-2.7,2.7,3.9])barrel(x+k,2.59,-31,1.15,.12,iron);
    turn(x,3.62,-31,.37,.42,.37,iron,10);
    turn(x,4.04,-31,.42,.085,.42,steel,10);
    b(x,2.16,-29.86,2.62,.75,.06,iron);
    sign('NAFTA',x,2.37,-29.81,.037);
  }
  for(const [x,z,w,d,h] of sheds){
    surface(25);
    for(const s of sides){
      const face=z+s*(d/2+.14);
      b(x,h*.79,face,7.4,.18,.24,iron);
      for(const a of sides){
        b(x+a*1.99,0,face,.17,h*.8,.2,wood);
        strap(p(x+a*1.97,.32,face),p(x,h*.74,face),.14,wood);
        b(x+a*w*.33,h*.48,face,.1,1.38,.12,cream);
      }
      b(x,h-.32,face,w,.2,.31,oak);
    }
  }
}
function goodsTrim(){
  surface(18);
  for(let x=-150;x<150;x+=30)for(const y of [6.32,6.99])for(const s of sides){
    const wire=k=>p(x+5*k,y-.04*k*(6-k),-33.5+s*.89);
    for(let k=0;k<6;k++)strap(wire(k),wire(k+1),.019,iron);
  }
  surface(25);
  for(let i=0;i<6;i++){
    const x=31+9.82*i;
    for(const s of sides){
      const z=-31+1.42*s;
      b(x,1.41,z,2.88,2.23,.16,wood);
      b(x,3.58,z,5.45,.104,.21,iron);
      for(const t of sides){
        strap(p(x+t*1.39,1.53,z+s*.1),p(x-t*1.39,3.54,z+s*.1),.082,oak);
        b(x+t*3.4,2.94,z,.94,.38,.105,iron);
        b(x+t*2.73,.65,z,.32,.42,.13,iron);
      }
      b(x-3.53,1.85,z,.71,.46,.086,cream);
    }
  }
  for(const x of [89.74,99.56]){
    for(const s of sides)b(x+1.85+s*.29,1.35,-29.71,.059,2.77,.064,iron);
    for(let k=0;k<9;k++)b(x+1.85,1.56+.31*k,-29.7,.63,.041,.07,steel);
  }
  for(const y of [10.9,11.4,12.65,14.15,15.42])turn(-36,y,-43,4.65,.13,4.65,iron,12);
  for(const [x,z,w,d] of fittings.slice(-2)){
    for(let j=-5;j<=5;j++)b(x+2.24*j,0,z+d/2,.23,1.24,.18,oak);
  }
  for(const x of [-128,133])for(const z of [-15,-35]){
    for(const s of sides)b(x+s*.28,0,z-.27,.043,7.03,.052,iron);
    for(let j=1;j<21;j++)b(x,.32*j,z-.27,.58,.039,.054,iron);
  }
}

// Open end platforms. The lower tread meets the stone coping. The opposite
// side is railed off, so the only way out is back to the station.
function steps({door,level}){
  surface(18);
  for(let j=0;j<4;j++){
    const v=2.265-j*.27,h=.13+(level-.13)*(j+1)/5;
    b(door,h-.068,rail+v,1.02,.068,.274,oak);
    b(door,h-.038,rail+v+.134,1.04,.038,.025,steel);
  }
  for(const s of sides){
    const x=door+s*.53;
    strap(p(x,.32,rail+2.4),p(x,level-.05,rail+1.28),.083,iron);
    b(x,.29,rail+2.31,.048,1.06,.048,iron);
    b(x,level-.19,rail+1.33,.048,1.21,.048,iron);
    strap(p(x,1.35,rail+2.31),p(x,level+1,rail+1.33),.048,gold);
  }
}
function archedRoof(x,len,y,rise){
  surface(18);
  const at=(i,t,dy)=>p(x+t*len/2,y+rise*(1-(i/5)**2)+dy,rail+i*.307);
  for(let i=-5;i<5;i++){
    quad(at(i,-1,0),at(i,1,0),at(i+1,1,0),at(i+1,-1,0),slate);
    quad(at(i,-1,-.09),at(i,1,-.09),at(i+1,1,-.09),at(i+1,-1,-.09),cream);
    for(const t of sides)quad(at(i,t,0),at(i+1,t,0),at(i+1,t,-.11),at(i,t,-.11),iron);
  }
  for(const t of sides)b(x,y-.12,rail+t*1.51,len,.13,.074,iron);
}
function cab(){
  steps(engine);
  archedRoof(-3.35,2.72,3.99,.28);
  surface(25);b(-3.38,1.55,rail,2.47,.1,2.73,oak);
  surface(18);
  for(const t of sides){
    const z=rail+t*1.31;
    for(const x of [-4.46,-2.2])b(x,1.65,z,.12,2.34,.12,green);
    b(-3.33,3.75,z,2.34,.26,.11,green);
    b(-2.57,1.65,z,.7,1.07,.12,green);
    b(-4.28,1.65,z,.38,1.07,.12,green);
    // Spectacle windows either side of the firebox.
    b(-2.22,1.65,rail+t*.91,.16,1.21,.92,green);
    b(-2.22,2.86,rail+t*.51,.16,.93,.24,green);
    b(-2.22,3.72,rail+t*.91,.16,.27,.93,green);
    for(const y of [2.86,3.66])b(-2.22,y,rail+t*.96,.19,.052,.7,gold);
    for(const v of [.63,1.28])b(-2.22,2.86,rail+t*v,.18,.82,.048,gold);
  }
  b(-3.33,1.65,rail-1.31,1.63,1.07,.12,green);
  b(-3.33,2.72,rail-1.31,2.32,.055,.14,gold);
  b(-4.47,1.65,rail,.12,.85,2.6,iron);
  b(-2.22,3.2,rail,.15,.8,1.01,green);
  b(-2.42,1.65,rail,.53,1.25,1.51,iron);
  barrel(-2.5,2.73,rail,.57,.39,iron);
  barrel(-2.72,2.06,rail,.336,.09,steel);
  barrel(-2.78,2.06,rail,.29,.055,iron);
  for(let i=-2;i<=2;i++)b(-2.814,2.02,rail+i*.079,.018,.078,.031,0xd57835);
  b(-2.83,2.25,rail+.2,.039,.043,.48,steel);
  for(const s of sides){
    const z=rail+s*.77;
    turn(-2.58,1.66,z,.045,1.16,.045,0xb37544,8);
    barrel(-2.61,2.78,z,.059,.38,gold,false,8);
    barrel(-2.81,2.78,z,.135,.04,red,false,10);
    barrel(-2.84,2.78,z,.048,.05,gold,false,8);
    const u=rail+s*.275;
    barrel(-2.73,3.12,u,.181,.11,gold);
    barrel(-2.795,3.12,u,.148,.03,cream);
    strap(p(-2.82,3.12,u),p(-2.82,3.217,u+.054*s),.019,iron);
  }
  b(-2.73,2.71,rail,.11,.12,.13,gold);
  strap(p(-2.81,2.78,rail),p(-2.81,2.48,rail-.44),.057,steel);
  b(-2.81,2.43,rail-.46,.078,.094,.23,red);
  // Cylinders, running boards, leaf springs and the tender coal bunker.
  for(const s of sides){
    b(-.07,1.62,rail+1.16*s,8.98,.078,.42,iron);
    b(-7,2.77,rail+1.19*s,4.56,.37,.1,green);
    b(-7,3.14,rail+1.19*s,4.61,.052,.115,gold);
    for(const x of [-8.42,-7,-5.58]){
      b(x,.62,rail+s*1.02,.36,.36,.23,iron);
      b(x,.97,rail+s*1.02,1.24,.088,.15,steel);
    }
  }
}

const finishes=[null,
  {body:0x244537,seat:0x872f39,lining:0x673925,trim:gold,fabric:covers.velvet},
  {body:0x653226,seat:0x3e625d,lining:0x906043,trim:0xb5945b,fabric:covers.wool},
  {body:0x62452f,seat:0xb2804c,lining:0xa57649,trim:wood,fabric:25}
];
function passenger(car){
  const {x,rank,bays}=car,{body,seat,lining,trim,fabric}=finishes[rank];
  const z=rail,pitch=10.5/bays;
  steps(car);
  surface(18);
  for(const k of [-4.39,0,4.39])axle(x+k,z,.52);
  b(x,1.18,z,13.14,.24,2.72,iron);
  surface(25);b(x,1.42,z,13.14,.08,2.77,lining);
  if(rank<3){
    surface(covers.wool);
    b(x,1.501,z,10.56,.014,.86,rank===1?0x6e2728:0x344e47);
    for(const s of sides)b(x,1.516,z+s*.38,10.56,.005,.034,trim);
  }
  archedRoof(x,13.12,3.94,.34);
  surface(25);b(x,3.82,z,10.74,.09,2.82,cream);
  for(const s of sides){
    const end=x+s*5.33,side=z+s*1.35;
    surface(25);
    for(const t of sides)b(end,1.5,z+t*.94,.13,2.32,.88,lining);
    b(end,3.59,z,.14,.23,1.05,lining);
    b(x,1.5,side,10.68,.89,.12,body);
    b(x,3.52,side,10.68,.34,.12,body);
    b(x,1.55,z+s*1.277,10.52,.86,.034,lining);
    b(x,2.354,side,10.68,.078,.24,trim);
    b(x,3.48,side,10.68,.063,.18,trim);
    const n=bays*2,width=10.5/n;
    for(let i=0;i<=n;i++){
      const u=x-5.25+i*width;
      b(u,2.39,side,.2,1.13,.14,body);
      if(i===n)continue;
      b(u+width/2,3.26,side,width-.17,.059,.13,lining);
      surface(56);
      b(u+width/2,3.32,side,width-.18,.17,.029,glass);
      surface(25);
      if(rank===1)for(const t of sides){
        surface(covers.damask);
        b(u+width/2+t*(width/2-.17),2.44,z+s*1.231,.15,1.05,.074,0x92453d);
        b(u+width/2+t*(width/2-.17),2.87,z+s*1.23,.16,.064,.09,gold);
        surface(25);
      }
    }
    // End platform rails and open sliding doors, clear of the aisle.
    surface(18);
    for(const t of sides){
      b(x+s*6.49,1.5,z+t*1.28,.083,2.39,.083,iron);
      b(x+s*6.49,1.5,z+t*.44,.069,.99,.069,iron);
      for(const y of [1.89,2.45])b(x+s*6.49,y,z+t*.88,.062,.054,.87,iron);
    }
    b(x+s*6.49,1.5,z,.08,1,.057,iron);
    for(const y of [1.89,2.45])b(x+s*6.49,y,z,.059,.054,.9,iron);
    b(x+s*5.97,2.44,z-1.29,1.11,.063,.066,iron);
    if(s<0)b(x-5.97,2.44,z+1.29,1.11,.063,.066,iron);
    for(const t of sides){
      const u=x+t*4.69;
      b(u,1.73,z+s*1.424,.84,.51,.036,iron);
      sign('I'.repeat(rank),u,1.84,z+s*1.453,.031,s,cream);
    }
    for(const k of [-4.39,0,4.39]){
      b(x+k,.62,z+s*1.02,.34,.34,.22,iron);
      b(x+k,.96,z+s*1.02,1.36,.1,.14,steel);
    }
    surface(25);
    b(x,3.37,z+s*1.072,10.34,.045,.44,lining);
    b(x,3.42,z+s*.86,10.34,.067,.038,trim);
  }
  for(let j=0;j<bays;j++){
    const u=x-5.25+pitch*(j+.5);
    surface(18);
    turn(u,3.7,z,.128,.12,.18,trim,8);
    turn(u,3.59,z,.085,.13,.14,0xffe5b2,8);
    if(rank===1){
      surface(25);
      for(const s of sides){
        b(u,2.25,z+s*1.116,.59,.058,.32,lining);
        b(u,2.03,z+s*1.23,.12,.23,.095,trim);
      }
    }
    for(const a of sides)for(const s of sides){
      const back=u+a*(pitch/2-.115),centre=back-a*.228,v=z+s*.865;
      surface(25);
      b(centre,1.5,v,.38,.34,.69,lining);
      surface(fabric);
      if(rank<3)squab((w,d,h)=>p(centre+d,h,v+w),0,0,1.82,.79,rank===1?.56:.51,rank===1?.16:.135,seat);
      else b(centre,1.82,v,.5,.085,.8,seat);
      b(back,1.9,v,.14,rank===1?.81:rank===2?.71:.57,.81,seat);
      if(rank===1){
        b(back-a*.072,2.51,v,.1,.16,.62,0xe9d9b7);
        surface(25);b(centre,2.1,z+s*.489,.48,.092,.073,lining);
      }
    }
  }
}

function trainTrim(){
  for(const {x,bays,rank} of consist){
    const {trim,lining}=finishes[rank],pitch=10.5/bays;
    for(const s of sides){
      surface(25);
      for(let i=0;i<=bays*2;i++){
        const u=x-5.25+i*pitch/2;
        b(u,1.59,rail+1.424*s,.056,.73,.036,lining);
        b(u,2.44,rail+1.26*s,.06,1.04,.05,trim);
      }
      for(const y of [1.59,2.26,3.64])b(x,y,rail+s*1.424,10.57,.032,.029,trim);
      for(let j=0;j<bays;j++){
        const u=x-5.25+(j+.5)*pitch;
        if(rank===2)for(const t of sides){
          const back=u+t*(pitch/2-.115);
          b(back-t*.074,2.55,rail+s*.865,.044,.069,.81,lining);
          b(back-t*.078,2.01,rail+s*.865,.026,.023,.78,trim);
          for(let a=-1;a<=1;a++)b(back-t*.078,2.28,rail+s*(.865+a*.21),.028,.026,.027,0x253e38);
        }
        strap(p(u,3.37,rail+s*.86),p(u,3.73,rail+s*1.29),.035,trim);
        if((j+s+rank)%3===0)parcel(u,3.42,rail+s*1.07,.61,.26,.37,lining);
        if(rank===3)for(const a of sides){
          const base=u+a*(pitch/2-.115);
          for(let k=0;k<4;k++)b(base-a*.077,1.96+.13*k,rail+s*.865,.03,.098,.78,0xc28c53);
        }
        if(rank===1){
          for(const t of sides){
            const v=rail+s*(1.075+t*.148);
            b(u,3.49,v,pitch-.21,.085,.046,0x76342f);
          }
          for(const a of sides)for(let i=0;i<3;i++)
            b(u+a*(pitch/2-.193),2.28,rail+s*(.639+.213*i),.028,.031,.031,0xc18460);
        }
      }
      surface(18);
      for(const k of [-4.39,0,4.39])for(let i=0;i<3;i++)
        b(x+k,.827+i*.047,rail+s*1.093,.68+i*.23,.034,.074,iron);
      b(x,.67,rail+s*.98,4.52,.064,.064,iron);
      for(const t of sides)strap(p(x+t*2.25,.7,rail+s*.98),p(x+t*3.68,1.19,rail+s*.98),.07,steel);
    }
  }
  surface(18);
  for(const s of sides){
    const dial=track+s*.275;
    barrel(-2.826,3.12,dial,.018,.018,iron,false,10);
    for(let i=0;i<41;i++){
      const a=(i-20)*.107,u=Math.cos(a),v=Math.sin(a);
      strap(p(-2.814,3.12+.14*u,dial+.14*v),p(-2.814,3.12+.128*u,dial+.128*v),.004,i>34?red:iron);
    }
    // Copper injector pipes, valve spindles and sight glasses.
    for(const j of [0,1]){
      const z=track+s*(.88+j*.115);
      turn(-2.52,1.66,z,.026,.94+j*.29,.026,0xc38249,8);
      barrel(-2.41,2.6+j*.29,z,.028,.25,0xc38249,false,7);
      for(const y of [1.77,2.38])turn(-2.52,y,z,.043,.064,.043,gold,7);
    }
    for(let j=0;j<11;j++){
      const a=(j-5)*.428;
      b(-2.819,3.12+.12*Math.cos(a),track+s*.275+.12*Math.sin(a),.01,.014,.009,iron);
    }
    for(const x of drivers){
      for(let i=0;i<10;i++){
        const a=i*TAU/10;
        barrel(x+.733*Math.sin(a),.989+.733*Math.cos(a),track+s*.837,.039,.052,steel,true,5);
      }
    }
    turn(-2.63,2.41,track+s*.542,.031,.52,.031,gold,8);
    for(const y of [2.45,2.87])turn(-2.63,y,track+s*.542,.049,.06,.049,steel,8);
  }
}
