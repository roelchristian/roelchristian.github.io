// Private garden below the chapel and the carpet by the glasshouses.
// The map takes its measurements from the same ovals as the planting.
import {croquet,breakfast,breakfastRadius} from './playLawn.js';
import {register} from './exteriorDetail.js';
import {trees,terrain} from './estate.js';
import {box,ring,tri,quad,surface,tint,TAU,randomStream,sideLimb,treeWind} from './mesh.js';
import {estateTree,plume} from './estateTrees.js';
import {sward,bush,flowers} from './botany.js';
import {fern} from './parkFlora.js';
import {parterreScroll,orangeTubs} from './garden-detail.js';
import {gardenSurface} from './gardenYear.js';
const {cos,sin}=Math;
export {breakfast};
export const carpet=[-32,155,6.5,2.5];
export const breakfastLane=[[149,26],[152,26],[156,26]];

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
  for(let j=0;j<10;j++){
    const a=j*2.4+x,r=(.12+.43*rng())*h;
    const X=x+r*cos(a),Z=z+r*sin(a),Y=y+h*(1.12+.13*rng())-.62*r;
    for(const t of (j%3===0?[a]:[a,a+1.57])){
      const b=.092*cos(t),d=.092*sin(t);
      tri([X-b,Y,Z-d],[X+b,Y,Z+d],[X+b*.48,Y+(col===0xf5edd9?.102:.23),Z+d*.4],
        tint(col,.74),col,tint(col,1.16));
    }
  }
}

function breakfastGarden(g,rng){
  const [x,z,a,b]=breakfast;
  surface(5);
  const edge=r=>t=>breakfastRadius(t)*r;
  oval(g,breakfast,48,[[edge(1.05),-.024],[edge(1.03),.031,0x977c54],[edge(.96),.038,0xd3bf99],
    [edge(.94),.024,0xba9c72],[edge(.92),-.026,0x70623b]]);
  // Two ends tuck under the turn of the oval and the existing lower walk.
  for(let i=0;i<8;i++){
    const p=(k,s)=>{
      const X=breakfastLane[0][0]-.22+.93*k,Z=z+s*.8;
      return [X,g(X,Z)+(k===0?.015:k===8?.002:.043),Z];
    };
    quad(p(i,-1),p(i,1),p(i+1,1),p(i+1,-1),0xd2bd98);
  }
  for(let j=0;j<120;j++){
    const t=j*2.4,r=.78*Math.sqrt(rng()),u=x+a*r*cos(t),v=z+b*r*sin(t);
    sward(u,g(u,v),v,.04+.027*rng());
  }
  coffee(x,z,g(x,z),g);
  // A weighted standard remains when the striped awning is furled.
  // Put the pole outside the chairs' travel and the cross-walk.
  const X=x+.86,Z=z-.99,y=g(X,Z);
  surface(102);
  ring(X,y-.046,Z,.254,.149,.164,0x294439,8);
  ring(X,y+.103,Z,.032,2.53,.023,0x816043,5);
  trees.push([X,Z,.47,true]);
  gardenSurface(24,'summerShade');
  const canopy=(i,r,h)=>[X+r*cos(i*TAU/12),y+h,Z+r*sin(i*TAU/12)];
  for(let i=0;i<12;i++){
    const u=canopy(i,1.63,2.17),v=canopy(i+1,1.63,2.17);
    tri([X,y+2.63,Z],u,v,i%2?0xe5dab7:0x869b88);
    tri(u,v,canopy(i+.5,1.575,2.045),i%2?0xc7b99d:0x6a8370);
  }
  surface(102);
  const U=x-2.41,V=z-1.32;
  const board=(u,h,v)=>[U+u,y+h,V+v];
  box(U,y+.754,V,.665,.029,.41,0x805839);
  for(const k of [-.154,.154])for(const s of [-1,1]){
    quad(board(s*.29,0,k),board(s*.243,0,k),board(-s*.196,.754,k),board(-s*.243,.754,k),0x745333);
    quad(board(s*.265,0,k-.017),board(s*.265,0,k+.017),board(-s*.22,.754,k+.017),board(-s*.22,.754,k-.017),0x5b402d);
  }
  trees.push([U,V,.68,true]);
  gardenSurface(24,'reading');
  ring(U,y+.784,V,.163,.031,.185,0xbdb59c,8);
  for(let i=0;i<4;i++) ring(U+.097*cos(i*1.57),y+.814,V+.093*sin(i*1.57),.059,.072,.029,i%2?0x9d5324:0xc79740,5);
  surface(0);
  // Frame the lawn with two uneven groups of lilac and mock orange.
  // Leave the four paths and the opening into the croquet green clear.
  for(const [u,v,h] of [[132,37,2.1],[131,35,1.55],[128,33,2.1],[125,31,1.5],
     [112,30,1.8],[109,31,1.32],[104,36,2],[102,40,1.82],[104,53,1.8],
     [107,58,1.5],[111,61,1.26],[134,51,1.88],[132,54,2.23],[130,57,1.45]])
    floweringStool(u+18,v-20,g(u+18,v-20),h,u<118?0xf5edd9:0xb099d3,rng);
}

function carpetBed(g,rng){
  const [x,z,a,b]=carpet;
  surface(36);
  oval(g,carpet,32,[[1.035,-.056],[1,.052,0x68513a],[.8,.083,0x503820],[.4,.101,0x59402a],[0,.116,0x503723]]);
  // Silver santolina borders, alternating burgundy and yellow foliage,
  // and a central echeveria rosette. Bare tilth after the plants are lifted.
  gardenSurface(3,'summer');
  oval(g,carpet,32,[[.976,.06],[.936,.17,0x557341],[.86,.21,0xbac6a7],[.8,.195,0x5f7532],
    [t=>.601+.139*cos(6*t),.235,0x8a3438],[t=>.51+.139*cos(6*t),.24,0xe3c767],
    [.34,.248,0x72303a],[.24,.276,0xa2ad62],[.17,.255,0x4c6042],[0,.318,0x879f81]]);
  for(let i=0;i<98;i++){
    const t=i*2.4,r=.55+.14*cos(6*t)+.05*rng(),u=x+a*r*cos(t),v=z+b*r*sin(t),y=g(u,v)+.21;
    if(i%4===0)continue;
    tri([u-.073,y,v],[u+.079,y,v+.052],[u+.033,y+.083,v-.031],0xab9441,0xd4b550,0xf3d777);
  }
  for(let i=-5;i<=5;i++)trees.push([x+i*1.08,z,(b+.33)*Math.sqrt(1-(i/6.3)**2),'fixture']);
}

// Lay the two mineral ribbons from the existing scroll sections without
// displacing the clipped box, rose bosses or white ribbon planting.
function embroidery(){
  const y=terrain(0,60)+.142;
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
  estateTree(x,y,z,19,.67,'beech');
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
  for(const s of [-1,1])for(let i=0;i<90;i++){
    const u=s*(3.2+rng()*3.1),v=102+rng()*64,Y=g(u,v);
    sward(u,Y,v,.037+.026*rng());
    if(i%17===0)flowers(u,Y,v,.27,0);
  }
  for(const [u,v,c] of [[92,158,0xe7c0cd],[90,159,0xf5edd9],
    [129,148,0xf5edd9],[127,148,0xe1bd5c],[126,149,0xe1bd5c]])
    floweringStool(u,v,g(u,v),1.5+rng(),c,rng);
  playingGreen(g);
  // A temporary family croquet setting with painted hoops and ash mallet.
  gardenSurface(24,'reading');
  const ivory=0xe6dabc,[cx,cz]=croquet;
  for(const [u,v] of [[cx-8,cz-3],[cx-8,cz+3],[cx+8,cz-3],[cx+8,cz+3],[cx-4,cz],[cx+4,cz]]){
    const Y=g(u,v);
    for(const d of [-.073,.073]){
      const z=v+d;
      quad([u-.01,Y-.08,z],[u+.01,Y-.08,z],[u+.01,Y+.32,z],[u-.01,Y+.32,z],ivory);
      quad([u,Y-.08,z-.01],[u,Y-.08,z+.01],[u,Y+.32,z+.01],[u,Y+.32,z-.01],ivory);
    }
    quad([u,Y+.31,v-.083],[u,Y+.31,v+.083],[u,Y+.33,v+.083],[u,Y+.33,v-.083],ivory);
    quad([u-.01,Y+.32,v-.083],[u-.01,Y+.32,v+.083],[u+.01,Y+.32,v+.083],[u+.01,Y+.32,v-.083],ivory);
  }
  for(const [X,Z,c] of [[cx-7.25,cz-2.7,0x913c32],[cx-3,cz-1.5,0x21466c],[cx+3.5,cz-.3,0xe3c478],[cx+6,cz+2,0x25221f]]){
    const Y=g(X,Z);
    ring(X,Y,Z,.014,.053,.053,c,8,1,false);
    ring(X,Y+.053,Z,.053,.051,.012,c,8);
  }
  for(let i=0;i<4;i++)ring(cx,g(cx,cz)+.126*i,cz,.026,.126,.026,[0x244876,0xaf3832,0x26201b,0xdbc06a][i],5,1,i===3);
  const mx=cx-6.5,mz=cz-3.43,low=g(mx,mz),high=g(mx,mz+.85);
  const corner=(side,end,h)=>[mx+side*.014,(end?high:low)+.018+h,end?mz+.85:mz];
  for(const side of [-1,1])quad(corner(side,0,0),corner(side,1,0),corner(side,1,.028),corner(side,0,.028));
  quad(corner(-1,0,.028),corner(1,0,.028),corner(1,1,.028),corner(-1,1,.028));
  box(mx,high,mz+.85,.235,.072,.079,0x85562e);
  register([mx,high,mz+.85],.5,()=>{
    gardenSurface(24,'reading');
    for(const s of [-1,1])box(mx+.094*s,high-.001,mz+.85,.012,.075,.081,0x403a32);
    surface(0);
  });
}

function playingGreen(g){
  const [x,z,w,d]=croquet;
  const point=(u,v,h=.017)=>[u,g(u,v)+h,v];
  surface(3);
  for(let i=0;i<20;i++){
    const u=x-w/2+i*w/20,v=u+w/20;
    quad(point(u,z-d/2),point(u,z+d/2),point(v,z+d/2),point(v,z-d/2),
      i%2?0x889850:0x809047);
  }
  // Turf lips beside a narrow stone-filled drain and a small iron grate.
  surface(16);
  const a=z+d/2+.26;
  quad(point(x-w/2,a),point(x+w/2,a),point(x+w/2,a+.12),point(x-w/2,a+.12),0xa1997a);
  for(let j=0;j<7;j++){
    const u=x-.18+j*.06;
    quad(point(u,a,.023),point(u+.032,a,.023),point(u+.032,a+.12,.023),point(u,a+.12,.023),0x3f4034);
  }
  // White boundary pegs are put away with the rest of the equipment.
  gardenSurface(24,'reading');
  for(const i of [-1,1])for(const j of [-1,1]){
    const X=x+i*w/2,Z=z+j*d/2,Y=g(X,Z);
    ring(X,Y,Z,.019,.31,.017,0xdacfa8,4,1,false);
    tri([X,Y+.31,Z],[X+i*.235,Y+.253,Z+.024],[X,Y+.17,Z],i>0?(j>0?0x275276:0x912d23):(j>0?0xe6bb49:0x2c2523));
  }
}

export function buildHouseGardens(ground=terrain){
  const rng=randomStream(18850418);
  breakfastGarden(ground,rng);
  carpetBed(ground,rng);
  embroidery();
  // A deposit on the damp inside face of the coping and a few leaves
  // trapped along the quieter side of the basin after the autumn gales.
  const rim=terrain(0,60)+.051;
  const polar=(a,r,h)=>[r*cos(a),rim+h,60+r*sin(a)];
  surface(16);
  for(let i=0;i<26;i++){
    const a=i*2.4,d=.02+.065*(.5+.5*cos(i));
    tri(polar(a,3.888,.589),polar(a+d,3.888,.589),
        polar(a+.46*d,3.888,.602+.031*Math.abs(sin(i))),0xbbb59c);
  }
  gardenSurface(3,'autumn');
  for(let i=0;i<18;i++){
    const a=2.3+.012*i+.2*sin(i),r=3.71+.13*cos(4*i);
    tri(polar(a,r,.601),polar(a+.03,r+.033,.601),polar(a+.018,r-.038,.61),
        i%2?0xb8893d:0x915d2b);
  }
  lawnGroups(ground,rng);
  surface(0);
}
