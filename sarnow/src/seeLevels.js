// Plate XXXVIII. The two upper households have no passage over the hall.
// Keep these enclosed floors separate from the terrain and the wing roofs.
import {house,toHill} from './grounds.js';
import {box,ring,surface,quad,tri,TAU,tint,randomStream} from './mesh.js';

export const seeHeight=level=>house.floor+(level===1?4.2:level===-1?-2.95:0);
function makeLevel(level) {
  const cellar=level<0, h=cellar?2.58:2.86, floor=seeHeight(level);
  const walls=[], furniture=[], rooms=[], parts=[];
  const wood=0x805637, dark=0x513828, lime=cellar?0xbaac95:0xeadfc5;
  for(const s of cellar?[-1]:[-1,1]) {
    const left=cellar?10.6:0;
    const rect=(a,b,c,d)=>[a,Math.min(s*b,s*d),c,Math.max(s*b,s*d)];
    const room=(a,b,c,d,name)=>rooms.push([...rect(a,b,c,d),name]);
    function block(x,y,z,w,d,t,col,material=col===lime?(cellar?27:26):t>Math.max(w,d)?25:w>d?24:23) {
      const [u,v]=toHill(s*y,10.4-x);
      parts.push(()=>{surface(material);box(u,floor+z,v,d,t,w,col,house.angle);});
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
    slab(-.13,.13,cellar?0x756852:0x65412f,!cellar);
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
    furniture.push(rect(17.1,10.72,20.68,14.60));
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
    const ivory=0xefe7cf, iron=0x3f3931, bronze=0xb68b50, pine=0xb28656, bottle=0x334a36;
    const pair=[-1,1], rnd=randomStream(cellar?1839:s<0?1874:1886);
    function turn(x,y,z,r,t,R,col,n=8,material=0) {
      parts.push(()=>{surface(material);ring(...point(x,y,z),r,t,R,col,n);});
    }
    function point(x,y,z) {
      const [u,v]=toHill(s*y,10.4-x);
      return [u,floor+z,v];
    }
    // Keep the joints in the house axes. At the service stair the boards
    // finish on the trimmers, including the narrow strip by the half landing.
    parts.push(()=>{
      const lay=randomStream(1891);
      surface(cellar?16:61);
      const pitch=cellar?.58:.205;
      for(let j=0;5.25+j*pitch<25.5;j++) {
        const a=5.25+j*pitch,b=Math.min(a+pitch,25.5);
        const strips=cellar?[[a,b,20.8]]:[[a,Math.min(b,10.72),20.8],[Math.max(a,10.72),Math.min(b,14.58),17.1],[Math.max(a,14.58),b,20.8]];
        for(const [l,r,max] of strips) {
          if(l>=r) continue;
          const gap=cellar?.011:.004;
          for(let x=left,end;x<max;x=end) {
            const length=cellar?.87:3.5;
            end=Math.min(max,x+length*(x===left&&j%2?.5:1));
            if(end-x<=gap) continue;
            const p=(u,v)=>point(u,v,.004);
            quad(p(x,l),p(end-gap,l),p(end-gap,r-gap),p(x,r-gap),tint(cellar?0xb7a58b:0xac8059,.87+.22*lay()));
          }
        }
      }
    });
    function hanging(x,y) {
      const z=cellar?2.16:2.32;
      turn(x,y,z+.17,.012,h-z-.17,.012,iron,5);
      turn(x,y,z+.09,.142,.087,.053,iron);
      turn(x,y,z-.113,.107,.203,.098,0xfcd196,8,217);
      turn(x,y,z-.16,.078,.047,.127,bronze,8,18);
      for(const a of pair) for(const b of pair)
        block(x+a*.076,y+b*.076,z-.12,.018,.018,.226,iron);
    }
    function shelf(x,y,w,kind='linen') {
      item(x,y,w,.54);
      for(const i of pair) block(x+i*(w/2-.04),y,0,.08,.5,1.94,dark);
      block(x,y,1.97,w+.05,.54,.052,dark);
      for(let j=0;j<5;j++) {
        const z=.18+j*.445;
        block(x,y,z-.06,w,.5,.06,wood);
        if(j===4) continue;
        for(let i=0;i<3;i++) {
          const u=x+(i-1)*w*.281,v=y+.04*(rnd()-.5),width=w*.245;
          if(kind==='linen') {
            const n=2+Math.floor(rnd()*3);
            for(let k=0;k<n;k++) {
              const pale=tint(ivory,.87+.17*rnd());
              block(u+.023*rnd(),v,z+.077*k,width,.40,.075,pale,216);
            }
            // Bind each folded bundle across the exposed faces only.
            parts.push(()=>{
              surface(216);
              const col=s<0?0x5b7780:0x964f40,top=z+.077*n;
              const pt=(a,b,h)=>point(u+.2*width+a,v+b,h);
              for(const side of pair) {
                const b=side*.204;
                quad(pt(0,b,z),pt(.026,b,z),pt(.026,b,top),pt(0,b,top),col);
              }
              quad(pt(0,-.204,top),pt(.026,-.204,top),pt(.026,.204,top),pt(0,.204,top),col);
            });
          } else if(kind==='lamp') {
            for(const off of pair) {
              const a=u+off*.17;
              turn(a,v,z,.097,.055,.061,bronze,8,18);
              turn(a,v,z+.055,.062,.095,.099,j%2?0xd3d0b5:0xb27f43);
              turn(a,v,z+.15,.086,.037,.036,iron);
              turn(a,v,z+.187,.045,.136,.029,0xc7c9b8);
            }
          } else if((i+j)%3===1) {
            for(const off of pair) {
              const a=u+off*.15,c=[0x9c6941,0x718475,0xe1cc9d][j%3];
              turn(a,v,z,.069,.19,.118,c);
              turn(a,v,z+.19,.118,.068,.075,c);
              turn(a,v,z+.258,.087,.034,.087,ivory);
              turn(a,v,z+.265,.089,.009,.089,0x744733);
            }
          } else {
            const c=tint(pine,.76+.29*rnd()),t=.177+rnd()*.13;
            block(u,v,z,width,.411,t,c);
            block(u,v,z+t,width+.019,.43,.029,wood);
            for(const m of pair) block(u+m*.23*width,v,z,.029,.437,t+.033,dark);
            block(u,v+((y<7||y>14&&y<18)?.208:-.208),z+.058,.152,.013,.08,ivory,0);
          }
        }
      }
    }
    // Casks laid on stillages. Quads keep the grain on each stave and
    // avoid burying a stack of solid cylinders inside every cask.
    function cask(x,y,dir) {
      item(x,y,1.17,1.46);
      for(const k of pair) {
        block(x,y+k*.39,.016,1.17,.174,.16,dark);
        for(const j of pair) block(x+j*.416,y+k*.39,.176,.16,.175,.224,wood);
      }
      const centre=.731,n=16;
      const edge=(i,u,r)=>point(x+r*Math.cos(i*TAU/n),y+dir*u,centre+r*Math.sin(i*TAU/n));
      parts.push(()=>{
        for(let i=0;i<n;i++) {
          const band=(a,b,r,t,col)=>quad(edge(i,a,r),edge(i+1,a,r),edge(i+1,b,t),edge(i,b,t),col);
          const shade=tint(wood,.87+.07*((i*7)%5));
          surface(23);
          for(const k of pair) {
            band(0,.34*k,.555,.535,shade);
            band(.34*k,.69*k,.535,.468,shade);
            band(.69*k,.69*k,.468,.441,pine);
            band(.69*k,.656*k,.441,.441,dark);
            tri(edge(i,.656*k,.441),edge(i+1,.656*k,.441),point(x,y+dir*.656*k,centre),0x956740);
            surface(0);
            for(const [u,r] of [[.116,.55],[.394,.53],[.617,.487]])
              band((u-.027)*k,(u+.027)*k,r+.009,r+.002,iron);
            surface(23);
          }
        }
      });
      for(const k of [-2,-1,0,1,2]) {
        const dx=k*.157+.034;
        block(x+dx,y+dir*.658,centre-Math.sqrt(.439**2-dx**2),.007,.006,2*Math.sqrt(.439**2-dx**2),dark);
      }
      turn(x,y,1.284,.056,.037,.05,pine);
      block(x,y+dir*.70,.51,.074,.12,.064,bronze,18);
      turn(x,y+dir*.755,.45,.024,.129,.024,bronze,7,18);
      block(x,y+dir*.755,.579,.105,.02,.021,bronze,18);
      block(x,y+dir*.663,.943,.226,.01,.102,0xe2cda2,0);
      for(const k of [0,1]) block(x,y+dir*.671,.969+k*.037,.133-k*.058,.01,.008,0x58432c,0);
    }
    if(cellar) {
      room(16.98,14.72,20.8,20.35,'Fuel and kindling');
      for(const y of [5.88,8.9,15.34,19.82]) shelf(15.08,y,2.72,'stores');
      shelf(18.99,6,2.65,'lamp');
      for(const [x,y] of [[12,10],[12,18],[15.15,7.28],[15.15,17.3],[18.9,7.34],[15.5,22.85],[19,22.85]]) hanging(x,y);
      // The short ends of the wine room carry a bottle bin and a
      // cooper's bench. Keep a clear aisle from the passage to the bins.
      for(const dir of pair) for(const x of [13.91,15.28,16.65,18.02])
        cask(x,dir===1?21.41:24.45,dir);
      item(20.21,22.96,.68,4.01);
      for(let j=0;j<=5;j++) block(20.21,20.99+j*.79,0,.66,.075,2.09,dark);
      block(20.52,22.97,.04,.046,3.94,2.02,0x3a3025);
      for(let i=0;i<6;i++) {
        block(20.21,22.96,.1+i*.39,.67,4.04,.05,wood);
        if(i===5) break;
        for(let j=0;j<5;j++) {
          const y=21.385+j*.79;
          block(19.859,y,.12+i*.39,.023,.162,.055,ivory,0);
          parts.push(()=>{
            surface(0);
            for(let k=-2;k<=2;k++) {
              if((i+3*j+5*k)%9===0) continue;
              const b=y+k*.124,z=.216+i*.39;
              const edge=(m,a,r)=>point(a,b+r*Math.cos(m*TAU/7),z+r*Math.sin(m*TAU/7));
              for(let m=0;m<7;m++) {
                const c=m<3?0x697250:bottle;
                quad(edge(m,19.997,.06),edge(m+1,19.997,.06),edge(m+1,20.31,.06),edge(m,20.31,.06),c);
                quad(edge(m,19.997,.06),edge(m+1,19.997,.06),edge(m+1,19.92,.023),edge(m,19.92,.023),c);
                tri(edge(m,19.92,.023),edge(m+1,19.92,.023),point(19.92,b,z),(i+j)%2?0x8b4439:0xb6a478);
              }
            }
          });
        }
      }
      item(11.21,24.08,.76,1.94);
      for(const a of pair) for(const b of pair) block(11.21+a*.31,24.08+b*.89,0,.085,.085,.84,dark);
      block(11.21,24.08,.84,.76,1.94,.069,wood);
      block(11.21,24,.909,.5,.37,.054,0x4d3728,0);
      block(11.21,24,.963,.48,.35,.027,ivory,0);
      for(const y of [23.45,23.65]) {
        turn(11.19,y,.909,.059,.205,.059,bottle);
        turn(11.19,y,1.114,.059,.057,.024,bottle);
        turn(11.19,y,1.171,.024,.085,.024,bottle);
      }
      // Split logs on raised bearers. Their sawn ends face the aisle.
      item(18.98,19.49,3.05,1.29);
      for(const a of pair) block(18.98,19.49+a*.47,0,3.05,.13,.135,dark);
      parts.push(()=>{
        const bark=randomStream(1875);
        for(let j=0;j<6;j++) for(let i=0;i<14-j%2;i++) {
          const x=17.59+i*.207+.103*(j%2),z=.24+j*.181,y=18.87+.12*bark(),tone=tint(0x6c5138,.72+.41*bark());
          const p=(k,v)=>point(x+.102*Math.cos(k*TAU/6),v,z+.102*Math.sin(k*TAU/6));
          for(let k=0;k<6;k++) {
            surface(23);
            quad(p(k,y),p(k+1,y),p(k+1,20.09),p(k,20.09),tone);
            surface(0);
            tri(p(k,y),p(k+1,y),point(x,y,z),tint(pine,1-.16*(k%2)));
          }
        }
      });
      item(18.96,15.62,2.91,1.14);
      block(18.96,15.62,.01,2.91,1.14,.47,wood);
      for(const a of pair) block(18.96+a*1.392,15.62,.46,.121,1.14,.29,dark);
      for(let i=0;i<45;i++) block(17.72+.31*(i%9),15.21+.2*Math.floor(i/9),.46,.314,.206,.067+rnd()*.164,tint(0x3d3934,.62+.73*rnd()),0);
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
      // The linen presses flank the passage without crossing the
      // dressing-room doorways or the doors beside the stair.
      for(const y of [5.88,8.83,15.34,19.82]) shelf(15.08,y,2.72);
      for(const y of [6.03,13.77,24.8]) shelf(8.06,y,3.56);
      for(const y of [7.7,15.46,22.9]) hanging(11.91,y);
      hanging(16.05,23.17);
      for(const x of [1.47,2.68,3.89]) for(const y of [9.16,14.83,21.81,24.12]) {
        const col=tint([0x7c4e34,0x4f5641,0x69462d][Math.floor(rnd()*3)],.89+.18*rnd());
        item(x,y,.81,1.5);
        block(x,y,0,.77,1.46,.54,col,216);
        block(x,y,.54,.8,1.5,.084,tint(col,1.19),216);
        for(const j of [-.45,.45]) {
          block(x,y+j,.018,.81,.07,.617,dark);
          block(x+.408,y+j,.424,.016,.089,.118,bronze,18);
        }
        for(const j of pair) {
          block(x+j*.398,y,.3,.024,.274,.04,dark);
          block(x+j*.406,y,.497,.014,.09,.089,bronze,18);
        }
        block(x+.094,y-.14,.625,.18,.24,.006,ivory,0);
      }
      for(const [x,y] of [[19.52,7.14],[17.65,21.95],[19.49,21.95]]) {
        item(x,y,1.07,2.12);
        for(const a of pair) for(const b of pair) {
          block(x+a*.497,y+b*1.008,0,.071,.071,b<0?1.1:.76,dark,25);
          turn(x+a*.497,y+b*1.008,b<0?1.1:.76,.061,.056,.027,wood);
        }
        block(x,y,.299,1.07,2.12,.11,wood);
        block(x,y,.409,1.03,2.07,.18,ivory,216);
        block(x,y+.34,.589,1.06,1.42,.08,s<0?0x738178:0x798391,216);
        for(const a of pair) block(x+a*.517,y+.34,.36,.04,1.41,.31,s<0?0x657369:0x677282,216);
        block(x,y-.74,.589,.84,.44,.15,0xfff9e9,216);
        block(x,y-.31,.669,1.04,.176,.043,ivory,216);
        block(x,y-1,.37,1.04,.09,.64,dark);
        block(x,y-.95,.684,.87,.024,.25,wood);
        for(const v of [.77,.82,.88]) block(x,y+v,.67,1.04,.023,.004,ivory,216);
      }
      item(18.57,21.29,.59,.68);
      block(18.57,21.29,0,.59,.68,.65,wood);
      block(18.57,21.29,.65,.63,.71,.05,dark);
      turn(18.57,21.29,.70,.082,.185,.038,0xf1e3c8);
      turn(18.57,21.29,.885,.028,.12,.039,0xa9b9b1);
      for(const y of [18.02,19.07,15.88]) {
        const top=y<17?.42:.79;
        item(19.76,y,.79,.81);
        block(19.76,y,0,.76,.78,top,wood);
        block(19.76,y,top,.79,.81,.047,y<17?dark:0xcabca4,16);
        turn(19.76,y,top+.047,.166,.14,.302,ivory,12);
        turn(19.76,y,top+.187,.318,.023,.312,0xe5efea,14);
        turn(19.76,y,top+.21,.263,.002,.263,y<17?dark:0x9eb8b4,14);
        if(y>17) {
          block(20.61,y,1.02,.078,.73,.916,dark);
          block(20.565,y,1.074,.021,.626,.817,0xa8bcbd,0);
        }
      }
      for(const y of [7.4,12,23.2]) {
        block(20.66,y,.85,.065,1.34,1.48,wood);
        block(20.56,y,.793,.27,1.46,.081,ivory);
        for(const j of [-.285,.285]) for(const k of [1,1.58]) block(20.62,y+j,k,.04,.51,.52,0xb6cdcd,41);
      }
    }
  }
  return {walls,furniture,rooms,build(){surface(0);for(const draw of parts) draw();surface(0);}};
}
export const upperHouse=makeLevel(1), northCellar=makeLevel(-1);
