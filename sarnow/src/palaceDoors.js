import {palaceFloor} from './palaceThresholds.js';
import {box,ring,surface,localMesh} from './mesh.js';
import {groundPlan,openings} from './palacePlan.js';
import {firstPlan} from './palaceFirst.js';
import {storey} from './palaceStairs.js';
import {doorHeight} from './palaceRooms.js';

// Plate XXXI, in partition order. First letter is the room the leaf
// opens into, second the jamb carrying the hinges. A single letter
// denotes a pair. The three broad arches and stair passage stay open.
const schedule=[
  'N','-','-','S','W','-','EN','-','EN','S','S','N','S','EN',
  'SW','N','NW','ES','EN','WN','ES','ES','WN','NW',
  'SW','S','SW','SW','SW','SW','SW','EN',
  'NW','NW','NW','NE','N','NW','WN','ES','EN','EN','WN','ES',
  'WN','WN','WN','EN','EN','S','NE','N','SW','SW','EN','WN','SW',
  'W','WN','NW','NW','WN','NW','NW','SE','SW','S','SW','NW',
  'NW','NW','NW','NW','EN','ES','WN','SW'
];
// Plate XXXII, from the anteroom southwards. Leave the bell recess
// open. The private flight has its hinges on the dressing-room side.
const southSchedule=[
  'S','S','WS','-','WN','EN','ES','S','S','SW','SE','SW','N',
  'SW','SE','ES','EN','ES','WS','WS','NW','SW','EN','NW','SE',
  'SE','SE','SE','S','SE','NW','NW','NW','SW','NW','SW','EN','NW'
];
// Plate XXXII. Keep the state stair open to its landing. The small
// doors between the suites open away from the narrow passage.
const northSchedule=[
  'E','N','NE','EN','WS','WN','WN','EN',
  'S','SE','SE','SW','SE','SW','SE','SW',
  'NE','N','NE','NW','NW',
  'WS','WN','WN','WS','WN','SW','ES','EN','SW'
];
function fitDoors(gaps,codes,upper) {
  return gaps.flatMap(([e,s,axis,w,d],i)=>{
    const code=codes[i];
    if(code==='-') return [];
    const paired=code.length===1, east=axis==='E';
    const swing='ES'.includes(code[0])?1:-1;
    const span=paired?w/2:w;
    const oak=w<1.64 && (s< -10 || s>27);
    return [{e,s,east,w,span,oak,upper,swing,offset:(d/2-.055)*swing,
      hinges:paired?[-1,1]:['ES'.includes(code[1])?1:-1]}];
  });
}
export const doors=fitDoors(openings,schedule,false);
export const southDoors=fitDoors(firstPlan.openings.filter(([,s])=>s>=10),southSchedule,true);

// The south pair belongs to the Countess’s drawing room above.
// The former north doors are now blind panels on the saloon wall.
export const saloonDoors=fitDoors(firstPlan.openings.filter(([e,s])=>
  s===0 && e===-1.25),['W'],true);
export const northDoors=fitDoors(firstPlan.openings.filter(([,s])=>s< -10),northSchedule,true);
export const upperDoors=[...southDoors,...saloonDoors,...northDoors];

// One metre wide reference leaf. Slender gilded fillets on painted
// joinery, darker oak and simple fielded panels in the service ranges.
function leaf(h,oak) {
  const frame=oak?0x835337:0xeee1c6, field=oak?0x87583d:0xe6d6b6;
  const shade=oak?0x492b20:0xaf9470, bead=oak?0xb88451:0xc49a50;
  surface(oak?61:0,3);
  box(.5,.023,0,.99,h-.033,.063,frame);
  for(const sign of [-1,1]) {
    const block=(x,y,z,w,r,t,c)=>box(x,y,sign*z,w,r,t,c);
    for(const [base,top] of [[.18,.91],[1.12,h-.62],[h-.51,h-.14]]) {
      const height=top-base;
      block(.5,base,.032,.774,height,.012,shade);
      block(.5,base+.026,.039,.715,height-.052,.015,bead);
      block(.5,base+.046,.048,.681,height-.092,.013,frame);
      block(.5,base+.067,.056,.638,height-.134,.012,field);
    }
    surface(0,3);
    block(.921,.884,.039,.069,.267,.028,0x90632e);
    block(.921,.9,.055,.048,.235,.009,0xe1b356);
    block(.921,.937,.062,.012,.037,.008,0x422a1c);
    block(.921,1.051,.092,.046,.049,.079,0xa17232);
    block(.854,1.056,.136,.169,.035,.038,0xe6b758);
    block(.774,1.051,.136,.035,.046,.045,0x8d622c);
    surface(oak?61:0,3);
  }
  for(const y of [.26,h*.5,h-.42]) ring(0,y,0,.023,.165,.023,0xae7a35,8);
}

const rightAngle=Math.PI/2;
function ease(u) {
  u=Math.max(0,Math.min(1,u));
  return u*u*(3-2*u);
}
export function doorAngle(door,x,z,still=false) {
  if(still) return rightAngle;
  const de=-11-z-door.e,ds=x-door.s;
  const across=Math.max(0,Math.abs(door.east?de:ds)-door.w/2);
  const along=(door.east?ds:de)-door.offset;
  // Leave enough room on the swing side for the entire panel to turn.
  const reach=along*door.swing>0?door.span:0;
  const dist=Math.hypot(Math.max(0,Math.abs(along)-reach),across*3);
  const start=door.hinges.length===2?2.1:1.65;
  return rightAngle*ease((start-dist)/(start-.42));
}

const allDoors=[...doors,...upperDoors];
// A short approach may still be on the other side of a partition in
// the private rooms. Test the segment to the opening in plan coordinates.
function clearApproach(door,de,ds) {
  const plan=door.upper?firstPlan:groundPlan;
  for(const [l,n,r,f] of plan.walls) {
    const a=(l-door.e)/(de||1e-9),b=(r-door.e)/(de||1e-9);
    const c=(n-door.s)/(ds||1e-9),d=(f-door.s)/(ds||1e-9);
    if(Math.max(0,Math.min(a,b),Math.min(c,d))<Math.min(1,Math.max(a,b),Math.max(c,d))) return false;
  }
  return true;
}

// Measure the walker's actual path, independent of head turns and frame
// rate. Hold an opened leaf through small reversals, then close it over
// the next two metres. No clock or extra frames are needed at rest.
export function doorMotion() {
  const angles=new Map();
  let prevX,prevZ,prevRise;
  return (x,z,rise=0,still=false,inside=true)=>{
    const dx=x-prevX,dz=z-prevZ;
    const step=Math.hypot(dx,dz);
    const reset=!inside || still || !Number.isFinite(step) || step>2 || Math.abs(rise-prevRise)>.8;
    prevX=x;prevZ=z;prevRise=rise;
    if(reset) angles.clear();
    if(!inside || still || (!reset && !step)) return angles;
    let next,nextAngle,nearest=Infinity;
    for(const door of allDoors) {
      if(Math.abs(rise-(door.upper?storey:0))>.65) {angles.delete(door);continue;}
      const de=-11-z-door.e,ds=x-door.s;
      const across=door.east?de:ds,along=(door.east?ds:de)-door.offset;
      const gap=Math.max(0,Math.abs(across)-door.w/2);
      const distance=Math.hypot(gap,along);
      if(angles.has(door)) {
        const hold=door.span+2.35;
        if(distance>=hold+2) angles.delete(door);
        else if(distance>hold) angles.set(door,Math.min(angles.get(door),rightAngle*ease((hold+2-distance)/2)));
      }
      if(gap>.7 || distance>door.span+2.1) continue;
      // Keep the throat clear even when sidestepping or arriving by map.
      if(gap===0 && (Math.abs(along)<.19 || Math.abs(along+door.offset)<.19)) {angles.set(door,rightAngle);continue;}
      const normal=door.east?dx:-dz,side=door.east?-dz:dx;
      if(reset || Math.abs(normal)<.48*step || normal*along>=0) continue;
      if(Math.abs(across-along*side/normal)>door.w/2+.12) continue;
      if(distance>=nearest) continue;
      const angle=doorAngle(door,x,z);
      if(angle>0 && clearApproach(door,de,ds)) {
        nearest=distance;next=door;nextAngle=angle;
      }
    }
    if(next && nextAngle>(angles.get(next)||0)) angles.set(next,nextAngle);
    return angles;
  };
}

export function palaceDoors(upload,draw) {
  const models=new Map(), matrix=new Float32Array(16);
  matrix[5]=matrix[15]=1;
  const motion=doorMotion();
  const leaves=allDoors.map(door=>{
    const h=doorHeight(door.w,door.upper), key=h+(door.oak?' oak':' ivory');
    if(!models.has(key)) {
      const mesh=localMesh(()=>leaf(h,door.oak));
      upload(mesh);
      models.set(key,mesh);
    }
    const floor=palaceFloor+(door.upper?storey:0);
    // Entire sweep of both leaves and projecting handles, in world metres.
    const dx=(door.east?Math.abs(door.offset)+door.span:door.w/2)+.22;
    const dz=(door.east?door.w/2:Math.abs(door.offset)+door.span)+.22;
    const bounds={l:door.s-dx,r:door.s+dx,b:floor,t:floor+h,n:-11-door.e-dz,f:-11-door.e+dz};
    return [door,models.get(key),bounds];
  });
  function drawDoors(x,z,still,rise=0,visible,inside=true) {
    const angles=motion(x,z,rise,still,inside);
    // The book gallery is the only room with door leaves on both levels.
    const library=x< -9 && x> -22 && z> -11;
    for(const [door,model,bounds] of leaves) {
      if(visible && !visible(bounds)) continue;
      if(door.upper && rise===0 && !(library && door.s===-15.53)) continue;
      if(!door.upper && rise===storey && !(library && door.e<0 && door.s>=-20.8 && door.s<=-10)) continue;
      matrix[13]=bounds.b;
      const {e,s,east,w,offset,span,swing,hinges}=door;
      const angle=still?rightAngle:angles.get(door)||0;
      for(const side of hinges) {
        const a=-side*Math.cos(angle),b=swing*Math.sin(angle);
        const dx=east?b:a,dz=east?-a:-b;
        matrix[8]=-dz; matrix[10]=dx;
        matrix[12]=s+(east?offset:side*(w/2-.032));
        matrix[14]=-11-e-(east?side*(w/2-.032):offset);
        const length=span-(hinges.length===2?.032:.064);
        matrix[0]=length*dx; matrix[2]=length*dz;
        draw(model,matrix);
      }
    }
  }
  drawDoors.reset=()=>motion(0,0,0,false,false);
  return drawDoors;
}

// Within reach of a leaf it has already turned through ninety degrees.
// Keep the folded panel solid even when approaching it from the side.
export function clearDoorLeaves(x,z,upper=false) {
  for(const {e,s,east,w,span,offset,swing,hinges} of (upper?upperDoors:doors)) {
    const de=-11-z-e,ds=x-s;
    if(Math.abs(de)>2 || Math.abs(ds)>2) continue;
    const along=((east?ds:de)-offset)*swing;
    if(along<-.2 || along>span+.2) continue;
    const across=east?de:ds;
    for(const side of hinges) {
      if(Math.hypot(across-side*(w/2-.032),Math.max(-along,0,along-span+.04))<.2) return false;
    }
  }
  return true;
}
