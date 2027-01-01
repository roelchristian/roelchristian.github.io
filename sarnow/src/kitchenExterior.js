// Kitchen court, 1885. Wall details are shared with the room schedule.
// Surface faces carry most of the mouldings. Keep the relief of each
// sill, threshold and eave even when the applied ironwork is not loaded.
import {kitchen,kitchenUpper,kitchenAttic} from './servicePlan.js';
import {elevation,doorHood} from './estateJoinery.js';
import {palette as C} from './palacePalette.js';
import {quad,tri,ring,surface} from './mesh.js';
import {register} from './exteriorDetail.js';
import {roomAt} from './illumination.js';
import {hearth} from './hearths.js';

const pair=[-1,1], zinc=0x4b625e, green=0x385849, copper=0x62837a, brick=0xa96144;
function arch({p},r,base,rise,v,col,lip=.125) {
  const point=(i,k)=>{
    const a=Math.PI*i/8;
    return p((r+k)*Math.cos(a),base+(rise+k)*Math.sin(a),v);
  };
  for(let i=0;i<8;i++)quad(point(i,0),point(i+1,0),point(i+1,lip),point(i,lip),col);
}

function opening(b,base,upper,range,door) {
  const face=elevation(b.x,base,b.z,b.vertical?'z':'x',b.dx||b.dz);
  const {p,panel,block}=face, w=b.width, r=w/2;
  if(door) {
    // The shared shell cutter opens the transom surround for a moving leaf.
    surface(16);
    block(0,-.06,.34,w+.39,.204,.68,C.plinth);
    block(0,.14,.09,w+.32,.15,.55,C.stone);
    doorHood(face,w,2.49,false,true);
    const rise=range?.45:.59;
    surface(15,roomAt(p(0,2.8,0)));
    const point=i=>p(r*Math.cos(i*Math.PI/8),2.71+rise*Math.sin(i*Math.PI/8),.04);
    for(let i=0;i<8;i++)tri(p(0,2.71,.04),point(i),point(i+1),C.glass);
    surface(16);
    arch(face,r,2.71,rise,.052,C.ivory);
    block(0,2.67+rise,.09,.16,.22,.17,C.stone);
    surface(0);
    return;
  }
  const sill=upper?5.56:range?1.05:1.15, h=upper?1.63:range?1.64:2.42, head=sill+h;
  surface(16);
  block(0,sill-.115,.067,w+.39,.115,.33,C.stone);
  panel(0,sill,.02,w+.29,h+.12,C.ivory);
  if(upper||range) block(0,head+.1,.046,w+.43,.073,.135,C.stone);
  else {
    arch(face,r,head,.31,.036,C.ivory);
    block(0,head+.28,.077,.19,.22,.16,C.stone);
  }
  surface(15,b.guarded?0:roomAt(p(0,sill,0),.78));
  panel(0,sill,.032,w,h,C.glass);
  if(!upper&&!range) {
    const point=i=>p(r*Math.cos(i*Math.PI/8),head+.31*Math.sin(i*Math.PI/8),.042);
    for(let i=0;i<8;i++)tri(p(0,head,.042),point(i),point(i+1),C.glass);
  }
  surface(17);
  for(const i of pair)panel(i*(r-.035),sill,.05,.069,h,C.frame);
  panel(0,sill,.059,.067,h+(upper||range?0:.3),C.frame);
  for(let j=0;j<=3;j++)panel(0,sill+(h-.055)*j/3,.054,w,.055,C.frame);
  const shutters=!range&&!upper&&!b.guarded&&!b.vertical;
  if(shutters) for(const i of pair)panel(i*(r+.49),sill,.063,.6,h,green);
  if(b.guarded) for(let i=-3;i<=3;i++)panel(i*w/8,sill,.092,.032,h,C.iron);
  if(b.vent) panel(0,head+.54,.047,.86,.23,zinc);
  register(p(0,sill+h/2,0),2.35,()=>{
    surface(17);
    for(const i of pair) {
      panel(i*w/4,sill,.062,.024,h,C.frame);
      if(shutters) {
        const u=i*(r+.49);
        for(let j=0;j<13;j++)panel(u,sill+.17+.168*j,.07,.46,.042,0x66806a);
        for(const t of [.16,h-.16])block(u-i*.18,sill+t,.086,.28,.055,.042,C.iron);
      }
    }
    if(b.guarded)for(const j of [.27,h-.27])block(0,sill+j,.103,w+.16,.04,.04,C.iron);
    if(b.vent)for(let j=0;j<4;j++)panel(0,head+.56+.054*j,.06,.83,.018,C.stone);
    surface(0);
  });
  surface(0);
}

function dormer(b,y) {
  const {p,panel,block}=elevation(b.x,y,b.z,'x',b.dx);
  // Returns penetrate the lower slate pitch, leaving no daylight at the cheeks.
  surface(30);
  block(0,.37,.38,1.47,1.56,2.42,C.plaster);
  surface(15,roomAt(p(0,.9,1.61),.18));
  panel(0,.83,1.603,1.06,.94,C.glass);
  surface(17);
  for(const i of [-1,0,1])panel(i*.53,.82,1.616,.065,.99,C.ivory);
  for(const a of [.79,1.28,1.76])panel(0,a,1.619,1.17,.07,C.ivory);
  tri(p(-.94,1.91,1.63),p(.94,1.91,1.63),p(0,2.48,1.63),C.ivory);
  surface(11);
  for(const i of pair)quad(p(i*.94,1.91,1.68),p(0,2.48,1.68),p(0,2.48,-1),p(i*.94,1.91,-1),C.slate);
  surface(0);
}
function kitchenRoof(x,y,z,w,d,h,frame) {
  const {block,roof}=frame(x,y,z);
  surface(16);
  block(0,4.26,0,w+.2,.17,d+.2,C.stone);
  block(0,4.43,0,w+.33,.076,d+.33,C.ivory);
  // Polish broken hip. Two independent snow-bearing slopes and a low
  // plaster knee at the break. A pair of stacks flank the lantern.
  roof(0,h,0,w+.94,d+.94,2.2,w-3.2,d-3.2,C.slate,false,11);
  surface(30);block(0,h+2.2,0,w-3.2,.25,d-3.2,C.ivory);
  roof(0,h+2.43,0,w-2.78,d-2.78,2.77,.21,d-w,C.slate,false,11,false);
  const ridge=h+5.2;
  block(0,ridge-.04,0,.31,.109,d-w+.12,zinc);
  for(const b of kitchenAttic.windows)if(!b.vertical)dormer(b,y+h);
  for(const side of pair) {
    const v=side*d*3/14, top=ridge+(side>0?1.16:.76), n=side>0?3:2;
    surface(30);
    block(-.53,h+2.4,v,.86,top-h-2.4,1.44,C.plaster);
    surface(37);
    block(-.53,top-.62,v,.93,.62,1.52,brick);
    block(-.53,top-.25,v,1.02,.12,1.62,0x8c4739);
    surface(16);
    block(-.53,top,v,1.09,.13,1.7,C.stone);
    for(let j=0;j<n;j++) {
      const a=z+v+(j-(n-1)/2)*.47;
      surface(0);
      ring(x-.53,y+top+.13,a,.207,.414,.163,brick,8);
      ring(x-.53,y+top+.544,a,.19,.09,.201,brick,8);
      ring(x-.53,y+top+.634,a,.144,.005,.144,0x352e2b,8);
      if(j===1)hearth([x-.53,y+top+.64,a],n===3?'range':'bake');
    }
  }
  surface(17);
  block(0,ridge-.8,0,2.34,1.95,2.34,0x313933);
  for(let j=0;j<6;j++)block(0,ridge+j*.184,0,2.41,.076,2.41,0x91a294);
  for(const i of pair)for(const j of pair)
    block(i*1.15,ridge-.68,j*1.15,.15,1.86,.15,C.ivory);
  roof(0,ridge+1.15,0,2.96,2.96,1.05,.19,.19,copper,false,11);
  ring(x,y+ridge+2.2,z,.042,1.2,.034,C.iron,7);
  ring(x,y+ridge+2.34,z,.123,.174,.075,0xb38c48,8);
  tri([x,y+ridge+3.4,z],[x,y+ridge+2.95,z],[x,y+ridge+3.12,z+.9],copper);
  surface(0);
}
export function kitchenFront(x,y,z,w,d,h,frame,range) {
  const {block,roof}=frame(x,y,z);
  surface(30);block(0,-.31,0,w,h+.31,d,C.plaster);
  surface(13);block(0,-.76,0,w+.12,1.29,d+.12,C.plinth);
  surface(16);
  for(const [a,b,c,col] of [[.53,.08,.19,C.stone],[h-.44,.13,.21,C.stone],[h-.31,.14,.39,C.ivory]])
    block(0,a,0,w+c,b,d+c,col);
  for(const i of pair)for(const j of pair) {
    block(i*(w/2-.19),.61,j*(d/2-.19),.48,h-1.05,.48,C.stone);
    register([x+i*w/2,y+h*.5,z+j*d/2],h*.54,()=>{
      surface(16);
      for(let t=.63;t<h-.79;t+=.41) {
        const r=(t % .82) > .41 ? .53 : .37;
        block(i*(w/2-r/2+.08),t,j*(d/2-r/2+.08),r,.381,r,C.ivory);
      }
      surface(0);
    });
  }
  const belongs=b=>b.side&&Math.abs(b.x-x)<=w/2+.01&&Math.abs(b.z-z)<=d/2+.01;
  for(const b of kitchen.windows)if(belongs(b))opening(b,y,false,range,false);
  for(const b of kitchen.doors)if(belongs(b))opening(b,y,false,range,true);
  if(range)roof(0,h,0,w+.76,d+.76,1.44,w-d,.18,C.slate,false,11);
  else {
    for(const b of kitchenUpper.windows)opening(b,y,true,false,false);
    kitchenRoof(x,y,z,w,d,h,frame);
    // Ochre oval over the central door, with an incised heraldic bend.
    const {p}=elevation(x-w/2,y,z,'x',-1);
    surface(16);
    for(const [r,v,col] of [[.43,.16,C.stone],[.35,.18,C.ivory],[.27,.2,0xb09562]]) {
      const edge=i=>p(r*Math.cos(i*Math.PI/7),3.91+1.12*r*Math.sin(i*Math.PI/7),v);
      for(let i=0;i<14;i++)tri(p(0,3.91,v),edge(i),edge(i+1),col);
    }
    quad(p(-.21,4.04,.211),p(-.14,4.14,.211),p(.21,3.78,.211),p(.14,3.68,.211),C.ivory);
    for(const i of pair)for(const j of pair) {
      const face=elevation(x+i*w/2,y,z+j*(d/2-.74),'x',i);
      face.block(0,.09,.125,.125,h-.55,.125,zinc);
      face.block(0,h-.52,.189,.265,.31,.297,zinc);
      register(face.p(0,h/2,.12),h/2+.35,()=>{
        surface(0);
        for(const a of [.19,1.56,3.78,5.93,7.78])face.block(0,a,.13,.163,.061,.167,C.iron);
        face.block(0,.061,.248,.15,.125,.34,zinc);
      });
    }
  }
  surface(0);
}

// Leave the panes clear. Paired sash bars and arched fanlights maintain
// views across the lawn from inside the two-way serving passage.
export function servingGallery(x,y,z,w,d,frame) {
  const {block,roof}=frame(x,y,z);
  surface(14);
  block(0,-.14,0,w,.2,d,0xbeb19b);
  for(const sign of pair)block(sign*(w/2-.32),.06,0,.1,.008,d,0x786c5c);
  block(0,.06,0,.056,.008,d,0x786c5c);
  surface(17);
  block(0,3.19,0,w+.07,.16,d,0xd6c29c);
  for(const sign of pair) {
    const u=sign*(w/2-.15);
    surface(30);
    block(u,-.15,0,.3,1,d,C.plaster);
    surface(16);
    block(u,.85,0,.38,.09,d,C.stone);
    block(u,3.1,0,.39,.12,d,C.ivory);
    surface(17);
    for(let i=0;i<=5;i++) {
      const a=d*(i/5-.5);
      block(u,.94,a,.21,2.17,.215,green);
      if(i===5)continue;
      const mid=a+d/10,face=elevation(x+u,y,z+mid,'x',sign);
      arch(face,d/10-.15,2.45,.55,0,green,.086);
      block(u,2.396,mid,.074,.086,d/5,green);
      for(const k of [-1,0,1])block(u,.94,mid+k*.53,.056,1.46,.049,green);
      for(const h of [1.42,1.9])block(u,h,mid,.059,.044,d/5,green);
      register(face.p(0,2,0),1.75,()=>{
        surface(17);
        for(const t of [-.49,.02,.49]) {
          const a=t-.025,b=t+.025;
          quad(face.p(-.021,2.47,0),face.p(.021,2.47,0),
            face.p(Math.sin(b)*1.07,2.47+Math.cos(b)*.52,0),
            face.p(Math.sin(a)*1.07,2.47+Math.cos(a)*.52,0),C.ivory);
        }
        surface(0);
      });
    }
  }
  roof(0,3.43,0,w+.46,d+.12,.88,.18,d+.12,C.slate,false,11);
  surface(0);
}

// The coping and base are part of the enclosure. Carry each end pier
// above the wall and fold the two iron leaves flat along its outer face.
export function courtGates(terrain) {
  for(const [x,z,side] of [[80,-45,'x'],[105.1,-63,'z']])for(const sign of pair) {
    const a=x+(side==='z'?sign*2.1:0), b=z+(side==='x'?sign*2.1:0), y=terrain(a,b);
    const {p,block,panel}=elevation(a,y,b,side,-1);
    surface(16);
    block(0,-.3,0,.72,3.22,.72,C.stone);
    block(0,0,0,.81,.45,.81,C.plinth);
    block(0,2.7,0,.81,.09,.81,C.ivory);
    block(0,2.92,0,.92,.15,.92,C.ivory);
    ring(a,y+3.07,b,.285,.15,.185,C.stone,8);
    ring(a,y+3.22,b,.185,.25,.067,C.stone,8);
    surface(0);
    for(const h of [.27,1.68,1.93])block(sign*1.23,h,.285,1.87,.07,.062,C.iron);
    for(let j=0;j<11;j++)panel(sign*(.39+.173*j),.22,.306,.044,1.89,C.iron);
    register(p(sign*1.23,1.35,.28),1.7,()=>{
      surface(18);
      for(let j=0;j<11;j++) {
        const u=sign*(.39+.173*j);
        tri(p(u-.062,2.1,.31),p(u+.062,2.1,.31),p(u,2.23,.31),0x92743b);
      }
      surface(0);
    });
  }
  surface(0);
}
