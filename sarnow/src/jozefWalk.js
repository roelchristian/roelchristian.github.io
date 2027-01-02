import {courtStep} from './courtPlan.js';
import {castleStep} from './castleTower.js';
import {trainFloor} from './stationPlan.js';
import {localMesh,quad,tri,tint,surface,unit,cross} from './mesh.js';
import {canStand,ground,clamp} from './estate.js';
import {eyeHeight} from './travel.js';
import {doors,upperDoors,galleryDoors} from './palaceDoors.js';
import {atticRise} from './backStairPlan.js';
import {storey} from './palaceStairs.js';
import {palaceStep,palacePassage} from './palaceAccess.js';
import {serviceStep} from './servicePlan.js';
import {seeStep} from './seeAccess.js';
import {inNave} from './churchPlan.js';
import {onDeck} from './belfry.js';
import {onLoft} from './familyChapel.js';
import {clearFloor} from './belvedere.js';

// A disposable probe may climb stairs, but must never change the player's
// room, cross to another rendering pass or move the minimap marker.
function clear(p,x,z) {
  if(p.courtRise) return courtStep(p,x,z)===true;
  if(p.inCastle) return castleStep(p,x,z)===true && p.inCastle;
  if(p.service) return serviceStep(p,x,z);
  if(p.belfry) return onDeck(x,z);
  if(p.loft) return onLoft(x,z);
  if(p.inSee) return seeStep(p,x,z);
  if(p.gallery) return clearFloor(x,z,true);
  if(p.inChurch) return inNave(x,z,p.parish);
  const inside=!!p.inPalace;
  if(palacePassage(p,x,z)!==null) return !!p.inPalace===inside;
  return inside?palaceStep(p,x,z):canStand(x,z);
}

export function walkingCamera() {
  let last,phase=0,amount=0,heading,reach,pace=0,turn=0,clock=0,carry=0;
  return (c,dt,enabled,still,winterCoat=false)=>{
    if(!enabled || c.mounted || c.boat || c.carriage || c.stair || c.scope) {
      last=null;
      return c;
    }
    if(!still) clock+=dt;
    const {x,y,z,yaw}=c,dx=x-last?.x,dz=z-last?.z;
    const distance=Math.hypot(dx,dz),reset=!last || distance>Math.max(1,dt*10);
    last={x,z};
    const moving=!reset && distance>.0001;
    const speed=moving?distance/Math.max(.001,dt):0;
    if(reset) {heading=yaw; carry=amount=phase=turn=0; pace=speed;}
    const target=moving?Math.atan2(dx,-dz):heading;
    const delta=Math.atan2(Math.sin(target-heading),Math.cos(target-heading));
    heading+=delta*(still?1:1-Math.exp(-dt*14));
    turn=still?0:turn+(clamp(delta,-.74,.74)-turn)*(1-Math.exp(-dt*10));
    if(Math.abs(turn)<.001) turn=0;
    // Blend into the first step, but retain the length of the last
    // stride during deceleration so that the trailing foot settles.
    if(moving) pace+= (speed-pace)*(amount===0?1:1-Math.exp(-dt*9));
    amount+=((moving?1:0)-amount)*(still?1:1-Math.exp(-dt*(moving?15:10)));
    if(amount<.002) amount=0;
    if(amount>.999) amount=1;
    // Let the shoulders take up the stride after the legs and settle more slowly.
    carry=still?amount:carry+(amount-carry)*(1-Math.exp(-dt*(moving?14:9)));
    if(Math.abs(carry-amount)<.001) carry=amount;
    if(moving) phase=(phase+distance*tau/strideLength(pace))%tau;
    const indoor=c.inCastle||c.inPalace||c.inChurch||c.inSee||c.service;
    const onGround=!(c.courtRise||indoor||c.gallery||c.belfry||c.loft);
    const floor=onGround?ground(x,z):y-eyeHeight(false);
    const s=Math.sin(yaw),b=Math.cos(yaw);
    const max=clamp(2.14/Math.tan((c.fov??57)*Math.PI/360),2.85,4.9);
    const pitch=clamp(c.pitch*.78-.27,-1.14,.64);
    const p={...c};
    let limit=max;
    // Navigation assumes that a leaf will open on approach. A camera
    // backing through the same opening has no such assurance.
    // Distant gallery leaves stay closed under reduced motion as well.
    if(c.inPalace && (!still || Math.abs(c.palaceRise-atticRise)<.65)) {
      const rise=c.palaceRise??0;
      const leaves=Math.abs(rise)<.65?doors:Math.abs(rise-storey)<.65?upperDoors:
        Math.abs(rise-atticRise)<.65?galleryDoors:[];
      for(const door of leaves) {
        const de=-11-z-door.e,ds=x-door.s;
        const along=(door.east?ds:de)-door.offset;
        const d=along/(door.east?s:b);
        if(!(d>0 && d<limit+.2)) continue;
        const across=door.east?de-b*d:ds-s*d;
        if(Math.abs(across)<door.w/2+.17) limit=Math.max(0,d-.21);
      }
    }
    for(let d=.12;d<limit+.16;d+=.16) {
      const px=x-s*d,pz=z+b*d;
      if(!clear(p,px,pz) || (!indoor && ground(px,pz)>floor+1.05-d*Math.tan(pitch))) {
        limit=Math.min(limit,Math.max(0,d-.20));
        break;
      }
      p.x=px;p.z=pz;
    }
    // Retract immediately, ease out once the obstacle is past.
    reach=reset||still||limit<reach?limit:reach+(limit-reach)*(1-Math.exp(-dt*9));
    if(limit-reach<.002) reach=limit;
    if(reach<.68) return c;
    const focus=y-eyeHeight(false)+.85+.68*(1-reach/max);
    const aboard=z<-12952&&trainFloor(x,z)!==null;
    const height=clamp(focus-reach*Math.tan(pitch),floor+.36,floor+(aboard?1.94:indoor||c.courtRise?2.06:5.8));
    return {...c,x:x-s*reach,z:z+b*reach,y:height,pitch:Math.atan2(focus-height,reach),
      walker:{winterCoat,x,z,floor,onGround,heading,phase,amount,carry,pace,turn,still,time:still?0:moving||carry?clock:Math.floor(clock*18)/18}};
  };
}

// Horizontal elliptical sections, listed from hem to collar. Local -Z
// faces forwards. Reuse the limb buffers on both sides of the body.
function cut(col,rows,n=12) {
  const loop=([y,w,d,z=0,x=0])=>Array.from({length:n},(_,i)=>{
    const a=i*2*Math.PI/n;
    return [x+w*Math.cos(a),y,z+d*Math.sin(a)];
  });
  let a=loop(rows[0]);
  for(let j=1;j<rows.length;j++) {
    const b=loop(rows[j]);
    for(let i=0;i<n;i++) {
      const k=(i+1)%n;
      // At an oval's poles each sector is a single triangle.
      if(rows[j][1]) tri(a[i],b[i],b[k],col);
      if(rows[j-1][1]) tri(a[i],b[k],a[k],col);
      if(j===1 && rows[0][1] && i>0 && i<n-1) tri(a[0],a[i],a[k],col);
      if(j===rows.length-1 && rows[j][1] && i>0 && i<n-1) tri(b[0],b[k],b[i],col);
    }
    a=b;
  }
}
function oval(c,x,y,z,w,h,d,n=8) {
  cut(c,[-1,-.68,0,.68,1].map(t=>{
    const k=Math.sqrt(1-t*t);
    return [y+h*t,w*k,d*k,z,x];
  }),n);
}
const wool=0x384b5a,edge=0x202c38,fold=0x243442,linen=0xfff5df,skin=0xefbb97,
  trousers=0x605e5d,leather=0x382822,gilt=0xbf9c64;

// Quadratic sweeps with a raised central ridge. Each lock has its own
// direction, root shadow and narrow highlight along the combed edge.
function sweep(col,a,b,c,width,depth,normal,steps=5) {
  let last;
  for(let i=0;i<=steps;i++) {
    const t=i/steps,r=1-t;
    const p=a.map((x,j)=>x*r*r+2*b[j]*t*r+c[j]*t*t);
    const tangent=unit(a.map((x,j)=>(b[j]-x)*r+(c[j]-b[j])*t));
    const side=unit(cross(tangent,normal)),out=cross(side,tangent);
    const k=(.55+.75*Math.sin(t*Math.PI))*(1-t*t);
    const row=[-1,-.22,.48,1].map(h=>p.map((v,j)=>
      v+k*(h*side[j]*width+(1-h*h)*out[j]*depth)));
    if(last) for(let h=0;h<3;h++) {
      const colour=tint(col,[.91,1.04,.97][h]*(.87+.13*Math.sin(2.6*t)));
      quad(last[h],last[h+1],row[h+1],row[h],colour);
    }
    last=row;
  }
}
const front=[0,0,-1],rear=[0,0,1];
function stud(col,x,y,z,r) {
  oval(col,x,y,z,r,r,r*.54,6);
}
// Give the cloth a cut of its own. Folds run obliquely into the armhole,
// gather above the small of the back and break over the instep.
function tailored(col,rows,n,shape) {
  let last;
  for(const [y,w,d,z=0] of rows){
    const line=[];
    for(let i=0;i<n;i++){
      const a=tau*i/n,x=Math.sin(a),b=Math.cos(a);
      const [tuck,light,fall=0]=shape(y,a,x,b);
      line.push({p:[x*(w+tuck),y+fall,z+b*(d+tuck)],c:tint(col,light)});
    }
    if(last) for(let i=0;i<n;i++){
      const k=(i+1)%n,A=last[i],B=last[k],C=line[k],D=line[i];
      tri(A.p,B.p,C.p,A.c,B.c,C.c);
      tri(A.p,C.p,D.p,A.c,C.c,D.c);
    }
    // The paired rings at knees and elbows are welded by the skinning
    // pass. Interior caps would give the join a flat, dark rim.
    if((y===rows[0][0] && y!==-.437 && y!==-.3) || (y===rows.at(-1)[0] && y!==0)) for(let i=1;i<n-1;i++){
      const q=[line[0].p,line[i].p,line[i+1].p];
      if(last) q.reverse();
      tri(...q,col);
    }
    last=line;
  }
}
function bodyCut(y,a,x,b) {
  const u=Math.abs(x),back=Math.max(0,b),v=y-1.08;
  const seam=bell(u-.42-.93*v,.045)*back;
  const arm=bell(u-.97,.225)*bell(y-1.338,.079);
  const tension=bell(u-.72,.25)*bell(v-.035,.094)*Math.sin(67*v-8*u);
  const line=bell(y-1.03,.009);
  const shoulder=bell(y-1.39,.068)*bell(u-.56,.32);
  const blade=bell(u-.52,.34)*bell(y-1.334,.105)*back;
  const hollow=bell(x,.16)*bell(y-1.29,.185)*back;
  const drape=bell(u-.27,.32)*bell(y-1.146,.093)*Math.sin(23*u-7*v)*back;
  return [.008*blade-.005*hollow+.003*drape+.005*tension-.002*seam-.006*arm+.004*shoulder,
    1+.057*blade-.094*hollow+.041*drape+.069*tension-.16*seam-.21*arm-.13*line+.056*shoulder-.09*bell(y-1.48,.05)];
}
function sleeve(y,a,x,b) {
  const crook=bell(y+.249,.043)*Math.sin(y*135+3*x+2*b);
  const shoulder=bell(y+.032,.1)*Math.sin(7*a+7*y);
  return [.004*crook+.0028*shoulder,1+.08*crook+.05*shoulder-.09*bell(y+.3,.03)];
}
function trouser(y,a,x,b) {
  const ankle=bell(y+.378,.043),knee=bell(y+.067,.046);
  const ripple=ankle*Math.sin(144*y+3*x+2*b)+knee*Math.sin(126*y+3*x-2*b);
  const crease=bell(x,.21)*Math.max(0,-b);
  return [.005*ripple+.003*crease,1+.092*ripple+.065*crease-.15*bell(y+.441,.016),
    .012*bell(y+.446,.017)*Math.max(0,-b)];
}
// Stacked heel, bevelled welt and separate cap over the vamp.
function boot(detail){
  const n=detail?22:10;
  cut(0x1e1715,[[-.085,.052,.050,.026],[-.079,.055,.052,.026],[-.058,.055,.052,.026]],n);
  cut(0x241c19,[[-.085,.059,.086,-.12],[-.072,.062,.089,-.119],[-.066,.063,.089,-.119]],n);
  cut(0x2a211e,[[-.073,.061,.14,-.064],[-.065,.064,.145,-.064],[-.061,.065,.145,-.064]],n);
  cut(0x69452f,[[-.062,.065,.145,-.064],[-.058,.064,.144,-.064]],n);
  cut(leather,[[-.059,.064,.144,-.064],[-.046,.063,.143,-.064],[-.032,.062,.139,-.061],
    [-.022,.058,.132,-.057],[-.011,.056,.107,-.034],[.006,.054,.082,-.013],
    [.024,.044,.054,.002],[.041,.039,.045,.002],[.059,.032,.039,.002]],n);
  sweep(0x201615,[-.06,-.04,-.127],[0,.007,-.133],[.06,-.04,-.127],.0024,.001,[0,1,-.4],15);
  if(detail) for(let i=0;i<4;i++){
    const y=.006+i*.008,z=-.098+i*.009;
    sweep(0x201913,[-.032,y-.006,z+.018],[0,y+.007,z-.012],[.032,y-.003,z+.018],.002,.002,[0,1,-1],6);
  }
}
// A wire bail in the closed fist. The globe centre is measured from the
// wrist, so the lighting and the metalwork use the same moving pivot.
export const globeY=-.294;
function handLamp(detail) {
  surface(1);
  cut(skin,[[-.094,.026,.041],[-.075,.034,.047],[-.033,.032,.041],[.012,.026,.029]],10);
  for(let i=0;i<4;i++) oval(skin,-.005,-.092,.031-i*.021,.028,.018,.011,6);
  oval(0xe7ac8b,-.028,-.064,-.021,.014,.028,.023,6);
  surface(0);
  const brass=0xc29349,black=0x493421,n=detail?16:8;
  const turn=(colour,rows)=>cut(colour,rows.map(([y,r])=>[y,r,r]),n);
  for(const sign of [-1,1]) {
    cut(brass,[[-.221,.004,.004,.065*sign],[-.144,.004,.004,.065*sign],
      [-.094,.004,.004,.052*sign],[-.083,.004,.004,.03*sign]],6);
  }
  turn(black,[[-.428,.066],[-.42,.077],[-.406,.077],[-.393,.064]]);
  turn(brass,[[-.403,.068],[-.393,.072],[-.372,.065],[-.364,.075],[-.357,.075]]);
  turn(brass,[[-.23,.077],[-.224,.079],[-.206,.048],[-.194,.045]]);
  turn(black,[[-.195,.044],[-.169,.041],[-.165,.052],[-.157,.031]]);
  for(let i=0;i<4;i++){
    const x=.069*Math.cos(i*Math.PI/2),z=.069*Math.sin(i*Math.PI/2);
    cut(black,[[-.36,.005,.005,z,x],[-.225,.005,.005,z,x]],6);
  }
  if(detail) {
    for(const y of [-.344,-.246]) turn(brass,[[y-.002,.069],[y+.002,.069]]);
    for(let i=0;i<12;i++) oval(gilt,.043*Math.cos(i*Math.PI/6),-.18,
      .043*Math.sin(i*Math.PI/6),.003,.009,.003,5);
  }
  surface(5);
  turn(0xffdb91,[[-.358,.05],[-.337,.064],[globeY,.066],[-.25,.063],[-.229,.049]]);
}
function hand(){
  surface(1);
  cut(skin,[[-.099,.017,.034,.002],[-.084,.023,.042],[-.062,.024,.044],
    [-.038,.025,.038],[-.017,.024,.032],[.012,.027,.031]],12);
  // The knuckles describe a shallow arc. The last two fingers naturally
  // curl further into the palm when the hand hangs at rest.
  for(let i=0;i<4;i++){
    const z=.03-.02*i,length=[.054,.068,.074,.066][i],r=[.0085,.0096,.0101,.0095][i];
    const k=.036-.006*i;
    cut(i===0?0xe7ac8b:skin,[[1,.42],[.97,.76],[.86,.88],[.68,.91],[.62,.98],[.39,.91],[.33,1.06],[0,1.12],[-.18,1.21]].map(([t,m])=>
      [-.086-length*t,r*m,r*m,z+.006*t,.006-k*t*t]),9);
    oval(0xf3bd9c,.015,-.084,z,.005,.01,.008);
  }
  cut(0xe6aa87,[[-.099,.006,.007,-.049,-.028],[-.094,.01,.011,-.05,-.026],
    [-.075,.013,.013,-.047,-.021],[-.052,.015,.016,-.035,-.013],[-.03,.013,.013,-.021,-.009]],10);
}
function coat(detail) {
  tailored(wool,[[.973,.173,.128,.003],[1.021,.169,.122],[1.03,.167,.12],[1.04,.16,.116],
    [1.067,.153,.111],[1.084,.15,.11],[1.11,.15,.111],[1.136,.154,.114],[1.16,.16,.117],
    [1.207,.173,.123,-.003],[1.258,.186,.13,-.006],[1.295,.196,.134,-.007],
    [1.334,.21,.135,-.005],[1.37,.219,.136,-.003],[1.407,.229,.126],
    [1.432,.226,.113],[1.452,.198,.105],[1.467,.168,.096],[1.492,.103,.081],[1.505,.086,.078]],detail?48:16,bodyCut);
  cut(linen,[[1.47,.083,.08],[1.55,.072,.074]]);
  cut(edge,[[1.439,.123,.111],[1.483,.102,.096],[1.517,.085,.092],[1.522,.084,.089]]);
  // The waistcoat and both revers roll over the same breast sections.
  // Each row records height, inner fold, outer edge and the two depths.
  const chest=[[1.045,.009,.012,.128,.126],[1.13,.024,.042,.134,.131],
    [1.215,.036,.071,.144,.14],[1.30,.047,.102,.153,.131],
    [1.358,.053,.126,.152,.123],[1.405,.056,.146,.145,.112],
    [1.425,.058,.108,.139,.121],[1.49,.064,.079,.108,.103]];
  cut(0x722e39,[[1.249,.002,.002,-.156],[1.27,.02,.008,-.155],[1.383,.029,.012,-.154],
    [1.449,.012,.011,-.144],[1.456,.021,.017,-.141],[1.482,.025,.019,-.126]],8);
  stud(gilt,0,1.406,-.164,.006);
  for(const s of [-1,1]) {
    const P=(x,y,z)=>[s*x,y,z];
    let prev;
    for(const [y,l,r,d,o] of chest){
      const row=[P(0,y,-d-.002),P(l,y,-d+.004),P(l*.72+r*.28,y,-d-.003),P(r,y,-o),P(r-.002,y,-o+.009),P(l*.59,y,-d-.002)];
      if(prev){
        quad(prev[0],prev[5],row[5],row[0],y>1.358?linen:0x876447);
        quad(prev[5],prev[1],row[1],row[5],y>1.358?0xe8ddc8:0x705237);
        quad(prev[3],prev[4],row[4],row[3],edge);
        quad(prev[1],prev[2],row[2],row[1],0x23323f);
        quad(prev[2],prev[3],row[3],row[2],0x2b3d4c);
      }
      prev=row;
    }
    tri(P(.061,1.505,-.081),P(.144,1.429,-.115),P(.058,1.405,-.149),0x243240);
    tri(P(.016,1.483,-.138),P(.061,1.504,-.103),P(.042,1.426,-.147),linen);
    sweep(0x516572,P(.142,1.4,-.116),P(.078,1.285,-.156),P(.014,1.077,-.132),.003,.002,front);
    // Curved side-body seams run into the two horn buttons at the vent.
    sweep(edge,P(.176,1.426,.069),P(.068,1.279,.129),P(.063,1.04,.115),.005,.004,rear);
    sweep(0x465964,P(.195,1.423,.051),P(.107,1.324,.122),P(.072,1.15,.106),.014,.006,rear);
    sweep(fold,P(.133,1.043,.079),P(.104,1.107,.094),P(.145,1.214,.077),.013,.005,rear);
    sweep(0x283948,P(.037,1.033,.123),P(.099,1.017,.112),P(.155,1.02,.054),.003,.002,rear,8);
    stud(0x191c21,s*.062,1.036,.111,.012);
    stud(0x897965,s*.062,1.04,.118,.004);
    quad(P(.074,1.015,-.112),P(.157,1.04,-.055),P(.16,1.01,-.056),P(.074,.988,-.115),fold);
  }
  // Follow the hollow between the shoulder blades down to the waist.
  sweep(fold,[0,1.466,.102],[0,1.404,.146],[0,1.326,.13],.0025,.002,rear);
  sweep(fold,[0,1.33,.13],[0,1.182,.119],[0,1.032,.121],.0025,.002,rear);
  if(detail) for(const sign of [-1,1]){
    const p=(x,y,z)=>[sign*x,y,z];
    sweep(0x283946,p(.01,1.458,.108),p(.092,1.45,.108),p(.183,1.416,.076),.004,.002,rear,8);
    sweep(0x485e6c,p(.014,1.451,.111),p(.104,1.441,.109),p(.18,1.414,.078),.006,.002,rear,8);
  }
  for(let i=0;i<4;i++) stud(0x2d2522,-.003,1.04+i*.057,-.129-.005*i,.0075);
  sweep(0x1a2633,[.058,1.15,-.131],[.085,1.159,-.117],[.125,1.173,-.084],.005,.002,front);
  // Curved collar fall over the centre seam.
  const count=detail?32:12;
  let lastBand;
  for(let i=0;i<=count;i++) {
    const a=Math.PI*(i/count-.5),x=Math.sin(a),b=Math.cos(a);
    const row=[[.119*x,1.457+.022*x*x,.109*b],[.121*x,1.462+.022*x*x,.11*b],
      [.091*x,1.511,.097*b],[.088*x,1.516,.095*b]];
    if(lastBand) for(let j=0;j<3;j++) quad(lastBand[j],row[j],row[j+1],lastBand[j+1],
      [0x192735,0x2c3c4a,0x455763][j]);
    lastBand=row;
  }
  // Turned collar, upper welt, handkerchief and a bound buttonhole.
  cut(0x283743,[[1.495,.098,.095],[1.51,.094,.096],[1.518,.091,.095]],detail?24:12);
  quad([.084,1.326,-.14],[.171,1.344,-.092],[.171,1.353,-.092],[.084,1.337,-.14],edge);
  tri([.092,1.338,-.137],[.125,1.361,-.116],[.158,1.35,-.099],0xe7decc);
  sweep(0x121d2b,[.088,1.396,-.145],[.105,1.394,-.139],[.117,1.392,-.133],.002,.001,front);
  for(const side of [-1,1]){
    const p=(x,y,z)=>[side*x,y,z];
    sweep(fold,p(.046,1.461,.096),p(.12,1.45,.09),p(.201,1.418,.054),.002,.001,rear,8);
    sweep(0x465966,p(.037,1.439,.105),p(.13,1.427,.103),p(.198,1.398,.064),.005,.002,rear,8);
    sweep(edge,p(.009,1.029,.125),p(.072,1.03,.118),p(.138,1.03,.071),.0035,.002,rear,9);
  }
}
const broadcloth=0x303439;
// A double-breasted paletot. The half-belt curves round the small
// of the back, above the two independently moving vent panels.
function greatcoat(detail) {
  const n=detail?36:16;
  tailored(broadcloth,[[.982,.187,.141],[1.029,.18,.138],[1.08,.17,.131],
    [1.14,.171,.132],[1.24,.19,.144],[1.33,.218,.151],[1.395,.236,.144],
    [1.432,.228,.125],[1.46,.192,.11],[1.498,.113,.089]],n,bodyCut);
  cut(0x742e32,[[1.45,.096,.106,-.022],[1.508,.094,.101,-.023],[1.54,.081,.091,-.018]],n);
  // The rolled collar stands higher behind the neck. Break up the
  // pile around its edge and shade the hollow under the roll.
  tailored(0x49382e,[[1.433,.155,.14],[1.45,.174,.146],[1.477,.16,.14],
    [1.514,.135,.126],[1.533,.11,.106],[1.534,.091,.091]],detail?72:28,
    (y,a,x,b)=>{
      const pile=Math.sin(23*a+19*y)+.5*Math.sin(31*a-34*y);
      const lift=Math.max(0,b)*bell(y-1.534,.05);
      return [.003*pile,.94+.1*pile-.19*bell(y-1.44,.016),.031*lift+.002*pile];
    });
  sweep(0x191c20,[0,1.44,.13],[0,1.32,.179],[0,1.075,.135],.004,.003,rear);
  for(const s of [-1,1]){
    const P=(x,y,z)=>[s*x,y,z];
    tri(P(.016,1.32,-.157),P(.152,1.443,-.106),P(.083,1.508,-.114),0x493931);
    sweep(0x665044,P(.083,1.508,-.115),P(.052,1.42,-.151),P(.016,1.32,-.158),.007,.004,front);
    for(const [y,z] of [[1.055,.13],[1.147,.128],[1.238,.14],[1.33,.148]]){
      stud(0x171515,s*.052,y,-z,.012);
      if(detail) stud(0x897661,s*.052,y+.003,-z-.006,.004);
    }
    let prev;
    for(let i=0;i<=8;i++){
      const a=i*.133,x=.178*Math.sin(a),z=.142*Math.cos(a);
      const row=[P(x,1.053,z),P(x,1.101,z)];
      if(prev) quad(prev[0],row[0],row[1],prev[1],0x42454a);
      prev=row;
    }
    stud(0x191818,s*.102,1.077,.119,.013);
    stud(0x897661,s*.102,1.081,.125,.004);
  }
}

function skirt(sign,detail,winter) {
  const cloth=winter?broadcloth:wool;
  // Half of a flared skirt. The front is cut back over the thighs.
  let prev;
  const panels=detail?36:16;
  for(const t of detail?[0,.045,.12,.21,.34,.5,.7,.86,.962,.985,1]:[0,.12,.34,.7,.962,1]) {
    const row=[];
    for(let i=0;i<=panels;i++) {
      const a=Math.PI*i/panels;
      const pleat=(.006*Math.cos(8*a+.3)+.004*Math.sin(13*a+1.9*t))*t
        +.013*bell(a-.39-.07*t,.095)-.007*bell(a-.25-.07*t,.073)
        +(.005+.006*t)*bell(a-.56,.49)*Math.sin(19*a-2.1*t+.35*sign*t);
      const x=sign*(((winter?.184+t*.063:.176+t*.032)+pleat)*Math.sin(a)+.004*t*t);
      const y=1.029-t*((winter?.481:.212)+(winter?.041:.116)*Math.cos(a)+.004*Math.sin(6*a+.4)-.008*bell(a,.12));
      const z=((winter?.142+.085*t:.135+.037*t)+pleat)*Math.cos(a)+.027*t*t-.044*t*t*Math.max(0,-Math.cos(a));
      row.push([x,y,z]);
      if(prev && i) {
        const shade=t>=.985||i===1?(winter?0x1f2125:fold):tint(cloth,1+pleat*5-.08*bell(t-.08,.08));
        const q=[prev[i-1],row[i-1],row[i],prev[i]];
        if(sign<0) q.reverse();
        quad(...q,shade);
      }
    }
    // Fold the cloth under along the moving vent and hem.
    const inside=([x,y,z])=>[x*.972,y+.003,z*.954];
    if(prev) {
      quad(prev[0],row[0],inside(row[0]),inside(prev[0]),edge);
      // A lapped vent has cloth behind the slit as the tails part.
      if(sign<0){
        const under=([x,y,z])=>[x+.024,y+.003,z-.016];
        quad(inside(prev[0]),inside(row[0]),under(row[0]),under(prev[0]),fold);
      }
    }
    if(t===1) for(let i=1;i<=panels;i++) {
      const a=row[i-1],b=row[i];
      quad(a,b,inside(b),inside(a),edge);
    }
    prev=row;
  }
}
// Facial measurements in millimetres. Each section records the half-width,
// centreline, depth and forward projection of the nasal ridge.
const sections=[
  [1581,7,-56,13,0],[1582,22,-55,41,0],[1585,35,-48,58,0],
  [1589,46,-40,70,0],[1596,55,-30,81,0],[1604,60,-23,86,0],
  [1612,64,-18,91,0],[1621,68,-13,98,0],[1629,71,-9,101,0],
  [1635,74,-7,102,1],[1638,75,-6,102,3],[1641,76,-5,103,9],
  [1644,77,-5,103,19],[1647,78,-5,103,22],[1650,79,-5,103,23],
  [1653,80,-4,103,22],[1657,81,-3,103,20],[1662,82,-3,103,17],
  [1668,82,-2,103,14],[1674,82,-2,103,11],[1680,82,-2,103,8],
  [1686,82,-2,104,6],[1692,82,-2,105,4],[1698,83,-2,106,2],
  [1706,84,-1,106,0],[1716,85,1,107,0],[1730,86,2,106,0],
  [1746,85,3,102,0],[1761,80,4,96,0],[1778,70,5,86,0],
  [1794,52,8,66,0],[1806,26,9,35,0],[1810,1,10,2,0]
];
const bell=(v,w)=>Math.exp(-v*v/(w*w));
function portraitPoint(a,[y,w,z,d,bridge]) {
  const x=w*(1-.066*bell(y-1623,36))*Math.sin(a),f=Math.cos(a),u=Math.abs(x);
  // Recede beneath the brow and behind the mouth, preserving the
  // cheekbones. Wrap the jaw upwards behind the point of the chin.
  const arch=bell(u-34,19)*(6.1*bell(y-1693,11)-4*bell(y-1675,11));
  const cheek=bell(u-46,22)*(4.7*bell(y-1657,20)-3.4*bell(y-1628,19));
  const alar=10*bell(u-12,5.5)*bell(y-1646,5.6);
  const nose=(bridge+3.8*bell(y-1655,20))*bell(x,y<1656?10:11)+alar;
  const muzzle=bell(x,24)*(4*bell(y-1619,12)-2*bell(y-1604,6))+
    bell(y-1632,6)*(1.6*bell(u-4,2)-bell(x,2));
  const jaw=(1-Math.max(0,f))*Math.max(0,1622-y)*.28;
  const profile=z-d*f;
  const mid=bell(y-1650,26)*Math.max(0,f);
  const depth=profile+(103.6*f+2.9+profile)*(-.78*mid);
  return [x*.001,(y+jaw)*.001,(depth-Math.max(0,f)*(arch+cheek+nose+muzzle))*.001];
}
function skinTone([x,y,z]) {
  const u=Math.abs(x)*1000,v=y*1000;
  const flush=bell(u-48,22)*bell(v-1650,16)+.65*bell(u,12)*bell(v-1649,8);
  const socket=bell(u-33,21)*bell(v-1679,12);
  const shade=bell(u,17)*bell(v-1639,4)+.48*bell(v-1604,5);
  if(z>-.05) return 0xd99979;
  return tint((239<<16)|(Math.round(187-12*flush)<<8)|Math.round(154-9*flush),
    1-.13*socket-.055*shade-.044*bell(v-1594,17));
}
function face(detail) {
  // Concentrate loops at the nose, lids and mouth, not the back of the skull.
  const arc=[0,.03,.063,.096,.13,.16,.193,.23,.27,.32,.38,.44,.50,.56,.62,.69,.77,.86,.96,1.08,1.21,1.37,1.54,1.76,2,2.3,2.65,Math.PI];
  const samples=detail?arc:arc.filter((_,i)=>i<5||i%2);
  const angles=[...samples.slice(1).reverse().map(a=>-a),...samples];
  let prev;
  for(const row of sections) {
    const points=angles.map(a=>portraitPoint(a,row));
    if(prev) for(let j=1;j<points.length;j++) {
      const a=prev[j-1],b=points[j-1],c=points[j],d=prev[j];
      tri(a,b,c,skinTone(a),skinTone(b),skinTone(c));
      tri(a,c,d,skinTone(a),skinTone(c),skinTone(d));
    }
    prev=points;
  }
}
function eye(s,detail) {
  // The iris is painted on the curved cornea, clipped by both eyelids.
  const P=(t,h)=>{
    const x=16+32*t,k=Math.sin(Math.PI*t);
    return [s*x*.001,(1673+1.75*t+k*(h*9.2-4.05+.74*Math.cos(Math.PI*t)))*.001,
      (-105+15.6*t-5.5*k+3.5*k*(h-.48)**2)*.001];
  };
  surface(3);
  for(let i=0;i<16;i++) {
    const a=i/16,b=(i+1)/16;
    const rows=detail?4:2;
    for(let j=0;j<rows;j++){
      const l=j/rows,h=(j+1)/rows;
      const q=[P(a,l),P(a,h),P(b,h),P(b,l)];
      if(s<0) q.reverse();
      quad(...q,i===0?0xbc8471:0xe3d7c7);
    }
  }
  surface(4);
  for(const top of [0,1]) {
    const edge=(t,h)=>{
      const [x,y,z]=P(t,top),k=Math.sin(Math.PI*t);
      return [x,y+(top?1:-1)*h*.0058*(.25+k),z-.0005-.00084*Math.sin(h*Math.PI)+h*h*(.002+.004*k)];
    };
    for(let i=0;i<16;i++) {
      const a=i/16,b=(i+1)/16;
      for(const [l,r,col] of [[0,.16,top?0x593a2b:0xd39881],[.16,.54,top?0xe0a68a:0xeab698],[.54,1,top?0xd39b80:0xe4af90]]) {
        const q=[edge(a,l),edge(a,r),edge(b,r),edge(b,l)];
        if((s<0)===!!top) q.reverse();
        quad(...q,col);
      }
    }
  }
  surface(1);
  sweep(0xb67c61,[s*.016,1.679,-.106],[s*.033,1.688,-.106],[s*.049,1.678,-.088],.0008,.0004,front,10);
  sweep(0xe0a889,[s*.021,1.669,-.104],[s*.031,1.661,-.105],[s*.049,1.669,-.088],.0013,.0005,front,10);
  // A fuller inner brow and a fine, descending outer tail. Feather
  // individual hairs into the upper edge above the bridge.
  const brow=t=>[s*(.014+.046*t),1.688+.0057*Math.sin(2.96*t)+s*.00055*t,
    -.109-.004*t+.033*t*t];
  let prev;
  for(let i=0;i<=16;i++){
    const t=i/16,[x,y,z]=brow(t);
    const width=.00295*(1-.84*t*t)*(.64+.36*Math.sin(Math.PI*Math.min(1,t*3+.12)));
    const row=[[x,y-width,z],[x,y,z-.0008],[x,y+width,z]];
    if(prev) for(let j=0;j<2;j++){
      const dark=tint(j?0x976947:0x785339,.94+.08*Math.sin(17*i+s));
      quad(prev[j],prev[j+1],row[j+1],row[j],dark);
    }
    prev=row;
  }
  if(detail) for(let i=0;i<9;i++){
    const t=i*.074,[x,y,z]=brow(t),[u,v,w]=brow(t+.05+.04*t);
    sweep(i%2?0x95653f:0xb28153,[x,y-.0006,z-.0009],
      [x+s*.001,y+.0025,z-.001],[u,v+.003-.001*t,w],.00038,.00022,front,3);
  }
}
function mouth() {
  let prev;
  for(let i=-12;i<=12;i++) {
    const t=i/12,k=1-t*t,x=.024*t;
    const y=1.6184-.0011*t*t-.0003*bell(t,.2)+.00028*Math.sin(t*4);
    const z=-.1158+.009*t*t,arch=.0032+.00135*bell(Math.abs(t)-.33,.22);
    const row=[[x,y-.0056*k,z+.003*k],[x,y-.003*k,z-.00135*k],
      [x,y-.00053*k,z],[x,y+.00053*k,z-.0004*k],[x,y+arch*k,z+.0028*k]];
    if(prev) for(let j=0;j<4;j++){
      const col=[0xc38974,0xdf9c87,0x713f35,0xb56f5e][j];
      quad(prev[j],prev[j+1],row[j+1],row[j],tint(col,.85+.15*k));
    }
    prev=row;
  }
}
// Combed sections share boundaries. Irregular hairline, off-centre
// parting and wave direction determine the silhouette at every angle.
function hairCap(detail) {
  const count=detail?80:36,rings=detail?17:10;
  let prev;
  for(let j=0;j<=rings;j++) {
    const v=j/rings;
    const line=[];
    for(let i=0;i<=count;i++) {
      const a=i/count*tau,x=Math.sin(a),front=Math.cos(a);
      const temple=bell(Math.abs(x)-.86,.12)*Math.max(front,0);
      const edge=1.683+.063*front-.06*temple+.004*Math.cos(8*a)+.003*Math.sin(15*a);
      const part=bell(x-.36,.08)*Math.max(0,front);
      const tuck=Math.max(0,-front)**2*bell(1-v,.23);
      const flow=a+.21*Math.sin(v*4+.45*Math.sin(3*a))+.085*Math.sin(a*6+v*3);
      const ridge=(.002*Math.sin(11*flow)+.0014*Math.sin(17*flow+1))*v;
      const phi=v*Math.acos(clamp((edge-1.704)/.126,-1,1));
      const r=Math.sin(phi)*(1+ridge*9-.047*part-.083*v**12-.176*tuck);

      const sweep=.22*Math.sin(phi*2)*Math.max(0,front)+.11*Math.sin(phi*2);
      const u=a-sweep;
      line.push([.099*r*Math.sin(u)+.012*(1-v)**3,
        1.704+(.126+ridge-.009*part*v)*Math.cos(phi)+.004*Math.sin(3*u)*r,
        -.118*r*Math.cos(u)+.009-.014*tuck]);
      if(prev && i) {
        const colour=tint(0xc49659,.81+.18*Math.sin(v*3.32)+ridge*18-.07*tuck);
        quad(prev[i-1],line[i-1],line[i],prev[i],colour);
      }
    }
    prev=line;
  }
}
function head(detail) {
  surface(1);
  cut(0xd6a182,[[1.486,.065,.06],[1.533,.058,.062,.005],[1.555,.054,.059,.008],[1.58,.052,.058,.012],[1.604,.054,.065,.014],[1.628,.063,.074,.009]],24);
  face(detail);
  mouth();
  for(const s of [-1,1]) {
    oval(0xde9f82,.081*s,1.657,.004,.014,.033,.018,12);
    oval(0xb97763,.093*s,1.658,.001,.003,.018,.011);
    sweep(0xeab093,[s*.092,1.64,.009],[s*.101,1.69,.019],[s*.089,1.681,-.01],.004,.003,[s,0,0],9);
    oval(0x794f40,s*.009,1.642,-.122,.0034,.00135,.0017,8);
    sweep(0xf0b599,[s*.096,1.646,.004],[s*.099,1.668,-.012],[s*.095,1.674,.007],.0026,.002,[s,0,0],8);
    oval(0xebae8a,s*.095,1.652,-.008,.003,.005,.004);
    sweep(0xb6795d,[s*.008,1.641,-.121],[s*.019,1.643,-.114],[s*.015,1.65,-.11],.0014,.0008,front);
    eye(s,detail);
  }
  surface(2);
  hairCap(detail);
  // Darker undercut and a swept side part with loose ends at the nape.
  tailored(0xad8351,[[1.604,.033,.026,.044],[1.615,.054,.038,.048],[1.635,.069,.049,.048],
    [1.69,.089,.074,.041],[1.73,.089,.098,.006],[1.77,.081,.088],[1.8,.056,.06],[1.818,.021,.029],[1.821,.002,.002]],detail?32:16,(y,a,x,b)=>{
    const nape=bell(y-1.611,.045);
    return [.002*nape*Math.cos(13*a),1-.14*nape+.05*Math.sin(15*a),
      nape*(.018*(1-b)+.003*Math.cos(9*a))];
  });
  coiffure(detail);
  if(!detail) return;
  // Shorter broken wisps cross the larger sections near the hairline.
  for(let i=0;i<6;i++){
    const t=i/5;
    lock(i%2?0xb68850:0xdeaf70,[.029,1.769,-.089],[-.023,1.748+.016*t,-.125],
      [-.063+.052*t,1.762-.066*t,-.119],[-.083+.087*t,1.721-.012*t+.01*Math.cos(i*4),-.081-.033*t],
      .002+.003*t,.002,front,11);
  }
  for(let i=-5;i<=5;i++){
    const t=i/5;
    lock(i%2?0xa77847:0xd5a76b,[.047*t+.021,1.775,.088-.025*t*t],[.067*t+.019,1.741,.128-.045*t*t],
      [.065*t-.019,1.67,.117-.037*t*t],[.058*t-.006,1.618+.04*t*t+.009*Math.cos(i*2),.074-.023*t*t],
      .003,.0016,rear,11);
  }
}
// A lock follows a curved path from the part to the temple or nape.
// A dark trough beside each raised ridge keeps the combing legible
// when a whole lock projects to only two or three pixels.
function lock(col,a,b,c,d,width,bulge,out,steps=10) {
  const seed=109*a[0]+231*d[1]+188*d[2];
  let last,previous;
  for(let i=0;i<=steps;i++){
    const t=i/steps,r=1-t;
    const p=a.map((v,j)=>v*r**3+3*b[j]*r*r*t+3*c[j]*r*t*t+d[j]*t**3);
    const tangent=unit(a.map((v,j)=>(b[j]-v)*r*r+2*(c[j]-b[j])*r*t+(d[j]-c[j])*t*t));
    const side=unit(cross(tangent,out)),n=cross(side,tangent);
    const k=(.18+.89*Math.sin(Math.PI*t**(.82+.22*Math.cos(seed))))*(1-t**7);
    const roll=.34*Math.sin(seed+4*t),bend=.23*Math.sin(7*t+seed)*k;
    const row=[-1,-.66,-.22,.04,.48,.84,1].map(h=>p.map((v,j)=>
      v+k*(side[j]*(h+bend)*width+n[j]*bulge*((1-h*h)*(1+roll*h)-.29+.09*Math.cos(10*h+t)))));
    const colour=[.82,.95,1.04,1.02,.99,.93,.81].map(f=>tint(col,f*(.81+.19*Math.sin(t*2.96+.23*Math.sin(seed)))));
    // Save this strip's longitudinal samples in the unused room byte.
    // Each ring has seven vertices, shared by the six quads across it.
    if(last) for(let j=1;j<row.length;j++) {
      surface(2,1+Math.round(16*(i-1)/steps));
      tri(last[j-1],last[j],row[j],previous[j-1],previous[j],colour[j]);
      surface(2,1+Math.round(16*t));
      tri(last[j-1],row[j],row[j-1],previous[j-1],colour[j],colour[j-1]);
    }
    previous=colour;last=row;
  }
}
function coiffure(detail) {
  const wave=detail?lock:(col,a,b,c,d,width,bulge,out)=>lock(col,a,b,c,d,width,bulge,out,4);
  // A broken crown, with the longest wave falling to his left.
  for(let i=0;i<9;i++){
    const t=i/8+.026*Math.sin(i*1.77);
    wave(i%3===1?0xe2b678:0xd6a967,[.036,1.812-.047*t,-.024-.075*t],
      [-.004+.015*t,1.849-.104*t+.011*Math.sin(i*2.6),-.067-.081*t],
      [-.1+.059*t,1.788-.078*t+.015*Math.cos(i*2.31),-.074-.077*t],
      [-.09+.07*t+.007*Math.sin(i*2.64),1.69+.035*t+.018*Math.cos(i*2.4),-.037-.083*t],
      (.018-.005*t)*(.88+.21*Math.cos(i*3.6)),.008,[-.32,.58,-1]);
  }
  for(let i=0;i<5;i++){
    const t=i/4;
    wave(0xcfa166,[.031,1.815-.058*t,-.021-.073*t],[.073,1.823-.052*t,-.05-.064*t],
      [.104,1.744-.018*t,-.054-.029*t],[.089-.011*t,1.666+.039*t+.011*Math.cos(i*2.66),-.015-.05*t],
      .016,.009,[.85,.4,-.7]);
  }
  for(const s of [-1,1]) for(let j=0;j<8;j++) {
    const t=j/7+.03*Math.cos(j*2.69+s),z=-.064+.137*t;
    wave(j%2?0xca995d:0xb8874e,[s*.062,1.769,z*.68-.022],
      [s*.102,1.748,z-.022],[s*(.103-.015*t),1.696,z+.006],
      [s*(.085-.023*t*t),1.65+.036*Math.sin(t*4.3)+.008*Math.sin(j*4+s)+.029*t*t,z+.021-.02*t*t],
      .016,.006,[s,0,t-.5],8);
  }
  // Fan out over the crown from the part, with a shorter return on
  // the right. The upper controls clear the scalp even at the whorl.
  for(let j=-4;j<=4;j++){
    const t=j/4;
    wave(j%2?0xc3965e:0xd2a566,[.018+.014*t,1.829-.006*t*t,-.013],
      [.004+.079*t,1.851-.032*t*t,.061],
      [-.026+.087*t,1.772-.029*t*t,.151-.057*t*t],
      [.071*t-.013,1.702+.018*Math.sin(j*2.7),.122-.039*t*t],
      .014+.003*Math.sin(j*4),.006,[t,.68,1],11);
  }
  // A few finer strands break across the broader combed sections.
  if(detail) for(const i of [-3,-2,-1,1,2,3]){
    const t=i/3,q=t*t;
    wave(i%2?0xdab075:0xb88a51,[.019+.011*t,1.829-.006*q,-.004],
      [-.017+.074*t,1.855-.034*q,.069],
      [-.03+.089*t,1.764-.031*q,.157-.059*q],
      [.064*t-.014,1.695+.013*Math.cos(4*i),.119-.036*q],
      .0038,.0024,[t,.61,1],8);
  }
  // The crown turns into a loose S above the occiput. Staggered ends
  // overlap a shorter, darker layer that turns under towards the collar.
  for(let i=-8;i<=8;i++){
    const t=i/8+.025*Math.sin(2.28*i),x=.082*t,q=t*t;
    const fall=.016*Math.sin(i*1.83)+.009*Math.cos(i*3.51);
    const curl=.012*Math.sin(i*1.24);
    wave([0xd3a469,0xc19459,0xd6a966,0xc8985d,0xb6884e][(i+10)%5],
      [.021+.047*t,1.8-.034*q,.038+.009*Math.cos(3*i)],
      [x+.032+curl,1.794-.035*q,.147-.071*q],
      [x-.026+curl,1.698+fall,.141-.063*q],
      [x*.87-.006+.005*Math.cos(i*2.49),1.624+.042*q+fall,.082-.032*q+.41*fall],
      .015+.004*Math.cos(i*2.4),.008+.002*Math.sin(i),[t,.1,1],13);
  }
  for(let i=-6;i<=6;i++){
    const t=i/6,x=.068*t,q=t*t,bend=.011*Math.sin(i*2.3);
    wave(i%3?0xb4854c:0xc39457,[x+.009,1.704,.109-.042*q],
      [x-.013,1.668,.139-.049*q],[x+bend,1.627+.026*q,.104-.032*q],
      [x*.81+bend,1.596+.047*q+.005*Math.cos(2.5*i),.066-.018*q],
      .011+.003*Math.sin(i*2),.005,[t,-.18,1]);
  }
}
function shapes(detail,winter=false) {
  const cloth=winter?broadcloth:wool;
  const fit=winter?(...args)=>{
    const [depth,light]=sleeve(...args);
    return [depth+.006,light];
  }:sleeve;
  const n=detail?20:12;
  return [
    ()=>winter?greatcoat(detail):coat(detail),()=>head(detail),
    // Rounded ends overlap inside the trouser folds even at full flexion.
    ()=>tailored(trousers,[[-.437,.065,.073],[-.405,.066,.074],[-.385,.067,.076,-.002],
      [-.363,.066,.074],[-.31,.072,.079],[-.23,.079,.088,-.009],[-.105,.085,.099],[-.043,.083,.093],[0,.075,.076],[.036,.052,.054],[.054,.022,.024]],n,
      (y,a,x,b)=>trouser(y+.437,a,x,b)),
    ()=>tailored(trousers,[[-.446,.066,.081],[-.43,.068,.082],[-.407,.068,.08],
      [-.394,.068,.077,-.004],[-.38,.069,.077],[-.365,.064,.074],[-.351,.063,.072],[-.327,.061,.07],
      [-.259,.062,.073,.008],[-.156,.072,.082,.013],[-.102,.066,.074,.005],[-.087,.066,.073],
      [-.069,.064,.074],[-.055,.064,.073],[-.039,.065,.073],[-.023,.066,.074],[0,.065,.073]],n,trouser),
    ()=>boot(detail),
    ()=>tailored(cloth,[[-.3,.052,.06],[-.284,.053,.061],[-.27,.054,.063],[-.255,.052,.061],
      [-.241,.052,.06],[-.223,.053,.061],[-.195,.055,.064],[-.143,.061,.072],
      [-.102,.067,.077],[-.061,.071,.079],[-.016,.073,.081],[.014,.069,.076],
      [.034,.061,.068],[.049,.048,.053],[.056,.027,.031]],n,fit),
    ()=>{
      tailored(cloth,[[-.255,.043,.047],[-.201,.046,.052],[-.145,.05,.058],[-.095,.054,.061],
        [-.071,.055,.062],[-.056,.056,.063],[-.043,.055,.062],[-.027,.053,.06],
        [-.016,.054,.061],[0,.052,.06]],n,(y,a,x,b)=>fit(y-.3,a,x,b));
      if(winter){
        cut(0x24262a,[[-.271,.05,.055],[-.261,.053,.057],[-.205,.056,.061],[-.201,.053,.059]],n);
        stud(0x181719,0,-.225,.059,.009);
        return;
      }
      for(let j=0;j<3;j++) stud(0x1b232b,0,-.23+.018*j,.051+j*.001,.006);
      cut(edge,[[-.255,.044,.048],[-.251,.045,.049],[-.247,.045,.05]]);
      if(detail) {
        sweep(0x24303c,[.014,-.252,.046],[.018,-.198,.05],[.021,-.125,.054],.002,.001,rear,9);
        sweep(0x475965,[.018,-.252,.046],[.022,-.198,.049],[.025,-.125,.053],.002,.001,rear,9);
      }
      cut(linen,[[-.272,.039,.043],[-.251,.039,.044]]);
    },
    ()=>{
      // Piped edges and picks of light along the lapels.
      for(const sign of [-1,1]){
        for(let i=0;i<22;i++){
          const t=i/22,x=.128-.117*t,y=1.393-.271*t,z=-.123-.019*Math.sin(t*3.14)-.011*t;
          const p=(u)=>[sign*(x-.002*u),y-.004*u,z];
          quad(p(0),p(1),[sign*(x-.001),y-.004,z],[sign*(x+.001),y,z],0x647380);
        }
        stud(0x151f25,sign*.062,1.036,.121,.0105);
        stud(0x836549,sign*.06,1.04,.127,.003);
      }
      // Fine links, following the curve across the waistcoat.
      sweep(0x977039,[-.003,1.154,-.143],[.038,1.093,-.143],[.079,1.157,-.121],.0016,.001,front,16);
      for(let i=0;i<17;i++) {
        const t=i/16;
        oval(i%2?0xbb9558:0xebc789,-.003+.082*t,1.154-.031*Math.sin(Math.PI*t)+.003*t,
          -.143+.022*t*t,.0044,i%2?.0017:.003,.002,6);
      }

    },
    ()=>{
      // One reusable soft disc for both boots and the broader penumbra.
      for(const r of [1,.81,.64,.46]) {
        const pt=a=>[r*Math.cos(a),0,r*Math.sin(a)];
        for(let i=0;i<16;i++) tri([0,0,0],pt((i+1)*Math.PI/8),pt(i*Math.PI/8),0x090705);
      }
    },
    ()=>skirt(-1,detail,winter),()=>skirt(1,detail,winter),hand,()=>handLamp(detail)
  ];
}

// Weld the light across neighbouring panels of a round surface once,
// before upload. Keep crisp creases at the jaw, soles and cuffs.
function soften(data) {
  const {bytes,xyz}=data.pack(),normals=new Int8Array(bytes.buffer);
  // Encode width and length for each hair vertex before uploading.
  // Zero belongs to the cap. Codes 1…119 fit a normalised signed byte.
  let column=0;
  for(let i=0;i<data.count;i++) {
    const k=20*i+15;
    if(bytes[k+4]!==2 || !bytes[k]) continue;
    const a=(bytes[k]-1)*7+column+1,b=(bytes[k+60]-1)*7+column+1;
    bytes[k]=bytes[k+60]=a;
    bytes[k+20]=a+1;
    bytes[k+40]=bytes[k+80]=b+1;
    bytes[k+100]=b;
    column=(column+1)%6;
    i+=5;
  }
  const buckets=new Map(),groups=[];
  for(let i=0;i<data.count;i++) {
    const j=i*5,k=i*20+12;
    const key=Math.round(xyz[j]*10000)+Math.round(xyz[j+2]*10000)*8192+Math.round(xyz[j+1]*10000)*67108864;
    const nx=normals[k],ny=normals[k+1],nz=normals[k+2];
    if(!(nx||ny||nz)) continue;
    let g=buckets.get(key);
    while(g && g.x*nx+g.y*ny+g.z*nz<10500) g=g.next;
    if(!g) {
      g={x:nx,y:ny,z:nz,a:0,b:0,c:0,indices:[],next:buckets.get(key)};
      groups.push(g);
      buckets.set(key,g);
    }
    g.indices.push(k);
    g.a+=nx;g.b+=ny;g.c+=nz;
  }
  for(const g of groups) {
    if(g.indices.length<2) continue;
    const scale=127/Math.hypot(g.a,g.b,g.c);
    for(const k of g.indices) {
      normals[k]=Math.round(g.a*scale);
      normals[k+1]=Math.round(g.b*scale);
      normals[k+2]=Math.round(g.c*scale);
    }
  }
}

const tau=Math.PI*2,upper=.437,lower=.425;
function ease(t) {
  t=clamp(t,0,1);
  return t*t*(3-2*t);
}
function strideLength(speed) {
  return clamp(.91+.38*speed,1.06,4.12);
}

// Advance a shoe backwards exactly as far as the body travels during
// contact. Roll about the heel on landing and about the toe on release.
// The free leg recovers heel first, with a longer flight at a run.
function foot(t,length,contact,run,weight) {
  const u=clamp((t-contact)/(1-contact),0,1);
  const support=t/contact;
  const roll=(.41+.30*run)*ease((support-.68)/.32);
  const heel=-.17*(1-.73*run);
  const angle=weight*(roll*(1-ease((u-.17)/.61))+
    heel*(1-ease(support/.2)+ease((u-.59)/.32))+
    (.095+.3*run)*Math.sin(Math.PI*ease(u/.76)));
  const pivot=angle<0?-.078:.206;
  const swing=Math.sin(Math.PI*u);
  const lift=weight*(.051+.167*run)*swing*swing*(1+.45*Math.cos(Math.PI*u));
  // Blend the rear and front contact paths with matching end velocities.
  // Keep the fast recovery inside leg reach. Ease away from the
  // ground speed in a short interval at either end of flight.
  const brake=8+length*6;
  const recovery=u*(1-u)*(Math.exp(-brake*(1-u))-Math.exp(-brake*u));
  const progress=length*(.43*contact-Math.min(t,contact)+contact*ease(u)+(1-contact)*recovery);
  return {
    back:-weight*progress-pivot*(1-Math.cos(angle))-.085*Math.sin(angle),
    height:.085*Math.cos(angle)+pivot*Math.sin(angle)+lift,angle
  };
}

// Solve both legs against the same pelvis. The shorter reach determines
// the maximum hip height. A small bend remains in the supporting knee.
export function walkingPose({phase,amount,carry=amount,pace=1.35,turn=0,still,time=0}) {
  const length=strideLength(pace),run=ease((pace-1.8)/2.55);
  const weight=amount*(still?.52:1);
  const contact=Math.min(.6,(.712+.048*run)/length);
  const t=phase/tau;
  const wave=Math.cos(phase-.13),shift=Math.cos(phase-Math.PI*contact+.16);
  const motion=still?0:carry,load=still?0:amount;
  const settle=(still?0:1-motion)*Math.sin(.47*time+.34*Math.sin(time*.81));
  const sway=load*(.034-.021*run)*shift+.012*(1-amount)+.016*settle;
  const pelvis=-load*(.096+.047*run)*wave;
  const lean=-motion*(.058+.207*run+.017*Math.sin(2*phase-.45))-.035*(load-motion);
  const roll=motion*(.029*shift-.107*turn)+.013*(1-amount)+.014*settle;
  const twist=motion*((.124+.074*run)*Math.cos(phase-.27)+.16*turn)+.045*(1-amount)+.021*settle;
  const walkRise=-.027-.021*Math.cos(2*phase-.25);
  const runRise=-.056-.032*Math.cos(2*phase-tau*contact);
  let height=.938+weight*(walkRise+(runRise-walkRise)*run);
  const legs=[];
  for(const side of [-1,1]) {
    const f=foot((t+(side<0?.5:0))%1,length,contact,run,weight);
    f.back+=side*.036*(1-amount);
    const hipX=sway+.086*side,hipZ=side*.086*Math.sin(pelvis);
    const drop=side*(.011*load*shift+.005*settle);
    const deltaX=side*(.087-.026*weight)-hipX;
    const back=f.back-hipZ;
    const limit=f.height-drop+Math.sqrt(Math.max(.01,(upper+lower-.002)**2-back*back-deltaX*deltaX));
    // Round the change of support to avoid a snap into a straight leg.
    const blend=Math.max(0,.018-Math.abs(limit-height));
    height=Math.min(height,limit)-blend*blend/.072;
    legs.push({side,f,hipX,hipZ,drop,deltaX,back});
  }
  for(const leg of legs) {
    const {f,drop,deltaX,back}=leg;
    const down=height+drop-f.height,vertical=Math.hypot(down,deltaX);
    const d=Math.hypot(vertical,back);
    const bend=Math.acos(clamp((d*d-upper*upper-lower*lower)/(2*upper*lower),-1,1));
    leg.thigh=Math.atan2(-back,vertical)+Math.atan2(lower*Math.sin(bend),upper+lower*Math.cos(bend));
    leg.shin=leg.thigh-bend;
    leg.bank=Math.atan2(deltaX,down);
  }
  return {legs,height,lean,roll,twist,sway,run,motion};
}

export function jozefModel(upload,draw) {
  // Separate lazy buffers keep Basic inexpensive. A change of quality
  // reuses the contact discs and hands, and never rebuilds an existing mesh.
  const tiers=[false,true].map(fine=>({builders:shapes(fine),parts:[],winter:shapes(fine,true),coatParts:[]}));
  const m=new Float32Array(16);
  return (person,detail,set,shadow)=>{
    const tier=tiers[detail?1:0],{builders,parts}=tier;
    const {x,z,floor,heading,phase,turn=0,still}=person;
    const c=Math.cos(heading),s=Math.sin(heading);
    // Rotate in the joint's own frame, then bank and turn. Pivots are
    // measured from the same joint centres as the limb sections.
    function put(index,u,v,w,a=0,yaw=0,pivot=0,bank=0) {
      const dressed=person.winterCoat && (index===0 || index===5 || index===6 || index===9 || index===10);
      const parts=dressed?tier.coatParts:tier.parts;
      const builders=dressed?tier.winter:tier.builders;
      if(!parts[index]) {
        parts[index]=localMesh(builders[index],index!==7?soften:null);
        upload(parts[index]);
        if(index===11) tiers[detail?0:1].parts[index]=parts[index];
      }
      const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(bank),sb=Math.sin(bank);
      const C=Math.cos(heading+yaw),S=Math.sin(heading+yaw);
      const bx=-C*sb*ca-S*sa,by=cb*ca,bz=-S*sb*ca+C*sa;
      m.set([C*cb,sb,S*cb,0,bx,by,bz,0,C*sb*sa-S*ca,-cb*sa,S*sb*sa+C*ca,0,
        x+c*u-s*w-bx*pivot,floor+v+(1-by)*pivot,z+s*u+c*w-bz*pivot,1]);
      if(index===11 && u<0) for(let j=0;j<3;j++) m[j]*=-1;
      set(m,index);
      draw(parts[index]);
    }
    const {legs,height,lean,roll,twist,sway,run,motion}=walkingPose(person);
    const time=person.time??0;
    const rest=still?0:1-motion;
    const breath=.0038*Math.sin(time*1.67)*rest;
    const glance=(rest+.4*motion)*(.17*ease((Math.sin(.74*time)-.75)*5)
      -.135*ease((Math.sin(.51*time-1.34)-.81)*6));
    const rise=height-.938+breath,waist=1.029;
    // Match the local grade, ignoring drops off platforms and bridges.
    // Enclosed floors and upper galleries have their own elevation.
    const gx=person.onGround?(ground(x+.32,z)-floor)/.32:0;
    const gz=person.onGround?(ground(x,z+.32)-floor)/.32:0;
    const dx=Math.abs(gx)<.58?gx:0,dz=Math.abs(gz)<.58?gz:0;
    if(!parts[8]) {
      parts[8]=localMesh(builders[8]);
      upload(parts[8]);
      tiers[detail?0:1].parts[8]=parts[8];
    }
    function disc(u,w,yaw,width,length,strength) {
      if(strength<.005) return;
      const C=Math.cos(heading+yaw),S=Math.sin(heading+yaw);
      const X=c*u-s*w,Z=s*u+c*w;
      m.set([C*width,(dx*C+dz*S)*width,S*width,0,0,1,0,0,
        -S*length,(dz*C-dx*S)*length,C*length,0,
        x+X,floor+.017+dx*X+dz*Z,z+Z,1]);
      set(m,8);
      shadow(parts[8],strength);
    }
    disc(sway,-.04,0,.34,.32+.05*motion,.48);
    for(const {side,hipX,deltaX,f} of legs) {
      // Track the lowest point of the rolled sole from heel to toe.
      // The contact patch shortens as the shoe tips and fades in flight.
      const ca=Math.cos(f.angle),sa=Math.sin(f.angle),yaw=side*.064;
      const pivot=sa<0?.078:-.206;
      const lift=Math.max(0,f.height-.085*ca+pivot*sa);
      const roll=ease(Math.abs(sa)/.39);
      const offset=(-.064+(pivot+.064)*roll*.74)*ca+.085*sa;
      disc(hipX+deltaX-Math.sin(yaw)*offset,f.back+Math.cos(yaw)*offset,yaw,
        .106+.28*lift,.21-.104*roll+.19*lift,.97*Math.exp(-21*lift));
    }
    put(0,sway,rise,0,lean,twist,waist,roll);
    // Use the coat axes for both shoulders and the neck through banked turns.
    const neck=.49,ax=m[0]*c+m[2]*s,ay=m[1],az=m[2]*c-m[0]*s;
    const bx=m[4]*c+m[6]*s,by=m[5],bz=m[6]*c-m[4]*s;
    put(1,sway+neck*bx,rise+neck*(by-1),neck*bz,
      .24*lean+.013*motion*Math.sin(phase*2-.8)+breath*3-.065*Math.abs(glance),
      turn*.57+.10*twist+glance,waist+neck,roll*.22+.014*rest*Math.sin(.96*time));
    if(detail && !person.winterCoat) put(7,sway,rise,0,lean,twist,waist,roll);
    for(const {side,hipX,hipZ,drop,deltaX,thigh,shin,bank,f} of legs) {
      const swingPhase=phase-.34+.043*side+.057*Math.sin(time*1.93);
      const beat=side*(.94*Math.cos(swingPhase)+.06*Math.cos(3*swingPhase-.42));
      const tail=motion*(.148*side*Math.cos(phase-.63)-.044-.06*run+
        .032*Math.sin(phase*2-1.1)+.019*side*Math.sin(time*4.3));
      put(side<0?9:10,sway,rise,0,tail,twist,waist,roll);
      const knee=upper*Math.cos(thigh);
      put(2,hipX,height+drop,hipZ,thigh,0,0,bank);
      put(3,hipX+knee*Math.sin(bank),height+drop-knee*Math.cos(bank),hipZ-upper*Math.sin(thigh),shin,0,0,bank);
      // Local forward is -Z. Positive sole roll lowers the toe.
      put(4,hipX+deltaX,f.height,f.back,-f.angle,side*.064);

      // The elbow trails the shoulder. Forearms fold on the forward
      // stroke, with a separate, smaller rotation at the loose wrist.
      const holding=side===1 && person.handLamp;
      const arm=holding?.19+.068*motion*beat:-.202+side*.034*rest+breath*3-motion*((.277+.389*run)*(1-.19*side*turn)*beat+
        .302*run+.036*Math.sin(phase*2-.53));
      const elbow=holding?1.27+.047*motion*beat:arm+.365+.018*rest*Math.sin(1.35*time+side)+motion*(.11+.86*run-.144*side*Math.cos(phase-.93));
      const spread=holding?.39:side*(.046+motion*(.041+.033*beat));
      const foreBank=holding?.17:-side*(.012+motion*(.021+.12*run)*(1-beat));
      const u=sway+side*.202*ax+.355*bx;
      const v=waist+rise+.355*by+side*.202*ay;
      const w=.355*bz+side*.202*az;
      put(5,u,v,w,arm,0,0,spread);
      const ex=u+.30*Math.cos(arm)*Math.sin(spread);
      const ey=v-.30*Math.cos(arm)*Math.cos(spread);
      const ez=w-.30*Math.sin(arm);
      put(6,ex,ey,ez,elbow,0,0,foreBank);
      if(holding) {
        const swing=motion*.094*Math.sin(phase-.68)+.015*rest*Math.sin(time*1.41);
        put(12,ex+.265*Math.cos(elbow)*Math.sin(foreBank),
          ey-.265*Math.cos(elbow)*Math.cos(foreBank),ez-.265*Math.sin(elbow),swing,0,0,.05*turn);
        continue;
      }
      put(11,ex+.265*Math.cos(elbow)*Math.sin(foreBank),
        ey-.265*Math.cos(elbow)*Math.cos(foreBank),ez-.265*Math.sin(elbow),
        elbow-.09+.024*rest*Math.sin(time*1.18+side)+.10*motion*side*Math.sin(phase-.43),side*(.22+.19*motion*beat+.12*run*motion),0,
        foreBank+side*(.04*rest+.085*motion*Math.sin(swingPhase-.6)));
    }
  };
}
