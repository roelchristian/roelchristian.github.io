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
      if(driver===true){
        const {dx,y}=crankPin(s);
        // Outside cranks clear the frame and carry the coupling rods.
        strap(p(x,r+.2,z+s*1.055),p(x+dx,y,z+s*1.055),.144,iron);
        barrel(x+dx,y,z+s*1.107,.101,.205,steel,true,10);
      }
    }else barrel(x,r+.2,z+s*.75,r,.15,iron,true,12);
    barrel(x,r+.2,z+s*.84,.14,.09,driver===true?red:steel,true,8);
  }
}
// Galician Transversal Railway, StEG 1884, kkStB 25 (1B) with type 16 tender.
// L. Zakrzewski, Pierwsze parowozy pracujące na linii tarnowsko-leluchowskiej,
// photo 2 and 1Bn2 table. Use the 1.175 m leading wheel there (some lists
// give 1.180). Treat 10.382 m as the span of the outer axles, not over buffers.
// The intermediate axle position, boiler casing and cab outline are estimates.
const track=rail,tenderAxles=[-8.58,-7,-5.42],leading=tenderAxles[0]+10.382;
const drivers=[leading-3.16,leading-1.46],driveRadius=1.495/2,throwRadius=.632/2;
function crankPin(s){
  return {dx:s>0?0:throwRadius,y:.2+driveRadius-(s>0?throwRadius:0)};
}
function train(){
  surface(18);
  const z=track;
  b(-.855,1.36,z,7.47,.29,2.61,iron);
  b(2.82,1,z,.27,.65,2.73,red);
  for(const x of drivers)axle(x,z,driveRadius,true);
  axle(leading,z,1.175/2,'leading');
  barrel(.025,2.41,z,.718,4.71,iron,false,24);
  for(let j=0;j<5;j++)barrel(-1.82+j*.9,2.41,z,.741,.049,steel,false,20);
  barrel(2.38,2.41,z,.697,.19,steel,false,20);
  barrel(2.5,2.41,z,.631,.13,iron,false,20);
  turn(1.83,3,z,.28,1.01,.23,iron);
  turn(1.83,4.01,z,.23,.31,.46,iron);
  turn(1.83,4.32,z,.46,.14,.46,iron);
  turn(-1.12,3,z,.37,.68,.37,iron);
  turn(-1.12,3.68,z,.37,.18,.15,iron);
  turn(.58,3,z,.31,.42,.31,iron);
  turn(.58,3.42,z,.32,.08,.22,steel);
  cab();
  surface(18);
  for(const s of sides){
    barrel(3.08,1.22,z+s*.83,.14,.48,iron,false,8);
    barrel(3.33,1.22,z+s*.83,.236,.1,iron,false,10);
    barrel(2.61,1.98,z+s*.91,.19,.31,gold,false,10);
    barrel(2.78,1.98,z+s*.91,.15,.034,cream,false,10);
    const {dx,y}=crankPin(s),rod=z+s*1.132;
    b(-.39,1.08,z+s*.924,5.68,.31,.117,iron);
    for(const x of [...drivers,leading]){
      b(x,x===leading?.69:.845,z+s*.934,.267,.374,.16,iron);
      for(let i=0;i<3;i++)b(x,1.177+.053*i,z+s*1.006,.72+i*.125,.042,.062,steel);
    }
    b((drivers[0]+drivers[1])/2+dx,y-.054,rod,drivers[1]-drivers[0],.108,.1,steel);
    // Crosshead slides between the guides, with the connecting rod
    // driven from the rear crankpin. The cylinder jacket surrounds a 400 mm bore.
    const head=1.065+dx;
    strap(p(drivers[0]+dx,y,rod+s*.075),p(head,1.053,rod+s*.075),.102,steel);
    b(head,.971,rod,.185,.17,.185,steel);
    for(const level of [.923,1.16])b(1.2,level,rod,1.02,.045,.089,iron);
    barrel((head+1.77)/2,1.053,rod,.044,1.77-head,steel,false,8);
    barrel(2.148,1.053,rod,.254,.934,iron);
    for(const t of sides)barrel(2.148+t*.453,1.053,rod,.266,.063,steel,false,12);
    b(.305,1.66,z+s*1.28,4.87,.043,.068,steel);
  }
  for(const x of tenderAxles)axle(x,z,.48);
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
    const z=track+s*.805;
    barrel(.035,2.59,z,.032,4.7,steel,false,6);
    for(let i=0;i<6;i++)barrel(-2.08+i*.85,2.59,z-s*.081,.044,.21,iron,true,6);
    barrel(.285,1.94,z,.061,2.91,0x987349,false,7);
    turn(1.74,1.53,z,.06,.43,.06,0x987349,7);
    for(let j=0;j<7;j++)barrel(2.976,1.46,track+s*(.23+.134*j),.047,.053,iron,false,6);
    strap(p(3,1.25,track+s*.36),p(3.25,.67,track+s*.33),.081,iron);
  }
  barrel(2.62,2.41,track,.103,.18,gold,false,10);
  strap(p(2.72,2.17,track-.19),p(2.72,2.65,track+.19),.06,steel);
  b(3.11,1.16,track,.39,.15,.16,iron);
  for(const s of sides)strap(p(3.25,1.18,track+.087*s),p(3.16,.74,track+.11*s),.062,iron);
  b(3.16,.71,track,.075,.069,.26,iron);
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
    barrel(2.58,2.41+.55*Math.sin(a),track+.55*Math.cos(a),.044,.068,steel,false,6);
  }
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
function steps({door,level,rank}){
  const width=rank?.78:1.02;
  surface(18);
  for(let j=0;j<4;j++){
    const v=2.265-j*.27,h=.13+(level-.13)*(j+1)/5;
    b(door,h-.068,rail+v,width,.068,.274,oak);
    b(door,h-.038,rail+v+.134,width+.02,.038,.025,steel);
  }
  for(const s of sides){
    const x=door+s*(width/2+.025);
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
    b(-.925,1.62,rail+1.16*s,7.27,.078,.42,iron);
    b(-7,2.77,rail+1.19*s,4.56,.37,.1,green);
    b(-7,3.14,rail+1.19*s,4.61,.052,.115,gold);
    for(const x of tenderAxles){
      b(x,.58,rail+s*1.02,.36,.36,.23,iron);
      b(x,.93,rail+s*1.02,1.24,.088,.15,steel);
    }
  }
}

const finishes=[null,
  {body:0x244537,seat:0x713139,lining:0x673925,trim:gold,fabric:covers.velvet},
  {body:0x653226,seat:0x654435,lining:0x906043,trim:0xb5945b,fabric:covers.morocco},
  {body:0x62452f,seat:0xb4814a,lining:0xa57649,trim:wood,fabric:25}
];
// Ci dimensions after the 6.5 m wheelbase kkStB series supplied from 1895
// (Parostroj, passenger catalogue 175). Upper classes adapt the side-corridor
// and vestibule arrangement described in Organ, 1886, no. 1, pp. 5–6.
// Their length and running gear are representative, not a fleet identification.
function coachFrame({rank,bays,length,body}){
  const ci=rank===3;
  return {
    ci,half:body/2-.1,deck:ci?4.9:6.28,buffer:length/2,
    ceiling:ci?3.59:3.78,axles:ci?[-3.25,3.25]:[-4.39,0,4.39],
    windows:ci?bays:bays*2
  };
}
function passenger(car){
  const {x,rank,level,aisle}=car,{body,lining,trim}=finishes[rank];
  const {ci,half,deck,buffer,ceiling,axles,windows}=coachFrame(car);
  const z=rail,span=half*2,pitch=span/windows;
  steps(car);
  surface(18);
  for(const k of axles)axle(x+k,z,.5);
  // Riveted solebars carry the deck clear of the wheel crowns.
  for(const s of sides){
    b(x,1.035,z+s*1.12,deck*2,.235,.09,iron);
    b(x+s*(deck-.05),1.008,z,.1,.262,2.77,iron);
    for(const t of sides){
      barrel(x+s*(deck+.19),1.215,z+t*.875,.091,.38,iron,false,8);
      barrel(x+s*(buffer-.025),1.215,z+t*.875,.174,.05,steel,false,10);
    }
    b(x+s*(deck+.17),1.1,z,.36,.086,.091,iron);
  }
  if(ci){
    // A 450-litre gas reservoir mounted longitudinally between the axles.
    barrel(x,.732,z-.39,.225,2.83,iron,false,12);
    for(const t of sides)barrel(x+t*.94,.732,z-.39,.239,.074,steel,false,12);
  }
  surface(25);
  b(x,level-.08,z,deck*2,.08,2.86,lining);
  if(ci){
    surface(18);
    b(x,3.61,z,deck*2+.064,.11,3.01,slate);
  }else archedRoof(x,deck*2+.032,3.87,.206);
  surface(25);
  b(x,ceiling,z,deck*2,.044,2.89,cream);
  for(const s of sides){
    const end=x+s*(half+.05),side=z+s*1.39;
    // A continuous aperture at each end of the aisle.
    const gap=ci?.35:.34;
    for(const t of sides){
      const jamb=aisle+t*gap,edge=t*1.33;
      if(Math.abs(edge-jamb)>.001)b(end,level,z+(jamb+edge)/2,.10,ceiling-level,Math.abs(edge-jamb),lining);
    }
    b(end,3.33,z+aisle,.1,ceiling-3.33,gap*2,lining);
    b(x,level,side,span+.2,2.16-level,.12,body);
    b(x,3.305,side,span+.2,ceiling-3.305,.12,body);
    b(x,1.4,z+s*1.324,span,.719,.02,lining);
    b(x,2.132,side,span+.2,.058,.21,trim);
    b(x,3.286,side,span+.2,.051,.16,trim);
    // Narrow, independently framed drop lights. Their upper lights are
    // glazed, leaving sightlines through the lowered main sashes.
    const opening=Math.min(.92,pitch-.22),post=pitch-opening;
    for(let i=0;i<=windows;i++){
      const u=x-half+i*pitch;
      const w=i===0||i===windows?post/2+.1:post;
      const shift=(i===0?1:i===windows?-1:0)*(post/4-.05);
      b(u+shift,2.17,side,w,1.125,.12,body);
      if(i===windows)continue;
      b(u+pitch/2,3.045,side,opening,.05,.11,lining);
      surface(56);b(u+pitch/2,3.095,side,opening,.193,.027,glass);surface(25);
    }
    const outer=x+s*(deck-.043),landing=x+s*(deck+half+.10)/2;
    if(ci){
      surface(18);
      for(const t of sides){
        b(outer,level,z+t*1.307,.072,ceiling-level,.072,iron);
        b(outer,level,z+t*.445,.051,.98,.051,iron);
      }
      for(const y of [1.756,2.33]){
        b(outer,y,z,.052,.051,2.65,iron);
        b(landing,y,z-1.31,.94,.05,.05,iron);
        if(s<0)b(landing,y,z+1.31,.94,.05,.05,iron);
      }
    }else{
      // Enclosed vestibules with a glazed end door and the platform-side
      // corner left open for boarding, independent of the inner sliding door.
      surface(25);
      b(outer,level,z,.086,2.12-level,2.86,body);
      b(outer,3.21,z,.086,ceiling-3.21,2.86,body);
      for(const d of [-1.35,-.46,.46,1.35])b(outer,2.12,z+d,.086,1.09,.16,body);
      for(const t of sides){
        b(landing,3.38,z+t*1.39,.83,ceiling-3.38,.12,body);
        if(s>0&&t>0)continue;
        b(landing,level,z+t*1.39,.83,2.14-level,.12,body);
        b(landing,3.21,z+t*1.39,.83,.17,.12,body);
      }
      b(outer-s*.053,level,z,.038,2.05,.776,lining);
      surface(56);b(outer-s*.084,2.14,z,.045,1.04,.595,glass);
      surface(18);
      turn(landing,3.71,z,.106,.073,.137,trim,8);
      turn(landing,3.63,z,.066,.08,.102,cream,8);
      turn(landing,4.062,z,.098,.112,.106,iron,8);
    }
    surface(18);
    for(const t of sides){
      const u=x+t*(half-.54);
      b(u,1.53,z+s*1.468,.76,.446,.034,iron);
      sign('I'.repeat(rank),u,1.617,z+s*1.496,.029,s,cream);
    }
    surface(18);
    for(const k of axles){
      b(x+k,.584,z+s*1.018,.30,.254,.18,iron);
      b(x+k,.84,z+s*1.018,ci?1.55:1.9,.103,.085,steel);
    }
  }
  // Lamp chimneys follow the actual fittings below the roof.
  surface(18);
  const vents=ci?[-3.088,0,3.088]:rank===1?[-3.5,-.875,.875,3.5]:car.openings;
  for(const u of vents)turn(x+u,ci?3.707:4.046,z+(ci?0:-.35),.107,.123,.092,iron,8);
  if(!ci)turn(x,3.956,z+.975,.097,.121,.084,iron,8);
  furnish(car);
}
function trainTrim(){
  for(const car of consist){
    const {x,rank}=car,{trim,lining}=finishes[rank];
    const {half,ci,axles,windows}=coachFrame(car),pitch=2*half/windows;
    const pane=Math.min(.92,pitch-.22);
    for(const s of sides){
      surface(25);
      for(let i=0;i<windows;i++){
        const u=x-half+(i+.5)*pitch;
        for(const t of sides)b(u+t*(pane/2-.017),2.17,rail+s*1.38,.037,1.135,.145,lining);
        b(u,2.176,rail+s*1.393,pane,.043,.117,lining);
        b(u,2.214,rail+s*1.335,.105,.022,.057,trim);
        if(i>0)b(u-pitch/2,1.43,rail+s*1.46,.039,.656,.028,lining);
      }
      for(const y of [1.433,2.071,3.41])b(x,y,rail+s*1.455,half*2+.135,.021,.024,trim);
      surface(18);
      for(const k of axles){
        for(let j=0;j<3;j++)b(x+k,.753+.031*j,rail+s*1.066,.69+j*.278,.018,.068,iron);
        for(const t of sides){
          b(x+k+t*(ci?.746:.92),.848,rail+s*1.026,.067,.255,.076,iron);
          b(x+k+t*.529,.531,rail+s*.785,.067,.323,.093,0x4d4941);
        }
      }
      const reach=ci?1.84:2.21;
      b(x,.663,rail+s*.985,reach*2,.052,.052,iron);
      for(const t of sides)strap(p(x+t*reach,.67,rail+s*.985),p(x+t*(reach+1.25),1.10,rail+s*.985),.052,steel);
    }
    // Vacuum brake cylinder, pipe and hose to the adjacent coach.
    surface(18);
    turn(x+1.43,.565,rail+.316,.234,.398,.234,iron,10);
    b(x,.927,rail+.592,ci?9.74:12.51,.045,.045,steel);
    for(const t of sides)strap(p(x+t*(ci?4.87:6.255),.927,rail+.592),p(x+t*(ci?5.33:6.7),.711,rail+.592),.071,iron);
    furnishingTrim(car);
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
        barrel(x+.692*Math.sin(a),driveRadius+.2+.692*Math.cos(a),track+s*.837,.039,.052,steel,true,5);
      }
    }
    turn(-2.63,2.41,track+s*.542,.031,.52,.031,gold,8);
    for(const y of [2.45,2.87])turn(-2.63,y,track+s*.542,.049,.06,.049,steel,8);
  }
}

// StEG through carriages, Organ für die Fortschritte des Eisenbahnwesens,
// 1886, pp. 5–6. Use the seating arrangements and hardware as precedents.
// Textile colours, the fitted washstands and ornament are interpretive.
function furnish({x,rank}){
  const {lining,seat,trim,fabric}=finishes[rank],z=rail,first=rank===1;
  const lamp=(u,v,y)=>{
    surface(18);
    turn(u,y-.075,v,.115,.075,.17,trim,8);
    turn(u,y-.163,v,.061,.09,.124,0xffedc8,10);
    turn(u,y-.185,v,.034,.025,.058,trim,6);
  };
  if(rank===3){
    for(const a of [-1,0,1])lamp(x+a*3.088,z,3.59);
    // Five pairs of bent, pierced timber benches. Each side is a
    // continuous moulded shell over two iron standards.
    const profile=[[.064,1.83],[.053,2.23],[.047,2.265],[.018,2.265],[.018,2.16],
      [.03,1.85],[.057,1.775],[.135,1.738],[.26,1.735],[.418,1.761],
      [.446,1.784],[.432,1.809],[.25,1.782],[.144,1.784],[.095,1.8]];
    for(let j=-2;j<=2;j++)for(const a of sides)for(const s of sides){
      const root=x+j*1.544+a*.772,v=z+(s>0?.89:-.6775),w=s>0?.81:1.245;
      surface(25);
      const point=(k,t)=>{const [d,h]=profile[k%profile.length];return p(root-a*d,h,v+w*t/2)};
      for(let k=0;k<profile.length;k++){
        quad(point(k,-1),point(k+1,-1),point(k+1,1),point(k,1),tint(seat,k<10?.78:1));
      }
      for(const t of sides){
        for(const [i,j,k] of [[0,1,4],[1,2,4],[2,3,4],[0,4,5],[0,5,6],[0,6,14],[6,7,14],[7,13,14],
          [7,8,13],[8,12,13],[8,9,12],[9,11,12],[9,10,11]])tri(point(i,t),point(j,t),point(k,t),lining);
      }
      surface(18);
      for(const t of sides)b(root-a*.21,1.35,v+t*(w/2-.103),.067,.404,.052,iron);
    }
    for(const s of sides){
      surface(25);
      for(let j=0;j<3;j++)b(x,3.13,z+s*(.96+.14*j),7.6,.042,.074,lining);
      b(x,3.15,z+s*.93,7.6,.08,.043,lining);
    }
    return;
  }
  surface(covers.wool);
  b(x,1.353,z+.975,10.46,.012,.614,first?0x773535:0x57483b);
  for(const s of sides)b(x,1.367,z+.975+s*.26,10.46,.004,.019,trim);
  lamp(x,z+.975,3.78);
  const cuts=first?[-5.25,-1.75,0,1.75,5.25]:[-5.25,-2.625,0,2.625,5.25];
  for(const k of cuts.slice(1,-1)){
    surface(25);b(x+k,1.35,z-.35,.054,2.43,1.95,lining);
  }
  for(let j=0;j<4;j++){
    const l=x+cuts[j],r=x+cuts[j+1],u=(l+r)/2,half=first&&(j===1||j===2);
    const entry=half?x+(j===1?-.58:.58):u,gap=half?.425:.46;
    lamp(u,z-.35,3.78);
    surface(covers.wool);
    b(u,1.352,z-.35,r-l-.055,.012,1.86,first?0x642930:0x6c5544);
    // Slid-back panel doors with a clear glazed upper light and handles.
    surface(25);
    for(const [start,end] of [[l,entry-gap],[entry+gap,r]]){
      const mid=(start+end)/2,w=end-start;
      b(mid,1.35,z+.63,w,.91,.054,lining);
      b(mid,3.19,z+.63,w,.59,.054,lining);
      for(const a of sides)b(mid+a*(w-.048)/2,2.26,z+.63,.048,.93,.054,lining);
      b(mid,2.22,z+.63,w,.028,.07,trim);
    }
    const slide=half&&j===2?1:-1;
    b(entry+slide*(gap+.051),2.12,z+.683,.024,.285,.032,trim);
    b(entry,3.31,z+.63,gap*2,.47,.054,lining);
    b(entry,3.27,z+.63,gap*2,.054,.075,trim);
    for(const a of sides){
      if(half&&((j===1&&a===1)||(j===2&&a===-1)))continue;
      const end=a===1?r:l,at=d=>end-a*d;
      surface(25);
      b(at(.344),1.35,z-.35,.5,.327,1.84,lining);
      b(at(.097),1.654,z-.35,.118,.982,1.86,lining);
      surface(fabric);
      const count=first?3:4;
      for(let k=0;k<count;k++){
        const w=1.848/count,v=z-.35+(k-(count-1)/2)*w;
        squab((q,d,h)=>p(at(.397+d),h,v+q),0,0,1.662,w-.011,first?.565:.525,first?.165:.147,seat);
        // A separate raised back with a rolled upper edge.
        squab((q,d,h)=>p(at(.126+h-.09*d),2.204+d,v+q),0,0,0,w-.012,first?.878:.806,first?.133:.102,seat);
        if(first){
          surface(covers.linen);b(at(.232),2.448,v,.034,.156,w*.7,0xf2e4ca);surface(fabric);
        }
        if(k<count-1){
          const folded=!first&&k%2===0;
          b(at(folded?.252:.42),1.915,v+w/2,folded?.068:.464,folded?.436:.086,.064,tint(seat,.8));
        }
      }
      surface(18);
      for(const d of [.076,.49])b(at(d),3.055,z-.35,.027,.033,1.81,trim);
      for(const s of sides)strap(p(at(.49),3.065,z-.35+s*.89),p(at(.075),3.37,z-.35+s*.89),.027,trim);
    }
    if(half){
      const a=j===1?-1:1,v=z-1.103;
      surface(25);
      b(x+a*.199,1.35,v,.345,.768,.363,lining);
      b(x+a*.201,2.118,v,.36,.044,.378,cream);
      surface(18);
      turn(x+a*.211,2.161,v,.126,.035,.156,cream,12);
      turn(x+a*.211,2.197,v,.129,.002,.129,0xa7b9b6,12);
      turn(x+a*.076,2.161,v,.017,.19,.017,trim,6);
      b(x+a*.133,2.32,v,.138,.031,.032,trim);
      b(x+a*.044,2.418,v,.03,.484,.364,trim);
      surface(56);b(x+a*.064,2.443,v,.015,.434,.324,glass);
    }
  }
}

function furnishingTrim({x,rank}){
  const z=rail,{trim,lining}=finishes[rank];
  if(rank===3){
    surface(25);
    for(let j=-2;j<=2;j++)for(const a of sides)for(const s of sides){
      const root=x+j*1.544+a*.772,v=z+(s>0?.89:-.6775);
      for(let k=s>0?-.5:-1;k<=(s>0?.5:1);k++){
        for(let row=0;row<3;row++)for(let h=-2;h<=2;h++){
          const y=1.951+.058*row,u=root-a*(.064-.0015*row),w=v+k*.41+h*.053;
          quad(p(u,y-.012,w),p(u,y,w+.012),p(u,y+.012,w),p(u,y,w-.012),0x392718);
        }
      }
    }
    for(const s of sides)for(let j=-2;j<=2;j++){
      strap(p(x+j*1.544,3.14,z+s*.93),p(x+j*1.544,3.4,z+s*1.29),.033,iron);
      if(j===s)parcel(x+j*1.544,3.172,z+s*1.118,.527,.23,.262,lining);
    }
    return;
  }
  const first=rank===1;
  // Drawn woollen side curtains on the compartment side, each with a
  // pinched waist. Draw the net as two opposing sets of narrow cords.
  const n=first?6:8;
  surface(18);
  for(let i=0;i<n;i++)b(x-5.25+(i+.5)*10.5/n,3.22,z-1.266,1.09,.027,.125,trim);
  for(let i=0;i<n;i++)for(const a of sides){
    const edge=x-5.25+(i+.5)*10.5/n+a*.49;
    surface(covers.wool);
    const fold=(k,h)=>p(edge-a*(k/8)*(h===2?.069:.176),[2.225,2.435,2.642,3.23][h],z-1.213+.018*(k%2));
    for(let k=0;k<8;k++)for(let h=0;h<3;h++)
      quad(fold(k,h),fold(k+1,h),fold(k+1,h+1),fold(k,h+1),tint(first?0x72403d:0x74684c,.83+.16*(k%2)));
    b(edge-a*.034,2.624,z-1.208,.075,.041,.052,trim);
  }
  const ends=first?[[-5.25,-1.75],[-1.75,null],[null,1.75],[1.75,5.25]]:[[-5.25,-2.625],[-2.625,0],[0,2.625],[2.625,5.25]];
  for(const pair of ends)for(const a of sides){
    const edge=pair[a>0?1:0];if(edge===null)continue;
    const at=d=>x+edge-a*d;
    surface(18);
    for(let k=0;k<17;k++)for(const s of sides){
      const v=z-1.215+.1*k;
      strap(p(at(.076),3.069,v),p(at(.49),3.069,v+s*.064),.009,0x9d8458);
    }
    if(edge===-5.25||edge===2.625||edge===1.75)
      parcel(at(.27),3.077,z-.55,.35,.258,.63,lining);
    for(let j=1;j<=3;j++)b(at(.231),1.98,z-1.27+j*.462,.033,.046,.05,trim);
  }
}
