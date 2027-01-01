import {furnishSchool} from './ridingFittings.js';
// Long axis east–west, with the central north door opening into the manège.
// Window openings, stair, lining and the full truss profile survive Basic.
import {box,ring,hip,quad,tri,surface} from './mesh.js';
import {register} from './exteriorDetail.js';
import {ground} from './estate.js';
import {carveShield} from './sarnRelief.js';
import {sand,rise,steps} from './ridingHallPlan.js';

const wall=0xe2c799,ashlar=0xf5e6c7,stone=0xb3a088,oak=0x65452f,
  pine=0x92633b,slate=0x505956,green=0x324d42,brass=0xb99455,iron=0x302e28;
const sides=[-1,1];

// A rectangular section between two points in an elevation, extruded
// in the direction normal to the façade.
function slope(p,x,y,u,v,d,w,c) {
  const r=w*.5/Math.hypot(x-u,y-v),a=(v-y)*r,b=(x-u)*r;
  const face=m=>[p(x-a,y-b,m),p(x+a,y+b,m),p(u+a,v+b,m),p(u-a,v-b,m)];
  const l=face(d-w/2),h=face(d+w/2);
  quad(...l,c);quad(...h,c);
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(l[i],h[i],h[j],l[j],c);}
}

export function buildRidingHall() {
  const Y=ground(141,-354)-sand;
  const p=(x,y,z)=>[141+x,Y+y,z-354];
  const b=(x,y,z,w,h,d,c)=>box(...p(x,y,z),w,h,d,c);
  surface(13);
  b(0,-.12,0,23.5,.12+sand,45.5,0xc3a578);
  surface(0);
  for(const side of sides)for(const end of [true,false]) {
    const half=end?12:23,count=end?5:11;
    // Keep the north opening in line with the outdoor gate, a metre east
    // of centre. Distribute the difference across the five bays either side.
    const edge=i=>{
      if(end || side>0)return (i/count-.5)*(half*2-.5);
      return i<=5?-22.75+i*3.88:1.35+(i-6)*4.28;
    };
    const at=(u,y,d)=>end?p(u,y,side*(23+d)):p(side*(12+d),y,u);
    const block=(u,y,d,w,h,t,c)=>box(...at(u,y,d),end?w:t,h,end?t:w,c);
    // High windows with clear panes. The arch spandrels are filled to the
    // outer and inner wall lines, leaving the actual fanlight unobstructed.
    for(let i=0;i<count;i++) {
      const pitch=edge(i+1)-edge(i),u=(edge(i+1)+edge(i))/2;
      const door=i===(count-1)/2 && (end||side<0);
      const r=door?2:1.16,base=door?4.22:5.32;
      surface(16);
      for(const sign of sides){
        const span=pitch/2-r;
        block(u+sign*(r+span/2),-.16,-.22,span,8.36,.44,wall);
      }
      if(!door){
        block(u,-.16,-.22,r*2,2.76,.44,wall);
        block(u,2.47,-.05,r*2+.48,.14,.64,ashlar);
        block(u,2.61,-.22,.07,2.71,.08,green);
        block(u,3.95,-.22,2*r,.074,.08,green);
      }
      block(u,base+r,-.22,2*r,8.2-base-r,.44,wall);
      surface(0);
      for(const sign of sides){
        block(u+sign*(r+.09),door?0:2.6,.03,.18,door?base:base-2.6,.13,ashlar);
        if(door) {
          block(u+sign*3,.06,.14,1.95,4.1,.13,green);
          for(const y of [.46,3.53])block(u+sign*3,y,.22,1.85,.11,.06,iron);
        }
      }
      block(u,base,-.23,2*r,.105,.16,green);
      const arc=(i,t,d)=>at(u+Math.cos(i*Math.PI/10)*t,base+Math.sin(i*Math.PI/10)*t,d);
      for(let j=0;j<10;j++){
        for(const d of [0,-.44]){
          const top=k=>at(u+r*Math.cos(k*Math.PI/10),base+r,d);
          quad(arc(j,r,d),arc(j+1,r,d),top(j+1),top(j),wall);
        }
        quad(arc(j,r,0),arc(j+1,r,0),arc(j+1,r,-.44),arc(j,r,-.44),ashlar);
        quad(arc(j,r,.06),arc(j+1,r,.06),arc(j+1,r+.19,.06),arc(j,r+.19,.06),ashlar);
      }
      block(u,base+r-.1,.055,.29,.44,.17,ashlar);
      if(!door){
        block(u,-.12,0,pitch,.9,.16,stone);
        block(u,.06,-.47,pitch,1.42,.1,oak);
        block(u,1.46,-.5,pitch,.1,.16,pine);
      }
      register(at(u,4,0),5,()=>{
        for(let j=2;j<10;j+=2){
          const a=j*Math.PI/10;
          slope(at,u,base,u+r*Math.cos(a),base+r*Math.sin(a),-.22,.046,green);
        }
        if(door) {
          for(const sign of sides){
            slope(at,u+sign*2.16,.57,u+sign*3.84,3.54,.23,.12,oak);
            block(u+sign*3.75,1.41,.27,.12,.31,.08,brass);
          }
        } else {
          for(const s of sides) {
            block(u+s*.57,2.6,-.22,.045,2.7,.055,green);
            block(u,3.95+s*.67,-.22,2*r,.04,.07,green);
          }
        }
      },()=>{
        if(!door)for(let j=1;j<6;j++)block(u,.06+j*.23,-.531,pitch,.013,.015,iron);
      });
    }
    for(let i=0;i<=count;i++){
      const u=edge(i);
      block(u,-.16,-.1,.52,8.25,.55,ashlar);
      block(u,-.15,.04,.76,1.03,.48,stone);
      block(u,7.46,.06,.81,.33,.48,ashlar);
    }
    block(0,7.82,0,half*2+.78,.43,.86,ashlar);
    if(end){
      tri(at(-12,8.2,0),at(12,8.2,0),at(0,13.2,0),wall);
      for(const s of sides)slope(at,s*11.8,8.23,0,13.08,.12,.28,ashlar);
      if(side<0)register(at(0,10,0),2,()=>carveShield((u,v,d)=>at(u*.00155,10.15+v*.00155,d*.001)));
      else for(const s of sides)block(s*.42,9.2,.05,.72,1.55,.12,green);
    }
  }
  surface(42);
  hip(...p(0,8.24,0),25.14,47.2,5.19,0,47.2,slate);
  surface(0);
  b(0,13.36,0,.3,.18,47.25,iron);
  for(const z of [-14,14]){
    b(0,12.79,z,1.94,1.72,2.6,iron);
    for(let j=0;j<5;j++)b(0,13.51+j*.2,z,2.05,.09,2.71,green);
    hip(...p(0,14.51,z),2.49,3.09,.88,.09,.09,slate);
    ring(...p(0,15.37,z),.1,.78,.01,brass,6);
  }
  for(let i=-5;i<=5;i++){
    const z=i*4.08;
    b(0,7.41,z,23.32,.33,.27,oak);
    b(0,7.75,z,.25,5.44,.23,oak);
    for(const side of sides){
      slope(p,side*11.65,8.34,0,13.19,z,.24,oak);
      slope(p,0,7.69,side*5.89,10.65,z,.17,pine);
    }
    if(i%2===0){
      ring(...p(0,6.13,z),.03,1.28,.03,iron,5);
      ring(...p(0,5.6,z),.22,.53,.29,0xe5c77f,8);
      ring(...p(0,6.09,z),.35,.24,.04,iron,8);
    }
  }
  // The tan is darker where horses turn. Keep the fine hoof marks local.
  for(const side of sides){
    surface(13);
    b(side*8.6,sand-.005,-3,1.7,.011,31,0xb59469);
    b(0,sand-.005,-3+side*15.5,16,.011,1.7,0xb59469);
    surface(0);
    for(const z of [-13,-3,7])register(p(side*8.6,sand,z),6,()=>{
      for(let i=0;i<18;i++){
        const a=side*8.6+.36*Math.cos(i*4.8+z),u=z+i*.52-4.5;
        b(a,sand+.006,u,.125,.006,.14,0x987954);
      }
    });
  }
  // Boarded stair and a heated viewing box, clear of the stable door.
  const board=(x,y,z,w,h,d,c)=>b(x,y,z-3,w,h,d,c);
  const H=sand+rise;
  furnishSchool(Y);
  surface(23);
  board(8.8,sand,21.8,5.6,rise,7.6,oak);
  for(let i=0;i<steps;i++)board(10.31,sand,10+(i+.5)*8/steps,2.62,(i+1)*rise/steps,8/steps,pine);
  for(let i=0;i<3;i++)board(5.84-i*.33,sand,23.6,.33,.24*(3-i),1.4,pine);
  surface(0);
  slope((z,y,x)=>p(x,y,z-3),10,1,18,H+1,9,.1,oak);
  for(let i=0;i<=8;i++)board(9,sand+i*rise/8,10+i,.1,1.01,.1,oak);
  for(let i=0;i<=10;i++)board(6,H,18+i*.74,.105,1,.105,oak);
  board(6,H+.96,21.76,.15,.1,7.62,pine);
  board(7.5,H,18,3,1,.13,green);
  board(9.85,H+.41,24.8,.24,3.05,.24,iron);
  board(10.52,H,24.8,1.04,2.05,1.07,green);
  board(10.52,H+2.05,24.8,1.16,.12,1.16,ashlar);
  board(10,H+.23,24.8,.06,.48,.55,iron);
  board(11,H+.41,21.5,.7,.15,3,0x803b2e);
  board(11.35,H,21.5,.14,1.08,3,oak);
  for(const z of [20.1,22.9])board(11,H,z,.68,.46,.12,oak);
  register(p(8,H,18),6,()=>{
    for(let j=0;j<6;j++)board(10.52,H+.31*j,24.8,1.07,.04,1.1,brass);
    for(let j=0;j<=10;j++)board(6,H+.17,18+j*.74,.16,.09,.16,brass);
    for(let j=0;j<6;j++)board(7.75,H+.24+j*.58,17.93,2.96,.09,.08,pine);
  });
}
