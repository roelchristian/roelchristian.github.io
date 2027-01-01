// Joinery and fittings shared by the two working courts. All distances
// along a front are in the local frame of that particular range.
import {surface,quad,tri,tint,TAU,randomStream} from './mesh.js';

const iron=0x373832, oak=0x936541, lead=0x575852;

// A closed lantern below the eaves on a forged triangular wall bracket.
export function yardLamp({p,block,roof},u,h,v,side) {
  const a=v+.43*side;
  block(u,h+.18,v+.085*side,.13,.43,.11,iron);
  block(u,h+.48,v+.32*side,.052,.047,.56,iron);
  for(const s of [-.02,.02]) {
    const q=(y,d)=>p(u+s,h+y,v+d*side);
    quad(q(.2,.09),q(.25,.09),q(.48,.38),q(.48,.32),iron);
  }
  block(u,h+.32,a,.044,.17,.044,iron);
  roof(u,h+.21,a,.39,.39,.129,.11,.11,lead,false,0,false);
  // Use the existing dusk-to-dawn glass slots rather than adding
  // point lights to the estate-wide fragment loop.
  surface(2,55+Math.floor(Math.abs(u)*10)%6);
  block(u,h-.18,a,.274,.39,.274,0xc8ad76);
  surface(0);
  block(u,h-.21,a,.345,.045,.345,iron);
  for(const s of [-1,1]) for(const t of [-1,1])
    block(u+.136*s,h-.18,a+.136*t,.023,.4,.023,iron);
}

// The cart doors have a heavy oak lining and iron straps with a
// drop latch. Model the fine ironwork in relief on the door face.
export function gateIron({block,p},u,v,w,h,side) {
  const face=(x,y,r,t,d,col)=>{
    const pt=(a,b)=>p(x+a,y+b,v+d*side);
    quad(pt(-r/2,0),pt(r/2,0),pt(r/2,t),pt(-r/2,t),col);
  };
  for(const s of [-1,1]) {
    const x=u+s*w*.5;
    surface(25);
    block(x+s*.088,.04,v+.078*side,.16,h,.225,0x765033);
    surface(0);
    face(x+s*.088,.035,.16,.42,.193,iron);
    for(const y of [.36,h-.34]) {
      face(x-s*.367,y,.92,.072,.152,iron);
      face(x,y-.042,.068,.151,.161,0x554c42);
      for(const k of [.17,.62]) face(x-s*k,y+.02,.036,.036,.169,0xaa9983);
    }
  }
  face(u,1.12,.52,.066,.156,iron);
  block(u+.1,1.026,v+.167*side,.079,.16,.082,lead);
}

// Two spare tyres and a repaired wheel under the smithy windows.
// Lean each tyre in towards the wall, with the foot on the ground.
export function wheelwright({p,block},v) {
  for(const [u,r,d,spokes] of [[-10.17,.69,.045,false],[-9.33,.58,.16,false],[-7.81,.73,.09,true]]) {
    const pt=(angle,radius,dz=0)=>{
      const y=r+Math.sin(angle)*radius;
      return p(u+Math.cos(angle)*radius,y,v+.44+d-.21*y+dz);
    };
    const rim=(i,r,offset)=>pt(i*TAU/24,r,offset);
    for(let i=0;i<24;i++) {
      quad(rim(i,r,-.046),rim(i+1,r,-.046),rim(i+1,r,.046),rim(i,r,.046),iron);
      const inner=r-(spokes?.091:.024);
      quad(rim(i,r,.046),rim(i+1,r,.046),rim(i+1,inner,.046),rim(i,inner,.046),spokes?oak:iron);
      if(spokes && i%2===0) {
        const a=i*TAU/24;
        quad(pt(a-.28,.085),pt(a+.28,.085),pt(a+.038,inner),pt(a-.038,inner),oak);
      }
    }
    if(spokes) {
      block(u,r-.104,v+.44+d-.21*r,.208,.208,.41,oak);
      block(u,r-.063,v+.671+d-.21*r,.126,.126,.056,iron);
    }
  }
}

// A few courses of split billets against each cottage under a plank cap.
// Visible end grain only. The mass of the pile occludes the inner faces.
export function woodpile({p,block},v,count,seed) {
  const rand=randomStream(seed), u=6.45, h=count*.185, centre=v-.46;
  block(u,0,centre,2.66,h,.67,0x584430);
  for(let i=0;i<count;i++) {
    const z=centre-.34-rand()*.078;
    for(let j=0;j<14;j++) {
      const x=u+(j-6.5)*.19, y=i*.185+.088;
      const pt=(a,b)=>p(x+a,y+b,z);
      const col=tint(0xc89a67,.7+.43*rand());
      const split=-.073+rand()*.146;
      quad(pt(-.087,-.061),pt(-.07,.057),pt(split,.085),pt(.09,-.04),col);
      tri(pt(-.087,-.061),pt(.09,-.04),pt(.055,-.092),tint(col,.91));
      tri(pt(split,.085),pt(.09,-.04),pt(.07,.069),tint(col,1.06));
    }
  }
  for(const s of [-1,1]) block(u+s*1.377,-.1,centre,.093,h+.21,.7,0x745035);
  block(u,h+.015,centre,3.01,.069,.98,oak);
}

// Folded hip covers. Each wing lies on its own roof plane, with a
// raised central roll from the corner of the soffit to the ridge cap.
export function hipCovers({p},W,D,h,rise,ridge,halfCap,colour) {
  surface(0);
  for(const a of [-1,1]) for(const b of [-1,1]) {
    const at=(t,u,y,v)=>p(a*(W/2+(ridge-W)*t/2-u),h+rise*t+y,b*(D/2+(halfCap-D/2)*t-v));
    const crown=t=>at(t,0,.076,0);
    for(const s of [-1,1]) {
      const lip=t=>at(t,s<0?.139:0,.016,s>0?.139:0);
      quad(lip(0),lip(1),crown(1),crown(0),tint(colour,s<0?.89:1.07));
    }
  }
}
