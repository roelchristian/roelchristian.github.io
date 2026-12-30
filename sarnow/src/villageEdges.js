// The two inhabited reaches outside the village plan. The atlas gives
// footprints only. Eaves, plaster and shutters follow plates IX and X.
import {quad,tri,randomStream,surface,tint} from './mesh.js';
import {frame} from './buildings.js';
import {terrain} from './estate.js';
import {roomAt} from './illumination.js';
import {crofts,edgeFences,fruitTrees} from './villageEdgesPlan.js';

const wood=0x674530,stone=0xa69479,lime=0xeee2c9;
function croft({lot:[x,z,w,d,angle],shed},rand) {
  // Set a straight sill on a rubble plinth. Carry its downhill face
  // below the lowest corner and step up from the lane as necessary.
  const outer=frame(x,0,z,angle);
  const floor=(u,v)=>{
    const [a,,b]=outer.p(u,0,v);
    return terrain(a,b);
  };
  const ground=[floor(0,0),floor(0,d/2)];
  for(const s of [-1,1]) for(const t of [-1,1]) ground.push(floor(s*w/2,t*d/2));
  const y=Math.max(...ground)+.15,low=Math.min(...ground)-y-.65;
  const {block,p}=frame(x,y,z,angle);
  const pick=colours=>colours[Math.floor(rand()*colours.length)];
  const h=(shed?2.39:2.46)+rand()*.34,wall=shed?tint(0x916644,.79+.36*rand()):
    pick([0xefe0be,0xc09a73,0xded1aa,0xe2c48f,0xd9d3bf,0xebe5cd]);
  const shutter=pick([0x47604a,0x536b74,0x855b3f,0x5c654b,0x705148]);
  block(0,low,0,w+.14,-low,d+.14,tint(stone,.84+.19*rand()));
  block(0,0,0,w,h,d,wall);
  block(0,h-.14,0,w+1.16,.14,d+1.16,wood);
  const flat=(u,b,width,height,off,col,s=1)=>{
    const v=s*(d/2+off);
    quad(p(u-width/2,b,v),p(u+width/2,b,v),p(u+width/2,b+height,v),p(u-width/2,b+height,v),col);
  };
  const door=shed?2.91:1.21;
  flat(0,0,door+.29,2.21,.027,shed?wood:lime);
  flat(0,0,door,2.06,.05,0x503827);
  const n=shed?11:5;
  for(let i=0;i<n;i++) flat(door*((i+.5)/n-.5),.02,door/n-.018,1.98,.064,tint(0x7c5336,.78+.34*rand()));
  for(const b of [.18,1.79]) flat(0,b,door,.105,.073,wood);
  if(shed) {
    for(const s of [-1,1]) {
      const v=d/2+.081;
      quad(p(0,.27,v),p(s*1.38,1.59,v),p(s*1.38,1.74,v),p(0,.42,v),0xa57c4c);
      for(const side of [-1,1]) {
        flat(s*w*.45,0,.19,h-.15,.044,wood,side);
        flat(s*w*.32,h-.84,.85,.36,.019,0x413529,side);
      }
    }
  } else {
    for(const s of [-1,1]) {
      for(const side of [-1,1]) {
        flat(s*w*.474,0,.32,h-.15,.021,tint(wall,.79),side);
        const count=side>0&&w>12.5?2:1;
        for(let i=0;i<count;i++) {
          const u=s*w*(count===1?.27:i?.373:.186);
          flat(u,.71,1.21,1.36,.023,wood,side);
          flat(u,.76,1.1,1.25,.039,lime,side);
          surface(2,roomAt(p(s,.78,0),.39));
          flat(u,.82,.96,1.12,.047,0x465657,side);
          surface(0);
          flat(u,.82,.054,1.12,.058,lime,side);
          flat(u,1.49,.97,.052,.062,lime,side);
          if(side>0) for(const k of [-1,1]) {
            flat(u+k*.89,.75,.48,1.31,.049,shutter);
            for(const b of [.87,1.79]) flat(u+k*.89,b,.48,.088,.066,tint(shutter,1.26));
          }
        }
      }
    }
  }
  const climb=y-floor(0,d/2+.4),steps=Math.max(1,Math.ceil(climb/.23));
  if(shed) {
    // A ramp of beaten earth lets the carts reach the double doors.
    const start=d/2+.07,end=start+Math.max(1,climb*4);
    const lip=s=>p(s*1.6,.01,start),foot=s=>p(s*1.85,floor(s*1.85,end)-y-.04,end);
    quad(lip(-1),lip(1),foot(1),foot(-1),0xb09873);
    for(const s of [-1,1])
      quad(lip(s),foot(s),p(s*1.85,low,end),p(s*1.6,low,start),0x907854);
  } else {
    for(let i=0;i<steps;i++)
      block(0,low,d/2+.19+i*.33,door+.49,-low-climb*i/steps,.36,tint(stone,1+.04*i));
    // Small paired lights in the gable end and a shingled hood
    // bracketed over some of the higher doorsteps.
    for(const s of [-1,1]) if(rand()<.63) {
      const face=(v,b,width,height,off,col)=>{
        const u=s*(w/2+off);
        quad(p(u,b,v-width/2),p(u,b,v+width/2),p(u,b+height,v+width/2),p(u,b+height,v-width/2),col);
      };
      for(const j of [-1,1]) {
        const v=j*d*.168;
        face(v,.7,1.14,1.41,.03,wood);
        face(v,.77,1.05,1.26,.04,lime);
        surface(2,roomAt(p(s,.78,0),.39));
        face(v,.82,.92,1.14,.055,0x465657);
        surface(0);
        face(v,.82,.047,1.14,.067,lime);
        face(v,1.49,.92,.051,.073,lime);
      }
    }
    if(steps>2&&rand()<.67) {
      const v=d/2;
      for(const s of [-1,1]) {
        const u=s*.93;
        quad(p(u,1.72,v),p(u,1.87,v),p(u,2.23,v+1.18),p(u,2.08,v+1.18),wood);
      }
      quad(p(-1.19,2.37,v),p(1.19,2.37,v),p(1.19,2.16,v+1.41),p(-1.19,2.16,v+1.41),0x755438);
      block(0,2.08,v+1.4,2.4,.09,.11,wood);
    }
  }

  // Bundles of rye straw run down the long faces. Occasional shingled
  // byres have a lower pitch and a narrower ridge.
  const shingle=shed&&rand()<.41;
  surface(68);
  const roof=shingle?0x705946:tint(0xb28c54,.74+.42*rand());
  const a=w/2+.63,b=d/2+.63,ridge=a-b*.76,rise=d*(shingle?.42:.52);
  for(const s of [-1,1]) {
    const toe=u=>p(a*u,h,s*b),top=u=>p(ridge*u,h+rise,0);
    const strips=shingle?1:Math.ceil(w*1.36);
    for(let j=0;j<strips;j++) {
      const u=2*j/strips-1,v=2*(j+1)/strips-1;
      quad(toe(u),toe(v),top(v),top(u),tint(roof,.91+.17*rand()));
    }
    tri(p(s*a,h,-b),p(s*a,h,b),top(s),tint(roof,.89));
  }
  block(0,h+rise-.13,0,2*ridge+.2,.23,.29,tint(roof,.74));
  surface(0);
  if(!shed) {
    const u=ridge*(rand()<.5?-.64:.64);
    block(u,h+rise-.81,-.32,.58,1.54,.62,rand()<.52?0xb27251:0xe4d3b8);
    block(u,h+rise+.72,-.32,.74,.15,.75,0x8e5c42);
    block(u,h+rise+.87,-.32,.39,.023,.4,0x473a31);
  }
}

// Two rough rails, pegged to posts. Thin crossed faces keep the long
// plot boundaries legible at walking height without modelling each pale.
function boundary([x,z,a,b],rand) {
  const n=Math.ceil(Math.hypot(a-x,b-z)/3.25);
  let previous;
  for(let i=0;i<=n;i++) {
    const u=x+(a-x)*i/n,v=z+(b-z)*i/n,y=terrain(u,v);
    const point=h=>[u,y+h,v],top=1.06+.13*rand();
    for(const [dx,dz] of [[.08,0],[0,.08]])
      quad([u-dx,y-.36,v-dz],[u+dx,y-.36,v+dz],[u+dx,y+top,v+dz],[u-dx,y+top,v-dz],wood);
    if(previous) for(const h of [.27,.84])
      quad(previous(h),point(h),point(h+.14),previous(h+.14),0x896341);
    previous=point;
  }
}

export function buildVillageEdges(tree) {
  const rand=randomStream(835);
  for(const holding of crofts) croft(holding,rand);
  for(const line of edgeFences) boundary(line,rand);
  for(const [x,z] of fruitTrees) tree(x,z,5+rand()*2.5,false,tint(0x667b36,.86+.34*rand()));
  // Orchard beyond the presbytery, seen in the turn of the burial path.
  for(let i=0;i<5;i++) for(let j=0;j<7-i;j++)
    tree(-876+i*7+rand(),-6-j*7-i*5+rand(),5+rand()*2,false,tint(0x697f39,.86+.28*rand()));
}
