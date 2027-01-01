import {surface,box,quad,tri,hip,ring,TAU,tint,randomStream} from './mesh.js';
import {inscription} from './lettering.js';
import {strap} from './carriageView.js';
import {estateTree} from './estateTrees.js';
import {terrain} from './estate.js';
import {covers,squab} from "./upholstery.js";
import {X,Y,Z,depthScale,stationRails,signals,oilCars,rail,consist,engine,stationTrees,fittings,walls,lamps,benches,columns,sheds,stationRoads,drayRoad,dispatchLoads} from './stationPlan.js';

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
// Local room coordinates share the plan's depth conversion. Turned
// objects stay round. Outdoor benches use the platform coordinates.
const hallPoint=(x,y,z)=>p(x,y,z*depthScale);
const hallBox=(x,y,z,w,h,d,...rest)=>b(x,y,z*depthScale,w,h,d*depthScale,...rest);
const hallTurn=(x,y,z,...rest)=>turn(x,y,z*depthScale,...rest);
const hallRoof=(x,y,z,w,d,h,u,v,c)=>roof(x,y,z*depthScale,w,d*depthScale,h,u,v*depthScale,c);
const hallSign=(t,x,y,z,...rest)=>sign(t,x,y,z*depthScale,...rest);
const hallParcel=(x,y,z,w,h,d,c)=>parcel(x,y,z*depthScale,w,h,d*depthScale,c);
const hallBarrel=(x,y,z,r,l,c,a,n)=>barrel(x,y,z*depthScale,r,l*depthScale,c,a,n);
// The first Dniester Railway station, before the 1911 replacement scheme.
// Rotchniak, Architectural Studies 12(2), fig. 1b–c. Khyriv supplies the
// comparative stepped bargeboards and trim. Dimensions are interpretive.
const bayAxes=[-21.8,-18.9,-16,-12.4,-9.55,-6.1,-3.18,3.18,6.1,9.55,15.5,19,22];
const tile=0x8c4935,limewash=0xe0c494,ashlar=0x968678;
function portal(x,z,w){
  surface(30);hallBox(x,3.73,z,w,1.39,.4,limewash);
  surface(16);
  for(const t of sides){
    hallBox(x+t*(w/2+.096),.095,z,.192,3.7,.62,cream);
    hallBox(x+t*(w/2+.096),.095,z,.25,.64,.67,ashlar);
  }
  hallBox(x,3.73,z,w+.51,.19,.66,cream);
  surface(56);hallBox(x,2.99,z,w,.73,.056,glass);
  surface(25);
  hallBox(x,2.91,z,w,.14,.29,oak);
  for(const a of [-.25,0,.25])hallBox(x+w*a,3.02,z,.066,.72,.094,wood);
}
function sash(x,y,z,h){
  surface(56);
  // The lower panes in occupied rooms remain clear through the wall.
  hallBox(x,y+h-.59,z,1.52,.59,.06,glass);
  surface(25);
  for(const t of [-.742,0,.742])hallBox(x+t,y,z,.077,h,.155,oak);
  hallBox(x,y+h-.61,z,1.54,.087,.17,oak);
  hallBox(x,y+(h-.61)/2,z,1.54,.044,.113,wood);
  for(const t of [0,h-.055])hallBox(x,y+t,z,1.54,.06,.13,wood);
  surface(16);
  hallBox(x,y-.136,z,1.87,.136,.69,cream);
  hallBox(x,y+h,z,1.83,.151,.66,cream);
  for(const t of sides)hallBox(x+.826*t,y,z,.108,h,.493,cream);
}
function gable(x,half,y,rise,depth){
  // Cross roof, deep verge, and a limewashed triangular end on each side.
  surface(42);
  for(const t of sides){
    const u=x+t*half,d=depth/2;
    quad(hallPoint(u,y,-d),hallPoint(u,y,d),hallPoint(x,y+rise,d),hallPoint(x,y+rise,-d),tile);
    hallBox(u,y-.084,0,.107,.145,depth,oak);
  }
  for(const s of sides){
    const z=s*(depth/2-.49);
    surface(30);
    tri(hallPoint(x-half,y,z),hallPoint(x+half,y,z),hallPoint(x,y+rise,z),limewash);

    surface(25);
    hallBox(x,y-.089,z,half*2,.118,.21,wood);
    for(const t of sides){
      strap(hallPoint(x,y+rise,z+s*.058),hallPoint(x+t*half,y,z+s*.058),.207,oak);
      // The overhanging rakes on the outside face of the roof.
      strap(hallPoint(x,y+rise,s*depth/2),hallPoint(x+t*half,y,s*depth/2),.172,oak);
    }
    // Fig. 1b shows grouped attic lights on the two pavilions.
    if(x){
      surface(16);hallBox(x,y+.195,z+s*.08,3.14,.123,.26,cream);
      for(const j of [-1,0,1]){
        const u=x+j*.91,h=j?1.04:1.35;
        surface(16);hallBox(u,y+.318,z+s*.052,.92,h+.103,.145,cream);
        surface(25);hallBox(u,y+.318,z+s*.134,.74,h,.052,oak);
        surface(56);hallBox(u,y+.378,z+s*.168,.62,h-.12,.035,glass);
      }
      surface(25);hallBox(x,y+rise-.65,s*depth/2,.128,.97,.139,oak);
    }else{
      surface(18);hallBox(x,y+rise-.94,z+s*.048,.245,.457,.087,iron);
    }
  }
}
function stationFacade(){
  surface(16);
  hallBox(0,0,0,48,.095,15,0xb39f82);
  hallBox(0,5.12,0,48.9,.35,15.89,cream);
  for(const [x,z,w,d] of walls){
    surface(30);
    if(Math.abs(z)===7.5&&w>2){
      // Continuous sill and lintel strips, with full-depth brick piers.
      hallBox(x,0,z,w,1.07,d,limewash);
      hallBox(x,3.56,z,w,1.56,d,limewash);
      let a=x-w/2;
      for(const u of bayAxes){
        if(u<=a||u>=x+w/2)continue;
        const len=u-.77-a;
        if(len>0)hallBox(a+len/2,1.07,z,len,2.49,d,limewash);
        a=u+.77;
      }
      const len=x+w/2-a;
      if(len>0)hallBox(a+len/2,1.07,z,len,2.49,d,limewash);
    }else hallBox(x,0,z,w,5.12,d,limewash);
    surface(16);hallBox(x,0,z,w+.06,.68,d+.06,ashlar);
  }
  surface(30);hallBox(8,3.1,0,.35,2.02,2.6,limewash);
  surface(42);
  hallRoof(0,5.47,0,29.2,15.72,2.86,29.2,.095,tile);
  gable(0,5.57,5.47,3.13,16.73);
  for(const s of sides){
    // Two taller service blocks flank the long, low public rooms.
    const u=s*19.1;
    // Load-bearing inner return conceals the end of the hall roof.
    // The other three elevations have real reveals around the open sashes.
    surface(30);b(s*14.34,5.47,0,.66,4.04,12.32,limewash);
    for(const t of sides){
      const z=t*5.98;
      b(u,5.47,z,10.18,.84,.36,limewash);
      b(u,8.59,z,10.18,.92,.36,limewash);
      for(const [a,w] of [[14.625,1.23],[17.55,1.58],[20.65,1.58],[23.575,1.23]])
        b(s*a,6.31,z,w,2.28,.36,limewash);
    }
    const end=(z,y,h,d)=>b(24*s,y,z,.38,h,d,limewash);
    end(1.165,5.47,.84,9.27);
    end(-5.445,5.47,.84,.71);
    end(0,8.59,.92,11.6);
    for(const [a,d] of [[-5.445,.71],[-2.837,1.266],[0,1.544],[2.884,1.36],[5.398,.804]])
      end(a,6.31,2.28,d);
    end(-4.28,7.99,.60,1.62);
    surface(25);
    for(const t of sides)b(24*s,5.50,-4.28+t*.81,.49,2.5,.11,oak);
    b(24*s,7.93,-4.28,.49,.12,1.77,oak);
    surface(16);hallBox(u,9.51,0,10.75,.31,15.99,cream);
    gable(u,5.61,9.82,2.96,16.85);
    for(const t of sides){
      surface(16);
      for(const x of [14.15,23.84])hallBox(s*x,5.47,t*7.68,.43,4.06,.34,cream);
      for(const x of [16,19.1,22.2])sash(s*x,6.31,t*7.71,2.28);
      surface(30);hallBox(u,5.42,t*7.74,10.13,.092,.152,ashlar);
      // Narrow service windows on the short returns of the pavilions.
      for(const v of [1.86,5.35]){
        const z=t*v;
        if(t<0&&v===5.35)continue; // staff entrance
        surface(56);hallBox(s*24.205,7.91,z,.055,.68,1.79,glass);
        surface(25);for(const a of [-.88,.88])hallBox(s*24.205,6.31,z+a,.08,2.28,.08,oak);
        surface(25);hallBox(s*24.24,6.31,z,.105,2.28,.084,oak);
        hallBox(s*24.24,7.83,z,.105,.089,1.81,oak);
        surface(16);
        for(const y of [6.19,8.59])hallBox(s*24.22,y,z,.28,.135,2.12,cream);
      }
    }
    for(const v of [-3.35,3.35]){
      surface(16);hallBox(u-.87*s,11.04,v,.647,2.69,.79,0x975c42);
      hallBox(u-.87*s,13.56,v,.841,.182,1.01,cream);
      hallBox(u-.87*s,13.742,v,.552,.054,.68,iron);
    }
    surface(16);hallBox(s*9.42,7.16,.91,.611,2.14,.68,0x975c42);
    hallBox(s*9.42,9.24,.91,.763,.17,.87,cream);
    portal(0,s*7.5,3.2);portal(12.35,s*7.5,2.1);
    for(const x of bayAxes){
      sash(x,1.07,s*7.5,2.49);
      if(Math.abs(x)<14)continue;
      const z=s*7.85;
      tri(hallPoint(x-1,3.76,z),hallPoint(x+1,3.76,z),hallPoint(x,4.16,z),cream);
      for(const t of sides)strap(hallPoint(x,4.16,z),hallPoint(x+t*1.07,3.76,z),.119,ashlar);
    }
    surface(16);
    for(const x of [-23.84,-14.15,14.15,23.84]){
      hallBox(x,.65,s*7.5,.46,4.45,.74,cream);
      hallBox(x,4.72,s*7.5,.637,.32,.9,cream);
    }
    // Fit the name beneath the transverse gable without hiding its eaves.
    surface(25);hallBox(0,5.58,s*7.99,6.46,.984,.234,green);
    for(const y of [5.66,6.45])hallBox(0,y,s*8.127,6.31,.034,.052,gold);
    hallSign('DROHOBYCZ',0,5.758,s*8.169,.064,s);
  }
}
function facadeTrim(){
  for(const s of sides){
    surface(16);
    for(const x of bayAxes){
      hallBox(x,3.76,s*7.67,2.03,.077,.46,cream);
      for(const t of sides)hallBox(x+t*.57,.795,s*7.675,.158,.19,.383,cream);
    }
    for(const x of [-23.84,-14.15,14.15,23.84]){
      for(let j=0;j<8;j++)hallBox(x,.79+j*.49,s*7.5,.51,.061,.79,cream);
      surface(18);
      const u=x-Math.sign(x)*.39;
      hallTurn(u,.32,s*7.806,.075,4.83,.075,0x595954,7);
      for(const y of [.61,2.54,4.55])hallTurn(u,y,s*7.806,.096,.07,.096,iron,7);
      surface(16);
    }
    surface(25);
    for(const u of [-19.1,19.1])for(const j of [-1,0,1]){
      const x=u+j*.91,z=s*8.145;
      hallBox(x,10.19,z,.044,j?.94:1.25,.064,oak);
      hallBox(x,j?10.80:11.04,z,.65,.055,.064,oak);
    }
    surface(16);
    // Stepped brick corbelling below the gable rakes, as at Khyriv.
    for(const x of [-19.1,0,19.1]){
      const y=x?9.82:5.47,z=s*(x?7.988:7.924),height=x?2.96:3.13;
      for(let i=-9;i<=9;i++){
        if(x&&Math.abs(i)<=3)continue;
        const rise=height*(1-Math.abs(i)*.092);
        hallBox(x+i*.501,y+rise-.594,z,.48,.14,.16,cream);
        hallBox(x+i*.501,y+rise-.787,z,.134,.205,.159,cream);
      }
    }
  }
}
// Canopies are laid out against the outer pavement and actual column grid.
function canopy(){
  // The platform photograph leaves the pavilion bays exposed.
  for(const [z,w,d] of [[9.1,11,6.35],[-11.03,27.8,10.23]]){
    surface(42);roof(0,4.53,z,w,d,.49,w-.52,.15,slate);
    surface(25);b(0,4.404,z,w,.126,d,green);
    for(const t of sides)b(0,4.218,z+d*.479*t,w,.216,.11,green);
  }
  for(const [x,z] of columns){
    surface(18);turn(x,.09,z,.114,4.33,.085,green,8);
    turn(x,.09,z,.174,.54,.17,iron,8);
    turn(x,4.04,z,.121,.32,.238,green,8);
    for(const y of [.66,3.09,3.99])turn(x,y,z,.14,.069,.14,iron,8);
    for(const s of sides){
      const span=Math.min(1.46,(z<0?13.79:5.4)-s*x);
      strap(p(x,3.16,z),p(x+s*span,4.39,z),.13,green);
      strap(p(x,3.39,z),p(x,4.39,z+s*.89),.107,green);
    }
    surface(25);
    const platform=z<0;
    b(x,4.21,platform?-11.03:9.1,.146,.22,platform?10.18:6.31,green);
  }
}
function hall(){
  stationFacade();
  surface(25);
  hallBox(-8,0,-.85,.45,1.18,13.3,oak);
  hallBox(-8,2.49,-.85,.45,2.64,13.3,oak);
  hallBox(-7.62,1.13,0,1.09,.1,10,wood);
  for(const s of sides){
    hallBox(-8,1.17,s>0?4.66:-5.51,.45,1.32,s>0?2.28:3.98,oak);
    hallBox(-8,1.17,s*1.47,.45,1.32,.19,oak);
  }
  hallBox(-8,1.17,0,.45,1.32,.21,oak);
  hallBox(-7.67,2.83,0,.23,.78,4.15,green);
  inscription('KASA',(u,v)=>hallPoint(-7.54,3.01+v*.047,-u*.067),cream);
  hallBox(7.71,3.38,0,.24,.71,4.84,green);
  inscription('POCZEKALNIA',(u,v)=>hallPoint(7.56,3.56+v*.039,u*.045),cream);
  // Numbered ticket drawers behind the grille and timber dado rails.
  surface(25);
  hallBox(-10.98,.1,0,1.03,3.36,8.4,oak);
  for(let i=-6;i<=6;i++)for(let j=0;j<6;j++){
    const z=i*.63,y=1.07+j*.375;
    hallBox(-10.43,y,z,.12,.34,.59,j%2?wood:0x764226);
    hallBox(-10.36,y+.12,z,.036,.095,.19,gold);
  }
  for(const s of sides){
    for(const [x,width] of [[-4.79,6.26],[6.45,9.65],[18.7,10.59]]){
      hallBox(x,.13,s*7.24,width,.72,.098,oak);
      hallBox(x,.82,s*7.23,width,.092,.152,wood);
    }
    
  }
  for(const x of [12,19]){
    hallBox(x,4.78,0,.19,.26,14.71,oak);
    hallBox(x,4.95,0,.32,.16,14.72,wood);
  }
  // Suspended opal glass globes.
  surface(18);
  for(const x of [-17,-4,4,12,20.46]){
    const offset=x===-4?-1.65:x===-17?2.4:0;
    hallTurn(x,3.75,offset,.024,1.32,.024,gold,6);
    hallTurn(x,3.72,offset,.28,.18,.09,gold,8);
    hallTurn(x,3.43,offset,.33,.29,.17,0xeee5ce,9);
    hallTurn(x,3.13,offset,.075,.3,.33,0xeee5ce,9);
    hallTurn(x,3.07,offset,.049,.07,.093,gold,7);
  }
  for(const [x,v,t] of benches){
      const z=Math.abs(v)>7.5?v/depthScale:v;
    surface(25);
    hallBox(x,.51,z,3.25,.095,.61,wood);
    for(const s of sides){
      hallBox(x+s*1.39,.09,z,.14,.43,.49,iron);
      hallBox(x+s*1.39,.56,z+t*.23,.1,.69,.12,iron);
    }
    for(let i=0;i<3;i++)hallBox(x,.69+i*.19,z+t*.27,3.25,.146,.08,wood);
  }
  // Green glazed stove and its smoke pipe.
  surface(18);
  hallTurn(22.5,.1,0,.69,.26,.69,iron,8);hallTurn(22.5,.36,0,.6,1.95,.57,green,12);
  hallTurn(22.5,2.31,0,.65,.17,.66,iron,12);hallTurn(22.5,2.48,0,.16,2.66,.16,iron,9);
  hallBox(21.9,.55,0,.13,.65,.47,iron);
  surface(25);
  hallBox(4.6,.11,5.9,2.4,.92,1.2,wood);
  b(-11,.45,-11.2,3.9,.19,1.58,oak);
  for(const t of sides)for(const s of sides)turn(-11+s*1.34,.1,-11.2+t*.6,.12,.39,.12,iron,6);
  for(const x of [-12,-10.8,-9.7])b(x,.64,-11.2,1,.68,1.09,x===-12?wood:oak);
}
// Surfaces sit on the same level bench as the sheds. The two entries
// from the cross road finish at the sliding doors, clear of the platforms.
function drayYard(detail){
  if(!detail){
    surface(5);
    b(83,-.12,66,64,.14,37,0xa08b6c);
    const turnZ=drayRoad[0][1]-Z;
    b(86,-.09,turnZ,5.4,.118,5.4,0xb9a17e);
    for(const [x,end] of [[68,9],[116,5]])b(x,-.07,(22+end)/2,5,.11,22-end,0xae997b);
    for(const s of sides){
      b(86+s*.87,.032,(turnZ+42)/2,.23,.009,turnZ-42,0x90775b);
      b(39,.032,turnZ+s*.87,94,.009,.22,0x917c60);
    }
    surface(25);
    for(const z of [60,66,72]){
      for(const x of [54.3,59.7]){
        b(x,0,z,.18,3.44,.18,oak);
        for(const s of sides)if(z+s*1.2>=60&&z+s*1.2<=72)
          strap(p(x,2.42,z),p(x,3.32,z+s*1.2),.13,oak);
      }
      b(57,3.29,z,6,.21,.19,wood);
    }
    for(const x of [54.3,59.7])b(x,3.42,66,.21,.21,13,oak);
    surface(42);roof(57,3.62,66,7.2,14,1.84,.15,9.8,slate);
    surface(25);b(54.3,0,66,.14,3.43,12,wood);
    b(55,0,66,1.56,1.03,12,oak);
    b(55,1.03,66,1.68,.1,12,wood);
  }
  for(const [x,z,w,d,type] of dispatchLoads){
    if(!detail){
      surface(25);
      for(const s of sides)b(x,0,z+s*d*.32,w,.18,.21,oak);
      b(x,.17,z,w,.1,d,wood);
    }
    if(type==='cases'){
      for(let j=0;j<2;j++)for(let i=0;i<3-j;i++)for(const s of sides){
        const a=x+(i-1+j*.5)*1.56,v=z+s*.72,h=.27+j*.98;
        surface(25);
        if(!detail)b(a,h,v,1.51,.98,1.38,i%2?0xb9844f:0xa57445);
        else{
          for(const k of sides)b(a+k*.57,h,v,.08,1,1.41,oak);
          b(a,h+.35,v+s*.697,.4,.26,.018,cream);
        }
      }
    }else for(const s of sides)for(let i=0;i<4;i++){
      const a=x+(i-1.5)*.97,v=z+s*.48;
      if(!detail){
        surface(25);
        turn(a,.27,v,.36,.56,.455,oak,9);
        turn(a,.83,v,.455,.56,.36,wood,9);
      }else{
        surface(18);
        for(const k of sides)turn(a,.79+k*.39,v,.409,.08,.409,iron,9);
        turn(a+.17,1.39,v,.05,.024,.05,oak,6);
      }
    }
  }
  if(detail){
    surface(25);
    for(let j=0;j<38;j++)b(54.39,0,60.16+j*.315,.045,3.34,.03,oak);
    for(const z of [62,63,68,71]){
      b(55.2,1.13,z,.53,.08,.42,green);
      b(55.2,1.215,z,.47,.016,.35,cream);
    }
  }
}

function yard(){
  drayYard(false);
  surface(5);
  b(0,-.16,24,90,.18,36,0xbfa989);
  for(const [path,w] of stationRoads){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[a,c]=path[i];
      box((x+a)/2,Y-.08,(z+c)/2,Math.abs(x-a)||w,.11,Math.abs(z-c)||w,0xb9a17e);
    }
  }
  surface(16);b(0,0,-11.35,190,.11,10.9,0xb09d80);
  b(0,0,-16.94,190,.13,.52,cream);
  // Low island platform and a boarded crossing beyond the locomotive.
  // Rotchniak, Architectural Studies 12(2), p.31, figs 1b and 2.
  surface(5);b(0,0,-23.5,170,.245,3.6,0xb4a184);
  surface(16);
  for(const t of sides)b(0,0,-23.5+t*1.63,170,.258,.34,0xb2a997);
  surface(25);
  for(const [v,d] of [[-18.04,1.23],[-19.5,1.29],[-21.13,1.15]]){
    b(36,.076,v,2.54,.115,d,wood);
    for(const t of sides)b(36+t*.98,.192,v,.055,.005,d,iron);
  }
  freightBuildings(false);
  for(const x of lamps){
    surface(18);
    turn(x,0,14.5,.19,.43,.19,iron,7);turn(x,.43,14.5,.09,3.56,.053,iron,7);
    turn(x,3.99,14.5,.23,.63,.32,0xf1d6a1,6);turn(x,4.62,14.5,.41,.28,.06,iron,6);
  }
  // The arm and spectacle plate face an approaching driver across
  // the line. The two approaches have opposite sight lines.
  for(const [x,z] of signals){
    const side=Math.sign(x);
    surface(18);
    b(x,0,z,.28,7.8,.21,cream);
    b(x+side*.2,6.5,z+side*1.01,.12,.39,2.3,cream);
    b(x+side*.21,6.55,z+side*1.01,.14,.29,2.16,red);
    barrel(x+side*.21,6.7,z,.18,.34,iron,false,10);
    barrel(x+side*.38,6.7,z,.095,.038,red,false,10);
    b(x,0,z,.45,.79,.42,iron);
  }
}
// Lay rail heads on the true segment normal. The distance between inner
// edges is 2*.751-.067 = 1.435 m, including through the curved turnouts.
function lines(){
  surface(5);
  b(0,-.17,-30.8,415,.197,27.6,0x74695c);
  for(const [index,path] of stationRails.entries()){
    for(let k=1;k<path.length;k++){
      const [x,z]=path[k-1],[u,v]=path[k],dx=u-x,dz=v-z;
      const len=Math.hypot(dx,dz),sn=dz/len,cs=dx/len;
      const angle=Math.atan2(dz,dx),cx=(x+u)/2,cz=(z+v)/2;
      surface(16);
      box(cx,Y-.18+index*.001,cz,len+.02,.223,3.75,0x645f56,angle);
      surface(25);
      const n=Math.round(len/.8);
      for(let j=0;j<n;j++){
        const t=(j+.5)/n;
        const corner=(i,a)=>[x+t*dx+cs*i-sn*a,Y+.071+index*.001,z+t*dz+sn*i+cs*a];
        quad(corner(-.11,-1.29),corner(.11,-1.29),corner(.11,1.29),corner(-.11,1.29),oak);
      }
      surface(18);
      for(const side of sides)
        box(cx-side*.751*sn,Y+.07,cz+side*.751*cs,len+.004,.13,.067,steel,angle);
    }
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
    for(const s of sides)axle(x+s*2.73,-42.5,.48);
    b(x,1.1,-42.5,9.79,.29,2.78,iron);
    surface(61);
    b(x,1.39,-42.5,9.28,2.32,2.68,i%2?wood:0x855043);
    b(x,3.71,-42.5,9.52,.21,2.89,slate);
    for(let k=-2;k<=2;k++)b(x+2.21*k,1.39,-41.15,.14,2.33,.17,oak);
  }
}
import {workRooms} from './stationPlan.js';
function serviceYard(detail){
  for(const [x,z,w,d,use] of workRooms){
    const front=z+d/2,back=z-d/2,lamp=use==='lamp',fuel=use==='fuel';
    const height=lamp?3.65:fuel?2.8:3.2;
    if(!detail){
      surface(16);
      b(x,.002,z,w,.075,d,ashlar);
      surface(lamp?30:25);
      const finish=lamp?0xc9946c:fuel?0x674831:0x97704e;
      b(x,0,back,w,height,.22,finish);
      for(const s of sides){
        b(x+s*w/2,0,z,.22,height,d,finish);
        const u=x+s*(w+2)/4;
        b(u,0,front,(w-2)/2,height,.22,finish);
        b(u,1.48,front+.12,1.38,1.01,.06,fuel?iron:glass);
        surface(25);
        b(x+s*1.05,0,front+.12,.16,2.54,.18,oak);
        b(x+s*w/2,0,front+.08,.23,height,.22,oak);
        surface(lamp?30:25);
      }
      b(x,2.54,front,2,height-2.54,.22,finish);
      surface(25);
      b(x,height-.11,z,w+.86,.14,d+.95,oak);
      surface(42);
      roof(x,height,z,w+.92,d+1,1.42,w-1.3,.09,lamp?slate:0x53453c);
      if(lamp){
        surface(18);
        b(x,height+1.15,z,1.2,.78,.74,iron);
        roof(x,height+1.93,z,1.54,1.04,.43,1,.06,slate);
      }
      surface(25);
      if(fuel){
        for(let k=0;k<6;k++)b(x,.08+.24*k,back+.67,w-.5-k*.38,.227,1.04,k%2?wood:oak);
      }else{
        for(const s of sides)b(x+s*(w/2-.62),.08,back+.65,.24,.8,.89,oak);
        b(x,.88,back+.65,w-.36,.12,1.04,wood);
        b(x,1.85,back+.36,w-.42,.08,.5,oak);
        surface(18);
        if(lamp){
          for(let k=-2;k<=2;k++){
            const u=x+k*.74;
            b(u,1,back+.8,.29,.39,.24,iron);
            b(u,1.09,back+.925,.206,.2,.023,k%2?red:cream);
            turn(u,1.39,back+.8,.19,.14,.07,iron,6);
          }
        }else{
          for(let k=-2;k<=2;k++){
            const u=x+k*.86;
            b(u,1,back+.52,.069,1.64,.07,wood);
            b(u,2.48,back+.52,k%2?.49:.24,.16,.14,iron);
          }
        }
      }
      continue;
    }
    surface(25);
    for(const s of sides){
      const u=x+s*(w+2)/4;
      for(const a of [-1,0,1])b(u+a*.68,1.45,front+.17,.06,1.09,.08,oak);
      for(const y of [1.45,2,2.5])b(u,y,front+.17,1.52,.065,.09,wood);
      strap(p(x+s*1.15,2.6,front+.14),p(x+s*1.15,height-.08,front+.43),.074,oak);
    }
    if(lamp){
      for(let i=0;i<4;i++)b(x,height+1.47+i*.113,z+.38,1.22,.045,.09,steel);
      for(const s of sides)turn(x+s*2,1,back+.73,.21,.43,.17,0x766e5e,8);
    }
    if(fuel)for(let i=0;i<5;i++)for(let j=-6;j<=6;j++)
      barrel(x+j*.32+i%2*.16,.21+i*.24,back+1.2,.119,.12,(i+j)%2?0xb68c58:0x986f42,true,6);
  }
}
export function buildStation(){
  serviceYard(false);
  staffRooms(false);forecourt();yard();hall();canopy();lines();train();
  rooms();goods();
  for(const [x,z,h] of stationTrees)estateTree(x,terrain(x,z),z,h,h*.023,'lime');
  surface(0);
}
export function stationDetail(i){
  if(i===135){
    goodsTrim();
    surface(25);
    for(let k=-117;k<=117;k++)b(k*.8+.4,.045,-42.5,.22,.055,2.59,oak);
    surface(0);return;
  }
  if(i!==134)return;
  drayYard(true);forecourtDetail();serviceYard(true);
  staffRooms(true);joinery();facadeTrim();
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
  for(let k=-117;k<=117;k++)b(k*.8+.4,.045,track,.22,.055,2.59,oak);
  // Ticket grilles, the tariff and the luggage scale.
  surface(18);
  for(const z of [-2.49,-.76,.76,2.49]){
    for(let j=-4;j<=4;j++)hallBox(-7.76,1.54,z+.136*j,.029,.96,.025,gold);
    hallBox(-7.76,1.51,z,.044,.044,1.21,gold);
  }
  hallBox(4.6,1.04,5.9,1.85,.082,.86,iron);
  hallTurn(4.6,1.12,5.9,.078,.5,.078,iron);
  hallBox(4.6,1.62,5.9,1.5,.061,.8,steel);
  surface(25);
  hallBox(-7.68,1.29,4.65,.15,1.93,1.73,wood);
  surface(0);hallBox(-7.59,1.34,4.65,.058,1.82,1.59,cream);
  for(let j=0;j<15;j++)hallBox(-7.547,1.41+.111*j,4.65,.035,.027,j%4===0?1.1:1.42,oak);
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
  stationInteriors();
  surface(25);
  hallBox(-8,3.05,6.65,.45,2.07,1.7,oak);
  hallBox(-7.74,3.16,6.58,.1,.53,1.6,green);
  inscription('SPEDYCYA',(u,v)=>hallPoint(-7.68,3.3+v*.028,6.58-u*.021),cream);
  for(const i of [0,5]){
    const [x,z,w,d]=fittings[i];
    hallBox(x,.9,z,w,.11,d,wood);
    hallBox(x,.7,z,w-.15,.21,d-.16,oak);
    for(const a of sides)for(const t of sides)hallBox(x+a*(w/2-.16),.09,z+t*(d/2-.16),.12,.63,.12,oak);
    hallBox(x+.31,1.019,z,.69,.057,.43,red);
    hallBox(x+.31,1.078,z,.66,.017,.42,cream);
    hallTurn(x-.42,1.02,z-.18,.074,.14,.053,iron,7);
  }
  for(const i of [1,2,3]){
    const [x,z,w,d]=fittings[i],along=w>d;
    for(const t of sides)hallBox(x+(along?t*(w/2-.06):0),.09,z+(along?0:t*(d/2-.06)),along?.12:w,2.32,along?d:.12,oak);
    for(let j=0;j<4;j++){
      const y=.21+.72*j;
      hallBox(x,y,z,w,.08,d,wood);
      if(j===3)break;
      for(let k=-1;k<=1;k++){
        if((i+j+k)%4===0)continue;
        hallParcel(x+(along?k*1.19:0),y+.08,z+(along?0:k*(d-.42)/3),along?.98:.73,.36+.09*(k+1),along?.76:.66,[0xa37650,0x70402a,0xb19a71][k+1]);
      }
    }
  }
  hallParcel(-20.6,1.01,1,1.21,.52,.91,0xb59160);
  hallParcel(-17.4,1.01,.86,.83,.26,.62,0xc3a87b);
  // Inlaid borders to the terrazzo, interrupted at the thresholds.
  surface(16);
  for(const s of sides){
    for(const [x,w] of [[-12.8,22.4],[6.45,9.7],[18.7,10.6]])
      hallBox(x,.096,6.89*s,w,.009,.21,0x754939);
    hallBox(7.6,.096,4.28*s,.18,.009,5.32,0x754939);
    hallBox(23.51,.096,3.49*s,.18,.009,6.98,0x754939);
    surface(25);
    if(s===1)for(const x of [-8,8,24])hallBox(x-.23,4.81,0,.23,.27,14.65,oak);
    if(s===1)for(const x of [-6,6])hallBox(x,4.9,0,.22,.2,14.75,wood);
    for(const [x,w] of [[-12.8,22.4],[6.45,9.7],[18.7,10.6]])hallBox(x,4.74,s*7.19,w,.25,.17,oak);
    surface(16);
  }
  // The direction board is independent of the simulation clock.
  surface(25);
  hallBox(-7.71,3.78,0,.18,.91,6.78,wood);
  hallBox(-7.6,3.85,0,.06,.76,6.61,green);
  for(const [z,name] of [[2.15,'SAMBOR'],[0,'STRYJ'],[-2.15,'BORYSŁAW']])
    inscription(name,(u,v)=>hallPoint(-7.55,4.08+v*.029,z-u*.029),cream,60,true);
  for(const z of [-3.24,-1.06,1.06,3.24])hallBox(-7.55,3.87,z,.05,.73,.043,gold);
  for(const z of [-3.54,-1.47,0,1.47,3.54]){
    hallBox(-7.7,.1,z,.22,2.51,.15,wood);
    hallBox(-7.66,2.51,z,.32,.17,.32,gold);
  }
  for(const y of [.19,1.01,2.52,4.79])hallBox(-7.68,y,y===2.52?-1.96:-.85,.26,.09,y===2.52?11.02:13.24,wood);
}
function joinery(){
  stationInteriorDetail();
  // Flush tile inserts cost two triangles each.
  surface(16);
  for(let j=-8;j<=8;j++)for(let k=-9;k<=9;k++){
    const x=k*.76,z=j*.76,r=.094;
    quad(hallPoint(x-r,.108,z),hallPoint(x,.108,z+r),hallPoint(x+r,.108,z),hallPoint(x,.108,z-r),j%2?0x62463a:green);
  }
  surface(25);
  for(let j=-8;j<=8;j++){
    const z=j*.59;
    hallBox(-7.76,.32,z,.06,.58,.49,wood);
    hallBox(-7.718,.37,z,.04,.48,.4,0x6e4026);
  }
  for(const z of [-2.49,-.76,.76,2.49]){
    hallBox(-7.39,1.236,z,.48,.025,.36,gold);
    hallBox(-7.39,1.263,z,.37,.013,.29,oak);
  }
  for(const s of sides){
    for(const [x,v,t] of benches){
      const z=Math.abs(v)>7.5?v/depthScale:v;
      hallBox(x+s*1.39,.81,z,.102,.084,.61,oak);
      strap(hallPoint(x+s*1.39,.56,z-.23*t),hallPoint(x+s*1.39,.83,z-.23*t),.066,iron);
    }
  }
  for(let j=0;j<6;j++)hallTurn(22.5,.45+j*.31,0,.612,.045,.61,0x577564,12);
  hallBox(21.82,.77,0,.08,.082,.31,gold);

}

// Goods platforms face the third road. Leave the running line clear.
function goods(){
  // Hand throws alongside the blades, clear of wagon overhang.
  surface(18);
  for(const s of sides)for(const [x,z] of [[284,-24.2],[196,-40.7],[284,-35.7],[372,-30.7]]){
    b(s*x,0,z,.8,.23,.54,iron);
    strap(p(s*x,.19,z),p(s*(x+.44),.94,z),.076,iron);
    barrel(s*(x+.44),.94,z,.16,.11,cream,true,8);
    b(s*x,.11,z+(z<-25?1.4:-1.4),.052,.04,2.8,iron);
  }
  for(const [x,z,w,d] of fittings.slice(-2)){
    surface(16);b(x,0,z,w,1.06,d,0x88715d);
    surface(25);b(x,1.06,z,w,.16,d,wood);
    for(const s of sides){
      if(x<0&&s>0){
        // Sawn deals on transverse bearers, leaving the door clear.
        for(const t of sides)b(x+6+t*1.68,1.22,z,.24,.18,1.91,oak);
        for(let k=0;k<5;k++)b(x+6,1.4+k*.19,z,5.6-.09*k,.188,1.7,k%2?0xb68855:0xc59b6d);
        for(const t of sides)b(x+6+t*1.68,1.39,z,.044,.975,1.72,iron);
      }else{
        const n=x>0&&s>0?2:3;
        for(let k=0;k<n;k++)parcel(x+s*(4+k*1.61),1.22,z,1.5,.97,1.35,k%2?wood:0xa67b4a);
        if(s<0)parcel(x-4.6,2.19,z,1.38,.79,1.24,wood);
      }
    }
  }
  // Pole line behind the siding. Wires are confined to the near mesh.
  surface(25);
  for(let x=-180;x<=180;x+=30){
    turn(x,-1.25,-66.5,.125,8.35,.068,oak,7);
    // Four telegraph circuits on paired iron brackets. Austrian white
    // porcelain bell, 94 x 109 mm (MSPT 3.0.4980, 1862).
    surface(18);
    for(const y of [6.1,6.77])for(const s of sides){
      const z=-66.5+s*.32;
      b(x,y,-66.5+s*.17,.027,.026,.33,iron);
      b(x,y,z,.026,.14,.026,iron);
      turn(x,y+.13,z,.047,.109,.031,0xe9e6d9,6);
    }
    surface(25);
  }
  // Cast iron water crane, drain and swinging arm.
  surface(18);
  turn(20,.11,-16.18,.44,.55,.34,iron,10);
  turn(20,.66,-16.18,.22,4.33,.17,green,10);
  // Park the jib parallel to the platform, over a grated drain.
  barrel(21.58,4.34,-16.18,.132,3.42,green,false,10);
  turn(23.18,3.77,-16.18,.16,.67,.14,iron,9);
  strap(p(20,3.35,-16.18),p(22.65,4.29,-16.18),.094,iron);
  for(const y of [.69,3.21,4.52])turn(20,y,-16.18,.26,.11,.26,iron,10);
  b(23.18,.111,-16.18,.89,.017,.69,iron);
  for(let i=-3;i<=3;i++)b(23.18+i*.106,.13,-16.18,.041,.012,.62,steel);
  // Austrian comparator at Schwechat: 8.14 m over buffers, 4 m
  // wheelbase, 12,000 litres. The barrel proportions are reconstructed.
  for(const x of oilCars){
    surface(18);
    for(const s of sides){
      axle(x+s*2,-42.5,.48);
      b(x+s*2,1.39,-42.5,.44,.34,1.56,oak);
      for(const t of sides){
        barrel(x+s*3.82,1.2,-42.5+t*.86,.094,.46,iron,false,7);
        barrel(x+s*4.045,1.2,-42.5+t*.86,.17,.05,steel,false,8);
      }
    }
    b(x,1.1,-42.5,7.24,.29,2.46,iron);
    barrel(x,2.32,-42.5,.8,6.1,0x565b56,false,16);
    for(const k of [-2.88,-2,2,2.88])barrel(x+k,2.32,-42.5,.83,.085,iron);
    turn(x,3.08,-42.5,.27,.32,.27,iron,10);
    turn(x,3.4,-42.5,.3,.07,.3,steel,10);
    b(x,1.89,-41.67,1.86,.56,.06,iron);
    sign('NAFTA',x,2.015,-41.62,.033);
  }
}
// The two rail stores have high sills flush with the wagon stages. The
// smaller outbuildings across the line take carts directly at yard level.
function freightBuildings(detail){
  for(const [x,z,w,d,h] of sheds){
    const dock=z< -45,small=w<16,level=dock?1.22:0,top=h-.95;
    const over=dock?2.25:small?.54:1.15;
    if(!detail){
      surface(16);
      b(x,0,z,w,h,d,dock?0xa16348:small?0xbaa57e:0xb67b59);
      b(x,0,z,w+.12,level||.56,d+.12,0x807165);
      surface(42);
      roof(x,h,z,w+1.2,d+2*over,small?2.1:3,w-2,.22,small?tile:slate);
      surface(25);
      b(x,h-.19,z,w+1.2,.19,d+2*over,oak);
    }
    for(const side of sides){
      const face=z+side*d/2;
      const block=(u,y,v,l,r,t,c)=>b(x+u,y,face+side*v,l,r,t,c);
      surface(25);
      if(!detail){
        block(0,level,.035,4,top-level,.14,oak);
        block(0,top,.145,7.4,.16,.18,iron);
        block(0,h-.46,.075,w,.23,.19,oak);
      }else{
        block(0,level,.123,.045,top-level,.035,iron);
        block(0,level+1.02,.163,.47,.1,.05,iron);
      }
      for(const a of sides){
        const u=a*w*.33;
        if(!detail){
          block(a*1.99,level,.135,.17,top-level,.16,wood);
          strap(p(x+a*1.88,level+.17,face+side*.13),p(x,top-.13,face+side*.13),.14,wood);
          block(u,top-1.48,.03,2,1.38,.098,glass);
          block(u,top-1.48,.087,.088,1.38,.065,cream);
          block(u,top-1.61,.09,2.28,.13,.19,ashlar);
          if(!small)for(const i of [.17,.44]){
            const t=x+a*w*i;
            b(t,level,face+side*.06,.35,h-level-.45,.17,0x8c503c);
            strap(p(t,h-over*.61-.36,face),p(t,h-.17,face+side*over*.88),.16,oak);
          }
        }else{
          block(u,top-.75,.093,2,.064,.048,cream);
          block(a*1.43,top-.28,.165,.092,.57,.064,iron);
          block(a*1.43,top+.01,.26,.22,.16,.055,steel);
          for(let k=1;k<=4;k++)block(a*.39*k,level,.11,.017,top-level,.012,0x38281e);
          if(!small)block(a*(w/2-.38),0,.124,.104,h-.19,.11,0x605e55);
        }
      }
    }
  }
  // Tapered masonry shaft supporting a boarded tank house. Set the
  // windows tangent to the twelve faces, following the batter at each sill.
  const cx=-26,cz=-54.5;
  const band=(y,r,h,c)=>turn(cx,y,cz,r,h,r,c,12);
  if(!detail){
    surface(16);
    turn(cx,0,cz,3.88,10.3,3.23,0x975c43,12);
    band(0,3.98,.56,ashlar);
    band(5.12,3.67,.19,0x763e2f);
    band(9.61,3.48,.39,0x723f31);
    surface(25);
    turn(cx,10,cz,3.3,1,4.59,oak,12);
    band(11,4.59,4.84,wood);
    band(15.62,4.88,.22,oak);
    surface(42);
    turn(cx,15.84,cz,5.12,3.59,.23,slate,12);
    band(19.43,.46,.62,iron);
    turn(cx,20.05,cz,.72,.47,0,slate,12);
  }
  for(let i=0;i<12;i++){
    const angle=(i+.5)*TAU/12,co=Math.cos(angle),si=Math.sin(angle);
    const panel=(y,r,w,h,d,c)=>b(cx+r*co,y,cz+r*si,d,h,w,c,angle);
    if(!detail){
      surface(25);
      panel(11,4.45,.13,4.62,.12,oak);
      if(i%2===0){
        panel(12.92,4.48,1.2,.84,.09,iron);
        panel(6.43,3.29,.91,1.71,.26,glass);
        panel(6.27,3.4,1.19,.16,.3,ashlar);
      }
      if(i===2){
        panel(0,3.69,1.55,2.76,.25,oak);
        panel(2.76,3.61,1.84,.24,.28,ashlar);
      }
    }else{
      surface(25);
      if(i%2===0){
        for(let k=1;k<=3;k++)panel(12.92+k*.2,4.54,1.2,.068,.09,wood);
        panel(6.43,3.43,.064,1.71,.045,cream);
        panel(7.32,3.43,.91,.062,.045,cream);
      }
      strap(p(cx+3.17*co,8.83,cz+3.17*si),p(cx+4.42*co,11.02,cz+4.42*si),.19,oak);
    }
  }
}
function goodsTrim(){
  freightBuildings(true);
  surface(18);
  for(let x=-180;x<180;x+=30)for(const y of [6.339,7.009])for(const s of sides){
    const wire=k=>p(x+5*k,y-.04*k*(6-k),-66.5+s*.32);
    for(let k=0;k<6;k++)strap(wire(k),wire(k+1),.008,iron);
  }
  surface(25);
  for(let i=0;i<6;i++){
    const x=31+9.82*i;
    for(const s of sides){
      const z=-42.5+1.42*s;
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
  for(const x of oilCars){
    surface(18);
    for(const s of sides)b(x+1.32+s*.24,1.35,-41.56,.052,2.02,.055,iron);
    for(let k=0;k<7;k++)b(x+1.32,1.56+.28*k,-41.56,.53,.038,.055,steel);
    b(x+.65,3.17,-41.98,1.94,.062,.84,oak);
    for(const s of sides)b(x+.65+s*.84,2.75,-41.98,.072,.42,.061,iron);
  }
  // Hooped barrels on the timber loading stages.
  for(const [x,z] of [[-63,-45.6],[-62.1,-46.05],[-63.1,-46.7],[75,-45.9],[76,-46.5]]){
    surface(25);
    turn(x,1.22,z,.31,.47,.386,wood,10);turn(x,1.69,z,.386,.47,.31,wood,10);
    surface(18);
    for(const y of [1.29,1.65,2.04])turn(x,y,z,y===1.65?.398:.342,.046,y===1.65?.398:.342,iron,10);
  }
  for(const y of [10.9,11.4,12.65,14.15,15.42])turn(-26,y,-54.5,4.65,.13,4.65,iron,12);
  for(const [x,z,w,d] of fittings.slice(-2)){
    for(let j=-5;j<=5;j++)b(x+2.24*j,0,z+d/2,.23,1.24,.18,oak);
  }
  for(const [x,z] of signals){
    for(const s of sides)b(x-Math.sign(x)*.27,0,z+s*.28,.043,7.03,.052,iron);
    for(let j=1;j<21;j++)b(x-Math.sign(x)*.27,.32*j,z,.054,.039,.58,iron);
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
// Galician comparison: Milde, 1883, Carl-Ludwig-Bahn, two axles, vacuum
// and spindle brakes, steam heat (Technisches Museum Wien EA-002152-28).
// Dimensions are reconstructed: 5 m wheelbase by analogy with the 1878
// Prussian through-car standards, not a measurement of the Galician drawing.
// Upper classes follow the 1881/82 Simmering builds (Organ, 1886, pp. 5–6).
function coachFrame({rank,bays,length,body,deck}){
  const ci=rank===3;
  return {
    ci,half:body/2-.1,deck,buffer:length/2,
    ceiling:ci?3.59:3.78,axles:ci?[-2.5,2.5]:[-4.39,0,4.39],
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
    // Steam main below the floor and hand-brake screw on the closed end.
    barrel(x,.87,z-.48,.042,2*deck,iron,false,8);
    for(const t of sides)strap(p(x+t*deck,.87,z-.48),p(x+t*buffer,.69,z-.48),.064,iron);
    const screw=x-deck+.18;
    turn(screw,1.35,z-.86,.029,1.12,.029,iron,8);
    turn(screw,2.27,z-.86,.061,.09,.061,iron,8);
    b(screw,2.45,z-.74,.046,.038,.28,iron);
    turn(screw,2.48,z-.62,.026,.145,.026,oak,8);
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
  const vents=ci?[car.bayCentres[0],car.bayCentres.at(-1)]:rank===1?[-3.5,-.875,.875,3.5]:car.openings;
  for(const u of vents)turn(x+u,ci?3.707:4.046,z+(ci?0:-.35),.107,.123,.092,iron,8);
  if(!ci)turn(x,3.956,z+.975,.097,.121,.084,iron,8);
  furnish(car);
}
function trainTrim(){
  for(const car of consist){
    const {x,rank}=car,{trim,lining}=finishes[rank];
    const {half,ci,axles,windows,deck,buffer}=coachFrame(car),pitch=2*half/windows;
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
      const reach=ci?1.09:2.21;
      b(x,.663,rail+s*.985,reach*2,.052,.052,iron);
      for(const t of sides)strap(p(x+t*reach,.67,rail+s*.985),p(x+t*(reach+1.25),1.10,rail+s*.985),.052,steel);
    }
    // Vacuum brake cylinder, pipe and hose to the adjacent coach.
    surface(18);
    turn(x+1.43,.565,rail+.316,.234,.398,.234,iron,10);
    const pipe=deck-(ci?.03:.025);
    b(x,.927,rail+.592,2*pipe,.045,.045,steel);
    for(const t of sides)strap(p(x+t*pipe,.927,rail+.592),p(x+t*buffer,.711,rail+.592),.071,iron);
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
function furnish({x,rank,body,bayCentres,bayPitch}){
  const {lining,seat,trim,fabric}=finishes[rank],z=rail,first=rank===1;
  const lamp=(u,v,y)=>{
    surface(18);
    turn(u,y-.075,v,.115,.075,.17,trim,8);
    turn(u,y-.163,v,.061,.09,.124,0xffedc8,10);
    turn(u,y-.185,v,.034,.025,.058,trim,6);
  };
  if(rank===3){
    for(const a of [bayCentres[0],bayCentres.at(-1)])lamp(x+a,z,3.59);
    // Four pairs of bent, pierced timber benches. Each side is a
    // continuous moulded shell over two iron standards.
    const profile=[[.064,1.83],[.053,2.23],[.047,2.265],[.018,2.265],[.018,2.16],
      [.03,1.85],[.057,1.775],[.135,1.738],[.26,1.735],[.418,1.761],
      [.446,1.784],[.432,1.809],[.25,1.782],[.144,1.784],[.095,1.8]];
    for(const c of bayCentres)for(const a of sides)for(const s of sides){
      const root=x+c+a*bayPitch/2,v=z+(s>0?.89:-.6775),w=s>0?.81:1.245;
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
      for(let j=0;j<3;j++)b(x,3.13,z+s*(.96+.14*j),body-.32,.042,.074,lining);
      b(x,3.15,z+s*.93,body-.32,.08,.043,lining);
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

function furnishingTrim({x,rank,bayCentres,bayPitch}){
  const z=rail,{trim,lining}=finishes[rank];
  if(rank===3){
    surface(25);
    for(const c of bayCentres)for(const a of sides)for(const s of sides){
      const root=x+c+a*bayPitch/2,v=z+(s>0?.89:-.6775);
      for(let k=s>0?-.5:-1;k<=(s>0?.5:1);k++){
        for(let row=0;row<3;row++)for(let h=-2;h<=2;h++){
          const y=1.951+.058*row,u=root-a*(.064-.0015*row),w=v+k*.41+h*.053;
          quad(p(u,y-.012,w),p(u,y,w+.012),p(u,y+.012,w),p(u,y,w-.012),0x392718);
        }
      }
    }
    for(const s of sides)for(const c of bayCentres){
      strap(p(x+c,3.14,z+s*.93),p(x+c,3.4,z+s*1.29),.033,iron);
      if(c===s*bayPitch/2)parcel(x+c,3.172,z+s*1.118,.527,.23,.262,lining);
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

// A common I–II salon beyond the III waiting room, as at comparable
// Galician stations. The fittings are conjectural. The 1911 project for
// Drohobycz is a later building and is not used as a measured survey.
function stationInteriors(){
  // Undated branch notice based on the 1881 Dniester mixed service.
  surface(25);
  hallBox(-7.64,1.30,-5.46,.22,1.93,2.71,wood);
  surface(0);
  hallBox(-7.52,1.36,-5.46,.06,1.81,2.56,0xeadbb9);
  const notice=(text,y,width,col)=>inscription(text,
    (u,v)=>hallPoint(-7.48,y+v*.024,-5.46-u*.03),col,width,true);
  notice('DROHOBYCZ',2.77,73,iron);
  notice('BORYSŁAW',2.39,68,red);
  notice('I · II · III',1.62,55,iron);
  // Cast bell on a timber bracket under the platform roof.
  surface(25);
  b(-7.78,2.39,-6.26,.23,1.62,.18,oak);
  b(-7.78,3.83,-6.74,.17,.16,1.03,oak);
  strap(p(-7.78,3.31,-6.33),p(-7.78,3.91,-6.89),.089,oak);
  surface(18);
  turn(-7.78,3.61,-7.08,.105,.22,.05,iron,7);
  turn(-7.78,3.27,-7.08,.20,.35,.102,0x957643,12);
  turn(-7.78,3.17,-7.08,.278,.105,.197,0xb49862,12);
  turn(-7.78,3.08,-7.08,.055,.115,.047,iron,7);
  strap(p(-7.78,3.10,-7.08),p(-7.78,2.66,-6.38),.017,wood);
  b(-7.78,1.81,-6.38,.016,.85,.016,wood);
  turn(-7.78,1.71,-6.38,.035,.115,.022,oak,6);
  // A timber screen with borrowed lights above the panelling.
  for(const s of sides){
    const z=4.25*s;
    surface(25);
    hallBox(17.25,.095,z,.23,1.36,6.1,oak);
    hallBox(17.25,1.43,z,.29,.095,6.1,wood);
    hallBox(17.25,3.09,z,.23,2.03,6.1,0xd5bd93);
    for(let j=0;j<=5;j++)hallBox(17.25,1.51,s*(1.25+1.2*j),.27,1.6,.11,oak);
    hallBox(17.25,.095,s*1.235,.32,3.28,.16,wood);
    hallBox(17.25,3,z,.29,.123,6.1,oak);
    hallBox(17.25,1.98,z,.16,.052,6.1,wood);
    hallBox(17.25,4.62,z,.33,.12,6.1,oak);
  }
  surface(25);
  hallBox(17.25,3.09,0,.23,2.03,2.4,0xd5bd93);
  hallBox(17.25,2.96,0,.33,.17,2.66,oak);
  hallBox(17.25,4.62,0,.33,.12,2.4,oak);
  for(const [x,z,label] of [[17.25,0,'I – II'],[8,0,'III']]){
    hallBox(x-.186,3.174,z,.15,.56,1.82,green);
    inscription(label,(u,v)=>hallPoint(x-.274,3.317+v*.03,z+u*.032),cream,42,true);
  }
  // Keep both views of the platform available from the booking office.
  for(const [x,w] of [[-20.30,7],[-13.05,3.1]]){
    surface(30);hallBox(x,.095,-1.65,w,5.025,.22,0xcead82);
    surface(25);
    for(const t of sides){
      hallBox(x,.095,-1.65+t*.134,w,.91,.058,oak);
      hallBox(x,1.005,-1.65+t*.134,w,.08,.107,wood);
    }
  }
  surface(25);
  hallBox(-15.7,3.01,-1.65,2.2,2.11,.22,0xcead82);
  for(const t of sides)hallBox(-15.7+t*1.1,.095,-1.65,.145,3.03,.31,oak);
  hallBox(-15.7,2.94,-1.65,2.49,.154,.33,wood);
  hallBox(-15.7,3.23,-1.493,2.52,.63,.136,green);
  hallSign('TELEGRAF',-15.7,3.391,-1.411,.031);
  // A Morse register with paper reel, key, sounder and binding posts.
  const tx=-19.73,tz=-4.54;
  surface(25);
  hallBox(tx,.902,tz,3.58,.116,1.37,oak);
  for(const s of sides)hallBox(tx+s*1.304,.1,tz,.739,.806,1.16,wood);
  hallBox(tx+.41,1.018,tz,.9,.043,.62,0x374834);
  hallBox(tx-.76,1.018,tz,.951,.074,.471,oak);
  surface(18);
  hallBox(tx-.86,1.092,tz,.397,.258,.309,gold);
  hallBox(tx-.91,1.301,tz,.063,.434,.065,iron);
  hallBarrel(tx-.91,1.765,tz,.217,.122,iron,true,14);
  hallBarrel(tx-.91,1.765,tz+.062,.168,.012,cream,true,14);
  hallBarrel(tx-.91,1.765,tz+.085,.043,.058,gold,true,8);
  for(const a of sides)hallTurn(tx-.546,1.09,tz+a*.079,.062,.184,.062,iron,7);
  hallBox(tx-.17,1.06,tz+.218,.179,.043,.349,oak);
  hallBox(tx-.17,1.127,tz+.245,.032,.031,.278,gold);
  hallTurn(tx-.17,1.154,tz+.348,.052,.043,.051,iron,8);
  hallBox(tx+.61,1.061,tz+.032,.39,.026,.47,cream);
  hallBox(tx+.802,1.092,tz+.032,.011,.01,.47,0xa04735);
  hallTurn(tx+1.132,1.019,tz-.18,.077,.126,.06,iron,7);
  officeChair(tx,-3.38,0,1);
  surface(25);
  hallBox(-13.43,.1,-6.86,2.9,.85,.78,oak);
  hallBox(-13.43,.95,-6.86,2.98,.074,.81,wood);
  for(let i=0;i<7;i++)hallBox(-14.52+.095*i,1.024,-6.8,.082,.353,.29,i%2?green:0x763c2e);
  // Upper-class waiting room. Paired banquettes with horsehair covers,
  // marble pedestal tables and loose chairs leave the stove accessible.
  for(const s of sides){
    const x=20.46,z=s*5.46;
    surface(25);hallBox(x,.258,z,3.35,.184,.89,oak);
    for(const a of sides)for(const t of sides)hallBox(x+a*1.45,.106,z+t*.31,.102,.156,.102,oak);
    surface(covers.horsehair);
    squab((u,v,y)=>hallPoint(x+u,y,z+v),0,0,.433,3.18,.76,.177,0x3b5446,3);
    hallBox(x,.539,z+s*.321,3.26,.766,.194,0x3b5446);
    surface(25);
    hallBox(x,1.26,z+s*.321,3.35,.09,.23,oak);
    for(const a of sides){
      hallBox(x+a*1.585,.44,z,.116,.47,.77,oak);
      hallBox(x+a*1.585,.9,z,.155,.063,.825,wood);
      officeChair(x+a*1.05,s*3.84,a,0);
    }
    surface(18);
    hallTurn(x,.107,s*3.84,.445,.09,.287,iron,10);
    hallTurn(x,.197,s*3.84,.16,.551,.071,iron,8);
    hallTurn(x,.748,s*3.84,.114,.119,.34,iron,8);
    surface(16);hallTurn(x,.867,s*3.84,.621,.079,.635,0xe7dfcf,16);
    hallBox(x-.105,.949,s*3.84,.56,.021,.381,0xe3d2ac,.14*s);
    cup(x+.34,.949,s*3.84);
    surface(25);
    hallBox(x,.106,s*4.135,4.89,.011,4.91,0x765442);
  }
  // The refreshment counter and its back bar in the third-class room.
  surface(25);hallBox(15.1,.1,-3.85,3.1,1.004,1.17,oak);
  hallBox(15.1,1.104,-3.85,3.19,.085,1.23,wood);
  hallBox(15.16,.1,-6.8,3.06,.965,.79,oak);
  hallBox(15.16,1.065,-6.8,3.12,.08,.828,wood);
  for(const t of sides)hallBox(15.16+t*1.485,1.14,-6.8,.057,1.376,.74,wood);
  for(const y of [1.764,2.453])hallBox(15.16,y,-6.8,3.06,.063,.71,wood);
  hallBox(15.16,2.513,-6.65,2.02,.55,.124,green);
  hallSign('BUFET',15.16,2.642,-6.571,.03);
  for(let i=0;i<3;i++)cup(14.04+i*.295,1.19,-3.64);
  surface(18);
  hallTurn(15.96,1.19,-3.94,.224,.074,.158,0x936438,10);
  hallTurn(15.96,1.264,-3.94,.158,.394,.245,0xb88148,12);
  hallTurn(15.96,1.658,-3.94,.263,.115,.087,0x916340,12);
  hallTurn(15.96,1.773,-3.94,.044,.061,.054,iron,8);
  hallBox(15.96,1.327,-3.665,.042,.057,.232,gold);
  // Freestanding coat stands.
  for(const [x,z] of [[2.89,-5.71],[15.33,6.62]]){
    surface(25);
    hallTurn(x,.1,z,.305,.126,.122,oak,8);
    hallTurn(x,.226,z,.066,1.893,.043,wood,8);
    for(const t of sides)for(const s of sides)
      strap(hallPoint(x,1.745,z),hallPoint(x+s*.22,2.058,z+t*.22),.041,oak);
  }
}
function officeChair(x,z,a,t){
  surface(25);
  for(const u of sides)for(const v of sides)hallBox(x+.196*u,.106,z+.189*v,.049,.43,.049,oak);
  hallBox(x,.533,z,.498,.061,.464,wood);
  for(const k of sides)hallBox(x+.211*a+k*.183*t,.579,z+.211*t+k*.183*a,.046,.505,.046,oak);
  for(const h of [.743,.973])hallBox(x+.211*a,h,z+.211*t,.066+.344*t,.077,.066+.344*Math.abs(a),wood);
}
function cup(x,y,z){
  surface(16);
  hallTurn(x,y,z,.079,.016,.099,cream,9);
  hallTurn(x,y+.016,z,.046,.091,.069,cream,9);
  hallTurn(x,y+.108,z,.058,.004,.058,0x4f3828,8);
  hallBox(x+.076,y+.052,z,.047,.028,.023,cream);
}
function stationInteriorDetail(){
  surface(0);
  // Compose the ogonek separately in the small painted heading.
  const line=(text,z,width)=>inscription(text,
    (u,v)=>hallPoint(-7.472,2.04+v*.013,z-u*.0163),iron,width,true);
  line('POCI',-4.57,32);
  line('A',-4.935,11);
  line('GI MIESZANE',-5.799,91);
  strap(hallPoint(-7.472,2.044,-5.002),hallPoint(-7.472,2.012,-4.98),.012,iron);
  strap(hallPoint(-7.472,2.012,-4.98),hallPoint(-7.472,2.009,-5.013),.012,iron);
  for(const y of [1.51,1.926,3.076])hallBox(-7.477,y,-5.46,.01,.013,2.31,red);
  surface(18);
    for(let j=0;j<8;j++)hallBox(-19.176,1.09,-4.67+.046*j,.18,.005,.008,iron);
    for(let j=0;j<4;j++){
      const x=13.971+j*.29;
      hallTurn(x,1.145,-6.66,.073,.31,.073,green,7);
      hallTurn(x,1.455,-6.66,.073,.074,.026,green,7);
      hallTurn(x,1.529,-6.66,.026,.106,.026,green,7);
    }
    for(let i=0;i<6;i++)hallTurn(16.055,1.145+.039*i,-6.63,.178,.036,.212,cream,10);
    for(const y of [1.83])for(let i=0;i<5;i++)cup(14.349+i*.36,y, -6.65);
    for(let i=0;i<3;i++)hallBox(14.09+1.011*i,.189,-3.245,.842,.795,.062,wood);
  // The registering strip runs down from the reel to the brass rollers.
  strap(hallPoint(-20.447,1.765,-4.54),hallPoint(-20.524,1.29,-4.54),.036,cream);
  for(const s of sides){
    for(let k=0;k<3;k++){
      const y=.212+.221*k;
      hallBox(-19.73+s*1.304,y,-3.94,.675,.184,.054,oak);
      hallBox(-19.73+s*1.304,y+.061,-3.9,.133,.044,.047,gold);
    }
    for(let i=-4;i<=4;i++){
      hallBox(20.46+.321*i,.87,5.34*s,.046,.052,.053,0x25362d);
      hallBox(20.46+.321*i,1.13,5.34*s,.046,.052,.053,0x25362d);
    }
    surface(25);
    for(const a of sides){
      for(const y of [1.354,1.927,2.95])hallBox(17.25+a*.135,y,4.25*s,.052,.046,6.06,wood);
      for(let j=0;j<8;j++)hallBox(17.25+a*.132,.179,s*(1.64+j*.728),.04,1.064,.046,wood);
    }
    surface(0);
    const page=(u,v)=>hallPoint(20.355+u,.972,s*3.84+v+.14*s*u);
    for(const col of [-.115,.115]){
      for(let i=0;i<9;i++){
        const h=-.093+i*.027,w=i===8?.061:.098;
        quad(page(col-w,h),page(col+w,h),page(col+w,h+.008),page(col-w,h+.008),0x695f51);
      }
    }
    for(const s2 of [-1,1])hallBox(20.46+s2*2.36,.119,s*4.135,.05,.006,4.83,oak);
  }
}

// Northern service pair. The smaller block faces the platform, the
// deeper forecourt separates it from the three-storey staff lodging.
import {cabStand} from './stationPlan.js';
function forecourt(){
  // Stone margin and a shallow gutter between the cab rank and pavement.
  surface(16);
  b(0,.021,9.17,49,.048,6.35,0xb6a38c);
  for(const side of sides){
    b(side*13.69,.065,12.27,21.6,.049,.26,ashlar);
    b(side*13.69,.025,12.59,21.6,.012,.33,0x766656);
    for(let k=0;k<15;k++)b(side*(3.15+1.45*k),.115,12.27,.019,.003,.24,0x66584b);
  }
  // The green margins in the later site drawing suggest a place for
  // the existing limes. The kerbed beds and cab fittings are inferred.
  for(const [x,z,w,d] of cabStand.beds){
    surface(16);
    for(const s of sides){
      b(x,0,z+s*(d/2-.09),w,.18,.18,ashlar);
      b(x+s*(w/2-.09),0,z,.18,.18,d-.36,ashlar);
    }
    surface(5);b(x,0,z,w-.36,.14,d-.36,0x7c8349);
    turn(x,.14,z,.86,.012,.79,0x68513b,9);
  }
  const [x,z,w,d]=cabStand.trough,[u,v]=cabStand.pump;
  surface(16);
  b(x,0,z,w,.57,d,0x867966);
  for(const s of sides){
    b(x,.57,z+s*(d/2-.065),w,.2,.13,ashlar);
    b(x+s*(w/2-.065),.57,z,.13,.2,d-.26,ashlar);
  }
  surface(0);b(x,.57,z,w-.26,.105,d-.26,0x526460);
  surface(18);
  turn(u,0,v,.28,.24,.2,iron,8);
  turn(u,.24,v,.13,1.34,.112,green,8);
  turn(u,1.58,v,.17,.105,.026,iron,8);
  barrel(u+.39,1.18,v,.067,.61,green,false,7);
  turn(u+.66,1.02,v,.062,.16,.073,iron,7);
  strap(p(u-.09,1.49,v),p(u-.44,1.63,v),.067,iron);
  strap(p(u-.44,1.63,v),p(u-.66,.99,v),.065,iron);
  const [a,c,l]=cabStand.hitch;
  surface(25);
  for(const i of [-1,0,1])b(a+i*(l/2-.14),0,c,.18,1.28,.18,oak);
  b(a,1.04,c,l,.15,.19,wood);
}
function forecourtDetail(){
  const [a,c,l]=cabStand.hitch,[u,v]=cabStand.pump;
  surface(18);
  for(const i of [-1,0,1])b(a+i*(l/2-.14),1.24,c,.2,.047,.2,iron);
  for(const i of [-1.75,-.62,.62,1.75]){
    b(a+i,1.03,c,.06,.17,.205,iron);
    strap(p(a+i-.055,1.1,c-.11),p(a+i,.98,c-.16),.024,steel);
    strap(p(a+i,.98,c-.16),p(a+i+.055,1.1,c-.11),.024,steel);
  }
  for(const h of [.24,1.12,1.43])turn(u,h,v,.151,.048,.151,iron,8);
  turn(u-.66,.84,v,.043,.2,.043,wood,7);
  // Paired wheel marks fade out before the central approach. Flat strips
  // follow the camber visually without changing the travelling surface.
  const rand=randomStream(18721231);
  surface(5);
  for(const s of sides)for(const offset of [-.73,.73]){
    const edge=(t,r)=>p(s*(5+t*23),.008,16.65+offset+t*t*1.57+r);
    for(let j=0;j<16;j++){
      const t=j/16,q=t+(.62+rand()*.38)/16,r=.044+rand()*.054;
      quad(edge(t,-r),edge(q,-r),edge(q,r),edge(t,r),tint(0xa38a69,.96+.12*rand()));
    }
  }
  for(const [x,z,w,d] of cabStand.beds){
    surface(16);
    for(const s of sides)for(let i=1;i<8;i++)
      b(x+w*(i/8-.5),.18,z+s*(d/2-.09),.022,.004,.18,0x635848);
  }
}

import {render as pavilionRooms} from './pavilions.js';
import {render as serviceRooms} from './railService.js';
import {render as familyRooms} from './railLodging.js';
import {flights as staffFlights} from './railFloors.js';
function staffRooms(detail){
  pavilionRooms(detail);serviceRooms(detail);familyRooms(detail);
  if(detail)return;
  for(const {x,w,a,b:end,lo,hi,outside} of staffFlights){
    const n=Math.round((hi-lo)/.18),dz=(end-a)/n,dy=(hi-lo)/n;
    surface(25);
    for(let i=0;i<n;i++){
      b(x,lo+i*dy,a+(i+.5)*dz,w,dy,Math.abs(dz)+.002,oak);
      b(x,lo+(i+1)*dy-.042,a+i*dz,w+.04,.043,.076,wood);
    }
    for(const side of sides){
      const u=x+side*(w/2-.048);
      surface(25);
      strap(p(u,lo+.01,a),p(u,hi+.01,end),.17,oak);
      strap(p(u,lo+1,a),p(u,hi+1,end),.092,oak);
      surface(18);
      for(let i=0;i<=n;i+=2)b(u,lo+i*dy,a+i*dz,.048,1,.048,iron);
      if(outside)for(const j of [.33,.66,1])b(u,0,a+j*(end-a),.135,j*hi,.135,iron);
    }
    if(outside){
      const s=Math.sign(x);
      surface(25);b(s*25.22,hi-.18,-4.3,2.28,.18,1.8,oak);
      surface(18);
      b(s*26.31,hi,-5.15,.09,1,.09,iron);
      b(s*26.31,hi+.94,-4.3,.08,.08,1.8,iron);
      b(s*25.22,hi+.94,-5.15,2.22,.08,.08,iron);
      for(let j=1;j<=6;j++)b(s*(24+j*.33),hi,-5.15,.05,.94,.05,iron);
    }else{
      surface(25);b(x,hi+.94,a,w,.08,.08,oak);
      for(const s of sides)b(x+s*(w/2-.05),hi,a,.09,.95,.09,oak);
      for(const s of sides){
        const u=x+s*(w/2-.042);
        b(u,hi+.94,(a+end)/2,.075,.08,Math.abs(end-a),oak);
        for(let j=1;j<12;j++)b(u,hi,a+(end-a)*j/12,.047,.94,.047,oak);
      }
    }
  }
}
