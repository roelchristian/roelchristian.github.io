import {openShell} from './serviceLeaves.js';
// Lower mill, Plate XXV B. Footprints registered on the western bridge.
// The plan gives no elevations. The timber framing and machinery are conjectural.
import {sedgeWind} from './herbs.js';
import {mill as mainMill,wheel,floatRadius,countershaft} from './millPlan.js';
import {ribbon,spray} from './current.js';
import {roomAt} from './illumination.js';
import {inscription} from './lettering.js';
import {box,ring,quad,tri,hip,TAU,tint,surface,randomStream} from './mesh.js';

const ranges=[
  mainMill,
  [-468.61,266.51,7.06,11.76],
  [-466.55,222.88,8.04,13.92],
  [-473.51,172.29,8.24,16.67],
  [-435.96,197.09,9.02,12.75],
  [wheel[0],wheel[2],8.6,5.5]   // wheel
];
const timber=0x714832, oak=0x9e704b, walnut=0x785237, iron=0x393c39, dark=0x483326;
const stone=0x998774, plaster=0xe7d4ae, tile=0x914f3c;
const bridgeX=-442.72727,bridgeZ=232.58;
const wellX=-468.61,wellZ=202.98;
// Survey stations [x,z,water level,half width]. The upper leat holds the
// dam level along the contour. Spend the head at the breast, not the tail.
export const millProfile=[
  [-424,255,-.202,2],[-427,247,-.21,2],[-430.5,242.5,-.215,2],[-434.88,238.27,-.22,2],
  [-438.5,235.2,-.225,2],[bridgeX,bridgeZ,-.23,2],[-447,231,-.235,2],
  [-450.5,228,-.24,1.9],[-452,224,-.245,1.8],[-452,204,-.26,1.8],
  [-452,184,-.275,1.8],[-452,164,-.29,1.8],[-452,144,-.305,1.8],
  [-453,138,-.31,1.9],[-456,133,-.315,2.3],[-462,130.43,-.32,3.7],
  [-465,130.43,-.323,4.5],[-470,130.43,-.325,4.5],[-471.4,130.43,-.326,4.5],
  [-479,130.43,-.33,4.5],[-484,130.43,-.34,2],[-488,130.43,-.345,1.2],
  [-492.12,130.43,-.35,1.2],[-492.54,130.43,-.68,1.2],[-492.87,130.43,-1.65,1.2],
  [-493.53,130.43,-2.48,1.2],[-494.35,130.43,-2.94,1.2],
  [-495.27,130.43,-3.10,1.2],[-496.19,130.43,-3.105,1.2],[-499,130.43,-3.13,1.3],
  [-504,130.43,-3.16,1.6],[-510,130.43,-3.21,1.9],[-517,129,-3.28,2],
  [-524,128,-3.47,2.1]
];
// The waste sluice carries overflow past a stopped wheel.
const channel=millProfile;
export const wasteProfile=[[-470.7,134.93,-.326,.7],[-470.7,136.5,-.38,.7],[-472,137,-.4,.7],
  [-486,137,-.46,.7],[-491,137,-.53,.7],[-498,137,-2.93,.7],
  [-502,136,-3.09,.7],[-505,134,-3.14,.7],[-507,131.6,-3.19,.7]];
const bywash=wasteProfile;
export const millRace=channel.map(([x,z])=>[x,z]);
export const millBypass=bywash.map(([x,z])=>[x,z]);
export const raceWidth=i=>2*channel[i][3];
function reaches(rows) {
  return rows.slice(1).map(([u,v,y,r],i)=>{
    const [x,z,h,w]=rows[i],dx=u-x,dz=v-z,e=Math.max(r,w)+1.1;
    return {x,z,h,w,dx,dz,dh:y-h,dw:r-w,k:1/(dx*dx+dz*dz),
      l:Math.min(x,u)-e,r:Math.max(x,u)+e,b:Math.min(z,v)-e,t:Math.max(z,v)+e};
  });
}
const cuts=[...reaches(channel),...reaches(bywash)];
function sectionAt(x,z,h,block) {
  if(x< -528 || x> -420 || z<124 || z>259) return h;
  // The sunken drive well sits immediately inside the cheek wall.
  if(Math.abs(x-wheel[0])<1.25 && z>=127.9 && z<130) return block?true:Math.min(h,-1.35);
  for(const a of cuts) {
    if(x<a.l || x>a.r || z<a.b || z>a.t) continue;
    const m=x-a.x,n=z-a.z;
    const t=Math.max(0,Math.min(1,(m*a.dx+n*a.dz)*a.k));
    const d=Math.hypot(m-t*a.dx,n-t*a.dz)-a.w-t*a.dw;
    if(block) {
      if(d<.52) return true;
    } else if(d<.96) {
      const u=Math.min(1,(.96-d)/.89);
      const bed=a.h+t*a.dh-.92;
      h+=Math.min(0,bed-h)*u*u*(3-2*u);
    }
  }
  return h;
}
export const raceBlocked=(x,z)=>sectionAt(x,z,false,true);
export const raceBed=(x,z,h)=>sectionAt(x,z,h,false);

function buildRace(terrain) {
  const rnd=randomStream(1895);
  function line(rows,main) {
    const banks=rows.map(([x,z,y,r],i)=>{
      const a=rows[Math.max(0,i-1)],b=rows[Math.min(i+1,rows.length-1)];
      const theta=Math.atan2(b[1]-a[1],b[0]-a[0]);
      const c=Math.cos(theta),s=Math.sin(theta);
      return (side,h,extra=0)=>[x-side*(r+extra)*s,h,z+side*(r+extra)*c];
    });
    // The fine vertex grid is only needed beside the moving paddles.
    // The masonry channel is cut .92 m below the surveyed waterline.
    // Preserve the paddle clock over the wheel. Elsewhere use the actual
    // widths of the leat, forebay, waste sluice and tailrace.
    const normal=main?4:1.4;
    let flow=ribbon(false,normal);
    for(let i=0;i<rows.length;i++) {
      const b=banks[i],[,,y]=rows[i];
      if(main && (i===21 || i===30)){
        flow=ribbon(i===21,normal);
        const a=banks[i-1],h=rows[i-1][2];
        flow(a(-1,h),a(1,h),.92,2*rows[i-1][3]);
      }
      flow(b(-1,y),b(1,y),.92,2*rows[i][3]);
    }
    surface(0);
    for(let i=1;i<rows.length;i++) {
      const a=banks[i-1],b=banks[i],[x,z,y]=rows[i],h=rows[i-1][2];
      const boards=main && i<15;
      const top=(q,j)=>main && j>=30?Math.min(.65,Math.max(q+.42,terrain(rows[j][0],rows[j][1]+3.4))):.65;
      for(const s of [-1,1]) {
        if(main && s===-1 && i===18) continue; // waste opening
        const pit=main && s===1 && (i===27 || i===28);
        const u=pit?-1.1:top(h,i-1),v=pit?-1.1:top(y,i);
        const e=boards?.22:.37;
        quad(a(s,h-1.42),a(s,u),b(s,v),b(s,y-1.42),boards?dark:tint(stone,.72+.12*rnd()));
        quad(a(s,u),a(s,u,e),b(s,v,e),b(s,v),boards?oak:stone);
        quad(a(s,u,e),a(s,h-1.42,e),b(s,y-1.42,e),b(s,v,e),boards?timber:stone);
        if(boards && i!==5) box(...b(s,-.69,.1),.22,1.45,.22,timber);
        if(boards && i>=9 && i<=12) {
          for(let j=1;j<5;j++) box(x+s*1.9,-.69,z+j*4,.22,1.45,.22,timber);
          const u=x+s*3.12,v=z+rnd()*18,H=terrain(u,v)-.03;
          sedgeWind(3,H);
          for(let k=0;k<9;k++) {
            const dx=rnd()-.5,dz=rnd()-.5;
            tri([u+dx,H,v+dz],[u+dx+.08,H,v+dz],[u+dx*1.2,H+.25+.5*rnd(),v+dz*1.2],0x7e853e);
          }
          surface(0);
        }
      }
    }
    return banks;
  }
  const banks=line(channel,true);
  line(bywash,false);
  spray();
  // Dressed quarter-circle breast, just clear of the buckets.
  const arc=(i,s)=>[wheel[0]+3.09*Math.cos(i*TAU/40),wheel[1]-3.09*Math.sin(i*TAU/40),wheel[2]+s*1.2];
  for(let i=0;i<10;i++) quad(arc(i,-1),arc(i,1),arc(i+1,1),arc(i+1,-1),tint(stone,i%2?.72:.82));
  // Shut-off gate immediately above the wheel. A second screw opens
  // the relief sluice on the far side of the forebay.
  for(const [x,z,w,angle] of [[-489,130.43,2.4,TAU/4],[-470.7,135.23,1.4,0]]) {
    for(const s of [-1,1]) box(x+s*(w/2+.1)*Math.cos(angle),-.95,z+s*(w/2+.1)*Math.sin(angle),.21,3.65,.25,dark,angle);
    for(let k=0;k<5;k++) box(x,-.17+k*.22,z,w,.216,.16,timber,angle);
    box(x,2.38,z,w+.62,.23,.3,oak,angle);
    ring(x,.89,z,.056,2.1,.056,iron,6);
    box(x,2.96,z,.93,.08,.08,iron,angle);
  }
  // Pedestrian crossing on the old byre path, clear of the sluices.
  for(let i=0;i<35;i++) box(-475.5,.7,124.6+i*.4,2.3,.15,.39,tint(oak,.82+.18*rnd()));
  for(const x of [-476.58,-474.42]){
    box(x,.44,131.2,.21,.26,13.6,dark);
    for(let j=0;j<6;j++) box(x,j===1||j===4?-1.4:.64,124.7+j*2.6,.13,j===1||j===4?3.25:1.21,.13,timber);
    box(x,1.82,131.2,.14,.1,13.5,oak);
  }
  const head=banks[0],yaw=Math.atan2(-3,8);
  box(...head(0,-.93),4.18,.43,.31,dark,yaw);
  for(const side of [-1,1]) box(...head(side,-.64,.04),.34,2.19,.41,oak,yaw);
  for(let j=-8;j<=8;j++) box(...head(j*.1085,-.5),.052,1.59,.09,iron,yaw);
  for(const h of [.59,1.066]) box(...head(0,h),4.37,.151,.51,timber,yaw);
  // Sluice cheeks, sliding boards, lifting screw and handle.
  const [x,z]=millRace[3],theta=Math.atan2(-7.3,-8)+Math.PI/2;
  for(const s of [-1,1]) {
    box(x+s*2.08*Math.cos(theta),.24,z+s*2.08*Math.sin(theta),.32,3.46,.43,dark,theta);
  }
  for(let j=0;j<5;j++) box(x,.61+.245*j,z,3.93,.232,.18,timber,theta);
  box(x,3.19,z,4.96,.29,.37,oak,theta);
  ring(x,1.8,z,.07,2.12,.07,iron,8);
  box(x,3.82,z,1.41,.09,.09,iron,theta);
  // Plank crossing on trestles.
  for(let i=0;i<24;i++) box(bridgeX,.69,bridgeZ-4.3125+i*.375,4.4,.16,.364,tint(oak,.9+.16*rnd()));
  for(const s of [-1,1]) {
    const u=bridgeX+s*2.13;
    box(u,.54,bridgeZ,.26,.24,9.2,dark);
    for(let i=-2;i<=2;i++) box(u,.38,bridgeZ+i*2.15,.17,1.59,.17,timber);
    for(const h of [1.24,1.81]) box(u,h,bridgeZ,.16,.12,9.1,oak);
  }
}

// The axle runs along z. Water enters from +x at the breast and leaves
// beneath the floats towards -x. Only the lower assembly uses material 6.
function waterwheel() {
  const [x,y,z]=wheel,N=24;
  const pt=(i,r,d,h=y)=>[x+r*Math.cos(i*TAU/N),h+r*Math.sin(i*TAU/N),z+d];
  function piece(i,j,r,R,u,v,col) {
    for(const d of [u,v]) quad(pt(i,r,d),pt(j,r,d),pt(j,R,d),pt(i,R,d),col);
    for(const t of [r,R]) quad(pt(i,t,u),pt(j,t,u),pt(j,t,v),pt(i,t,v),col);
    for(const k of [i,j]) quad(pt(k,r,u),pt(k,R,u),pt(k,R,v),pt(k,r,v),col);
  }
  // Twelve facets suffice for the circular ironwork beside the oak rims.
  function drum(h,r,u,v,col) {
    for(let i=0;i<N;i+=2) {
      const a=pt(i,r,u,h),b=pt(i+2,r,u,h),c=pt(i+2,r,v,h),d=pt(i,r,v,h);
      quad(a,b,c,d,col);
      tri(a,b,[x,h,z+u],col);
      tri(d,c,[x,h,z+v],col);
    }
  }
  surface(6);
  drum(y,.2,-2.46,2.53,iron);
  drum(y,.55,-2.01,-1.63,iron);
  for(const s of [-1,1]) {
    const d=.94*s;
    drum(y,.49,d-.17,d+.17,timber);
    for(let i=0;i<N;i++) {
      piece(i,i+1,2.36,2.89,d-.10,d+.10,i%2?timber:dark);
      if(i%3===0) piece(i-.16,i+.16,.27,2.59,d-.105,d+.105,oak);
    }
  }
  // Canted buckets with a timber sole and an inward lip retain the
  // water on the descending side. Omit the hidden faces behind the rim.
  for(let i=0;i<N;i++) {
    const a=(t,s)=>pt(i-.21*t,2.41+(floatRadius-2.41)*t,1.06*s);
    const c=tint(oak,.72+(i%5)*.055);
    quad(a(0,-1),a(0,1),a(1,1),a(1,-1),c);
    quad(pt(i,2.41,-.87),pt(i,2.41,.87),pt(i+1,2.41,.87),pt(i+1,2.41,-.87),dark);
    quad(a(1,-1),a(1,1),pt(i-.34,floatRadius-.02,1.06),pt(i-.34,floatRadius-.02,-1.06),timber);
  }
  surface(16);
  // Bearing pier and dry well for the lower belt pulley.
  box(x,-3.84,z+2.08,1.21,3.17,.82,stone);
  box(x,-1.21,z-1.9,1.66,.15,1.29,stone);
  box(x,-1.14,z-2.46,1.66,1.84,.27,stone);
  box(x,-1.14,z-1.33,1.66,1.59,.21,stone);
  for(const s of [-1,1]) box(x+.77*s,-1.14,z-1.9,.16,1.82,1.26,stone);
  surface(61);
  box(x,y-.32,z+2.08,1.47,.15,.98,walnut);
  box(x,y-.2,z+2.08,.86,.49,.6,iron);
  for(const s of [-1,1]) ring(x+s*.352,y-.31,z+2.08,.052,.69,.052,iron,6);
  // Equal pulleys on an open belt feed the existing gear-floor pit wheel.
  surface(0);
  drum(countershaft,.21,-2.95,-1.54,iron);
  drum(countershaft,.55,-2.01,-1.63,iron);
  for(const s of [-1,1]) box(x+s*.554,y,z-1.82,.032,countershaft-y,.33,0x503327);
  // Open front for wheel inspection. The roof shelters the pit and belt,
  // leaving the buckets visible from the far bank.
  surface(61);
  for(const s of [-1,1]) {
    const u=x+s*4.09;
    for(const v of [-2.38,2.5]) {
      surface(16);
      box(u,-3.8,z+v,.43,4.72,.45,stone);
      surface(61);
      box(u,.92,z+v,.247,2.65,.24,timber);
      box(u,.93,z+v,.275,.17,.27,iron);
      quad([u,2.25,z+v],[u,2.56,z+v],[u-s*.97,3.41,z+v],[u-s*1.27,3.41,z+v],oak);
    }
    box(u,3.46,z,.29,.25,5.52,dark);
    box(x+s*1.03,.45,z-2.25,.17,5.34,.24,timber);
  }
  box(x,4.46,z-2.25,2.33,.21,.79,dark);
  box(x,4.67,z-2.23,.82,.47,.33,iron);
  box(x,3.34,z+2.5,8.43,.23,.26,timber);
  tri([x-4.19,3.55,z+2.5],[x+4.19,3.55,z+2.5],[x,6.46,z+2.5],walnut);
  for(let j=-3;j<=3;j++) box(x+j*.96,3.55,z+2.52,.122,2.91-.67*Math.abs(j),.11,dark);
  surface(42);
  hip(x,3.44,z+.18,9.16,5.64,3.17,.12,5.64,0x635347);
  surface(0);
}

function range([x,z,w,d],index) {
  const mill=index===0,h=mill?10.8:4.13;
  const roof=mill?4.9:3.1;
  surface(16);
  box(x,.24,z,w+.24,1.12,d+.24,stone);
  surface(30);
  box(x,1.36,z,w,h-1.36,d,mill?plaster:0xc6ac87);
  surface(61);
  box(x,h-.32,z,w+.33,.34,d+.38,dark);
  box(x,h,z,w+1.28,.19,d+1.28,timber);
  surface(mill?4:42);
  hip(x,h+.19,z,w+1.32,d+1.32,roof,.21,d-w*.72,index===2?0x55524b:tile);
  surface(0);
  if(index!==3) {
    box(x+.81,h+roof-1.5,z-d*.25,.8,2.52,.91,0x934e3e);
    box(x+.81,h+roof+.87,z-d*.25,1,.25,1.12,dark);
  }
  surface(61);
  box(x,h+roof+.123,z,.371,.221,d-w*.72+.43,dark);
  if(mill) {
    // Ventilated sack loft, pegged rafter tails and rain gutters.
    for(const t of [-1,1]) {
      box(x+6.904*t,10.64,z,.16,.172,32.91,iron);
      for(let j=-15;j<=15;j++) box(x+6.46*t,10.39,z+j*1.047,1.08,.244,.127,oak);
      for(const j of [-1,1]) {
        const a=x+t*4.11,b=z+j*7.07;
        box(a,12.09,b,2.407,1.693,2.35,walnut);
        for(let n=0;n<6;n++) box(a+t*1.22,12.33+.211*n,b,.11,.124,1.92,dark);
        for(const k of [-1,1]) {
          box(a+t*1.24,12.189,b+k*1.044,.135,1.556,.137,oak);
          quad([a+t*1.445,13.79,b+k*1.4],[a+t*1.445,14.71,b],[a-t*2.24,14.71,b],[a-t*2.24,13.79,b+k*1.4],0x743e2b);
        }
        tri([a+t*1.231,13.75,b-1.32],[a+t*1.231,13.75,b+1.32],[a+t*1.231,14.68,b],timber);
        ring(x+t*6.84,.39,z+j*14.81,.091,10.39,.091,iron,8);
      }
    }
  }
  // Projecting timber frame. Treat the centre bay as a cart entrance.
  for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    const len=nx?d:w,n=mill?(nx?9:3):3;
    const part=(offset,bottom,width,height,depth,col,relief=0)=>{
      const front=(nx?w:d)/2+relief;
      box(x+nx*front+nz*offset,bottom,z+nz*front+nx*offset,nx?depth:width,height,nx?width:depth,col);
    };
    const point=(u,y,r)=>[x+nx*((nx?w:d)/2+r)+nz*u,y,z+nz*((nx?w:d)/2+r)+nx*u];
    surface(61);
    for(let i=0;i<=n;i++) {
      const a=len*(i/n-.5);
      part(a,1.34,.19,h-1.34,.18,timber);
      if(mill) for(let j=0;j<3;j++) for(const k of [-1,1]) {
        if(i===0 && k<0 || i===n && k>0) continue;
        const y=4.414+j*3.1;
        quad(point(a,y-.93,.108),point(a,y-.661,.108),point(a+k*.738,y,.108),point(a+k*.997,y,.108),walnut);
      }
    }
    if(mill) {
      surface(16);
      for(let j=0;j<2;j++) {
        const count=Math.ceil(len/1.14)+j;
        for(let p=0;p<count;p++) part(len*((p+.5)/count-.5),.63+j*.342,len/count-.019,.317,.054,
          tint(stone,.85+.058*((p+3*j)%5)),.133);
      }
    }
    const floors=mill?3:1;
    for(let j=0;j<floors;j++) {
      const level=1.36+3.1*j;
      part(0,level,len,.19,.21,timber);
      for(let i=0;i<n;i++) {
        if(mill && nz===1 && i===1) continue;
        const offset=len*((i+.5)/n-.5);
        const cart=!j && nx && i===(n-1)/2-(mill&&nx<0?1:0);
        const lift=mill && nx<0 && i===4;
        if(cart||lift) {
          const sill=lift?.93+3.1*j:.914;
          surface(61);
          part(offset,sill-.093,2.969,2.988,.22,dark,.073);
          for(let m=-5;m<=5;m++) part(offset+m*.246,sill,.235,2.61,.123,
            tint(timber,.91+.054*((m+7)%4)),.167);
          for(const k of [-1,1]) {
            const u=offset+k*1.407;
            part(u,sill-.061,.139,2.837,.218,oak,.239);
            for(const h of [.29,2.19]) part(offset+.907*k,sill+h,.921,.097,.07,iron,.26);
            quad(point(offset+.14*k,sill+.37,.241),point(offset+.14*k,sill+.574,.241),
              point(offset+1.24*k,sill+2.17,.241),point(offset+1.24*k,sill+1.967,.241),oak);
            part(offset+k*.137,sill+1.146,.062,.3,.103,iron,.274);
          }
          part(offset,sill+2.674,3.2,.187,.331,oak,.198);
          if(cart) {
            surface(16);
            for(let k=0;k<2;k++) part(offset,.438,3.32-.19*k,.324+.151*k,.966-.356*k,stone,.497-.178*k);
            if(mill) {
              surface(61);
              part(offset,3.98,1.99,.485,.098,0x384838,.272);
              surface(0);
              inscription('MŁYN',(a,h)=>point(offset-a*.041*nx,4.095+h*.029,.338),plaster);
            }
          }
          continue;
        }
        surface(61);
        part(offset,level+.64,1.52,1.81,.19,dark,.025);
        surface(2,roomAt(point(offset,level+1.48,.1),mill?.59:.17));
        part(offset,level+.76,1.3,1.57,.13,0x303f41,.08);
        surface(61);
        if(mill) {
          for(const k of [-1,1]) {
            part(offset+k*.679,level+.719,.091,1.64,.111,oak,.135);
            part(offset,level+1.529+k*.265,1.361,.048,.09,oak,.139);
            if(j===0 && nx && i!==3 && i!==4) {
              const u=offset+k*1.102;
              for(let m=-1;m<=1;m++) part(u+m*.187,level+.698,.181,1.688,.081,
                tint(0x526251,.93+.075*m),.094);
              for(const h of [.829,2.097]) part(u,level+h,.53,.087,.066,iron,.161);
            }
          }
        }
        part(offset,level+.73,.073,1.64,.075,oak,.14);
        if(!mill) part(offset,level+1.68,1.39,.08,.08,oak,.14);
        part(offset,level+.58,1.73,.11,.42,stone,.12);
      }
    }
  }
  surface(0);
}


// Plate XI, 1874. Keep the gap in the fence open on the path from the ditch.
// Hryć's mother's cottage is the proposed site shown on the earlier sheet.
const cottage=[-531,-19,6.9,12.7], leanTo=[-538,2,5.6,8.8];
// The household occupies the high garden on the far side of the leat.
// All customer traffic and bulk handling stay on the lower terrace.
const granary=[-496,81,21,10],
  house=[-494,182,10,17], bakehouse=[-494,161,6,9],
  cottageHands=[-463,54,13,7], barn=[-496,41,20,9],
  shop=[-501,60,12,7], fuel=[-512,71,5,14];
const settlementBuildings=[granary,house,bakehouse,cottageHands,barn,shop,fuel,
  [-487.97,182,2.1,3.6],[-460,80.5,23,5], // stalls and rear wall
  ...Array.from({length:7},(_,i)=>[-471.4+i*3.8,85.63,.24,.24]),
  [-467,88,6.3,.24],[-451.5,88,3.6,1.06],[-506,70,2,1.6]];
const settlementPaths=[
  [[[-481,101],[-485,98],[-496,91],[-496,86]],3.4],
  [[[-474,97],[-474,91],[-481,81],[-483,67],[-491,52],[-496,45.5]],3],
  [[[-483,67],[-501,69],[-501,63.5]],2.5],
  [[[-501,69],[-505,72],[-509.5,72]],1.6],
  [[[-461,99],[-460,90],[-460,83]],3.4],
  [[[-478,60],[-472,63],[-463,61],[-463,57.5]],1.65],
  [[[-484,182],[-487,182]],1.6],
  [[[-485.5,169],[-487,163],[-491,161]],1.45]
];
const settlementFences=[
  [-501,194,-501,155],[-501,155,-487,155],[-487,155,-487,159],
  [-501,194,-486,194],[-486,194,-486,185],
  [-473,48,-452,48],[-452,48,-452,68],[-452,68,-466,68],
  [-513,34,-485,34],[-513,34,-513,61]
];

function buildSettlement(tree,terrain) {
  // Single-sided details are drawn on the wall face to keep the eaves,
  // shutter outlines and working doors legible without individual boards.
  function rangeShell(lot,h,roof,colour,cover,flue=false) {
    const [x,z,w,d]=lot,y=terrain(x,z),long=w>d;
    surface(16);
    box(x,y-1.4,z,w+.17,1.84,d+.17,stone);
    surface(colour===timber||colour===walnut?61:30);
    box(x,y+.43,z,w,h-.43,d,colour);
    surface(61);
    box(x,y+h-.21,z,w+.93,.24,d+.93,dark);
    surface(cover===tile?4:42);
    hip(x,y+h,z,w+1.1,d+1.1,roof,long?w-d*.66:.2,long?.2:d-w*.66,cover);
    surface(0);
    if(flue) {
      const a=x+(long?w*.23:0),b=z+(long?0:d*.23);
      box(a,y+h+roof-.84,b,.69,1.97,.71,0x985a45);
      box(a,y+h+roof+1,b,.86,.21,.89,dark);
    }
    return y;
  }
  function facade(lot,y,dx,dz) {
    const [x,z,w,d]=lot;
    const p=(u,h,r)=>[x+dx*(w/2+r)+dz*u,y+h,z+dz*(d/2+r)+dx*u];
    function panel(u,h,a,b,c,r=.04) {
      quad(p(u-a/2,h,r),p(u+a/2,h,r),p(u+a/2,h+b,r),p(u-a/2,h+b,r),c);
    }
    function entry(u,h,a,b) {
      surface(61);
      panel(u,h,a+.28,b+.16,dark,.1);
      for(const s of [-1,1]) {
        panel(u+s*a*.251,h,a*.488,b,s===1?walnut:timber,.124);
        for(const v of [.2,.82]) panel(u+s*a*.31,h+v*b,a*.36,.09,iron,.147);
      }
      box(...p(u,h+b,.16),dx?.35:a+.55,.17,dx?a+.55:.35,oak);
    }
    function window(u,h,shutters) {
      surface(61);
      panel(u,h,1.35,1.54,dark);
      surface(2,roomAt(p(u,h+.74,.07),.22));
      panel(u,h+.1,1.15,1.34,0x384648,.06);
      surface(61);
      panel(u,h,.075,1.53,plaster,.08);
      panel(u,h+.82,1.3,.074,plaster,.08);
      if(shutters) for(const s of [-1,1]) {
        panel(u+s*.976,h,.55,1.54,0x425c4f);
        panel(u+s*.976,h+.2,.55,.11,0x344635,.065);
      }
      box(...p(u,h-.09,.1),dx?.29:1.58,.12,dx?1.58:.29,stone);
    }
    return {entry,window,panel};
  }
  for(const lot of [house,bakehouse,cottageHands]) {
    const fine=lot===house,xFront=lot!==cottageHands;
    const y=rangeShell(lot,fine?4.1:3.38,fine?3.54:2.67,
      fine?0xefe2be:0xccb693,fine?tile:0x6a5848,true);
    for(const s of [-1,1]) {
      const side=facade(lot,y,xFront?s:0,xFront?0:s);
      if(s===1) side.entry(0,.13,1.39,2.39);
      else side.window(0,1.24,false);
      for(const u of fine?[-6.35,-3.14,3.14,6.35]:[-3.2,3.2]) side.window(u,1.24,fine);
      const end=facade(lot,y,xFront?0:s,xFront?s:0);
      for(const u of [-1.63,1.63]) end.window(u,1.24,false);
    }
    if(fine) {
      surface(16);
      box(-488,y-.15,182,2.3,.41,3.62,stone);
      surface(61);
      for(const s of [-1,1]) {
        box(-487.17,y+.25,182+1.61*s,.17,2.65,.17,0x425c4f);
        box(-488.06,y+.24,182+1.61*s,1.82,.75,.11,0x425c4f);
        surface(2,roomAt([-488,y+1.8,182+s*1.61],.15));
        box(-488.06,y+1,182+1.61*s,1.64,1.72,.058,0x526163);
        surface(61);
        box(-488.06,y+1,182+1.61*s,.08,1.72,.11,plaster);
      }
      hip(-488,y+2.84,182,2.91,4.13,1.26,.13,1.3,tile);
    }
  }

  for(const lot of [granary,barn,shop]) {
    const store=lot===granary,work=lot===shop;
    const y=rangeShell(lot,store?6.62:4.16,store?3.85:3.2,
      store?0xd6bc91:work?walnut:timber,store?tile:0x594c42,work);
    for(const s of [-1,1]) {
      const front=facade(lot,y,0,s),end=facade(lot,y,s,0);
      surface(61);
      if(s===1) front.entry(0,.12,work?2.36:3.11,3);
      for(const u of work?[-4,4]:[-8,-4,4,8]) {
        if(work) front.window(u,1.31,false);
        else front.panel(u,2.17,1.27,.65,0x28231e);
      }
      if(store) {
        front.panel(0,3.35,21,.25,walnut);
        if(s===1) front.entry(0,3.56,2.04,2.28);
        for(const u of [-8,-4,4,8]) front.panel(u,4.85,1.27,.68,0x28231e);
        for(const u of [-2.4,2.4]) for(const v of [2.17,4.85]) end.panel(u,v,1.22,.67,dark);
      } else for(const u of [-2.2,2.2]) end.panel(u,2.34,1.02,.54,0x2a221b);
    }
    if(store) {
      box(-496,y+6,86.83,.26,.29,2.44,timber);
      ring(-496,y+.7,87.8,.029,5.33,.029,iron,5);
      box(-496,y+.02,86.64,4,.25,1.1,stone);
    }
  }

  // Customers can lead a horse into the covered bays without passing
  // through the private stable. The rail stops short of the cart lane.
  const sy=terrain(-460,82);
  surface(61);
  box(-460,sy-.45,80.5,23,3.87,5,timber);
  const stalls=facade([-460,80.5,23,5],sy,0,1);
  for(let j=0;j<7;j++) {
    box(-471.4+j*3.8,sy-.24,85.63,.24,3.69,.24,dark);
    if(j<6) stalls.entry(-9.5+j*3.8,.1,2.5,2.64);
  }
  box(-460,sy+3.24,85.63,23.3,.26,.29,oak);
  box(-460,sy+3.41,82,24,.2,9,dark);
  surface(42);
  hip(-460,sy+3.6,82,24.2,9.2,3.3,17,.15,0x625249);
  surface(61);
  for(const x of [-470,-467,-464]) box(x,terrain(x,88)-.22,88,.21,1.54,.21,dark);
  box(-467,terrain(-467,88)+1,88,6.3,.18,.22,oak);
  const ty=terrain(-451.5,88);
  surface(16);
  box(-451.5,ty-.12,88,3.6,.85,1.06,stone);
  surface(0);
  box(-451.5,ty+.735,88,3.28,.012,.77,0x435e5b);

  // Millwright's stock under a low hood and a discarded stone by the shop.
  const fy=terrain(-512,71);
  surface(61);
  box(-512.6,fy-.41,71,3.8,2.94,14,dark);
  for(let i=0;i<8;i++) box(-510.1,fy+.05+.26*i,71,1.22,.224,13.71-(i%3)*.39,
    i%2?timber:oak);
  hip(-512,fy+2.51,71,6.1,15,1.59,.15,11,0x564837);
  surface(16);
  const my=terrain(-506,70);
  ring(-506,my-.13,70,.94,.45,.94,stone,12);
  ring(-506,my+.321,70,.16,.01,.16,dark,7);
  surface(0);
  for(const [x,z,h] of [[-499,169,5],[-494,171,4.5],[-489,168,4.8],
      [-488,191.9,6],[-469,65,4.6],[-456,65,5.4],[-455,51,4.4]])
    tree(x,z,h,true,0x78833e);
}

const pathToShed=[[-477,31],[-480,42],[-474,91],[-475.5,124],[-475.5,139],[-479,145],
  [-485.5,169],[-484,182],[-483.5,190],[-476,201],[-473.5,212],[-466.5,214.5],[-466.5,227],[-464.18,227.9]];
export const millPaths=[
  [pathToShed,1.3],
  ...settlementPaths,
  [[[-482,112],[-487.4,112]],3.2],
  [[[-485,98],[-490,92],[-504,92],[-505,108.49],[-501,108.49]],3.5],
  [[[-475.5,139],[-484,141],[-495,141]],1.65],
  [[[-446,160],[-447,202],[-442.73,227.91]],1.8],
  [[[-469,197],[-465.3,200.4],[-463.8,206.72],[-461,203],[-463,191],[-463,178],[-457,170],[-458,144],[-466,141],[-475.5,139]],1.7],
  [[[-464.12,206.36],[-463.63,211.93],[-466.53,214.42]],2.35],
  [[[-512,-20],[-527,-19]],1.45],
  [[[-503,6],[-518,6],[-534.5,2]],1.1],
  [[[-457,185],[-460,191],[-469,197],[-476,201]],2.2],
  [[[-468.6,175],[-466,190],[-469,197]],1.6],
  [[[-442.73,265],[-463,266.5]],2.85]
];

// Split the byre footprint into walls, allowing passage down the centre
// aisle to the opening overlooking the paddles.
const byre=ranges[2];
const [bx,bz,bw,bd]=byre;
const oldStone=[[419.8,530,.6,12],[424,535.7,8,.6],[428.2,532,.6,8],
  [428.2,524.9,.6,1.8],[423,524.3,6,.6],[422,530,1.9,1.9]];
export const millFences=[...settlementFences,[-496,153,-480.7,145.85],[-477.3,144.15,-463,141],
  [-553,-30,-553,10],[-553,10,-518,10],[-553,-30,-518,-30],
  [-518,-30,-518,-22],[-518,-16,-518,3],[-518,8,-518,10]];
export const millBuildings=[...settlementBuildings,...ranges.filter((_,i)=>i!==2),cottage,leanTo,...oldStone,[bx,bz+bd/2,bw,.2],
  [bx-3.1,bz-bd/2,1.9,.2],[bx+3.1,bz-bd/2,1.9,.2],
  [bx-bw/2,bz,.2,bd],[bx+bw/2,bz,.2,bd],[bx-2.8,bz,2.1,bd],[bx+2.9,bz-1.65,2,bd-3.3],
  [-501.29,112.1,1.4,4],[-541,-9,.16,8],[-548,-9,.16,8]];

// Low masonry on the former mill site by the inlet. The atlas gives a
// footprint only. Leave the remnant open, with the runner stone on the turf.
function oldMill() {
  const rng=randomStream(1674);
  for(const [x,z,w,d] of oldStone.slice(0,-1)) {
    const along=w>d,n=Math.round(Math.max(w,d)/.89);
    for(let j=0;j<n;j++) {
      const offset=(j+.5)/n-.5,h=.31+rng()*.61;
      for(let k=0;k<2;k++)
        box(x+(along?offset*w:0),.12+k*.67,z+(along?0:offset*d),
          along?w/n-.012:w,k?h:.67,along?d:d/n-.012,tint(stone,.76+rng()*.36),rng()*.08);
    }
  }
  ring(422,.51,530,.95,.43,.92,0xaca08b,18);
  ring(422,.94,530,.16,.015,.16,dark,8);
  for(let i=0;i<10;i++) {
    const a=i*TAU/10;
    box(422+.55*Math.cos(a),.94,530+.55*Math.sin(a),.68,.01,.027,stone,a+.35);
  }
}

function cowShed() {
  const rnd=randomStream(1844);
  const local=(x,h,z,w,y,d,col)=>box(bx+x,h,bz+z,w,y,d,col);
  local(0,3.67,0,bw+1,.21,bd+1,dark);
  hip(bx,3.87,bz,bw+1,bd+1,2.8,.15,bd-bw,0x5d5342);
  for(const s of [-1,1]) {
    for(let j=0;j<48;j++) {
      const z=bd*((j+.5)/48-.5);
      local(s*bw/2,.54,z,.16,3.14,bd/48-.014,tint(timber,.56+.33*rnd()));
    }
    for(let j=0;j<=4;j++) {
      const z=bd*(j/4-.5);
      local(s*3.81,.45,z,.31,3.28,.26,dark);
      local(0,3.3,z,bw,.32,.19,timber);
      if(j<4 && !(s===1&&j===3)) {
        local(s*1.91,.57,z,.15,1.9,.16,timber);
        for(const h of [1,1.65]) local(s*2.89,h,z,1.93,.16,.14,oak);
        local(s*2.9,.53,z+1.72,1.63,.39,3.32,tint(0xb29557,.73+.25*rnd()));
      }
    }
    local(s*3.03,.52,-bd/2,1.99,3.17,.18,timber);
    local(s*1.98,.54,-bd/2,.19,3.14,.29,dark);
    local(s*3,1.24,-bd/2,1.86,.17,.27,oak);
  }
  for(let i=0;i<24;i++) {
    const off=bw*((i+.5)/24-.5);
    // A single loose shutter has been drawn back at the wheel end.
    if(i>=17&&i<=21) continue;
    local(off,.53,bd/2,bw/24-.013,3.15,.17,tint(timber,.64+.3*rnd()));
  }
  const front=bd/2;
  local(2.5,.53,front,1.71,1.05,.16,dark);
  local(2.5,3.05,front,1.71,.64,.16,dark);
  local(.8,1.58,front-.16,1.69,1.47,.14,oak);
  for(const y of [1.46,3.04]) local(1.66,y,front-.19,4.19,.13,.19,timber);
  local(1.49,2.19,front-.26,.09,.29,.08,iron);
}

function washingYard(tree,terrain) {
  for(const [x,z,w,d] of [cottage,leanTo]) {
    const y=terrain(x,z),house=x===cottage[0],h=house?3.6:2.78;
    box(x,y-2,z,w+.14,2.3,d+.14,stone);
    box(x,y+.29,z,w,h-.29,d,house?0xe3d6b6:timber);
    box(x,y+h-.22,z,w+.74,.25,d+.74,dark);
    hip(x,y+h,z,w+1.34,d+1.34,h*.83,.31,d-w*.68,house?0xa78652:0x675345);
    box(x+w/2,y+.14,z, .18,2.36,house?1.43:2.4,dark);
    box(x+w/2+.08,y+.22,z,.12,2.15,house?1.24:2.22,oak);
    if(!house) continue;
    box(x,y+h+1,z-2.1,.76,2.93,.81,0xb57b5e);
    box(x,y+h+3.91,z-2.1,.96,.19,1.03,dark);
    for(const s of [-1,1]) {
      box(x+w/2,y+1.19,z+s*3.62,.22,1.38,1.12,0x39494e);
      for(const i of [-1,1]) box(x+w/2,y+1.19,z+s*3.62+i*.88,.17,1.38,.52,0x50736a);
      box(x+w/2+.11,y+1.82,z+s*3.62,.09,.08,1.12,plaster);
      box(x+w/2+.11,y+1.19,z+s*3.62,.09,1.38,.08,plaster);
    }
  }
  for(const [a,b,c,d] of millFences) {
    const n=Math.ceil(Math.hypot(c-a,d-b)/2.65);
    for(let j=0;j<=n;j++) {
      const x=a+(c-a)*j/n,z=b+(d-b)*j/n,y=terrain(x,z);
      box(x,y-.3,z,.16,1.61,.16,dark);
      if(j===n) break;
      const u=x+(c-a)/n,v=z+(d-b)/n,t=terrain(u,v);
      for(const h of [.48,1.06]) quad([x,y+h,z],[u,t+h,v],[u,t+h+.14,v],[x,y+h+.14,z],timber);
    }
  }
  for(const x of [-541,-548]) {
    const y=terrain(x,-9)+2.05;
    for(const z of [-13,-5]) box(x,terrain(x,z)-.3,z,.1,y-terrain(x,z)+.49,.1,oak);
    box(x,y,-9,.04,.045,8,dark);
    for(let i=0;i<6;i++) {
      const z=-12.8+i*1.29,edge=y-.87-.23*(i%3);
      quad([x,y,z],[x,y,z+1.15],[x+.31,edge+.15,z+1.14],[x+.21,edge,z],i%2?0xe4dbc7:0xbfcac8);
    }
  }
  for(const [x,z] of [[-548,-23],[-526,6],[-546,5],[-523,-26]]) tree(x,z,7.8,true,0x667c34);
}

function millYard(tree) {
  for(const [x,z,h] of [[-476.6,195.8,8.1],[-469.7,190,7.6],[-462.4,184.1,8.6]])
    tree(x,z,h,true,0x768334);
  // Grain sacks under the hoist on the north side.
  box(-501.29,.52,112.1,1.46,.44,4.1,timber);
  surface(61);
  box(-501.65,9.904,112.1,3.12,.217,.224,dark);
  for(const k of [-1,1]) {
    box(-501.63,10.125,112.1+k*1.349,3.01,.171,.158,oak);
    quad([-503.25,10.27,112.1+k*1.563],[-503.25,11.071,112.1],[-500.13,11.071,112.1],[-500.13,10.27,112.1+k*1.563],tile);
    const a=112.1+k*.114;
    quad([-500.52,8.14,a],[-500.52,8.416,a],[-501.924,9.937,a],[-502.2,9.937,a],oak);
  }
  box(-502.68,9.48,112.1,.361,.465,.296,iron);
  ring(-502.68,2.27,112.1,.024,7.33,.024,0xb69761,7);
  for(let j=0;j<6;j++) {
    const pt=(i,r)=>[-502.68+r*Math.cos(i*TAU/8),2.149+r*Math.sin(i*TAU/8),112.1];
    quad(pt(j,.096),pt(j,.143),pt(j+1,.143),pt(j+1,.096),iron);
  }
  surface(0);
  for(let i=0;i<5;i++) {
    const z=110.58+i*.78,x=-501.29+.13*Math.sin(i*5);
    ring(x,.96,z,.24,.51,.34,0xc3af87,9);
    ring(x,1.47,z,.34,.39,.081,0xceba93,9);
    ring(x,1.86,z,.08,.13,.15,0xd4c59c,7);
  }
  // The little flock between the well and the shed on XI B.
  for(const [x,z,s] of [[-475,214,1],[-473,215,-1],[-472,211,1],[-474,211.5,1],[-476,212,-1],[-474,216,-1]]) {
    for(const side of [-1,1]) ring(x,.57,z+side*.08,.022,.21,.022,0xd29044,5);
    ring(x,.76,z,.25,.14,.39,0xddd6c8,8,.53);
    ring(x,.9,z,.39,.17,.16,0xf9f2e6,8,.53);
    ring(x+s*.26,.89,z,.093,.45,.061,0xf0eadb,7);
    ring(x+s*.26,1.31,z,.107,.13,.087,0xf5f0e2,7);
    box(x+s*.403,1.33,z,.14,.056,.071,0xd68938);
  }
}

export function buildMill(tree,terrain) {
  surface(0);
  buildRace(terrain);
  openShell('mill',terrain,()=>range(ranges[0],0));
  for(const i of [1,3,4]) range(ranges[i],i);
  buildSettlement(tree,terrain); oldMill(); cowShed(); millYard(tree); washingYard(tree,terrain);
  waterwheel();
  // Circular pump well in the yard.
  ring(wellX,.38,wellZ,1.59,1.11,1.59,stone,16);
  ring(wellX,1.49,wellZ,1.65,.16,1.65,plaster,16);
  ring(wellX,1.65,wellZ,1.2,.01,1.2,0x253839,16);
  for(const s of [-1,1]) box(wellX+s*1.4,1.61,wellZ,.17,1.54,.17,timber);
  box(wellX,2.81,wellZ,3.58,.19,.24,oak);
  ring(wellX,1.66,wellZ,.027,1.2,.027,dark,6);
}
