import {casement,thresholdTrim,villageRoof} from './exteriorDetail.js';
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
  // Keep the finish independent of the planting and window-light seeds.
  const wear=randomStream(Math.round(x*7597+z*193));
  const base=level=>Math.min(127,Math.max(0,Math.round((level+12)*2)));
  surface(51);
  block(0,low,0,w+.14,-low,d+.14,tint(stone,.84+.19*rand()));
  if(shed) surface(52);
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
  const door=shed?2.91:1.21;
  thresholdTrim((u,h,t)=>p(u,h,d/2+t),door,2.06,.093,wood,shed);
  flat(0,0,door+.29,2.21,.027,shed?wood:lime);
  flat(0,0,door,2.06,.05,0x503827);
  const n=shed?11:5;
  const plank=wear()<.31?0x72604c:0x885f3e;
  for(let i=0;i<n;i++) {
    const u=door*(i/n-.5)+.009,v=u+door/n-.018;
    const timber=tint(plank,.82+.28*rand()),foot=tint(timber,.61+.18*wear());
    const a=p(u,.02,d/2+.064),b=p(v,.02,d/2+.064),c=p(v,2,d/2+.064),e=p(u,2,d/2+.064);
    tri(a,b,c,foot,foot,timber);
    tri(a,c,e,foot,timber,timber);
  }
  for(const b of [.18,1.79]) flat(0,b,door,.105,.073,wood);
  ledge(0,2.24,door+.51,shed?wood:lime);
  surface(0);
  const latch=shed?0:.43;
  flat(latch,.91,.064,.28,.092,0x332d25);
  flat(latch-.076,1.023,.24,.041,.106,0x463d32);
  surface(52);
  if(shed) {
    flat(0,.026,.038,2,.086,0x382922);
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
        surface(50,base(y));
        flat(s*(w/2-.157),0,.312,h-.15,.012,tint(wall,.87),side);
        surface(52);
        const count=side>0&&w>12.5?2:1;
        for(let i=0;i<count;i++) {
          const u=s*w*(count===1?.27:i?.373:.186);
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
  const climb=y-floor(0,d/2+.4),steps=Math.max(1,Math.ceil(climb/.23));
  if(shed) {
    surface(0);
    // A ramp of beaten earth lets the carts reach the double doors.
    const start=d/2+.07,end=start+Math.max(1,climb*4);
    const lip=s=>p(s*1.6,.01,start),foot=s=>p(s*1.85,floor(s*1.85,end)-y-.04,end);
    quad(lip(-1),lip(1),foot(1),foot(-1),0xb09873);
    for(const s of [-1,1])
      quad(lip(s),foot(s),p(s*1.85,low,end),p(s*1.6,low,start),0x907854);
  } else {
    surface(51);
    for(let i=0;i<steps;i++)
      block(0,low,d/2+.19+i*.33,door+.49,-low-climb*i/steps,.36,tint(stone,1+.04*i));
    surface(52);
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
        surface(56,roomAt(p(s,.78,0),.39));
        face(v,.82,.92,1.14,.055,0x465657);
        surface(52);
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
  const roof=shingle?0x705946:tint(0xa68a5f,.79+.35*rand());
  const a=w/2+.63,b=d/2+.63,ridge=a-b*.76,rise=d*(shingle?.42:.52);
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
    tri(rim(s,-1),rim(s,1),top(s),tint(roof,.89));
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
    const u=ridge*(rand()<.5?-.64:.64),brick=rand()<.52;
    if(brick) surface(55);
    else surface(50,base(y+rise+h-.81));
    block(u,h+rise-.81,-.32,.58,1.54,.62,brick?0xae7051:0xd5c5a7);
    surface(55);
    block(u,h+rise+.72,-.32,.74,.15,.75,0x89593f);
    surface(0);
    const mouth=(i,j)=>p(u+i*.215,h+rise+.874,-.32+j*.222);
    quad(mouth(-1,-1),mouth(-1,1),mouth(1,1),mouth(1,-1),0x372c25);
  }
  surface(0);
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
