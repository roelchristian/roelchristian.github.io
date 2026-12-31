// Private garden below the chapel and the carpet by the glasshouses.
// The map takes its measurements from the same ovals as the planting.
import {register} from './exteriorDetail.js';
import {trees,terrain} from './estate.js';
import {box,ring,tri,quad,surface,tint,TAU,randomStream,sideLimb,treeWind} from './mesh.js';
import {estateTree,plume} from './estateTrees.js';
import {sward,bush,flowers} from './botany.js';
import {fern} from './parkFlora.js';
import {parterreScroll,orangeTubs} from './garden-detail.js';
import {gardenSurface} from './gardenYear.js';
const {cos,sin}=Math;
export const breakfast=[84,81,8.6,11.5],carpet=[-37,92,6.5,2.5];
export const breakfastLane=[[92.6,81],[96,81],[99.4,81]];

// Follow the actual triangulated sward even where it diverges from
// survey height at the lip of the terrace. Use one mesh per season.
function oval(ground,[x,z,a,b],steps,rows){
  let prev;
  for(const [radius,height,colour] of rows){
    if(radius===0){
      const centre=[x,ground(x,z)+height,z];
      for(let i=0;i<steps;i++)tri(prev[i],prev[(i+1)%steps],centre,tint(colour,.95+.05*sin(i*37)));
      break;
    }
    const row=Array.from({length:steps},(_,i)=>{
      const t=i*TAU/steps,r=typeof radius==='number'?radius:radius(t);
      const X=x+a*r*cos(t),Z=z+b*r*sin(t);
      return [X,ground(X,Z)+height,Z];
    });
    if(prev) for(let i=0;i<steps;i++){
      const j=(i+1)%steps,C=tint(colour,.95+.05*sin(i*37));
      quad(prev[i],prev[j],row[j],row[i],C);
    }
    prev=row;
  }
}

// Folding seats and a little porcelain coffee service, stored with the tubs.
function coffee(x,z,y,ground){
  const iron=0x253e39,paint=0x668475,brass=0xb69a63,china=0xeee7d5;
  surface(102);
  for(const [h,r,d,t,col] of [[-.06,.39,.14,.16,iron],[.08,.087,.53,.056,iron],
    [.61,.058,.09,.24,paint],[.7,.615,.045,.615,brass],[.745,.61,.018,.61,china]])
    ring(x,y+h,z,r,d,t,col,r>.5?16:8,1,h===.745 || h===-.06);
  trees.push([x,z,.86,true]);
  for(const a of [.21,3.07]){
    const X=x+cos(a)*1.24,Z=z+sin(a)*1.24,Y=ground(X,Z)+.032;
    const p=(u,v,h)=>[X+u*cos(a)-v*sin(a),Y+h,Z+u*sin(a)+v*cos(a)];
    for(const s of [-1,1]){
      const v=s*.208;
      for(const t of [-1,1]){
        const [U,,V]=p(t*.216,v,0),foot=ground(U,V)-Y-.024;
        const h=t===1?.45:.94,d=t===1?-.21:.31;
        quad(p(t*.216-.019,v,foot),p(t*.216+.019,v,foot),p(d+.019,v,h),p(d-.019,v,h),iron);
        quad(p(t*.216,v-.017,foot),p(t*.216,v+.017,foot),p(d,v+.017,h),p(d,v-.017,h),paint);
      }
    }
    for(let i=-2;i<=2;i++)box(...p(i*.091,0,.45),.078,.026,.495,tint(paint,1+.05*i),a);
    for(let i=0;i<3;i++)box(...p(.17+.051*i,0,.658+i*.102),.033,.076,.49,paint,a);
    trees.push([X,Z,.56,true]);
    gardenSurface(24,'reading');
    const u=x+.39*cos(a),v=z+.39*sin(a);
    ring(u,y+.763,v,.074,.014,.092,china,10);
    ring(u,y+.777,v,.034,.072,.054,china,10,1,false);
    ring(u,y+.833,v,.048,.004,.049,0x533427,9);
    ring(u,y+.846,v,.054,.004,.055,brass,10,1,false);
    // Each handle turns towards the sitter's right. Leave a loop of
    // daylight between the porcelain and the returning curve.
    const point=(r,h)=>[u-r*sin(a),y+h,v+r*cos(a)];
    for(const [a0,b0,a1,b1] of [[.044,.837,.084,.832],[.084,.832,.081,.803],[.081,.803,.038,.793]])
      quad(point(a0,b0),point(a1,b1),point(a1-.005,b1-.006),point(a0-.005,b0-.006),china);
    box(x+.29*cos(a)+.14*sin(a),y+.764,z+.29*sin(a)-.14*cos(a),.14,.006,.093,0xf4efe1,a);
    box(x+.29*cos(a)+.153*sin(a),y+.770,z+.29*sin(a)-.153*cos(a),.14,.002,.006,0x405c75,a);
    surface(102);
  }
  gardenSurface(24,'reading');
  for(const [h,r,d,t,c] of [[.763,.08,.13,.092,china],[.893,.092,.078,.053,china],
    [.971,.064,.017,.065,brass],[.988,.061,.052,.016,china]])
    ring(x,y+h,z-.21,r,d,t,c,9,1,h>=.971);
  // Tapered pouring lip and the bent handle on the opposite side.
  for(const s of [-1,1])quad([x+s*.036,y+.82,z-.262],[x+s*.032,y+.90,z-.275],
    [x+s*.018,y+.991,z-.40],[x+s*.014,y+.953,z-.39],china);
  for(const [h,v,w,d] of [[.925,-.12,.018,.077],[.838,-.088,.091,.016],[.834,-.12,.016,.073]])
    box(x,y+h,z+v,.016,w,d,iron);
}

function floweringStool(x,z,y,h,col,rng){
  bush(x,y,z,h);
  treeWind('hazel',y,h,()=>{
    surface(39);
    for(let j=0;j<4;j++){
      const t=j*2.4+x,r=h*.33;
      tri([x-.03,y-.07,z],[x+.03,y-.07,z+.02],[x+r*cos(t),y+h*.87,z+r*sin(t)],0x68553f);
    }
    plume([x,y+h*.58,z],x,h*1.51,h*1.14,tint(0x58773b,.8+.33*rng()),73,3);
  });
  // Lilac panicles and the lighter heads of mock orange.
  surface(249);
  for(let j=0;j<12;j++){
    const a=j*2.4+x,r=(.12+.43*rng())*h;
    const X=x+r*cos(a),Z=z+r*sin(a),Y=y+h*(1.12+.13*rng())-.62*r;
    for(const t of [a,a+1.57]){
      const b=.092*cos(t),d=.092*sin(t);
      tri([X-b,Y,Z-d],[X+b,Y,Z+d],[X+b*.48,Y+(col===0xf5edd9?.102:.23),Z+d*.4],
        tint(col,.74),col,tint(col,1.16));
    }
  }
}

function breakfastGarden(g,rng){
  const [x,z,a,b]=breakfast;
  surface(5);
  oval(g,breakfast,40,[[1.022,-.024],[1,.031,0x977c54],[.84,.038,0xd3bf99],
    [.82,.024,0xba9c72],[.81,-.026,0x70623b]]);
  // Two ends tuck under the turn of the oval and the existing lower walk.
  for(let i=0;i<8;i++){
    const p=(k,s)=>{
      const X=breakfastLane[0][0]-.22+.88*k,Z=z+s*.8;
      return [X,g(X,Z)+(k===0?.015:k===8?.002:.043),Z];
    };
    quad(p(i,-1),p(i,1),p(i+1,1),p(i+1,-1),0xd2bd98);
  }
  for(let j=0;j<120;j++){
    const t=j*2.4,r=.78*Math.sqrt(rng()),u=x+a*r*cos(t),v=z+b*r*sin(t);
    sward(u,g(u,v),v,.04+.027*rng());
  }
  coffee(x,z,g(x,z),g);
  // Retain the old trees at the east end, leave both the gravel approach
  // and the westward view between the flowering shrubs open.
  for(const [u,v,h] of [[94,76,2.1],[92.2,73,1.55],[91,71,2.1],[87,68.4,1.5],
     [82,67.4,1.8],[77,70,1.32],[74.5,75,2],[73,77,1.82],[73.6,84,1.8],
     [76.3,90,1.5],[78,92,1.26],[93.8,85,1.88],[92.5,87.2,2.23],[91,90,1.45]])
    floweringStool(u,v,g(u,v),h,u<81?0xf5edd9:0xb099d3,rng);
  estateTree(75,g(75,87),87,8.5,.29,'apple');
  trees.push([75,87,.65]);
}

function carpetBed(g,rng){
  const [x,z,a,b]=carpet;
  surface(36);
  oval(g,carpet,32,[[1.035,-.056],[1,.052,0x68513a],[.8,.083,0x503820],[.4,.101,0x59402a],[0,.116,0x503723]]);
  // Silver santolina borders, alternating burgundy and yellow foliage,
  // and a central echeveria rosette. Bare tilth after the plants are lifted.
  gardenSurface(3,'summer');
  oval(g,carpet,48,[[.976,.06],[.936,.17,0x557341],[.86,.21,0xbac6a7],[.8,.195,0x5f7532],
    [t=>.601+.139*cos(6*t),.235,0x8a3438],[t=>.51+.139*cos(6*t),.24,0xe3c767],
    [.34,.248,0x72303a],[.24,.276,0xa2ad62],[.17,.255,0x4c6042],[0,.318,0x879f81]]);
  for(let i=0;i<122;i++){
    const t=i*2.4,r=.55+.14*cos(6*t)+.05*rng(),u=x+a*r*cos(t),v=z+b*r*sin(t),y=g(u,v)+.21;
    tri([u-.073,y,v],[u+.079,y,v+.052],[u+.033,y+.083,v-.031],0xab9441,0xd4b550,0xf3d777);
  }
  for(let i=-5;i<=5;i++)trees.push([x+i*1.08,z,(b+.33)*Math.sqrt(1-(i/6.3)**2),'fixture']);
}

// Lay the two mineral ribbons from the existing scroll sections without
// displacing the clipped box, rose bosses or white ribbon planting.
function embroidery(){
  const y=terrain(0,51)+.142;
  surface(16);
  for(const sx of [-1,1])for(const sz of [-1,1])for(const side of [-1,1]){
    const path=parterreScroll(sx,sz,side);
    const edge=(i,r)=>{
      const [x,z]=path[i],[u,v]=path[path.length-i-2];
      return [x+r*(u-x),y,z+r*(v-z)];
    };
    // Use longer strokes on the straight stem and the original spacing
    // at the return where the thin mineral seams turn sharply.
    let prev=[edge(4,1.085),edge(4,1.173),edge(4,1.205)];
    for(let i=6;i<=33;i+=i<18?2:1){
      const row=[edge(i,1.085),edge(i,1.173),edge(i,1.205)];
      quad(prev[0],row[0],row[1],prev[1],i%3?0xab6950:0xb37055);
      quad(prev[1],row[1],row[2],prev[2],0x594636);
      prev=row;
    }
  }
  // Gnarled side limbs on the old pair opposite the palm-house perron.
  surface(102);
  for(const [x,z] of orangeTubs.slice(6,8)){
    const Y=terrain(x,z)+.098;
    ring(x,Y+.901,z,.113,.94,.064,0x53412c,7);
    for(let i=0;i<3;i++){
      const t=i*2.094+z,u=x+.42*cos(t),v=z+.42*sin(t);
      sideLimb('apple',[x,Y+1.33,z],[u,Y+2.036,v],.053,0x54432f,t);
      ring(u,Y+1.977,v,.049,.075,.042,0xec9628,6);
    }
  }
}

function lawnGroups(g,rng){
  const x=-78,z=130,y=g(x,z);
  estateTree(x,y,z,19,.67,'beech',true);
  trees.push([x,z,1.04]);
  treeWind('beech',y,19,()=>{
    surface(39);
    for(let j=0;j<6;j++){
      const a=j*2.4,r=5.38+.94*rng(),u=x+r*cos(a),v=z+r*sin(a);
      const p=[u,g(u,v)+1.64+rng(),v];
      sideLimb('beech',[x,y+4.4,z],p,.168,0x777069,a);
      plume(p,a,3.78,2.62,0x557232,72);
    }
  });
  surface(36);
  oval(g,[x,z,3.46,2.7],16,[[1,-.038],[.53,.046,0x655738],[0,.071,0x463b2c]]);
  for(let i=0;i<6;i++){
    const t=i*2.4,u=x+2.7*cos(t),v=z+2.3*sin(t);
    fern(u,g(u,v),v,rng);
    for(let j=0;j<7;j++){
      const X=u+rng(),Z=v+rng();
      flowers(X,g(X,Z),Z,.38,j%2);
    }
  }
  // The close-cut central axis opens straight to the lake. Interrupt
  // the very short sward only at its margins with a few small daisies.
  for(const s of [-1,1])for(let i=0;i<135;i++){
    const u=s*(3.2+rng()*3.1),v=102+rng()*64,Y=g(u,v);
    sward(u,Y,v,.037+.026*rng());
    if(i%17===0)flowers(u,Y,v,.27,0);
  }
  for(const [u,v,c] of [[63,110,0xe7c0cd],[65,112,0xf5edd9],[67,113,0xb197ca],
    [91,117,0xf5edd9],[90,119,0xe1bd5c],[89,121,0xe1bd5c],[85,122,0xf5edd9]])
    floweringStool(u,v,g(u,v),1.5+rng(),c,rng);
  // A temporary family croquet setting with painted hoops and ash mallet.
  gardenSurface(24,'reading');
  const ivory=0xe6dabc;
  for(const [u,v] of [[76,95],[76,100],[90,99],[90,104],[80,98.7],[86,100.3]]){
    const Y=g(u,v);
    for(const d of [-.073,.073]){
      const z=v+d;
      quad([u-.01,Y-.08,z],[u+.01,Y-.08,z],[u+.01,Y+.32,z],[u-.01,Y+.32,z],ivory);
      quad([u,Y-.08,z-.01],[u,Y-.08,z+.01],[u,Y+.32,z+.01],[u,Y+.32,z-.01],ivory);
    }
    quad([u,Y+.31,v-.083],[u,Y+.31,v+.083],[u,Y+.33,v+.083],[u,Y+.33,v-.083],ivory);
    quad([u-.01,Y+.32,v-.083],[u-.01,Y+.32,v+.083],[u+.01,Y+.32,v+.083],[u+.01,Y+.32,v-.083],ivory);
  }
  for(const [X,Z,c] of [[78,98,0x913c32],[81,99,0x21466c],[86,100,0xe3c478]]){
    const Y=g(X,Z);
    ring(X,Y,Z,.014,.053,.053,c,8,1,false);
    ring(X,Y+.053,Z,.053,.051,.012,c,8);
  }
  const low=g(78.5,97.57),high=g(78.5,98.42);
  const corner=(side,end,h)=>[78.5+side*.014,(end?high:low)+.018+h,end?98.42:97.57];
  for(const side of [-1,1])quad(corner(side,0,0),corner(side,1,0),corner(side,1,.028),corner(side,0,.028));
  quad(corner(-1,0,.028),corner(1,0,.028),corner(1,1,.028),corner(-1,1,.028));
  box(78.5,high,98.42,.235,.072,.079,0x85562e);
  register([78.5,high,98.42],.5,()=>{
    gardenSurface(24,'reading');
    for(const s of [-1,1])box(78.5+.094*s,high-.001,98.42,.012,.075,.081,0x403a32);
    surface(0);
  });
}

export function buildHouseGardens(ground=terrain){
  const rng=randomStream(18850418);
  breakfastGarden(ground,rng);
  carpetBed(ground,rng);
  embroidery();
  lawnGroups(ground,rng);
  surface(0);
}
