// Plate XLV. Six lobes of low box around a taller central rose.
// The colours of the individual beds and the ironwork are conjectural.
import {box,ring,tri,quad,randomStream,tint,surface,TAU,unit,cross} from './mesh.js';
import {roses,roads} from './grounds.js';
import {trees} from './estate.js';

const ground=20.72, iron=0x30453f;
const {sin,cos}=Math;
const varieties=[
  [0xffddae,0xdb8554],[0xdd5367,0x92243d],[0xffc6c6,0xcf687a],[0xfff4d4,0xe8bc78],
  [0xf79b99,0xc14c5f],[0xffebd4,0xe8a477],[0xc93a58,0x821d3b],[0xffbba1,0xd25f52]
];
const along=(p,d,r)=>p.map((v,i)=>v+d[i]*r);

// Tubes for the canes, trellis and iron seat brackets.
function rod(p,q,r,c,n=4) {
  const axis=unit(q.map((v,i)=>v-p[i]));
  const right=unit(cross(axis,Math.abs(axis[0])>.94?[0,0,1]:[1,0,0]));
  const up=cross(right,axis);
  const edge=(o,a)=>along(along(o,right,cos(a)*r),up,sin(a)*r);
  for(let i=0;i<n;i++) {
    const a=TAU*i/n,b=TAU*(i+1)/n;
    quad(edge(p,a),edge(p,b),edge(q,b),edge(q,a),c);
  }
}

function leaf(p,a,d,h,col) {
  const u=[cos(a),0,sin(a)],v=[-sin(a),0,cos(a)];
  const mid=along(along(p,u,d*.48),[0,1,0],h*.55+.021);
  const tip=along(along(p,u,d),[0,1,0],h);
  tri(p,along(mid,v,d*.28),tip,col);
  tri(p,tip,along(mid,v,-d*.28),tint(col,.78));
}

// Two offset whorls cup a darker centre. Local axes tilt the open
// flowers out towards the visitor and keep the buds more upright.
function flower(p,a,tilt,r,[outer,inner],rng) {
  const u=[-sin(a),0,cos(a)],v=[-cos(a)*cos(tilt),sin(tilt),-sin(a)*cos(tilt)];
  const axis=cross(v,u), phase=rng()*TAU;
  const point=(t,s,h)=>along(along(along(p,u,r*s*cos(t)),v,r*s*sin(t)),axis,r*h);
  surface(33);
  for(let j=0;j<2;j++) {
    const count=j?4:5, size=j?.62:1;
    for(let i=0;i<count;i++) {
      const t=phase+(i+.36*j)*TAU/count, h=(j?.86:.49)+rng()*.15;
      const left=point(t-.77,size*.68,h-.12),right=point(t+.77,size*.74,h-.17);
      const rim=point(t+.14,size*(1+.07*sin(t*3)),h), centre=point(t,size*.41,h-.24);
      const colour=tint(j?inner:outer,.87+.21*rng());
      tri(p,left,right,tint(colour,.82));
      tri(left,rim,centre,colour);
      tri(centre,rim,right,tint(colour,1.07));
    }
  }
  const core=point(0,0,.96);
  for(let i=0;i<4;i++) tri(core,point(i*TAU/4,.32,.59),point((i+1)*TAU/4,.32,.59),tint(inner,.87+.22*rng()));
}

function shrub(x,z,tall,colours,rng) {
  const h=(tall?1.62:1.06)+.23*rng(), w=tall?.86:.79;
  const green=tint(0x456838,.86+.21*rng()), phase=rng()*TAU;
  const pt=(a,r,y)=>[x+w*r*cos(a),ground+y*h,z+w*r*sin(a)];
  surface(34);
  const rows=[[.29,.09],[.8,.41],[.94,.66],[.61,.9]].map(([r,y])=>
    Array.from({length:10},(_,i)=>pt(i*TAU/10+phase+rng()*.19,r*(.78+rng()*.38),y+rng()*.133)));
  for(let i=0;i<10;i++) {
    const k=(i+1)%10;
    for(let j=1;j<rows.length;j++) {
      const l=rows[j-1],u=rows[j];
      quad(l[i],l[k],u[k],u[i],tint(green,.42+.16*j+.16*rng()));
    }
    tri(rows[3][i],rows[3][k],pt(0,0,1),tint(green,.93+rng()*.16));
    surface(3);
    for(const j of [1,2,3]) for(const t of [-1,0,1])
      leaf(rows[j][i],i*TAU/10+phase+t,.14+.16*rng(),rng()*.27-.13,tint(green,.86+.49*rng()));
    surface(34);
  }
  // Outer sprays nod over the lip of the bed. Younger flowers cluster at the crown.
  for(let i=0;i<12;i++) {
    const a=phase+i*2.4, r=i<7?.91+.18*rng():.13+.51*rng();
    const p=pt(a,r,1.1-.27*r*r+.13*rng());
    const q=pt(a,r*.61,Math.min(.89-.18*r,(p[1]-ground-.29)/h));
    surface(3);
    // Crossed strips keep the slender stems visible from above and in profile.
    for(const d of [[.011,0,0],[0,0,.011]])
      quad(along(q,d,-1),along(q,d,1),along(p,d,1),along(p,d,-1),0x51602e);
    const node=along(q,p.map((v,i)=>v-q[i]),.48);
    for(const side of [-1,1]) leaf(node,a+side,.19,.11,tint(green,1.32));
    flower(p,a,r*1.14,.074+.048*rng(),colours,rng);
  }
}

function bed(x,z,colours,rng) {
  const section=i=>{
    const a=i*TAU/48, r=2.8-.22*cos(6*a);
    const p=(dr,h)=>[x+(r+dr)*cos(a),ground+h,z+(r+dr)*sin(a)];
    const top=.345+rng()*.027;
    return [p(0,0),p(0,.105),p(-.095,.105),p(-.12,top-.05),p(-.16,top),
            p(-.33,top),p(-.38,top-.055),p(-.39,.09)];
  };
  const rows=Array.from({length:48},(_,i)=>section(i));
  for(let i=0;i<48;i++) {
    const l=rows[i],r=rows[(i+1)%48];
    const tones=[0xad7153,0xd69d76,0x37532c,0x537636,0x65843c,0x506d34,0x384b27];
    for(let j=0;j<tones.length;j++) {
      surface(j<2?16:34);
      quad(l[j],r[j],r[j+1],l[j+1],tint(tones[j],.94+.12*rng()));
    }
    surface(36);
    tri(l[7],r[7],[x,ground+.135,z],0x634331);
  }
  for(let j=0;j<6;j++) {
    const a=(j+.5)*TAU/6;
    shrub(x+1.7*cos(a),z+1.7*sin(a),false,colours,rng);
  }
  shrub(x,z,true,colours,rng);
  trees.push([x,z,3]);
}

function seat(z) {
  const p=(u,h,d)=>[54.5+u,ground+h,z+d];
  surface(16);
  for(let i=-4;i<=4;i++) box(...p(.18,-.025,i*.61),1.58,.067,.603,tint(0xc1af91,1+i*.009));
  surface(17);
  for(let i=0;i<6;i++) box(...p(-.205+i*.101,.455+.002*(i-2)**2,0),.092,.047,5.2,tint(0x986440,.92+.03*i));
  for(let i=0;i<4;i++) box(...p(-.272-i*.026,.625+i*.12,0),.054,.105,5.2,tint(0x92603f,.94+.04*i));
  surface(0);
  for(const d of [-2.34,0,2.34]) {
    box(...p(.035,.389,d),.68,.066,.066,iron);
    for(const side of [-1,1]) {
      const foot=.032+side*.299;
      box(...p(foot,.04,d),.133,.05,.127,iron);
      rod(p(foot,.083,d),p(.035+side*.17,.408,d),.047,iron,6);
      rod(p(foot,.083,d),p(-.145*side,.406,d),.022,iron);
    }
    rod(p(-.3,.42,d),p(-.432,1.094,d),.045,iron,6);
    ring(...p(-.432,1.075,d),.063,.065,.023,iron,8);
    for(let i=0;i<6;i++) ring(...p(-.205+i*.101,.502+.002*(i-2)**2,d),.012,.005,.009,iron,5);
    if(d===0) continue;
    const arm=t=>p(.185+.106*sin(t),.625+.119*cos(t),d);
    rod(p(-.33,.744,d),arm(0),.029,iron,6);
    for(let i=0;i<8;i++) rod(arm(TAU*i/16),arm(TAU*(i+1)/16),.027,iron,5);
    surface(17);
    box(...p(-.069,.751,d),.51,.036,.086,0x976442);
    surface(0);
  }
}

function walks() {
  // Follow the rounded survey line already used by the map and the terrain mask.
  const [line,width]=roads.find(([points])=>points[0][0]===54.5&&points[0][1]===7);
  const path=[[54.5,19],...line.filter(([,z])=>z>19)];
  const rows=path.map(([x,z],i)=>{
    const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(i+1,path.length-1)];
    const l=Math.hypot(c-a,d-b);
    return [-1,1].map(s=>[x+s*(d-b)*width/(2*l),ground+.018,z-s*(c-a)*width/(2*l)]);
  });
  // Mitre the edgings at the cross walk, including the very slight bend
  // where the walk turns round the seats.
  surface(35);
  box(54.5,ground+.014,42,27,.016,2.1,0xdcc6a1);
  for(const side of [-1,1]) {
    const edge=42+side*1.05;
    const cut=[0,1].map(j=>{
      const i=rows.findIndex(row=>row[j][2]>=edge);
      const [x,y,z]=rows[i-1][j],[u,,v]=rows[i][j];
      return [x+(u-x)*(edge-z)/(v-z),y,edge];
    });
    const strip=rows.filter(row=>row.every(p=>side*(p[2]-edge)>0));
    if(side<0) strip.push(cut); else strip.unshift(cut);
    for(let i=1;i<strip.length;i++) {
      const p=strip[i-1],q=strip[i];
      surface(35);
      quad(p[0],p[1],q[1],q[0],0xdcc6a1);
      surface(16);
      for(let j=0;j<2;j++) {
        const [x,y,z]=p[j],[u,,v]=q[j];
        box((x+u)/2,y-.013,(z+v)/2,Math.hypot(x-u,z-v)+.006,.028,.079,0xb69470,Math.atan2(v-z,u-x));
      }
    }
    for(const [l,r] of [[41.28,cut[0][0]],[cut[1][0],67.72]])
      box((l+r)/2,ground+.007,edge,r-l,.033,.087,0xb69470);
  }
}

// A light iron arch just inside the south wicket. Leave the full opening
// below the springing clear for the route to the chapel.
function arch(rng) {
  const p=(x,t,r=1.53)=>[x,ground+2.07+r*sin(t),42+r*cos(t)];
  const xs=[66.4,67.44];
  surface(0);
  for(const x of xs) {
    for(const s of [-1,1]) {
      const z=42+s*1.53;
      surface(16);
      box(x,ground,z,.29,.23,.29,0xcab69a);
      surface(0);
      ring(x,ground+.2,z,.081,.23,.045,iron,8);
      ring(x,ground+.4,z,.043,1.7,.043,iron,8);
      trees.push([x,z,.4]);
    }
    for(let j=0;j<18;j++) rod(p(x,TAU*j/36),p(x,TAU*(j+1)/36),.032,iron);
  }
  for(let j=0;j<=12;j++) rod(p(xs[0],TAU*j/24),p(xs[1],TAU*j/24),.019,iron);
  for(const s of [-1,1]) {
    surface(0);
    for(let j=0;j<6;j++) box(66.92,ground+.32+j*.285,42+s*1.53,1.05,.022,.025,iron);
    for(const [k,x] of xs.entries()) {
      let prev=[x+(k?.22:-.22),ground,42+s*1.53];
      for(let j=1;j<=20;j++) {
        const t=(j-10)*.148, radius=1.56+.057*sin(j*1.94);
        const q=[x+(j===1?(k?.2:-.2):.15*sin(j*.91+k)),ground+2.07+(t<0?t*1.4:radius*sin(t)),42+s*radius*cos(Math.max(t,0))];
        surface(3);
        rod(prev,q,.019,0x68502e,3);
        const a=rng()*TAU;
        for(let l=0;l<6;l++) leaf(q,a+l*TAU/6,.18+rng()*.16,.22*rng()-.09,tint(0x4d7438,.74+.49*rng()));
        if(j>2) flower(q,a,1.24,.071+.041*rng(),varieties[k?3:1],rng);
        prev=q;
      }
    }
  }
}

// Short canes fanned against wires on the inside of the garden wall.
// Keep them within the depth of the pier plinths at both wickets.
function trainedRoses(x,z,side,colours,rng) {
  const point=(u,h,d)=>[x+side*d,ground+h,z+u];
  surface(36);
  box(...point(0,.001,.359),.308,.039,3.62,0x755638);
  surface(0);
  for(const h of [.51,1.03,1.56]) {
    box(...point(0,h,.272),.014,.012,3.75,iron);
    for(const u of [-1.87,1.87]) box(...point(u,h,.22),.124,.027,.028,iron);
  }
  for(let j=-2;j<=2;j++) {
    let prev=point(j*.038,.022,.345);
    const h=1.97-.16*Math.abs(j)+rng()*.19;
    for(let i=1;i<=9;i++) {
      const t=i/9;
      const u=j*.786*Math.sin(t*1.58)+.11*Math.sin(8*t+j*2.3);
      const q=point(u,t*h,.302+rng()*.096);
      surface(3);
      rod(prev,q,.016-.009*t,0x61573a,3);
      for(let k=0;k<5;k++) leaf(q,side*1.37*Math.sin(k*2.4+i)+(side<0?Math.PI:0),
        .092+rng()*.175,rng()*.245-.09,tint(0x526e32,.78+rng()*.44));
      // Laterals break up the lines of the fan between the three wires.
      if(i%2===0) {
        const b=[q[0]+side*.069,q[1]+.093,q[2]+.31*sin(i*1.47+j)];
        rod(q,b,.008,0x496136,3);
        for(let k=0;k<6;k++) leaf(b,(side<0?Math.PI:0)+1.51*sin(k*2.4+i),
          .114+rng()*.091,rng()*.241-.101,tint(0x57733d,.73+.53*rng()));
        if(i>2 && rng()<.4) flower(b,side<0?Math.PI:0,1.26,.081,colours,rng);
      }
      if(i===9 || (i>3 && rng()<.36))
        flower(q,(side<0?Math.PI:0)+rng()-.5,1.23,.066+rng()*.031,colours,rng);
      prev=q;
    }
  }
}

// A few of the older climbers reach over the coping. Work in wall
// coordinates so the same branches can be seen from both sides.
function rambler(x,z,angle,colour,rng) {
  const c=cos(angle),s=sin(angle);
  const p=(u,h,v)=>[x+c*v-s*u,ground+h,z+s*v+c*u];
  for(let j=-2;j<=2;j++) {
    const spread=j*(.36+.24*rng()),over=j===0||j===1;
    let prev=p(.08*j,.01,.29);
    const top=over?1.97:1.38+.49*rng();
    for(let i=1;i<=(over?22:15);i++) {
      const t=Math.min(1,i/15),turn=Math.max(0,(i-15)/7);
      const d=.314-.64*Math.min(1,turn*2.1);
      const height=t*top-.59*Math.max(0,turn-.51)*2;
      const u=spread*t+.107*sin(5*t+j)+.51*j*turn;
      const q=p(u,height,d+.046*sin(i*.89+j));
      surface(3);
      rod(prev,q,.017-.009*t,0x60502f,3);
      for(let k=0;k<7;k++) {
        const a=angle+(d<0?Math.PI:0)+1.55*sin(1.98*k+i);
        const col=tint(0x496632,.74+.61*rng());
        leaf(q,a,.107+.111*rng(),rng()*.25-.126,col);
      }
      if(i>6 && (i===15 || rng()<.19)) {
        const a=angle+(d<0?Math.PI:0)+rng()-.5;
        const bud=along(q,[cos(a),.42,sin(a)],.119);
        rod(q,bud,.009,0x486334,3);
        flower(bud,a,1.1,.069+rng()*.04,colour,rng);
      }
      prev=q;
    }
  }
  surface(3);
  for(let i=-10;i<=10;i++) {
    const q=p(i*.088,.025,.317+rng()*.089);
    for(let j=0;j<7;j++)
      leaf(q,angle+1.6*sin(j*2.4+i),.09+.17*rng(),.041+.21*rng(),tint(0x58723a,.68+.53*rng()));
  }
}

export function buildRoseGarden() {
  const rng=randomStream(1895045);
  walks();
  for(const [i,[x,z]] of roses.entries()) bed(x,z,varieties[i],rng);
  for(const z of [26.4,52.4]) seat(z);
  arch(rng);
  for(const side of [-1,1]) for(const [i,z] of [21.75,32.75,38.25,45.75,51.25,62.25].entries())
    trainedRoses(side>0?41:68,z,side,varieties[(i%2)?3:2],rng);
  for(const [x,z,a,col] of [[68,39,0,2],[68,45.4,0,3],[68,27,0,2],[68,59,0,3],
    [41,33,2,3],[41,47,2,2],[41,57,2,3],[50.9,19,1,2],[58.4,19,1,3],
    [44.5,19,-1,3],[59,65,-1,2],[48,65,1,2]])
    rambler(x,z,a*Math.PI/2,varieties[col],rng);
  surface(0);
}
