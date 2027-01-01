import {palaceFloor} from './palaceThresholds.js';
import {box,ring,quad,tri,TAU,surface,localMesh} from './mesh.js';
import {groundPlan,openings} from './palacePlan.js';
import {firstPlan} from './palaceFirst.js';
import {storey} from './palaceStairs.js';
import {doorHeight} from './palaceRooms.js';

// Plate XXXI, in partition order. First letter is the room the leaf
// opens into, second the jamb carrying the hinges. A single letter
// denotes a pair. The three broad arches and stair passage stay open.
const schedule=[
  'N','-','-','S','W','-','EN','-','EN','S','S','N','S','EN',
  // Divide the 1.46 m family archive opening so the open leaves clear the sorting press.
  'NW','N','NW','ES','EN','E','ES','ES','WN','NW',
  'SW','S','SW','SW','SW','SW','SW','EN',
  'NW','NW','NW','NE','N','NW','WN','ES','EN','EN','WN','WN',
  'WN','WN','WN','EN','EN','S','NE','N','SW','SW','EN','WN','SW',
  'W','WN','NW','NW','WN','NW','NW','S','SE','SW','S','SW','NW',
  'NW','NW','NW','NW','EN','ES','WN','SW'
];
// Plate XXXII, from the anteroom southwards. Leave the bell recess
// open. The private flight has its hinges on the dressing-room side.
const southSchedule=[
  'S','S','WS','-','WN','EN','ES','S','S','SW','SE','SW','N',
  'SW','SE','ES','EN','ES','WS','WS','NW','SW','EN','NW','SE',
  'SE','SE','SE','S','SE','NW','NW','NW','SW','NW','SW','EN','NW'
];
// Plate XXXII. Keep the state stair open to its landing. Key the north
// leaves by their actual opening, not partition order: altering the
// private suite must not change the hinges in Władysław's apartment.
const northSchedule={
  '1.33,-11.35':'E','0,-48':'N','5.97,-48':'NE','1.33,-24.15':'EN',
  '-1.25,-50.93':'W','-1.25,-26.5':'WN','-1.25,-22.52':'WN','-1.25,-15.53':'EN',
  '-2.28,-54.04':'SE','0,-54.04':'S','-9.36,-58':'N','6.44,-54.04':'SE',
  '11.65,-54.04':'SW','15.25,-54.04':'SE','24.48,-54.04':'SW',
  '28.19,-54.04':'SE','31.71,-54.04':'SW',
  '11.65,-56.18':'NE','16.31,-56.18':'NW','24.68,-56.18':'NW',
  '-1.25,-55.1':'EN','-4.05,-56.06':'SE','-7.32,-56.59':'WN','-2.5,-58':'NW','0.1,-57.1':'EN',
  '4.41,-49.08':'WN','11.65,-52.72':'SW','21.32,-59.05':'ES',
  '26.47,-58.16':'EN','23.66,-59.42':'SW'
};
function fitDoors(gaps,codes,upper) {
  return gaps.flatMap(([e,s,axis,w,d],i)=>{
    // The added apartments specify their own swing with the partition.
    const code=gaps[i][5]??codes[i];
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
const northGaps=firstPlan.openings.filter(([,s])=>s< -10);
export const northDoors=fitDoors(northGaps,northGaps.map(([e,s])=>northSchedule[e+','+s]??'-'),true);
export const upperDoors=[...southDoors,...saloonDoors,...northDoors];

// One metre reference leaf. Keep the profile, handle height and hinge
// centres identical in the two meshes used on either side of the room.
function leaf(h,oak,near) {
  const frame=oak?0x805035:0xeee1c6, field=oak?0x8c593a:0xe6d6b6;
  const shade=oak?0x492b20:0xaf9470, bead=oak?0xa87549:0xc49a50;
  const gold=0xc89a4e, bronze=0x86592b, bright=0xe2bb71, shadow=0x36251b;
  const wood=oak?17:0;
  surface(wood,3);
  box(.5,.023,0,.99,h-.033,.063,frame);
  // Half-depth rebates meet on opposite faces of a pair (the second
  // hinge reverses local Z). Leave the mortise clear for the lock plate.
  box(.997,.023,.012,.007,.871,.024,shade);
  box(.997,1.13,.012,.007,h-1.14,.024,shade);
  for(const sign of [-1,1]) {
    const p=(x,y,z)=>[x,y,sign*z];
    const block=(x,y,z,w,r,t,c)=>box(...p(x,y,z),w,r,t,c);
    surface(wood,3);
    for(const [base,top] of [[.18,.91],[1.12,h-.62],[h-.51,h-.14]]) {
      const profile=near?[[.111,.0317],[.119,.043,shade],[.128,.048,bead],
        [.136,.048,bead],[.142,.043,frame],[.147,.036,shade],
        [.158,.036,shade],[.163,.04,bead],[.172,.04,frame],[.19,.053,field]]
        :[[.111,.0317],[.13,.048,bead],[.15,.036,shade],[.19,.053,field]];
      let prev;
      for(const [x,z,c] of profile) {
        const b=base+x-.111,t=top-x+.111;
        const edge=[p(x,b,z),p(1-x,b,z),p(1-x,t,z),p(x,t,z)];
        if(prev) for(let j=0;j<4;j++) {
          const k=(j+1)%4;
          quad(prev[j],prev[k],edge[k],edge[j],c);
        }
        prev=edge;
      }
      quad(...prev,field);
    }
    for(const x of [.093,.907]) block(x,.056,.032,.003,h-.112,.002,shade);
    surface(69,3);
    if(!near) {
      block(.921,.884,.043,.068,.267,.023,bronze);
      block(.921,1.051,.091,.046,.049,.084,bronze);
      block(.854,1.056,.136,.169,.035,.038,gold);
      continue;
    }
    // A waisted escutcheon with a dark punched keyhole, slotted screws
    // and a turned spindle. The lever returns towards the lock rail.
    let last;
    for(const [y,w] of [[.877,.008],[.891,.023],[.909,.019],[.92,.032],[.98,.032],
      [1.01,.023],[1.037,.036],[1.105,.036],[1.121,.018],[1.14,.024],[1.158,.007]]) {
      const row=[p(.921-w,y,.032),p(.921-w+.005,y,.046),p(.921+w-.005,y,.046),p(.921+w,y,.032)];
      if(last) for(let j=0;j<3;j++) quad(last[j],last[j+1],row[j+1],row[j],[bronze,gold,bright][j]);
      last=row;
    }
    const circle=(y,z,r,j)=>p(.921+r*Math.cos(j*TAU/12),y+r*Math.sin(j*TAU/12),z);
    for(let j=0;j<12;j++) {
      for(const [y,r,c] of [[.964,.009,shadow],[.911,.005,bright],[1.124,.005,bright]])
        tri(circle(y,.047,r,j),circle(y,.047,r,j+1),p(.921,y,.048),c);
      for(const [a,b,r,t,c] of [[.046,.054,.033,.028,bronze],[.054,.06,.028,.028,bright],
        [.06,.067,.028,.018,gold],[.067,.125,.018,.015,bronze]])
        quad(circle(1.072,a,r,j),circle(1.072,a,r,j+1),circle(1.072,b,t,j+1),circle(1.072,b,t,j),c);
    }
    for(const y of [.911,1.124]) block(.921,y,.049,.008,.0016,.001,bronze);
    quad(p(.918,.958,.047),p(.924,.958,.047),p(.929,.936,.047),p(.913,.936,.047),shadow);
    last=null;
    for(const [x,y,z,r,c] of [[.94,1.072,.122,.005],[.927,1.072,.123,.02,bronze],
      [.909,1.072,.127,.02,gold],[.892,1.071,.134,.011,bronze],[.876,1.068,.137,.014,bright],
      [.812,1.061,.137,.018,gold],[.787,1.063,.135,.021,gold],[.778,1.064,.132,.016,bright],
      [.768,1.066,.126,.005,bronze]]) {
      const row=Array.from({length:8},(_,i)=>p(x,y+r*Math.cos(i*TAU/8),z+r*Math.sin(i*TAU/8)));
      if(last) for(let i=0;i<8;i++) {
        const j=(i+1)%8;
        quad(last[i],last[j],row[j],row[i],c);
      }
      last=row;
    }
  }
  surface(69,3);
  for(const y of [.26,h*.5,h-.42]) {
    ring(0,y,0,.023,.165,.023,bronze,8);
    if(near) for(const t of [-.008,.077,.158]) ring(0,y+t,0,.026,.012,.026,gold,8);
  }
  if(near) {
    box(.996,.894,0,.004,.236,.041,bronze);
    for(const y of [.946,1.054]) box(.999,y,0,.006,.033,.018,gold);
  }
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
      models.set(key,[false,true].map(near=>{
        const mesh=localMesh(()=>leaf(h,door.oak,near));
        upload(mesh);
        return mesh;
      }));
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
        draw(model[(x-s)**2+(z+11+e)**2<64?1:0],matrix);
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
