// Sarnów, Plate XXVIII. Local s follows the drive, t points upstream.
// Heights are relative to the water. The approaches meet the 60 cm banks.
import {box,quad,tri,randomStream,surface,tint} from './mesh.js';
import {village} from './villagePlan.js';

// One axis for the masonry, road, wheel guards and mounted viewpoint.
const [x,z]=village(557,601), angle=8*Math.PI/180;
const u=Math.cos(angle), v=Math.sin(angle);
export const parkBridge=[x,z,u,v,6.4,-11.65];
export const bridgePoint=(s,t=0)=>[x+s*u-t*v,z+s*v+t*u];
const [viewX,viewZ]=bridgePoint(19);
export const bridgeView={label:'Park bridge',x:viewX,z:viewZ,yaw:angle-Math.PI/2,pitch:.065};
export const ramp=14;
const end=9, wall=.44, post=.78;
function grade(s) {
  // Ease the first and last two metres into a steady carriage gradient.
  const d=Math.abs(s), inset=2, slope=1.36/(ramp-inset);
  if(d<inset) return 1.96-slope*d*d/(2*inset);
  if(d>ramp-inset) return .6+slope*(ramp-d)**2/(2*inset);
  return 1.96-slope*(d-inset/2);
}

export function parkDeck(s,t,half,level) {
  if(s>=ramp) return null;
  const pier=Math.abs(s-end)<post/2+.2;
  if(s<end+post/2+.2 && Math.abs(t-half)<(pier?post/2:wall/2)+.23) return false;
  return t<half ? level+grade(s) : null;
}

export function buildParkBridge([x,z,u,v,width,level]) {
  const half=width/2, angle=Math.atan2(v,u), random=randomStream(1851);
  const point=(s,t,y)=>[x+s*u-t*v,level+y,z+s*v+t*u];
  const block=(s,t,y,l,d,h,c)=>box(...point(s,t,y),l,h,d,c,angle);
  const stone=(base=0xb9af98)=>tint(base,.93+.11*random());
  const strip=(a,b,t,h,k,c)=>quad(point(a,t,h(a)),point(b,t,h(b)),point(b,t,k(b)),point(a,t,k(a)),c);
  const band=(a,b,t1,t2,h1,h2,c)=>quad(point(a,t1,grade(a)+h1),point(b,t1,grade(b)+h1),
    point(b,t2,grade(b)+h2),point(a,t2,grade(a)+h2),c);

  // A segment of a circle with a 9 m chord and a rise of 1.18 m.
  const span=4.5, rise=1.18, r=(span*span+rise*rise)/(2*rise);
  const cy=.08+rise-r, sweep=Math.asin(span/r), blocks=19;
  const arch=(a,t,dr=0)=>point((r+dr)*Math.sin(a),t,cy+(r+dr)*Math.cos(a));
  const face=half+.21;
  surface(16);
  for(let j=0;j<blocks;j++) {
    const a=sweep*(2*j/blocks-1),b=sweep*(2*(j+1)/blocks-1);
    // Brick soffit with darker beds deep inside the barrel.
    const edges=[-face,-half+.15,-half+.6,half-.6,half-.15,face];
    for(let k=1;k<edges.length;k++) {
      const l=edges[k-1],h=edges[k];
      quad(arch(a,l),arch(b,l),arch(b,h),arch(a,h),stone([0,0x95846b,0x785040,0x583e33,0x785040,0x95846b][k]));
    }
    for(const side of [-1,1]) {
      const t=side*face, key=j===(blocks-1)/2;
      const A=r*Math.sin(a),B=r*Math.sin(b);
      const top=s=>point(s,t,grade(s)-.05);
      quad(arch(a,t),arch(b,t),top(B),top(A),0x867b69);
      // Each voussoir projects in front of the joints in the spandrels.
      const front=t+side*(key ? .158 : .097), lo=key ? -.065 : 0, hi=key ? .57 : .435;
      const wedge=d=>[arch(a+.0009,d,lo),arch(b-.0009,d,lo),arch(b-.0009,d,hi),arch(a+.0009,d,hi)];
      const outer=wedge(front),inner=wedge(t-side*.018);
      quad(...outer,stone(key?0xe1d3b2:0xcdbea0));
      for(let k=0;k<4;k++) {
        const n=(k+1)%4;
        quad(outer[k],outer[n],inner[n],inner[k],k===0?0x75634f:0x978972);
      }
    }
  }

  // Recessed mortar and staggered ashlar courses, trimmed to the arch ring.
  for(const sign of [-1,1]) {
    block(sign*(span+end)/2,0,-.68,end-span,2*face,1.24,0x847966);
    for(const side of [-1,1]) {
      const t=side*face;
      for(let s=span;s<ramp;s+=.5) {
        const a=sign*s,b=sign*(s+.5);
        strip(a,b,t,()=>.51,q=>grade(q)-.05,0x867b69);
        if(s>=end) {
          // Flush edging between the piers and the existing wheel guards.
          strip(a,b,t,q=>grade(q)-.065,grade,0xa59a81);
          band(a,b,side*half,t,.008,0,0xbcb196);
        }
      }
      for(let row=0;row<6;row++) {
        const y=-.14+row*.34;
        const inner=h=>Math.min(span+.16,Math.sqrt(Math.max(0,(r+.35)**2-(h-cy)**2)));
        const limit=y<.54?end:ramp, step=1.08;
        const p=(s,h)=>point(sign*s,t+side*.022,h);
        for(let i=row%2 ? -.54 : 0;i<limit;i+=step) {
          const a=Math.max(.007,i,inner(y+.327)), b=Math.min(limit,i+step-.014);
          if(a>=b || grade(a)-.06<=y) continue;
          const h=s=>Math.min(y+.327,grade(s)-.06);
          const foot=Math.min(b,Math.max(a,inner(y+.24)));
          const col=stone(row===0?0x77765a:row===1?0x9d977e:0xb7ac95);
          // The cut stone ends in a triangle where it meets the arch or the string course.
          const A=p(foot,y),B=p(b,y),C=p(b,Math.max(y,h(b))),D=p(a,h(a));
          if(foot<b) tri(A,B,D,col);
          if(h(b)>y) tri(B,C,D,col);
        }
      }
    }
  }
  // Damp and lichen collect in the lower joints at the springing.
  for(const side of [-1,1]) for(const sign of [-1,1]) {
    const stain=randomStream(side*23+sign*97+1851);
    for(let i=0;i<45;i++) {
      const s=3.48+stain()*1.4, h=cy+Math.sqrt((r+.44)**2-s*s);
      const p=(ds,dy)=>point(sign*(s+ds),side*(face+.026),h+dy);
      const d=.012+.04*stain();
      tri(p(-d,0),p(d,0),p(0,.015+stain()*.076),tint(0x78764c,.81+.23*stain()));
    }
  }
  for(const side of [-1,1]) {
    const t=half*side;
    // Projecting string course, parapet, and a weathered coping with bullnose edges.
    for(let i=-end;i<end;i++) {
      for(const flank of [-1,1]) {
        const edge=t+flank*wall/2;
        strip(i,i+1,edge,s=>grade(s)-.1,s=>grade(s)+.84,0x807560);
        strip(i,i+1,edge+flank*.085,s=>grade(s)-.12,s=>grade(s)+.035,stone(0xc6b89b));
        band(i,i+1,edge,edge+flank*.085,.035,.035,0xcebea3);
      }
      const cap=stone((i===3 || i===-6) && side===1?0xe2d5b9:0xcbbfa6);
      const profile=[[-.29,.81],[-.29,.9],[-.263,.95],[-.21,.977],[0,.99],[.21,.977],[.263,.95],[.29,.9],[.29,.81]];
      for(let j=1;j<profile.length;j++) {
        const [l,h]=profile[j-1],[m,k]=profile[j];
        band(i,i+.987,t+l,t+m,h,k,cap);
      }
      band(i,i+1,t-.29,t+.29,.814,.814,0x887e6a);
    }
    for(let row=0;row<3;row++) {
      for(let i=-end-row%2*.5;i<end;i++) {
        const a=Math.max(-end,i),b=Math.min(end,i+.99),col=stone();
        for(const flank of [-1,1]) strip(a,b,t+flank*(wall/2+.014),
          s=>grade(s)+.04+row*.26,s=>grade(s)+.289+row*.26,col);
      }
    }
    for(const sign of [-1,1]) {
      const s=sign*end,y=grade(s);
      block(s,t,.29,.92,.92,y-.14,0xa99e87);
      block(s,t,y+.15,.84,.84,.09,0xcfc2a6);
      block(s,t,y+.24,post,post,.84,stone(0xc3b699));
      block(s,t,y+1.08,.84,.84,.07,0xa89a80);
      block(s,t,y+1.15,.94,.94,.115,0xd4c8ad);
      const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
      const cap=(j,d,h)=>point(s+d*corners[j%4][0],t+d*corners[j%4][1],y+h);
      for(let j=0;j<4;j++) quad(cap(j,.47,1.265),cap(j+1,.47,1.265),
        cap(j+1,.065,1.455),cap(j,.065,1.455),0xcabda0);
      block(s,t,y+1.44,.13,.13,.015,0xcabda0);
    }
  }
  // Face the date downstream, away from the ford.
  date1851((s,y)=>point(-s,-face-.163,1.53+y));

  // Run-off under joints, worn inner faces above the wheel guards.
  for(const side of [-1,1]){
    const t=side*(half-wall/2-.016);
    for(let i=-8;i<9;i++){
      const s=i+.01;
      tri(point(s-.046,t,grade(s)+.8),point(s+.055,t,grade(s)+.8),
        point(s+.02,t,grade(s)+.43+random()*.22),0x807661);
      if(i%3===0)strip(s,s+.73,t,h=>grade(h)+.23,h=>grade(h)+.268,0xcabea2);
    }
  }
  surface(5);
  for(let s=-ramp;s<ramp;s+=.5) band(s,s+.5,-half,half,.008,.008,Math.abs(s+.25)>10?tint(0xc2af93,.977+.046*random()):0xd9c6a4);
  surface(0);
}

function date1851(p) {
  const one=[[-2,3],[0,5],[0,-5],[-2,-5],[2,-5]];
  const eight=[[0,0],[-2,1],[-2,4],[0,5],[2,4],[2,1],[0,0],[-2,-1],[-2,-4],[0,-5],[2,-4],[2,-1],[0,0]];
  const five=[[2,5],[-2,5],[-2,0],[1,0],[2,-1],[2,-4],[0,-5],[-2,-4]];
  [one,eight,five,one].forEach((path,i)=>{
    for(let j=1;j<path.length;j++) {
      const [a,b]=path[j-1],[c,d]=path[j],k=.42/Math.hypot(c-a,d-b);
      const q=(x,y,f)=>{
        const e=x===a && y===b ? -.58 : .58;
        return p(.016*(x+k*(f*(b-d)+e*(c-a))+7*(i-1.5)),.018*(y+k*(f*(c-a)+e*(d-b))));
      };
      quad(q(a,b,-1),q(c,d,-1),q(c,d,1),q(a,b,1),0x655744);
    }
  });
}
