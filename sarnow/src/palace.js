import {palaceLight} from './illumination.js';
import {buildEsplanade} from './esplanade.js';
import {cornice,register} from './exteriorDetail.js';
import {clearOpenings,recordProjection} from './palaceWeather.js';
import {palette as C} from './palacePalette.js';
import {decorateBays,bayCraft,limewash} from './palaceBays.js';
import {buildCourtyards} from './palaceCourts.js';
import {buildRoofs} from './palaceRoofs.js';
import {buildFronts} from './palaceFronts.js';
import {portals as thresholds,palaceFloor as Y,westSteps,westTop,westGoing,riser} from './palaceThresholds.js';
import {box,ring,quad,tri,surface,tint} from './mesh.js';

// Retain the garden chapel’s joinery and palette.
const ivory=0xffedc9, stone=0xcaba9e;
const recess=0x584b3e, glass=0x344957, oak=0x69432b, brass=0xd5ab60;

// A façade has its own horizontal coordinate and an outward normal.
// Each bay uses the same joinery on the court, returns and garden front.
export function face(x,z,angle,base=Y) {
  const c=Math.cos(angle), s=Math.sin(angle);
  const p=(u,v,t)=>[x+u*c-t*s,base+v,z+u*s+t*c];
  const block=(u,v,t,w,h,d,col)=>box(...p(u,v,t),w,h,d,col,angle);
  const panel=(u,v,t,w,h,col)=>quad(p(u-w/2,v,t),p(u+w/2,v,t),
    p(u+w/2,v+h,t),p(u-w/2,v+h,t),col);
  function fan(u,y,t,r,h,col,spokes=false) {
    const end=(a,scale=1)=>p(u+Math.cos(a)*r*scale,y+Math.sin(a)*h*scale,t);
    for(let i=0;i<12;i++) {
      const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
      tri(p(u,y,t),end(a),end(b),col);
      if(spokes && i%2===0) tri(p(u,y,t+.014),end(a+.036),end(a-.036),ivory);
    }
  }
  function window(u,v,h,w,arch,door=false,ornate=false) {
    const r=w/2, rise=arch?w*.33:0;
    const y=v+h-rise;
    block(u,v-.09,.075,w+.47,h-rise+.15,.18,stone);
    panel(u,v,.174,w+.18,h-rise+.04,recess);
    if(arch) {
      fan(u,y,.11,r+.24,rise+.25,ivory);
      fan(u,y,.17,r+.09,rise+.09,recess);
      fan(u,y,.185,r,rise,glass,true);
      block(u,v+h+.025,.20,.23,.29,.18,ivory);
    }
    surface(door?0:2);
    panel(u,v,.19,w,h-rise,door?oak:glass);
    surface(0);
    if(!door) {
      for(const f of [-.25,.25]) panel(u+f*w,v,.205,.032,h-rise,ivory);
      for(let i=1;i<4;i++) panel(u,v+(h-rise)*i/4,.203,w,.045,ivory);
    }else{
      for(const a of [-1,1]) {
        for(const b of [.21,1.03]) {
          panel(u+a*r/2,v+b,.215,r-.22,b<1?.64:1.19,stone);
          panel(u+a*r/2,v+b+.051,.22,r-.32,b<1?.54:1.09,oak);
        }
        block(u+a*.15,v+1.1,.28,.095,.22,.15,brass);
      }
    }
    panel(u,v,.23,.066,h-rise,door?recess:ivory);
    panel(u,y-.04,.22,w,.09,ivory);
    for(const sign of [-1,1]) block(u+sign*(r+.121),v,.17,.14,y-v,.17,ivory);
    block(u,v-.14,.19,w+.54,.15,.44,stone);
    if(!arch) {
      block(u,y+.01,.18,w+.52,.145,.35,ivory);
      if(ornate) tri(p(u-r-.26,y+.16,.29),p(u+r+.26,y+.16,.29),p(u,y+.49,.29),ivory);
    }
  }
  return {p,block,panel,window};
}
// The three ranges meet at the same cornice line. Keep the wall planes
// distinct from the projecting courses so the junctions read in profile.
const courses=[
    [5.34,.07,.09,C.stone],[5.41,.085,.17,C.ivory],[5.495,.115,.13,C.stone],
    [5.61,.105,.225,C.ivory],[5.715,.035,.25,C.plinth],
    [11.05,.08,.17,C.ivory],[11.13,.115,.23,C.stone],
    [11.245,.22,.17,C.plinth],[11.465,.085,.36,C.stone],
    [11.55,.12,.435,C.ivory],[11.67,.06,.46,C.plinth],[11.73,.07,.51,C.ivory]
];
function courtCourses({block,p},width) {
  surface(16);
  for(const [v,h,t,col] of courses)block(0,v,t/2,width,h,t,col);
  cornice(p,width,Math.round(width/.475));
}
function range(x,z,w,d) {
  // Only the projecting courses span the bays. The infill follows the windows.
  surface(16);
  for(const [v,h,t,col] of courses) {
    // The string courses return on the façades. A solid slab here would
    // seal the stair wells and run through the upper gallery.
    for(const i of [-1,1]) {
      const edge=z+i*(d+t)/2;
      if(w===104) {
        const inner=i===1?17:13,outer=i===1?48:52;
        for(const j of [-1,1]) box((outer+inner)/2*j,Y+v,edge,outer-inner,h,t,col);
      } else {
        const span=w===26 && i===1?34:w;
        box(x,Y+v,edge,span+2*t,h,t,col);
        const end=x+i*(w+t)/2;
        if(w===14 && x*i>0) {
          // Stop the string course where the new landing bridges the wall.
          if(v<6) {
            const door=-11-11.65;
            for(const [a,b] of [[z-d/2,door-.82],[door+.82,z+d/2]])
              box(end,Y+v,(a+b)/2,t,h,b-a,col);
          } else box(end,Y+v,z,t,h,d,col);
        }
        else {
          const back=z-d/2,front=z+d/2;
          box(end,Y+v,(back-42)/2,t,h,-42-back,col);
          box(w===26?i*(17+t/2):Math.sign(x)*(48-t/2),Y+v,front/2,t,h,front,col);
        }
      }
    }
  }
}

// Keep a clear threshold for each door, including the covered kitchen way.
function footing({block},width,openings) {
  let start=-width/2;
  for(const [end,next] of [...openings,[width/2]]) {
    const mid=(start+end)/2;
    surface(13);
    block(mid,-.07,.05,end-start,1.23,.14,C.plinth);
    surface(16);
    for(const [v,h,t,col] of [[0,.115,.18,0x958671],[1.16,.065,.16,C.stone],
      [1.225,.075,.205,C.ivory],[1.30,.04,.17,C.stone]])
      block(mid,v,t/2,end-start,h,t,col);
    start=next;
  }
}

function downpipe({p,block},u) {
  recordProjection(p,u,.074,1.19,11.54);
  const metal=0x655f52;
  ring(...p(u,.14,.33),.074,11.16,.074,metal,6,1,false);
  for(const [v,h,r] of [[.16,1.03,.095],[1.19,.098,.114],[11.3,.24,.19],[11.54,.22,.205]])
    ring(...p(u,v,.33),r,h,r,metal,6,1,false);
  for(const v of [1.48,4.28,7.25,10.34]) register(p(u,v,.33),.4,()=>{
    surface(16);
    ring(...p(u,v,.33),.09,.05,.09,C.iron,9);
    block(u,v,.16,.043,.05,.32,C.iron);
  });
}

// Sills, jambs and fixed transoms of the four service entrances.
function serviceDoor({block,panel,p},u,w) {
  surface(16);
  block(u,-.044,.2,w+.57,.083,.45,C.stone);
  for(const sign of [-1,1]) {
    block(u+sign*(w/2+.099),.03,.13,.198,3.41,.29,C.stone);
    block(u+sign*(w/2+.049),.03,.2,.125,3.41,.26,C.ivory);
    surface(17);
    block(u+sign*(w/2-.018),.035,.11,.05,2.814,.136,C.oak);
    surface(16);
  }
  block(u,2.84,.11,w,.092,.183,C.oak);
  const [x,,z]=p(u,2.932,0);
  surface(15,palaceLight(x,z,false));
  panel(u,2.932,.112,w,.508,C.glass);
  surface(16);
  for(let j=-2;j<=2;j++) panel(u+j*w/5,2.932,.14,.039,.508,C.frame);
  block(u,3.44,.175,w+.62,.17,.42,C.stone);
}

function elevation(f,width,count,part='',pipes=[]) {
  // Express the same door planes used by the walker in façade coordinates.
  const [x,,z]=f.p(0,0,0),[a,,b]=f.p(1,0,0);
  const entries=[];
  for(const door of thresholds) {
    if(door.dx!==Math.round(z-b) || door.dz!==Math.round(a-x)) continue;
    if(Math.abs((door.x-x)*door.dx+(door.z-z)*door.dz)>.01) continue;
    const u=(door.x-x)*door.dz-(door.z-z)*door.dx;
    if(Math.abs(u)<width/2) entries.push({...door,u});
  }
  if(part==='gallery' && z< -30) entries.push({u:Math.sign(x)*1.5,width:3.5,arch:true});
  entries.sort((a,b)=>a.u-b.u);
  footing(f,width,entries.map(({court,terrace,u,width})=>{
    const pad=court?1.94:width/2+(terrace?.26:.204);
    return [u-pad,u+pad];
  }));
  // Dentils sit below the projecting lip of the main cornice.
  const n=Math.round(width/.475);
  cornice(f.p,width,n);
  // The dentils travel with their matching close-range mouldings.
  for(const u of pipes) downpipe(f,u);
  for(const d of entries) if(!d.court && !d.terrace && !d.arch) serviceDoor(f,d.u,d.width);
  decorateBays(f,width,count,part,entries);
}

export function buildPalace() {
  clearOpenings();
  range(0,-21,104,42);
  range(0,-21,26,47);
  const east=face(0,-44.5,Math.PI),west=face(0,2.5,0);
  for(const sign of [-1,1]) {
    const x=sign*59, south=sign>0;
    range(x,-37.5,14,79);
    elevation(face(sign*66,-37.5,-sign*Math.PI/2),79,19,south?'south':'north',
      [-34,-21.655,-9.345,7.08,18.4,31.5].map(u=>sign*u));
    elevation(face(sign*52,-59.5,sign*Math.PI/2),35,10,south?'southReturn':'northReturn',[-16.65,16.65]);
    surface(12);
    // Carry the French doors forward on a short oriel. The return
    // beneath it stays on the wing line, clear of the retained French door.
    const cheek=face(sign*52,1,sign*Math.PI/2),upperCheek=face(sign*48,1,sign*Math.PI/2);
    limewash(cheek.p,-1,1,0,5.38,C.ground,2);
    limewash(upperCheek.p,-1,1,5.38,6.34,C.plaster,2);
    footing(cheek,2,[]);
    cornice(upperCheek.p,2,4);
    const corner=face(sign*50,2,0);
    decorateBays(corner,4,1,'oriel');
    surface(16);
    box(sign*50,Y+5.08,1,4,.30,2,C.stone);
    box(sign*50,Y+5.23,2.07,4,.15,.25,C.ivory);
    box(sign*50,Y+11.64,1,4,.16,2,C.stone);
    box(sign*50,Y+11.48,2.14,4,.26,.32,C.ivory);
    for(const front of [-1,1]) {
      const a=front===1?0:Math.PI;
      elevation(face(x,-37.5+front*39.5,a),14,3,south&&front===-1?'southEnd':'end');
      const inner=front>0?17:13,span=52-inner;
      elevation(face(sign*(52+inner)/2,front>0?0:-42,a),span,front>0?9:10,'gallery',
        [.56-span/2,span/2-.56].map(u=>front>0 && u*sign>0?u-sign*4:u));
      // Short returns of the two central projections.
      surface(12);
      const flank=face(sign*inner,-21+front*22.25,-sign*Math.PI/2);
      for(const [y,h,c] of [[0,5.38,C.ground],[5.38,6.34,C.plaster]])
        limewash(flank.p,-1.25,1.25,y,h,c,2.5);
      footing(flank,2.5,[]);
      cornice(flank.p,2.5,5);
      bayCraft(flank,false,true).pilaster(0);
    }
  }
  // Exposed foundation beneath the older plinth on the lowered court.
  surface(13);
  east.block(0,-.39,.045,26,.32,.14,C.plinth);
  for(const side of [-1,1]) {
    face(side*13,-43.25,-side*Math.PI/2).block(0,-.39,.045,2.5,.32,.14,C.plinth);
    // Return the foundation at both jambs of the sloping court passage.
    for(const [a,b] of [[13,29.25],[32.75,52]])
      face(side*(a+b)/2,-42,Math.PI).block(0,-.39,.045,b-a,.32,.14,C.plinth);
  }
  elevation(east,26,7,'east');
  elevation(west,34,9,'west');
  // Line the deeper reveals, keeping the pantry axis straight through
  // the first bay at the south end. No rooms are fitted in the extensions.
  for(const [x,z,length,w] of [[-64,-22.3,4,1.42],[64,-36.5,4,1.7]]) {
    box(x,Y-.13,z,length,.13,w,C.stone);
    box(x,Y+3.44,z,length,.14,w,C.plaster);
    for(const side of [-1,1])box(x,Y,z+side*(w/2+.065),length,3.44,.13,C.ground);
  }
  box(55.14,Y-.13,-68.5,1.46,.13,17,C.stone);
  box(55.14,Y+3.44,-68.5,1.46,.14,17,C.plaster);
  for(const side of [-1,1])box(55.14+side*.795,Y,-68.5,.13,3.44,17,C.ground);
  buildRoofs(face);
  buildCourtyards(face,courtCourses);
  surface(16);
  buildFronts(east,west);
  terrace();
  surface(0);
}

function terrace() {
  buildEsplanade();
  surface(16);
  // Plate XXIX. Bond alternate courses with half stones at the cheeks.
  // The continuous core shows through the narrow joints as bedding mortar.
  const width=12.9,unit=width/8;
  for(let i=0;i<westSteps;i++){
    const y=Y-(i+1)*riser,back=westTop+i*westGoing,front=back+westGoing;
    box(0,20.46,back+westGoing/2,width,y-20.466,westGoing,C.plinth);
    for(let j=0;j<8+i%2;j++){
      const cut=k=>unit*Math.max(-4,Math.min(4,k-4-.5*(i%2)));
      const x=cut(j)+.003,u=cut(j+1)-.003;
      const col=tint(C.ivory,.934+.009*((i*5+j*3)%8));
      // A rubbed arris, rounded lip and shadowed undercut over the riser.
      const profile=[[back,0],[front+.024,0],[front+.036,-.005],
        [front+.0415,-.016],[front+.0415,-.042],[front+.033,-.055],
        [front+.006,-.055],[front+.006,-riser]];
      const at=(a,k)=>[a,y+profile[k][1],profile[k][0]];
      const colours=[col,tint(col,1.025),col,tint(col,.96),C.stone,C.plinth,tint(C.stone,.96)];
      for(let k=0;k<colours.length;k++)
        quad(at(x,k),at(x,k+1),at(u,k+1),at(u,k),colours[k]);
      for(const a of [x,u]){
        const base=[a,y-.04,front];
        for(let k=0;k<6;k++)tri(base,at(a,k),at(a,k+1),C.stone);
        tri(base,[a,y-.04,back],at(a,0),C.stone);
      }
    }
  }
}
