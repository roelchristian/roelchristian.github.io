import {localMesh,box,ring,quad,tri,surface,TAU} from './mesh.js';
import {register} from './exteriorDetail.js';
import {sand,rise} from './ridingHallPlan.js';
const oak=0x75472b, dark=0x422a21, gilt=0xc39a51, wine=0x852e2b, flax=0xe6d6af,
  black=0x322d27, green=0x274d42, leather=0x955832, blue=0x35546a, sides=[-1,1];

// All the fittings are part of the outdoor mesh. Keep their silhouettes
// when the small brass and textile details drop out at a distance.
export function furnishSchool(Y){
  const floor=Y+sand,H=floor+rise;
  const B=(x,h,z,w,t,d,c)=>box(x,floor+h,z,w,t,d,c);
  const G=(x,h,z,w,t,d,c)=>box(x,H+h,z,w,t,d,c);
  surface(0);
  // The family box. The narrow strip behind the chairs leads to the stove.
  G(149.4,.005,-335.55,4.15,.016,5.86,wine);
  for(const s of sides){
    G(149.4,.022,-335.55+2.68*s,3.82,.007,.071,gilt);
    G(149.4+s*1.85,.022,-335.55,.07,.007,5.36,gilt);
    const z=-335.62+s*1.21;
    for(const i of sides)for(const j of sides)
      G(148.78+i*.305,.02,z+j*.313,.073,i>0?1.04:.65,.073,dark);
    G(148.78,.36,z,.71,.09,.75,oak);
    G(148.76,.45,z,.69,.095,.68,green);
    G(149.08,.5,z,.1,.54,.66,green);
    G(149.08,1.04,z,.12,.074,.81,oak);
    for(const i of sides)G(148.78,.65,z+.316*i,.74,.075,.082,oak);
  }
  const T=(r,y,h,t,c)=>ring(148.73,H+y,-335.62,r,h,t,c,12);
  T(.32,.022,.08,.25,dark);T(.14,.102,.53,.072,oak);
  T(.072,.632,.11,.24,dark);T(.458,.742,.068,.458,oak);
  G(148.73,.81,-335.62,.56,.027,.52,gilt);
  register([149,H+.7,-335.6],4,()=>{
    for(let i=-4;i<=4;i++)for(const s of sides){
      box(149.4+i*.36,H+.031,-335.55+s*2.44,.16,.006,.16,flax,.785);
      G(148.9,.82,-335.62+1.21*s+i*.063,.1,.022,.021,gilt);
    }
    for(const s of sides){
      const z=-335.62+.165*s;
      ring(148.62,H+.837,z,.105,.014,.105,flax);
      ring(148.62,H+.851,z,.043,.083,.069,flax);
      ring(148.62,H+.934,z,.054,.003,.054,oak);
      G(148.69,.884,z,.055,.026,.022,gilt);
    }
    ring(148.85,H+.837,-335.62,.08,.15,.099,flax);
    ring(148.85,H+.987,-335.62,.108,.039,.038,flax);
    ring(148.85,H+1.026,-335.62,.021,.03,.02,gilt);
    G(148.95,.9,-335.62,.113,.043,.042,gilt);
    // Glazed tile joints on the face of the stove.
    for(let i=-2;i<=2;i++)G(151,.06,-332.2+i*.19,.014,1.96,.012,black);
  });
  // Raised panels below the balustrade, with a red wool hanging.
  for(let i=0;i<5;i++){
    const z=-338.15+i*1.46;
    B(147.13,.27,z,.14,3.27,1.36,dark);
    B(147.045,.43,z,.048,2.93,1.14,oak);
    B(147.01,.54,z,.036,2.72,.938,0x623723);
  }
  B(147.02,3.59,-335.25,.29,.23,7.55,dark);
  B(146.97,3.79,-335.25,.33,.07,7.55,gilt);
  B(146.9,3.23,-335.3,.09,1.55,3.5,wine);
  B(146.84,3.31,-335.3,.052,.069,3.51,gilt);
  register([149,H,-340],10,()=>{
    for(let j=-8;j<=8;j++){
      B(146.835,3.41,-335.3+.2*j,.05,1.34,.062,0x68242a);
      B(146.89,3.11,-335.3+.2*j,.046,.14,.063,gilt);
    }
    for(let j=0;j<24;j++)B(151.31,.16*(j+1)-.02,-347+j/3,2.6,.021,.033,gilt);
  });
  // A dial on the east gable. The hands are drawn separately.
  const dial=(r,a,d)=>[141+r*Math.sin(a),Y+9.72+r*Math.cos(a),-376.84+d];
  for(let i=0;i<32;i++){
    const a=i*TAU/32,b=(i+1)*TAU/32;
    tri(dial(0,0,0),dial(1.11,a,0),dial(1.11,b,0),flax);
    quad(dial(1.11,a,0),dial(1.24,a,0),dial(1.24,b,0),dial(1.11,b,0),dark);
  }
  function hand(a,r,R,w,c){
    const u=t=>dial(t,a,.035);
    const edge=(t,s)=>{const [x,y,z]=u(t);return [x+s*w*Math.cos(a),y-s*w*Math.sin(a),z]};
    quad(edge(r,1),edge(R,1),edge(R,-1),edge(r,-1),c);
  }
  for(let i=0;i<12;i++)hand(i*TAU/12,.85,1.03,.034,black);
  // Painted poles stored lengthwise, clear of the riding line.
  for(const s of sides){
    B(129.97,0,-372.1+s*2,.19,1.98,.22,dark);
    for(let i=0;i<4;i++)B(130.27,.21+i*.42,-372.1+s*2,.81,.085,.12,oak);
  }
  for(let i=0;i<4;i++){
    const h=.3+i*.42;
    B(130.38,h,-372.1,.137,.137,5.62,flax);
    for(let j=-2;j<=2;j++)B(130.38,h-.002,-372.1+j*1.12,.142,.142,.55,[wine,green,blue,wine][i]);
  }
  // The master's press, mounting seat, long reins and schooling whips.
  B(130.18,0,-335.52,.86,2.19,2.51,green);
  B(130.18,2.19,-335.52,.99,.11,2.66,dark);
  for(const s of sides){
    B(130.63,.18,-335.52+s*.61,.06,1.88,1.13,oak);
    B(130.68,.26,-335.52+s*.61,.05,1.69,.965,green);
    B(130.74,1.06,-335.52+s*.14,.077,.108,.044,gilt);
    B(130.28,.01,-338.18+s*.82,.74,.45,.09,oak);
  }
  B(130.28,.46,-338.18,.81,.086,2.15,dark);
  B(129.76,1.83,-338.18,.18,.16,2.15,oak);
  for(let i=-1;i<=1;i++){
    const z=-338.18+i*.62;
    B(129.95,1.88,z,.38,.042,.043,gilt);
    const loop=(a,r)=>[130.08,Y+1.51+.48*r*Math.cos(a),z+.196*r*Math.sin(a)];
    for(let j=0;j<16;j++){
      const a=j*TAU/16,b=(j+1)*TAU/16;
      quad(loop(a,1),loop(a,.86),loop(b,.86),loop(b,1),leather);
    }
    B(130.09,.94,z,.046,.094,.089,gilt);
  }
  for(let i=-2;i<=2;i++){
    const z=-373.2+i*.87;
    B(151.78,0,z,.092,2.26,.092,oak);
    B(151.78,.08,z,.64,.11,.74,dark);
    B(151.78,2.26,z,.156,.076,.156,green);
    register([151.78,Y+1,z],1.7,()=>{
      for(let j=0;j<7;j++)B(151.72,.57+j*.2,z,.033,.05,.05,black);
    });
  }
}

// Looking towards decreasing z, twelve is +y and three is +x.
// Keep a single pair of local meshes per renderer, even across time edits.
export function schoolClock(prepare){
  const model=new Float32Array(16);
  model[10]=model[15]=1;
  // The estate office faces the opposite way. Reuse both hand meshes.
  let officeHeight;
  function pointer(w,length){
    return prepare(localMesh(()=>{
      quad([-w,-.14,0],[w,-.14,0],[w,length-.09,0],[-w,length-.09,0],black);
      tri([-w*1.6,length-.09,0],[w*1.6,length-.09,0],[0,length,0],black);
    }));
  }
  let hour,minute;
  return (camera,minutes,terrain,draw)=>{
    const office=camera.z<=-525.74&&(camera.x+45)**2+(camera.z+525.74)**2<90**2;
    if(!office&&(camera.z< -376.84 || (camera.x-141)**2+(camera.z+376.84)**2>90**2))return;
    hour??=pointer(.054,.64);
    minute??=pointer(.032,.84);
    if(office)officeHeight??=Math.max(...[-60,-30].flatMap(x=>[-525.5,-510.5].map(z=>terrain(x,z))))+.12+8.45;
    model[12]=office?-45:141;
    model[13]=office?officeHeight:terrain(141,-354)+9.72;
    model[10]=office?-1:1;
    function rotate(mesh,period,z){
      const angle=TAU*(minutes%period)/period;
      model[0]=model[5]=Math.cos(angle);
      model[4]=Math.sin(angle);
      model[1]=-model[4];
      if(office){
        model[0]*=-.87; model[4]*=-.87;
        model[1]*=.87; model[5]*=.87;
      }
      model[14]=z;
      draw(mesh,model);
    }
    rotate(hour,720,office?-525.78:-376.78);
    rotate(minute,60,office?-525.80:-376.76);
  };
}
