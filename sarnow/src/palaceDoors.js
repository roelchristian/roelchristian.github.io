import {box,ring,surface,localMesh} from './mesh.js';
import {openings} from './palacePlan.js';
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
  'NE','NW','NE','NW','NW',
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

export function doorAngle(door,x,z,still=false) {
  if(still) return Math.PI/2;
  const de=-11-z-door.e,ds=x-door.s;
  const across=Math.max(0,Math.abs(door.east?de:ds)-door.w/2);
  const along=(door.east?ds:de)-door.offset;
  // Start earlier on the swing side so even a runner clears the edge.
  const reach=along*door.swing>0?door.span:0;
  const dist=Math.hypot(Math.max(0,Math.abs(along)-reach),across*2.1);
  const start=door.hinges.length===2?3.45:2.65;
  const u=Math.max(0,Math.min(1,(start-dist)/(start-.7)));
  return Math.PI/2*u*u*(3-2*u);
}

export function palaceDoors(upload,draw) {
  const models=new Map(), matrix=new Float32Array(16);
  matrix[5]=matrix[15]=1;
  const leaves=[...doors,...upperDoors].map(door=>{
    const h=doorHeight(door.w,door.upper), key=h+(door.oak?' oak':' ivory');
    if(!models.has(key)) {
      const mesh=localMesh(()=>leaf(h,door.oak));
      upload(mesh);
      models.set(key,mesh);
    }
    const floor=22+(door.upper?storey:0);
    // Entire sweep of both leaves and projecting handles, in world metres.
    const dx=(door.east?Math.abs(door.offset)+door.span:door.w/2)+.22;
    const dz=(door.east?door.w/2:Math.abs(door.offset)+door.span)+.22;
    const bounds={l:door.s-dx,r:door.s+dx,b:floor,t:floor+h,n:-11-door.e-dz,f:-11-door.e+dz};
    return [door,models.get(key),bounds];
  });
  return (x,z,still,rise=0,visible)=>{
    // The book gallery is the only room with door leaves on both levels.
    const library=x< -9 && x> -22 && z> -11;
    for(const [door,model,bounds] of leaves) {
      if(visible && !visible(bounds)) continue;
      if(door.upper && rise===0 && !(library && door.s===-15.53)) continue;
      if(!door.upper && rise===storey && !(library && door.e<0 && door.s>=-20.8 && door.s<=-10)) continue;
      matrix[13]=door.upper?22+storey:22;
      const {e,s,east,w,offset,span,swing,hinges}=door;
      const angle=doorAngle(door,x,z,still);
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
  };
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
