import {register,casement,thresholdTrim,villageRoof} from './exteriorDetail.js';
// The two inhabited reaches outside the village plan. The atlas gives
// footprints only. Eaves, plaster and shutters follow plates IX and X.
import {bush,sward} from './botany.js';
import {spray} from './canopy.js';
import {quad,tri,randomStream,surface,tint,treeWind} from './mesh.js';
import {frame} from './buildings.js';
import {terrain} from './estate.js';
import {roomAt} from './illumination.js';
import {crofts,edgeFences,fruitTrees} from './villageEdgesPlan.js';

import {hearth} from './hearths.js';
import {sedgeWind} from './herbs.js';
import {vergeDrains} from './roadWear.js';

const wood=0x674530,stone=0xa69479,lime=0xeee2c9;
function croft({lot:[x,z,w,d,angle],shed,kind,doorU=0}) {
  const rand=randomStream(Math.round(x*9371+z*179));
  const timber=kind==='timber',long=kind==='longhouse',gable=kind==='gable';
  const store=long?(Math.sign(doorU)||1):0;
  // Set a straight sill on a rubble plinth. Carry its downhill face
  // below the lowest corner and step up from the lane as necessary.
  const outer=frame(x,0,z,angle);
  const floor=(u,v)=>{
    const [a,,b]=outer.p(u,0,v);
    return terrain(a,b);
  };
  const ground=[floor(0,0),floor(doorU,d/2)];
  for(const s of [-1,1]) for(const t of [-1,1]) ground.push(floor(s*w/2,t*d/2));
  const y=Math.max(...ground)+.15,low=Math.min(...ground)-y-.65;
  const {block,p}=frame(x,y,z,angle);
  const pick=colours=>colours[Math.floor(rand()*colours.length)];
  const h=(kind==='barn'?3.03:shed?2.36:gable?2.74:2.42)+rand()*.35;
  const wall=shed||timber?tint(timber?0x997758:0x916644,.79+.36*rand()):
    pick([0xefe0be,0xc09a73,0xded1aa,0xe2c48f,0xd9d3bf,0xebe5cd]);
  const shutter=pick([0x47604a,0x536b74,0x855b3f,0x5c654b,0x705148]);
  // Keep the finish independent of the planting and window-light seeds.
  const wear=randomStream(Math.round(x*7597+z*193));
  const base=level=>Math.min(127,Math.max(0,Math.round((level+12)*2)));
  surface(51);
  block(0,low,0,w+.14,-low,d+.14,tint(stone,.84+.19*rand()));
  if(shed||timber) surface(52);
  else surface(50,base(y));
  block(0,0,0,w,h,d,wall);
  // A soft band of shade under the projecting eaves, also visible on
  // the end walls. Leave the broad planes to the lime and timber finishes.
  for(const side of [-1,1]) for(const end of [false,true]) {
    const point=(s,b)=>end?p(side*(w/2+.006),b,s*d/2):p(s*w/2,b,side*(d/2+.006));
    const a=point(-1,h-.53),b=point(1,h-.53),c=point(1,h-.13),e=point(-1,h-.13);
    const shade=tint(wall,.63);
    tri(a,b,c,wall,wall,shade);
    tri(a,c,e,wall,shade,shade);
  }
  surface(52);

  const flat=(u,b,width,height,off,col,s=1)=>{
    const v=s*(d/2+off);
    quad(p(u-width/2,b,v),p(u+width/2,b,v),p(u+width/2,b+height,v),p(u-width/2,b+height,v),col);
  };
  // Taper the two ends of a sill back into the wall. One sloping
  // top and one lip give it a visible projection along the street.
  function ledge(u,height,width,colour) {
    const back=s=>p(u+s*width/2,height,d/2+.017);
    const lip=(s,dy)=>p(u+s*(width/2-.05),height-.025+dy,d/2+.181);
    quad(back(-1),back(1),lip(1,0),lip(-1,0),colour);
    quad(lip(-1,0),lip(1,0),lip(1,-.072),lip(-1,-.072),tint(colour,.78));
    quad(back(-1),back(1),lip(1,-.072),lip(-1,-.072),tint(colour,.59));
    for(const s of [-1,1]) tri(back(s),lip(s,0),lip(s,-.072),tint(colour,.6));
  }
  // Sawn posts, chinking and lime repairs cost nothing on the distant
  // silhouette. Build the close surfaces only for the occupied cells.
  const faded=wear(),patch=tint(wall,1.055+.06*wear());
  register(p(0,1,0),Math.hypot(w,d)/2,()=>{
    for(const s of [-1,1]) {
      if(timber || shed) {
        surface(52);
        if(timber) for(let i=.21;i<h-.14;i+=.23) {
          flat(0,i,w,.021,.009,0x584331,s);
          const u=s*(w/2+.009);
          quad(p(u,i,-d/2),p(u,i,d/2),p(u,i+.021,d/2),p(u,i+.021,-d/2),0x584331);
        }
        else for(let i=-w/2+.2;i<w/2;i+=.29) flat(i,0,.022,h-.15,.01,tint(wall,.64),s);
      } else {
        surface(50,base(y));
        const n=Math.ceil(w/1.25);
        let old=.15;
        for(let i=0;i<n;i++) {
          const u=w*(i/n-.5),b=u+w/n,v=s*(d/2+.011);
          const high=.1+.26*Math.abs(Math.sin(i*7.4+faded*16));
          quad(p(u,0,v),p(b,0,v),p(b,high,v),p(u,old,v),tint(wall,.84));
          old=high;
        }
        if(faded>.46) {
          const u=s*w*.36,v=s*(d/2+.01);
          quad(p(u-.65,.21,v),p(u+.26,.22,v),p(u+.53,.49,v),p(u-.42,.63,v),patch);
        }
      }
    }
    surface(0);
  });
  const door=shed?Math.min(w*.47,kind==='barn'?3.5:kind==='shed'?1.76:2.8):timber?1.03:1.14;
  const entry=(u,b,v)=>p(doorU+u,b,v);
  const doorFace=(u,...rest)=>flat(doorU+u,...rest);
  thresholdTrim((u,h,t)=>entry(u,h,d/2+t),door,2.06,.093,wood,shed);
  doorFace(0,0,door+.29,2.21,.027,shed?wood:lime);
  doorFace(0,0,door,2.06,.05,0x503827);
  const n=shed?11:5;
  const plank=wear()<.31?0x72604c:0x885f3e;
  for(let i=0;i<n;i++) {
    const u=door*(i/n-.5)+.009,v=u+door/n-.018;
    const timber=tint(plank,.82+.28*rand()),foot=tint(timber,.61+.18*wear());
    const a=entry(u,.02,d/2+.064),b=entry(v,.02,d/2+.064),c=entry(v,2,d/2+.064),e=entry(u,2,d/2+.064);
    tri(a,b,c,foot,foot,timber);
    tri(a,c,e,foot,timber,timber);
  }
  for(const b of [.18,1.79]) doorFace(0,b,door,.105,.073,wood);
  ledge(doorU,2.24,door+.51,shed?wood:lime);
  surface(0);
  const latch=shed?0:door*.36;
  doorFace(latch,.91,.064,.28,.092,0x332d25);
  doorFace(latch-.076,1.023,.24,.041,.106,0x463d32);
  surface(52);
  if(shed) {
    flat(0,.026,.038,2,.086,0x382922);
    for(const s of [-1,1]) {
      const v=d/2+.081;
      quad(p(0,.27,v),p(s*door*.47,1.59,v),p(s*door*.47,1.74,v),p(0,.42,v),0xa57c4c);
      for(const side of [-1,1]) {
        flat(s*w*.45,0,.19,h-.15,.044,wood,side);
        flat(s*w*.32,h-.84,.85,.36,.019,0x413529,side);
      }
    }
  } else {
    for(const s of [-1,1]) {
      for(const side of [-1,1]) {
        surface(timber?52:50,timber?0:base(y));
        flat(s*(w/2-.157),0,.312,h-.15,.012,tint(wall,.87),side);
        surface(52);
        // The unheated end of a longhouse has a plank store door
        // and an air vent in place of a matching pair of windows.
        if(s===store) {
          const mid=s*w*.335;
          flat(mid,0,w*.316,h-.14,.014,tint(wood,1.22),side);
          flat(mid,1.59,.74,.34,.025,0x413529,side);
          if(side>0) {
            const u=mid-.37*s;
            flat(u,0,1.49,2,.04,0x493629);
            for(let k=-3;k<=3;k++) flat(u+k*.19,0,.178,1.93,.051,tint(plank,.84+.14*wear()));
            for(const b of [.32,1.61]) flat(u,b,1.33,.104,.06,wood);
            flat(mid+s*1.04,1.37,.55,.4,.035,0x382f24);
          }
          continue;
        }
        const span=w/2-s*doorU;
        const count=side>0&&span>6.1&&!timber?2:1;
        for(let i=0;i<count;i++) {
          const u=doorU+s*span*(count===1?.53:i?.756:.344);
          casement((a,b,t)=>p(u+a,.82+b,side*(d/2+t)),.96,1.12,lime,.072);
          flat(u,.71,1.21,1.36,.023,wood,side);
          flat(u,.76,1.1,1.25,.039,lime,side);
          surface(56,roomAt(p(s,.78,0),.39));
          flat(u,.82,.96,1.12,.047,0x465657,side);
          surface(52);
          flat(u,.82,.054,1.12,.058,lime,side);
          flat(u,1.49,.97,.052,.062,lime,side);
          if(side<0) continue;
          ledge(u,.768,1.47,wear()<.28?wood:lime);
          if(timber || faded<.16 || span<4.1) continue;
          for(const k of [-1,1]) {
            // Shutters hang a little away from the plaster. Worn outer
            // edges catch the light above the two cross battens.
            const tilt=.013+.115*wear()**3;
            const point=(r,b,off)=>p(u+k*(.61+r*.534),b,d/2+.066+tilt*r+off);
            const leaf=(l,r,b,h,off,col)=>quad(point(l,b,off),point(r,b,off),
              point(r,b+h,off),point(l,b+h,off),col);
            leaf(0,.494,.787,1.245,0,shutter);
            leaf(.512,1,.787,1.245,0,tint(shutter,1+.15*wear()));
            for(const b of [.894,1.805]) leaf(.02,.98,b,.081,.014,tint(shutter,1.27));
          }
        }
      }
    }
  }
  // A projecting wood shelter with a stack on the dry sill, against
  // the blind end of a store. Keep it within the overhang of the roof.
  if(long || kind==='byre' && faded>.51) {
    const side=store||1,at=(u,b,v)=>p(side*(w/2+u),b,v);
    surface(54);
    quad(at(.01,2.19,-1.7),at(.01,2.19,1.7),at(.99,1.78,1.7),at(.99,1.78,-1.7),0x766451);
    surface(52);
    for(const k of [-1,1]) block(side*(w/2+.76),low,k*1.51,.115,1.87-low,.115,wood);
    const height=.69+faded*.62;
    block(side*(w/2+.36),.09,0,.66,height,2.84,0x614632);
    register(at(.33,1,0),2,()=>{
      surface(52);
      const random=randomStream(Math.floor(87103*faded));
      for(let v=-1.31;v<1.33;v+=.15) for(let b=.16;b<height;b+=.135) {
        const u=.708+random()*.041,t=tint(0xc89a61,.66+.41*random());
        quad(at(u,b-.064,v-.061),at(u,b-.059,v+.067),at(u,b+.037,v+.059),at(u,b+.054,v-.042),t);
      }
      surface(0);
    });
  }
  const climb=y-floor(doorU,d/2+.4),steps=Math.max(1,Math.ceil(climb/.23));
  if(shed) {
    surface(0);
    // A ramp of beaten earth lets the carts reach the double doors.
    const start=d/2+.07,end=start+Math.max(1,climb*4);
    const lip=s=>p(s*(door/2+.1),.01,start),foot=s=>p(s*(door/2+.35),floor(s*(door/2+.35),end)-y-.04,end);
    quad(lip(-1),lip(1),foot(1),foot(-1),0xb09873);
    for(const s of [-1,1])
      quad(lip(s),foot(s),p(s*(door/2+.35),low,end),p(s*(door/2+.1),low,start),0x907854);
  } else {
    surface(51);
    for(let i=0;i<steps;i++)
      block(doorU,low,d/2+.19+i*.33,door+.49,-low-climb*i/steps,.36,tint(stone,1+.04*i));
    surface(52);
    // Small paired lights in the gable end and a shingled hood
    // bracketed over some of the higher doorsteps.
    for(const s of [-1,1]) if(s!==store && (gable || rand()<.56)) {
      const face=(v,b,width,height,off,col)=>{
        const u=s*(w/2+off);
        quad(p(u,b,v-width/2),p(u,b,v+width/2),p(u,b+height,v+width/2),p(u,b+height,v-width/2),col);
      };
      for(const j of [-1,1]) {
        const v=j*d*.168;
        face(v,.7,1.14,1.41,.03,wood);
        face(v,.77,1.05,1.26,.04,lime);
        surface(56,roomAt(p(s,.78,0),.39));
        face(v,.82,.92,1.14,.055,0x465657);
        surface(52);
        face(v,.82,.047,1.14,.067,lime);
        face(v,1.49,.92,.051,.073,lime);
      }
    }
    if((steps>2||gable||faded>.79)&&rand()<.77) {
      const v=d/2;
      for(const s of [-1,1]) {
        const u=doorU+s*.93;
        quad(p(u,1.72,v),p(u,1.87,v),p(u,2.23,v+1.18),p(u,2.08,v+1.18),wood);
      }
      quad(entry(-1.19,2.37,v),entry(1.19,2.37,v),entry(1.19,2.16,v+1.41),entry(-1.19,2.16,v+1.41),0x755438);
      block(doorU,2.08,v+1.4,2.4,.09,.11,wood);
    }
  }

  // Boarded lofts, shorter half hips and the deeper straw roofs of
  // the longhouses have different profiles even from the next bend.
  const shingle=rand()<(shed?.44:gable?.58:timber?.32:.09);
  const boarded=gable || kind==='barn' || timber&&faded>.42;
  const roof=tint(shingle?0x705946:0xa68a5f,.79+.35*rand());
  const a=w/2+(boarded?.39:.63),b=d/2+(long?.81:.58);
  const ridge=boarded?a:Math.max(.58,a-b*(long?.88:shingle?.39:.57+.32*rand()));
  const rise=d*((shingle?.36:.465)+rand()*.11);
  villageRoof(p,2*a,2*b,h,rise,ridge,.14,!shingle,roof);
  const top=u=>p(ridge*u,h+rise,0);
  const rim=(u,s)=>p(a*u,h+(shingle?0:.096),s*b);
  const under=(u,s)=>p(a*u,h-.14,s*b);
  surface(52);
  quad(under(-1,-1),under(1,-1),under(1,1),under(-1,1),tint(wood,.7));
  surface(shingle?54:53);
  for(const s of [-1,1]) {
    const strips=shingle?1:Math.ceil(w*1.36);
    let toe=rim(-1,s);
    // Pair the old colour strips to pay for a deep, slightly uneven
    // cut edge. Keep the same number of draws from the shared stream.
    for(let j=0;j<strips;j+=2) {
      const u=2*j/strips-1,v=2*Math.min(j+2,strips)/strips-1;
      const light=rand(),end=j+1<strips?rand():light;
      const next=v===1?rim(1,s):p(a*v,h+.047+.094*wear(),s*b);
      quad(toe,next,top(v),top(u),tint(roof,.935+.13*light));
      quad(under(u,s),under(v,s),next,toe,tint(roof,.628+.174*end));
      toe=next;
    }
    if(boarded) {
      surface(52);
      tri(rim(s,-1),rim(s,1),top(s),tint(wood,.95));
      const board=(v,y)=>p(s*(a+.011),h+y,v);
      quad(board(-.32,.27),board(.32,.27),board(.32,rise*.48),board(-.32,rise*.48),0x32271d);
      for(const j of [-1,1]) {
        quad(board(0,rise-.11),board(j*b,0),board(j*b,.14),board(0,rise+.09),tint(wood,1.49));
        for(let k=.21;k<b-.18;k+=.31) {
          const high=(rise-.11)*(1-k/b);
          quad(board(j*k,.1),board(j*(k+.021),.1),board(j*(k+.021),high),board(j*k,high),0x493a2d);
        }
      }
      surface(shingle?54:53);
    } else tri(rim(s,-1),rim(s,1),top(s),tint(roof,.89));
    quad(under(s,-1),under(s,1),rim(s,1),rim(s,-1),tint(roof,.69));
  }
  // Roll the ridge over both slopes, with a small sag between the hips.
  const roll=shingle?.19:.37;
  const cap=(i,s)=>p(i*(ridge+.1),h+rise+(s?-roll:.095+.054*i*i),s*roll);
  for(const s of [-1,1]) {
    for(const i of [-1,0])
      quad(cap(i,s),cap(i+1,s),cap(i+1,0),cap(i,0),tint(roof,.77));
    tri(cap(s,-1),cap(s,1),cap(s,0),tint(roof,.71));
  }
  if(!shed) {
    const u=(store?-store:rand()<.5?-1:1)*ridge*(.17+.51*rand()),brick=rand()<.52;
    const stack=h+rise+.49+.49*rand();
    if(brick) surface(55);
    else surface(50,base(y+rise+h-.81));
    block(u,h+rise-.81,-.32,.58,stack-h-rise+.81,.62,brick?0xae7051:0xd5c5a7);
    surface(55);
    block(u,stack,-.32,.74,.15,.75,0x89593f);
    surface(0);
    const mouth=(i,j)=>p(u+i*.215,stack+.154,-.32+j*.222);
    if(faded>.42) hearth(mouth(0,0));
    quad(mouth(-1,-1),mouth(-1,1),mouth(1,1),mouth(1,-1),0x372c25);
  }
  surface(0);
}

// Short returns are sometimes woven. On the long boundaries a
// replacement post need not be quite as tall as its neighbour.
function boundary([x,z,a,b],rand) {
  const length=Math.hypot(a-x,b-z),woven=length<14&&rand()<.53;
  const n=Math.ceil(length/(woven?1.65:2.83+.88*rand()));
  const paint=tint(0x896341,.8+.35*rand()),rise=.86+.19*rand();
  surface(52);
  let previous;
  for(let i=0;i<=n;i++) {
    const u=x+(a-x)*i/n,v=z+(b-z)*i/n,y=terrain(u,v);
    const point=h=>[u,y+h,v],top=rise*(1.06+.17*rand());
    for(const [dx,dz] of [[.08,0],[0,.08]])
      quad([u-dx,y-.36,v-dz],[u+dx,y-.36,v+dz],[u+dx,y+top,v+dz],[u-dx,y+top,v-dz],wood);
    if(previous) {
      if(woven) {
        for(let k=0;k<5;k++) {
          const h=.06+k*.177*rise,skew=.024*(i%2?1:-1);
          quad(previous(h-skew),point(h+skew),point(h+skew+.159),previous(h-skew+.159),tint(paint,k%2?.84:1.05));
        }
      } else for(const h of [.27*rise,.84*rise])
        quad(previous(h),point(h),point(h+.14),previous(h+.14),paint);
    }
    if(rand()<.16) rushes(u,y,v,rand,.4);
    surface(52);
    previous=point;
  }
  surface(0);
}

// Fine sedges grow in small interrupted groups below the cut banks.
// Tag blades for the existing seasonal and wind passes.
function rushes(x,y,z,rand,size) {
  sedgeWind(72,y);
  for(let i=0;i<8;i++) {
    const a=i*2.4,r=size*(.21+.66*rand()),u=Math.cos(a),v=Math.sin(a);
    const xx=x+u*.11,zz=z+v*.11,c=tint(0x8b913f,.76+.44*rand());
    tri([xx-v*.039,y-.16,zz+u*.039],[xx+v*.039,y-.16,zz-u*.039],
      [xx+u*r,y+size*(.46+.62*rand()),zz+v*r],0x454d25,0x454d25,c);
  }
  surface(0);
}
function crossing({x,z,u,v,length},rand) {
  const floor=terrain(x,z),{p,block}=frame(x,floor,z,Math.atan2(v,u));
  // A flat slab over two cheek stones retains the wheel crossing.
  // The shaded mouth faces out along the grip.
  surface(51);
  block(.51,.012,0,.47,.114,1.26,0x968873);
  for(const s of [-1,1]) block(.55,-.48,s*.443,.36,.51,.31,0x847866);
  surface(0);
  quad(p(.71,-.36,-.297),p(.71,-.36,.297),p(.71,.01,.297),p(.71,.01,-.297),0x332e21);
  for(let t=1.2;t<length;t+=.38+rand()*1.62) {
    const [a,,b]=p(t,0,(rand()<.5?-1:1)*(.38+.49*rand()));
    rushes(a,terrain(a,b),b,rand,.27+.42*rand());
  }
}

// Hazel and coarse grass take hold along neglected stretches of rail.
// Leave the ends open at wickets and use a separate seed for each run.
function hedgerow([x,z,a,b]) {
  const rng=randomStream(Math.round(x*179+z*1053)),length=Math.hypot(a-x,b-z);
  if(length<5 || rng()<.29) return;
  const start=1.6+rng()*Math.min(6,length*.33);
  const end=Math.min(length-1.2,start+4+11*rng());
  const shade=rng()<.48?0x576933:0x73823c;
  for(let t=start;t<end;t+=.94+1.3*rng()){
    const u=x+(a-x)*t/length,v=z+(b-z)*t/length,y=terrain(u,v);
    const h=.74+1.54*rng(),angle=rng()*6.28;
    treeWind('hazel',y,h,()=>{
      for(let i=0;i<3;i++){
        const r=angle+2.1*i,dx=.37*h*Math.cos(r),dz=.37*h*Math.sin(r);
        surface(39);
        tri([u-.035,y-.1,v-.034],[u+.035,y-.1,v+.034],[u+dx,y+h*.8,v+dz],0x5b4834);
        spray(u+dx*.6,y+h*(.47+rng()*.22),v+dz*.6,h*1.21,h*1.06,tint(shade,.78+.38*rng()),r,.28);
      }
    });
    bush(u,y,v,h*.65);
    sward(u+.31,y,v-.3,.4);
  }
  surface(0);
}

export function buildVillageEdges(tree) {
  const rand=randomStream(835);
  for(const holding of crofts) croft(holding);
  for(const d of vergeDrains) crossing(d,rand);
  for(const line of edgeFences) {boundary(line,rand);hedgerow(line);}
  for(const [x,z] of fruitTrees) tree(x,z,5+rand()*2.5,false,tint(0x667b36,.86+.34*rand()));
  // Orchard beyond the presbytery, seen in the turn of the burial path.
  for(let i=0;i<5;i++) for(let j=0;j<7-i;j++)
    tree(-876+i*7+rand(),-6-j*7-i*5+rand(),5+rand()*2,false,tint(0x697f39,.86+.28*rand()));
}
