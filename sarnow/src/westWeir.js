// Local s follows the carriageway. Positive t runs towards the mill.
import {quad,tri,ring,surface,tint,randomStream} from './mesh.js';
import {ribbon} from './current.js';

export function westGrade(s) {
  const d=Math.abs(s);
  return d<7.8 ? .85+.42*(1-(d/7.8)**2)**2 : .85-.23*(d-7.8)/2.2;
}

export function westWeir(beam,p) {
  const rand=randomStream(1876),iron=0x303c39,stone=0xb2a28a;
  const deck=(s,t,h=0)=>p(s,t,westGrade(s)+h);
  // Gravel runs flush with the splayed approaches. Each kerb and handrail
  // follows the same stations as the crown, with no steps at the piers.
  const stations=[-10,-7.8,...Array.from({length:21},(_,i)=>.75*(i-10)),7.8,10];
  for(let i=1;i<stations.length;i++) {
    const a=stations[i-1],b=stations[i],onSpan=a>=-7.5 && b<=7.5;
    const band=(t,h,u,k,c)=>quad(deck(a,t,h),deck(b,t,h),deck(b,u,k),deck(a,u,k),c);
    surface(5);
    band(-2.075,0,2.075,0,0xd4c1a1);
    for(const side of [-1,1]) {
      const t=2.075*side,h=onSpan ? .115 : 0;
      surface(16);
      band(t,-.16,t,h,0xa99a81);
      const cap=tint(0xd3c3a6,.94+.07*rand());
      if(!onSpan) continue; // No coplanar kerb over the gravel ramp.
      band(t,h,t-.16*side,h,cap);
      band(t-.16*side,h,t-.16*side,0,stone);
      surface(0);
      for(const y of [.235,1.04]) {
        const r=side*(y>.5?.05:.027),m=side*1.99;
        band(m-r,y,m-r,y+.057,iron);
        band(m+r,y,m+r,y+.057,iron);
        band(m-r,y+.057,m+r,y+.057,0x49504a);
        band(m-r,y,m+r,y,0x222d2a);
      }
    }
  }
  // Barrel vault. A narrow shadow joint separates the projecting key
  // from the other voussoirs. Keep the spandrels behind the arch ring.
  surface(16);
  const arch=s=>.77-.039*s*s;
  for(let i=-7;i<=7;i++) {
    const a=(i-.5)*.6,b=(i+.5)*.6;
    const soffit=(s,t)=>p(s,t,arch(s));
    quad(soffit(a,-2.04),soffit(b,-2.04),soffit(b,2.04),soffit(a,2.04),0x625748);
    for(const side of [-1,1]) {
      const t=2.04*side;
      quad(soffit(a,t),soffit(b,t),deck(b,t,-.035),deck(a,t,-.035),0x8a806b);
      const front=t+side*(i ? .065 : .135);
      const wedge=u=>[a+.009,b-.009,b-.018,a+.018].map((s,j)=>
        p(s,u,arch(s)+(j<2?(i?0:-.06):(i ? .285 : .395))));
      const f=wedge(front),r=wedge(t-.01*side);
      quad(...f,i?tint(0xc7b494,.93+.09*rand()):0xe1d2b4);
      for(let j=0;j<4;j++) quad(f[j],f[(j+1)%4],r[(j+1)%4],r[j],0x87765f);
    }
  }
  for(const end of [-1,1]) {
    beam(6*end,0,-.74,3,4.08,1.42,0x998c74);
    beam(8.75*end,0,-.74,2.5,4.08,1.29,0x998c74);
    for(const side of [-1,1]) {
      for(const [a,b] of [[4.5,6],[6,7.5],[7.5,7.8],[7.8,10]]) {
        const t=side*2.04;
        const base=a<7.5 ? .665 : .54;
        quad(p(end*a,t,base),p(end*b,t,base),deck(end*b,t,-.035),deck(end*a,t,-.035),stone);
      }
      for(let k=0;k<3;k++)
        beam(end*(7.93+.85*k),side*(2.23+.11*k),-.61,.85,.46,1.41-.1*k,stone);
    }
  }
  // Dressed pedestals and iron flats with lozenge centres. Keep the
  // filigree two-sided and planar, reserving solid sections for the rails.
  for(const t of [-1.99,1.99]) {
    surface(16);
    for(const s of [-7.5,-3.75,3.75,7.5]) {
      const y=westGrade(s);
      beam(s,t,y-.15,.42,.41,.38,stone);
      beam(s,t,y+.23,.335,.34,.84,0xc6b69a);
      beam(s,t,y+1.07,.44,.44,.095,0xd3c4ab);
      beam(s,t,y+1.165,.355,.355,.055,stone);
    }
    surface(0);
    const flat=(a,h,b,k,w=.018)=>{
      const d=w/Math.hypot(b-a,k-h),u=d*(k-h),v=d*(a-b);
      quad(deck(a+u,t,h+v),deck(b+u,t,k+v),deck(b-u,t,k-v),deck(a-u,t,h-v),iron);
    };
    for(let j=-10;j<10;j++) {
      const s=.75*(j+.5);
      for(const q of [-1,1]) {
        flat(s+.188*q,.275,s+.188*q,1.05);
        flat(s,.31,s+.188*q,.665);
        flat(s,.995,s+.188*q,.665);
      }
      flat(s,.285,s,1.05,.024);
      if(j%5===0) beam(s-.375,t,westGrade(s-.375)+.11,.07,.07,.94,iron);
    }
  }

  // Revet the water face of each shoulder. Two staggered courses of
  // pitching break the earthen bank at ordinary water level.
  for(const side of [-1,1]) {
    for(let i=0;i<10;i++) {
      const s=side*(4.99+i*.96);
      for(let k=0;k<2;k++){
        const t=-2.39-.61*k-.12*rand();
        beam(s+.19*k*side,t,-.58,.94,.81,1.11-.28*k+.09*rand(),
          tint(0xa59e88,.8+.24*rand()));
      }
    }
  }

  // The stop boards sit in slots below the parapet. Keep the winding
  // screws low and accessible from the two stone cheeks.
  for(const sign of [-1,1]) {
    const s=sign*3.06;
    surface(16);
    beam(s,2.95,-.55,.72,1.77,1.31,stone);
    beam(s,2.95,.76,.82,1.76,.115,0xd2c3a6);
    surface(0);
    beam(s,3.15,.875,.34,.36,.15,iron);
    ring(...p(s,3.15,1.025),.049,.43,.049,iron,6);
    beam(s,3.15,1.455,.54,.055,.051,iron);
    beam(s+.23*sign,3.15,1.506,.053,.053,.113,0x776144);
  }
  surface(52);
  beam(0,3.15,-.72,5.53,.19,.65,0x554533);

  // Three shallow lips below the vault. Reuse the stream's animated
  // current and let the final sheet disappear into the pond's foam field.
  const flow=ribbon(false,5.4);
  flow(p(2.7,1.8,.019),p(-2.7,1.8,.019),.22,5.4);
  for(let k=0;k<3;k++) {
    const lip=3.38+k*1.23,y=.029-k*.058;
    const row=(t,h)=>flow(p(2.7,t,h),p(-2.7,t,h),.17,5.4);
    row(lip,y);
    row(lip+.12,y-.014);
    row(lip+.29,y-.065);
    surface(16);
    beam(0,lip-.4,-.72,5.67,.8,y+.69,0x756d57);
    for(const side of [-1,1]) {
      const s=side*(3.12+.075*rand());
      beam(s,lip+.72,-.51,.96,1.31,y+.68,0x817e65);
      beam(s,lip+.73,y+.155,1.03,1.32,.088,0xa8a189);
    }
    surface(0);
    for(let j=0;j<31;j++) {
      const s=(j+rand())*.17-2.64,t=lip+.3+.29*rand(),h=y-.056;
      tri(p(s,t,h),p(s+.04+.12*rand(),t,h),p(s+.024,t+.18*rand(),h+.022*rand()),0xc9d8cc);
      const v=.02+.076*rand();
      tri(p(s,t,h+v),p(s+.016,t,h+v),p(s,t+.009,h+v+.033),0xe0ece5);
    }
  }
  flow(p(2.7,6.9,-.168),p(-2.7,6.9,-.168),.25,5.4);
  surface(0);
}
