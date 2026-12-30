// Plate XXXVIII. The two upper households have no passage over the hall.
// Keep these enclosed floors separate from the terrain and the wing roofs.
import {house,toHill} from './grounds.js';
import {box,ring,surface} from './mesh.js';

export const seeHeight=level=>house.floor+(level===1?4.2:level===-1?-2.95:0);
function makeLevel(level) {
  const cellar=level<0, h=cellar?2.58:2.86, floor=seeHeight(level);
  const walls=[], furniture=[], rooms=[], parts=[];
  const wood=0x805637, dark=0x513828, lime=cellar?0xbaac95:0xeadfc5;
  for(const s of cellar?[-1]:[-1,1]) {
    const left=cellar?10.6:0;
    const rect=(a,b,c,d)=>[a,Math.min(s*b,s*d),c,Math.max(s*b,s*d)];
    const room=(a,b,c,d,name)=>rooms.push([...rect(a,b,c,d),name]);
    function block(x,y,z,w,d,t,col) {
      const [u,v]=toHill(s*y,10.4-x);
      parts.push(()=>box(u,floor+z,v,d,t,w,col,house.angle));
    }
    function solid(a,b,c,d) {
      walls.push(rect(a,b,c,d));
      block((a+c)/2,(b+d)/2,0,c-a,d-b,h,lime);
      block((a+c)/2,(b+d)/2,0,c-a+.036,d-b+.036,.16,dark);
    }
    function partition(vertical,p,a,b,gaps=[]) {
      const segment=(l,r)=>vertical?solid(p-.12,l,p+.12,r):solid(l,p-.12,r,p+.12);
      for(const m of gaps) {
        segment(a,m-.51);
        block(vertical?p:m,vertical?m:p,2.12,vertical?.24:1.02,vertical?1.02:.24,h-2.12,lime);
        block(vertical?p:m,vertical?m:p,2.06,vertical?.29:1.13,vertical?1.13:.29,.095,wood);
        for(const j of [-.51,.51]) block(vertical?p:m+j,vertical?m+j:p,0,vertical?.29:.07,vertical?.07:.29,2.1,wood);
        a=m+.51;
      }
      segment(a,b);
    }
    const V=(...args)=>partition(true,...args), H=(...args)=>partition(false,...args);
    const mid=(left+20.8)/2;
    function slab(z,t,col,opening) {
      if(!opening) return block(mid,15.375,z,20.8-left,20.25,t,col);
      block((left+17.1)/2,15.375,z,17.1-left,20.25,t,col);
      for(const [a,b] of [[5.25,10.72],[14.58,25.5]])
        block(18.95,(a+b)/2,z,3.7,b-a,t,col);
    }
    slab(-.13,.13,cellar?0xa49079:0xad8561,!cellar);
    slab(h,.14,lime,cellar);
    for(let i=6;i<25;i+=1.7) {
      const end=cellar&&i>10.6&&i<14.7?17.1:20.8;
      block((left+end)/2,i,h-.14,end-left,.15,.14,wood);
    }
    for(const x of [left,20.8]) V(x,5.25,25.5);
    for(const y of [5.25,25.5]) H(y,left,20.8);
    V(13.33,5.25,cellar?20.35:25.5,cellar?[7.5,11.86,17.51]:[7.12,12,17.48,22.22]);
    V(16.98,5.25,9.46,[7.35]);
    V(16.98,9.46,14.72,[10.16]);
    V(16.98,14.72,20.35,cellar?[17.51]:[15.88,18.66]);
    for(const y of [9.46,14.72,20.35]) H(y,cellar&&y===20.35?10.6:13.33,20.8,cellar&&y===20.35?[12.24]:[]);
    room(16.98,9.46,20.8,14.72,'Stair landing');
    room(16.98,5.25,20.8,9.46,cellar?'Lamp room':'Attendant’s room');
    room(13.33,5.25,16.98,9.46,cellar?'Stores':'Linen presses');
    room(13.33,14.72,16.98,20.35,'Stores');
    if(cellar) room(left,20.35,20.8,25.5,'Wine cellar');
    furniture.push(rect(17.1,10.72,20.7,14.65));
    // A pair of open flights and a level turning platform. Build once
    // per storey, with thin treads so the lower stair retains headroom.
    const bottom=cellar?0:-4.2, rise=cellar?2.95:4.2, n=cellar?9:12;
    const run=2.86/n, step=rise/(2*n);
    for(const side of [-1,1]) {
      for(let i=0;i<n;i++) {
        const y=10.72+(i+.5)*run;
        const z=bottom+(side<0?i+1:2*n-i)*step;
        const x=18.675+side*.775;
        block(x,y,z-step-.055,1.55,run,step+.02,wood);
        block(x,y,z-.035,1.55,run+.026,.035,0xc48c57);
        block(18.675+side*.04,y,z,.044,.044,.89,dark);
        block(18.675+side*.04,y,z+.86,.08,run+.01,.075,wood);
      }
    }
    block(18.75,14.08,bottom+rise/2-.17,3.3,1,.17,wood);
    block(18.675,10.74,bottom,.12,.12,1.12,dark);
    block(18.675,10.74,bottom+rise,.12,.12,1.12,dark);
    // Close the exposed edges of the two slabs and guard unused lanes.
    const top=bottom+rise, lip=cellar?.37:.35;
    block(17.04,12.65,top-lip,.12,3.86,lip,lime);
    block(20.5,12.65,top-lip,.2,3.86,lip,lime);
    block(18.75,14.64,top-lip,3.3,.12,lip,lime);
    block(18.75,10.66,top-lip,3.3,.12,lip,wood);
    function guard(x,z) {
      block(x,10.74,z+.92,1.54,.092,.085,wood);
      for(let j=-4;j<=4;j++) block(x+.17*j,10.74,z,.044,.044,.94,dark);
    }
    if(!cellar) guard(17.9,top);
    if(cellar||s>0) {
      guard(19.45,bottom);
      if(!cellar) block(18.75,12.65,bottom-.1,3.3,3.86,.1,wood);
    }
    const item=(x,y,w,d)=>furniture.push(rect(x-w/2,y-d/2,x+w/2,y+d/2));
    function shelf(x,y,w) {
      item(x,y,w,.51);
      for(const i of [-1,1]) block(x+i*(w/2-.04),y,0,.08,.5,1.94,dark);
      for(let j=0;j<5;j++) {
        block(x,y,.12+j*.445,w,.5,.06,wood);
        if(j<4) for(let i=0;i<3;i++) block(x+(i-1)*w*.281,y,.18+j*.445,w*.255,.4,.15+.058*((i+j)%3),cellar?0x9b774d:0xe9e2ce);
      }
    }
    shelf(15.08,5.88,2.72); shelf(15.08,19.82,2.72);
    if(cellar) {
      room(16.98,14.72,20.8,20.35,'Fuel and kindling');
      shelf(15.08,8.9,2.72); shelf(15.08,15.34,2.72);
      for(const y of [21.44,24.14]) for(let x=13.87;x<20;x+=1.4) {
        item(x,y,.94,.94);
        const [u,v]=toHill(s*y,10.4-x);
        parts.push(()=>{
          ring(u,floor,v,.41,.56,.49,wood,14);
          ring(u,floor+.56,v,.49,.56,.41,wood,14);
          for(const z of [.12,.53,.95]) ring(u,floor+z,v,z===.53?.51:.46,.06,z===.53?.51:.46,0x423d36,14);
        });
      }
      for(let i=0;i<3;i++) {
        item(18+i*.84,19,.74,1.62);
        for(let j=0;j<8;j++) block(18+i*.84,19,j*.112,.73-.04*(j%3),1.58,.103,0x664536+j*0x040302);
      }
      shelf(18.99,6,2.65);
      for(let i=0;i<5;i++) {
        const [u,v]=toHill(-6,10.4-18-i*.48);
        parts.push(()=>ring(u,floor+.18,v,.105,.29,.078,0xb48e4c,8));
      }
    } else {
      V(5.4,5.25,9.15,[7.4]); V(5.4,13.15,25.5,[18.61]);
      V(10.6,5.25,9.15,[7.4]); V(10.6,13.15,25.5,[18.61]);
      for(const y of [16.7,20.9]) H(y,5.4,10.6,[7.76]);
      solid(5.6,9.35,10.4,12.95);
      H(16.92,16.98,20.8);
      room(13.33,20.35,20.8,25.5,'Chamber for two');
      room(0,5.25,5.4,25.5,'Luggage room');
      room(5.4,5.25,10.6,25.5,'Linen presses');
      room(16.98,14.72,20.8,16.92,'Closet');
      room(16.98,16.92,20.8,20.35,'Washroom');
      for(const y of [6.03,15.94,21.56]) shelf(8.06,y,3.56);
      for(const x of [1.78,2.79,3.81]) for(const y of [8.08,15.21,19.59,23.16]) {
        item(x,y,.77,1.46);
        block(x,y,0,.77,1.46,.54,wood); block(x,y,.54,.8,1.5,.08,0xa1784d);
        for(const j of [-.45,.45]) block(x,y+j,0,.81,.07,.63,dark);
      }
      for(const [x,y] of [[19.52,7.14],[17.65,21.95],[19.49,21.95]]) {
        item(x,y,1.07,2.12);
        block(x,y,0,1.07,2.12,.41,wood); block(x,y,.41,1.03,2.07,.18,0xf9f0dc);
        block(x,y+.34,.59,1.06,1.42,.08,0x797f78); block(x,y-.74,.59,.84,.44,.15,0xfff9e9);
        block(x,y-1,0,1.1,.09,1.01,dark);
      }
      for(const y of [18.02,19.07,15.88]) {
        const [u,v]=toHill(s*y,10.4-19.76);
        item(19.76,y,.76,.78);
        block(19.76,y,0,.76,.78,y<17?.42:.79,wood);
        parts.push(()=>ring(u,floor+(y<17?.42:.79),v,.18,.16,.32,0xf6f4e3,14));
      }
      for(const y of [7.4,12,18.5,23.2]) {
        block(20.66,y,.85,.065,1.34,1.48,wood);
        for(const j of [-.285,.285]) for(const k of [1,1.58]) block(20.62,y+j,k,.04,.51,.52,0xb6cdcd);
      }
    }
  }
  return {walls,furniture,rooms,build(){surface(0);for(const draw of parts) draw();}};
}
export const upperHouse=makeLevel(1), northCellar=makeLevel(-1);
