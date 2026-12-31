import {quad,tri,tint,surface,randomStream} from './mesh.js';
import {ribbon} from './current.js';

// s follows the carriage road. Positive t looks up the feeder brooks.
export function woodGrade(s,east) {
  const camber=east ? .24 : .12;
  return Math.abs(s)>7.8 ? .85-.23*(Math.abs(s)-7.8)/2.2 :
    .85+camber*(1-(s/7.8)**2)**2;
}
export function woodCrossing(beam,point,east) {
  const grade=s=>woodGrade(s,east);
  const oak=east?0x563a28:0x71513a, iron=0x393a35;
  const rand=randomStream(east?1887:1761);
  // A sloping member tenoned into the posts at both ends.
  function rail(a,b,t,ha,hb,w,d,col) {
    const end=(s,h)=>[-1,1].flatMap(j=>[-j,j].map(i=>point(s,t+i*w/2,grade(s)+h+j*d/2)));
    const left=end(a,ha),right=end(b,hb);
    for(let i=0;i<4;i++) {
      const k=(i+1)%4;
      quad(left[i],left[k],right[k],right[i],col);
    }
  }
  surface(52);
  // Continuous wearing surface. The edges of each plank follow the same
  // vertical curve as the wheels, including both flared stone approaches.
  function plank(a,b) {
    const p=(s,t,h=0)=>point(s,t,grade(s)+h);
    quad(p(a,-2.075),p(a,2.075),p(b,2.075),p(b,-2.075),
      tint(east?0x936a48:0x987859,.87+.23*rand()));

  }
  // Fascias are continuous oak. Sample the camber every four planks
  // and run one piece down each straight abutment.
  const fascia=(a,b)=>{
    for(const t of [-2.075,2.075])
      quad(point(a,t,grade(a)),point(b,t,grade(b)),point(b,t,grade(b)-.18),point(a,t,grade(a)-.18),oak);
  };
  for(let i=-26;i<26;i+=4) fascia(i*.3,(i+4)*.3);
  fascia(-10,-7.8);
  fascia(7.8,10);
  for(let i=-26;i<26;i++) plank(i*.3,(i+1)*.3);
  for(let i=-3;i<3;i++) {
    const a=i*2.6,b=a+2.6;
    const under=(s,t)=>point(s,t,grade(s)-.18);
    quad(under(a,-2.075),under(b,-2.075),under(b,2.075),under(a,2.075),oak);
  }
  for(const side of [-1,1]) {
    for(let i=0;i<8;i++) {
      const a=7.8+i*.275,b=a+.275;
      if(side<0) plank(-b,-a);
      else plank(a,b);
    }
    const t=side*1.965;
    for(let k=-3;k<=3;k++) {
      const s=k*2.5,h=grade(s),terminal=Math.abs(k)===3;
      const w=terminal ? .215 : .155,top=h+(terminal?1.22:1.08);
      beam(s,t,h-.46,w,w,top-h+.46,oak);
      if(east) {
        beam(s,t,top-.1,w+.02,w+.02,.055,iron);
        beam(s,t,top,w+.075,w+.075,.055,0x896745);
        if(terminal) beam(s,t,top+.055,w,w,.07,0x654229);
      } else if(terminal) beam(s,t,top-.12,.23,.23,.08,iron);
      if(k===3) break;
      const b=s+2.5;
      rail(s,b,t,-.32,-.32,.24,.31,oak);
      rail(s,b,t,.98,.98,.145,.11,east?0x724d31:oak);
      if(east) {
        rail(s,b,t,.21,.21,.1,.085,oak);
        // Pair the thin diagonals on opposite faces of the frame.
        for(let j=0;j<2;j++) {
          const l=s+j*1.25,r=l+1.25;
          rail(l,r,t-.024,.225,.94,.048,.085,oak);
          rail(l,r,t+.024,.94,.225,.048,.085,oak);
        }
        beam(s+1.25,t,grade(s+1.25)+.2,.04,.04,.75,iron);
      } else rail(s,b,t,.49,.49,.105,.095,oak);
    }
    surface(51);
    const stone=east?0xa8977f:0x8e826d;
    beam(side*8.55,0,-1,2.85,4.57,1.43,stone);
    beam(side*7.47,0,.43,.9,4.71,.19,tint(stone,1.12));
    for(const j of [-1,1]) for(let k=0;k<3;k++)
      beam(side*(8.21+.62*k),j*(2.25+.14*k),-.73,.62,.45,1.37-.09*k,stone);
    surface(52);
  }
  for(const t of [-1.2,0,1.2]) for(let i=-3;i<3;i++)
    rail(i*2.5,i*2.5+2.5,t,-.33,-.33,.23,.32,oak);
  for(const s of [-5,5]) {
    beam(s,0,grade(s)-.72,.3,4.29,.25,oak);
    for(const t of [-1.73,1.73]) beam(s,t,-1,.29,.29,grade(s)+.35,oak);
  }
  surface(0);
  if(east) riffle(point,rand);
}

// The eastern stream runs towards the lake. Short strands of the existing
// animated current tumble over a split rock shelf and merge below it.
function riffle(point,rand) {
  function rock(s,t,r,h) {
    const colour=rand()<.48?0x857966:0x686456;
    const tip=point(s+.15*r,t-.1*r,h);
    const rim=Array.from({length:6},(_,k)=>{
      const angle=(k+rand()*.38)*Math.PI/3;
      const x=Math.cos(angle)*r,z=Math.sin(angle)*r*.81;
      return [point(s+x,t+z,-.3),point(s+x*.74,t+z*.74,h*(.55+.38*rand()))];
    });
    for(let k=0;k<6;k++) {
      const [a,b]=rim[k],[c,d]=rim[(k+1)%6];
      quad(a,b,d,c,colour);
      tri(b,tip,d,rand()<.46?0x67683e:tint(colour,1.18));
    }
  }
  for(let i=-2;i<=2;i++) rock(.93+i*1.24,5+.22*rand(),1.05,.23+.07*rand());
  for(const j of [-1,1]) {
    for(let k=0;k<5;k++) rock(.5+.24*k+j*(2.36+rand()*.54),3.6+k*.83,.68+rand()*.56,.38+rand()*.52);
    rock(.69+j*.92,4.8,.59,.41);
  }
  for(const [s,w,t] of [[-.67,1.33,5.1],[.86,1.47,5.24],[2.34,1.24,5.18]]) {
    const flow=ribbon(false,w);
    for(const [offset,h] of [[2.35,.008],[.39,.32],[0,.335],[-.51,.29],[-.96,.063],[-1.7,.008]]) {
      const x=s+offset*.18;
      flow(point(x+w/2,t+offset,h),point(x-w/2,t+offset,h),.084,w);
    }
  }
  surface(0);
}
