// The terrace planes, the stairs and the masked paths share one survey.
// Long masonry edges need intermediate samples of the displacement field.
import {filterTriangles,box,ring,quad,tri,surface,tint,TAU} from './mesh.js';
import {flag,rail} from './esplanade.js';
import {palette as C} from './palacePalette.js';
import {lift} from './gradeField.js';
import {limeFlights,limeLevel,lowerEndZ,ovalDepth,arbourRadius} from './terracePlan.js';
import {gardenSurface} from './gardenYear.js';
import {towerWalks,limeWalkZ} from './towerWalkPlan.js';
import {gardenCap,gardenWalk,beds,flights,firstKnots,firstYews,grassSteps,sideBasins,sideRadius,sideApron,sideX,lowerZ,stagZ,stagApron,crossHalf,seats,seatRadius,seatArc} from './terracePlan.js';
import {register} from './exteriorDetail.js';
const cream=0xe6d7b9,shade=0xbaaa90,stone=0xd7c5a2,bronze=0x394e47,boxwood=0x45612e;
const {cos,sin,abs}=Math;
const point=(x,z,h)=>[x,h-lift(x,z),z];
function urn(x,z,h){
  const y=h-lift(x,z);
  surface(16,gardenCap);
  box(x,y-.32,z,.76,1.31,.76,stone);box(x,y+.99,z,.92,.13,.92,cream);
  vase(x,y,z);
}
function vase(x,y,z){
  ring(x,y+1.12,z,.27,.26,.17,shade,6,1,false);
  ring(x,y+1.38,z,.21,.46,.49,cream,7,1,false);
  ring(x,y+1.84,z,.52,.08,.52,shade,7,1,false);
  ring(x,y+1.92,z,.46,.15,.21,bronze,7);
  register([x,y+1.6,z],1.15,()=>{
    surface(16,gardenCap);
    for(const s of [-1,1])ring(x+s*.47,y+1.63,z,.086,.34,.07,bronze,6);
    ring(x,y+2.04,z,.13,.24,.035,bronze,8);
  });
}
function ledge(l,r,z,h){
  const level=h+.064,bays=Math.ceil((r-l)/6),span=(r-l)/bays;
  // Split at each pier so no long stone bridges the curved survey.
  const graded=([x,y,z])=>point(x,z,y);
  for(let i=0;i<bays;i++){
    const a=l+i*span,b=l+(i+1)*span;
    filterTriangles(write=>(p,q,r,...args)=>write(graded(p),graded(q),graded(r),...args),
      ()=>rail(1,[a,z],[b,z],1,false,i>0,{level,lift}));
    for(let j=0;j<4;j++){
      const x=a+j*span/4,u=x+span/4;
      const face=(x,y)=>point(x,z+.29,level+y);
      quad(face(x,-.72),face(u,-.72),face(u,-.24),face(x,-.24),C.plinth);
    }
  }
  for(let i=0;i<=bays;i++)if(i%2===0||i===bays){
    const x=l+i*span;
    vase(x,level-lift(x,z)+1.402-1.12,z);
  }
}
function stair(f,l,r){
  const n=Math.ceil((r-l)/1.45);
  function course(a,b,h,step) {
    surface(16,gardenWalk);
    for(let i=0;i<n;i++){
      const x=l+(r-l)*i/n,u=l+(r-l)*(i+1)/n;
      const p=(x,z,d=0)=>point(x,z,h+.072+d);
      // Dressed nosings and narrow mortar joints replace the plain tread.
      const edge=step?b-.047:b;
      const col=tint(i%2?cream:0xdecfb2,.984+.024*sin(17*i+31*a));
      // The nosing already dresses the front edge of each tread.
      if(!step)flag([p(x,a),p(x,edge),p(u,edge),p(u,a)],col,i===0||i===n-1?0x686b68:0);
      if(step){
        const joint=x+.016;
        quad(p(x,a,-.003),p(x,edge,-.003),p(joint,edge),p(joint,a),shade);
        quad(p(joint,a),p(joint,edge),p(u,edge),p(u,a),col);
        quad(p(x,edge),p(u,edge),p(u,b,-.013),p(x,b,-.013),cream);
        quad(p(x,b,-.013),p(u,b,-.013),p(u,b,-.17),p(x,b,-.17),shade);
      }
    }
  }
  // The cheek walls and coping follow each uninterrupted pitch. Sample
  // the terrain regularly without burying two closed solids per tread.
  function cheek(a,b,h,k){
    surface(16,gardenCap);
    const spans=Math.ceil((b-a)/2);
    for(const x of [l,r]){
      const p=(i,d,y)=>point(x+d,a+(b-a)*i/spans,h+(k-h)*i/spans+y);
      for(let i=0;i<spans;i++){
        for(const s of [-1,1]){
          const w=.27*s,v=.325*s;
          quad(p(i,w,-.4),p(i+1,w,-.4),p(i+1,w,.52),p(i,w,.52),stone);
          quad(p(i,v,.52),p(i+1,v,.52),p(i+1,v,.615),p(i,v,.615),cream);
        }
        quad(p(i,-.325,.615),p(i,.325,.615),p(i+1,.325,.615),p(i+1,-.325,.615),cream);
      }
      for(const i of [0,spans])if(i===0?a===f.top:Math.abs(b-f.foot)<.001){
        quad(p(i,-.27,-.4),p(i,.27,-.4),p(i,.27,.52),p(i,-.27,.52),stone);
        quad(p(i,-.325,.52),p(i,.325,.52),p(i,.325,.615),p(i,-.325,.615),cream);
      }
    }
  }
  let z=f.top,k=0;
  for(const [offset,n] of f.intervals){
    const h=f.level-.15*k;
    if(z<f.top+offset-.01){
      course(z,f.top+offset,h,false);
      cheek(z,f.top+offset,h,h);
    }
    cheek(f.top+offset,f.top+offset+.4*n,h,h-.15*n);
    z=f.top+offset;
    for(let i=0;i<n;i++,k++,z+=.4)course(z,z+.4,f.level-.15*k,true);
  }
  for(const x of [l,r])urn(x,f.foot,f.level-.15*f.steps);
}
// Five level grass benches between the existing stair flights.
// A projecting drip course caps each bonded limestone retaining wall.
function grassDescent(){
  for(const {z,h} of grassSteps){
    const p=(x,t,y)=>point(x,z+t,h+y);
    for(let i=-6;i<6;i++){
      surface(38);
      quad(p(i,0,.105),p(i+1,0,.105),p(i+1,3.67,.105),p(i,3.67,.105),i%2?0x829957:0x899f5d);
      surface(16,gardenCap);
      quad(p(i,3.65,.14),p(i+1,3.65,.14),p(i+1,4,.14),p(i,4,.14),cream);
      quad(p(i,4,.14),p(i+1,4,.14),p(i+1,4,-.03),p(i,4,-.03),stone);
      for(let j=0;j<3;j++){
        const a=i+(j%2?.5:0),b=Math.min(a+1,6),y=-.03-.39*j;
        const block=(l,r)=>quad(p(l,3.96,y),p(r,3.96,y),p(r,3.96,y-.39),p(l,3.96,y-.39),
          tint(shade,1+.047*cos(5*l+z+j)));
        block(a,b);
        if(i===-6 && j%2)block(-6,a);
      }
    }
    for(const s of [-1,1]){
      surface(16,gardenCap);
      for(const u of [6,6.53]){
        const x=s*u;
        quad(p(x,0,.27),p(x,4,.27),p(x,4,-1.2),p(x,0,-1.2),shade);
      }
      quad(p(s*6,0,.27),p(s*6.53,0,.27),p(s*6.53,4,.27),p(s*6,4,.27),cream);
      quad(p(s*6,4,.27),p(s*6.53,4,.27),p(s*6.53,4,-1.2),p(s*6,4,-1.2),stone);
      // Low clipped returns leave the prospect down the axis open.
      surface(34,gardenCap);
      for(const [u,v] of [[5.28,5.72]]){
        quad(p(s*u,.3,.1),p(s*u,3.35,.1),p(s*u,3.35,.43),p(s*u,.3,.43),boxwood);
        quad(p(s*u,.3,.43),p(s*u,3.35,.43),p(s*v,3.35,.43),p(s*v,.3,.43),0x647e43);
        quad(p(s*v,.3,.43),p(s*v,3.35,.43),p(s*v,3.35,.1),p(s*v,.3,.1),boxwood);
        for(const t of [.3,3.35])quad(p(s*u,t,.1),p(s*v,t,.1),p(s*v,t,.43),p(s*u,t,.43),boxwood);
      }
    }
  }
}
// Plain jets d’eau on the cross-walk. A single water table under a
// projecting limestone coping, with radial flags flush with the gravel.
function sideBasin({x,z,level}){
  // The survey beneath the second terrace falls across each pool.
  // Compensate at every vertex, including the water and paving.
  const onGrade=([u,h,v])=>point(u,v,h);
  filterTriangles(write=>(a,b,c,...args)=>write(onGrade(a),onGrade(b),onGrade(c),...args),
    ()=>jet(x,z,level+.064));
}
function jet(x,z,y){
  const n=36,r=sideRadius;
  const at=(i,d,h)=>[x+d*cos(i*TAU/n),y+h,z+d*sin(i*TAU/n)];
  const profile=[[sideApron,.009],[3.69,.012,shade],[3.62,.013,cream],
    [3.49,.015,0x966e58],[3.43,.016,cream],[r-.04,.024,stone],[r-.04,.09,shade],
    [r-.13,.13,stone],[r-.13,.32,stone],[r,.36,shade],[r,.43,stone],
    [r-.035,.46,cream],[r-.39,.46,cream],[r-.43,.42,stone],[r-.43,.24,shade]];
  surface(16,gardenCap);
  for(let i=0;i<n;i++){
    for(let j=1;j<profile.length;j++){
      const [a,h]=profile[j-1],[b,k,c]=profile[j];
      const joint=i%2===0&&(j<=5||j===12)?.024:0;
      const tone=.97+.035*sin(Math.floor(i/2)*17);
      const face=j===3&&i%4<2?0x686b68:c;
      if(joint)quad(at(i,a,h),at(i+joint,a,h),at(i+joint,b,k),at(i,b,k),0x948775);
      quad(at(i+joint,a,h),at(i+1,a,h),at(i+1,b,k),at(i+joint,b,k),tint(face,tone));
    }
  }
  surface(20,gardenWalk);
  ring(x,y+.28,z,r-.42,.02,r-.42,0x597f7b,n);
  surface(32);
  ring(x,y+.29,z,.105,.065,.067,bronze,12);
  surface(21);
  ring(x,y+.35,z,.052,1.37,.034,0xb3d5d8,10,1,false);
  ring(x,y+1.72,z,.034,.18,.079,0xd4ece6,10);
  // Break up the crown into thin falling strands and a ring of foam.
  for(let i=0;i<12;i++){
    const a=i*n/12,reach=.38+.16*sin(i*13),width=.14+.045*cos(i*7);
    const edge=(t,s)=>at(a+s*width, .055+reach*t,1.897-1.60*t*t);
    for(let j=0;j<6;j++){
      const t=j/6,u=(j+1)/6;
      quad(edge(t,-1),edge(t,1),edge(u,1),edge(u,-1),i%2?0x9bc6cc:0xd3e7df);
    }
    const [u,h,v]=at(a,reach+.055,.307);
    ring(u,h,v,.09,.025,.045,0xc2dbd8,6);
    surface(21,1+i*10);
    tri([u-.025,h,v],[u+.025,h,v],[u,h+.056,v],0xe7f6ef);
    surface(21);
  }
  surface(0);
}
// Narrow spindle beds in the two long strips of turf. The pale gravel
// and dark earth remain visible when the summer bedding is lifted.
function ribbon(x,z,h){
  for(const offset of [-14,0,14]){
    const u=x+offset,colour=x<0?(offset===0?0xf7efde:0xa3a4cd):(offset===0?0xf4c863:0xbd5349);
    const section=(i,k,y)=>{
      const t=i/16;
      return point(u+11*(t-.5),z+.68*k*Math.sin(t*Math.PI),h+y);
    };
    for(let i=0;i<16;i++){
      const band=(a,b,y,v,c)=>{
        // The flat strips taper to a single vertex at either tip.
        const p=section(i,a,y),q=section(i+1,a,y),r=section(i+1,b,v),s=section(i,b,v);
        if(y!==v||i!==15)tri(p,q,r,c);
        if(y!==v||i!==0)tri(p,r,s,c);
      };
      surface(5,gardenWalk);
      band(-1.09,1.09,.145,.145,0xdfcdaa);
      surface(36,gardenCap);
      band(-.91,.91,.16,.16,0x614733);
      surface(92);
      for(const s of [-1,1]){
        band(.82*s,.49*s,.165,.27,boxwood);
        band(.49*s,0,.27,.31,i%3?colour:tint(colour,.91));
      }
    }
  }
}
// A clipped ribbon surrounding an inset band of flowers.
function rosette(x,z,h,r,lobes,colour,phase=0){
  const n=lobes*6;
  function at(i,k,y){
    const a=i*TAU/n,d=r*k*(.8+.2*cos(lobes*a+phase));
    return point(x+d*cos(a),z+d*sin(a),h+y);
  }
  surface(34,gardenCap);
  for(let i=0;i<n;i++){
    for(const [a,b,c,d,col] of [[1,.13,1,.36,boxwood],[1,.36,.90,.36,0x718843],
      [.90,.36,.90,.13,boxwood],[.84,.14,.72,.32,colour],[.72,.32,.58,.14,colour]]){
      surface(a<.9?92:34,a<.9?0:gardenCap);
      quad(at(i,a,b),at(i+1,a,b),at(i+1,c,d),at(i,c,d),col);
    }
  }
  surface(34,gardenCap);
  ring(x,h+.12-lift(x,z),z,r*.22,.58,r*.16,boxwood,10);
  ring(x,h+.7-lift(x,z),z,r*.16,.23,.04,0x718843,10);
  register([x,h+.35-lift(x,z),z],r+1,()=>{
    surface(92);
    for(let i=0;i<n;i++){
      const [u,y,v]=at(i,.72,.30);
      ring(u,y,v,.15,.13,.095,i%3?colour:0xf4dfb7,5);
    }
  });
}

// Stone dust outlines the permanent box. Only the bedding inside
// the knot is lifted in winter, leaving its dark earth visible.
function firstKnot({x,z,w,d,outline,h}){
  const colour=z===lowerZ?(w>6?0xb56b73:0xdfc375):d<5?0xe5c08b:0xe9d6bc;
  const at=([u,v],r,k)=>point(x+(u-x)*r,z+(v-z)*r,h+k);
  const stripes=[
    [16,1,.148,.947,.148,0xe0ceaa],
    [34,.927,.13,.927,.39,0x30482c],
    [34,.927,.39,.82,.39,0x607d42],
    [34,.82,.39,.82,.13,boxwood],
    [36,.78,.15,.44,.15,0x674d3b],
    [92,.77,.16,.63,.34,colour],
    [92,.63,.34,.46,.16,tint(colour,.85)]
  ];
  for(const [mat,r,k,t,l,c] of stripes){
    surface(mat,mat===92?-3:gardenCap);
    for(let i=1;i<outline.length;i++){
      const a=outline[i-1],b=outline[i];
      quad(at(a,r,k),at(b,r,k),at(b,t,l),at(a,t,l),c);
    }
  }
  const y=h-lift(x,z),radius=d*.26;
  surface(34,gardenCap);
  ring(x,y+.13,z,radius,.37,radius*.86,boxwood,12);
  ring(x,y+.50,z,radius*.86,.21,radius*.5,0x567237,12);
  ring(x,y+.71,z,radius*.5,.09,.04,0x72874d,12);
  register([x,y+.35,z],w+1,()=>{
    for(let i=1;i<outline.length;i++){
      const a=at(outline[i-1],.63,.32),b=at(outline[i],.63,.32);
      const n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.42);
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,u=a[0]+(b[0]-a[0])*t,v=a[2]+(b[2]-a[2])*t;
        const base=h-lift(u,v),rise=.09+.04*sin(7*u+v);
        surface(92,-3);
        ring(u,base+.26,v,.18,.105,.14,0x536837,5);
        ring(u,base+.36,v,.09,rise,.145,(i+j)%4?colour:0xffefd2,5);
      }
    }
  });
}
function firstParterre(){
  for(const knot of firstKnots)firstKnot(knot);
  for(const [x,z] of firstYews){
    const y=26.3-lift(x,z);
    surface(16,gardenCap);
    ring(x,y+.126,z,1.18,.026,1.18,0xd8c69e,12);
    surface(34,gardenCap);
    ring(x,y+.15,z,.86,.42,.91,0x344d32,10);
    ring(x,y+.57,z,.91,.14,.72,0x547044,10);
    ring(x,y+.71,z,.72,1.64,.13,0x405f37,10);
    ring(x,y+2.35,z,.13,.16,.03,0x61804b,10);
  }
}
// A gravel crossing tangent to the circular flags. The opening widens
// towards the basin so that the two paths meet without a sharp cusp.
function crossing(){
  surface(5,gardenWalk);
  for(const s of [-1,1])for(const end of [-1,1]){
    const at=(x,z,h)=>point(x*s,stagZ+end*z,h);
    const edge=(x,z)=>at(x,z,26.422);
    const mouth=Math.sqrt(stagApron**2-4.4**2);
    quad(edge(6,0),edge(16,0),edge(16,crossHalf),edge(11,crossHalf),0xd9c5a2);
    quad(edge(6,0),edge(11,crossHalf),edge(mouth,4.4),edge(6,4.4),0xd9c5a2);
    for(const [x,z,u,v] of [[16,crossHalf,11,crossHalf],[11,crossHalf,mouth,4.4]]){
      quad(edge(x,z),edge(u,v),edge(u,v+.13),edge(x,z+.13),0xb99f78);
    }
  }
}

// Pendant oval beds complete the view from the head of the stairs.
function oval(x,z,h){
  const at=(i,r,y)=>point(x+8.65*r*cos(i*TAU/48),z+ovalDepth*r*sin(i*TAU/48),h+y);
  for(const [mat,a,b,y,v,col] of [[5,1,.93,.15,.15,0xe7d5b3],
    [34,.92,.92,.13,.32,boxwood],[34,.92,.85,.32,.32,0x617c43],
    [34,.85,.85,.32,.13,boxwood],[36,.81,.62,.15,.15,0x674838],
    [92,.8,.72,.16,.31,0xe5d5b8],[92,.72,.63,.31,.16,0xc99a96]]){
    surface(mat,mat===92?0:gardenCap);
    for(let i=0;i<48;i++)quad(at(i,a,y),at(i+1,a,y),at(i+1,b,v),at(i,b,v),col);
  }
  rosette(x,z,h,1.44,4,0x9a5160,Math.PI);
}

// Curved limestone seats occupy the sheltered sides of each hornbeam room.
function seat({x,z,s}){
  const at=(a,r,y)=>point(x+sin(a)*r,z+s*cos(a)*r,15.5+y);
  surface(16,gardenCap);
  for(let i=0;i<12;i++){
    const a=seatArc*(i/6-1),b=a+seatArc/6;
    const profile=[[6.19,.39],[6.14,.45],[6.14,.51],[6.19,.54],[6.87,.54],[6.87,.39],[6.19,.39]];
    for(let j=1;j<profile.length;j++){
      const [r,h]=profile[j-1],[u,v]=profile[j];
      quad(at(a,r,h),at(b,r,h),at(b,u,v),at(a,u,v),j===4?(i%3?cream:stone):shade);
    }
    if(i===0||i===11){
      const t=i===0?a:b;
      quad(at(t,6.16,.39),at(t,6.16,.54),at(t,6.87,.54),at(t,6.87,.39),stone);
    }
  }
  for(const a of [-.45,-.15,.15,.45]){
    const [u,y,v]=at(a,seatRadius,.04);
    ring(u,y,v,.28,.09,.28,stone,8);
    ring(u,y+.09,v,.22,.21,.19,shade,8);
    ring(u,y+.3,v,.22,.07,.29,cream,8);
  }
}
// Dwarf box in groups of three. Uneven shoulders break up
// the silhouette even in Basic. Leave the centre of each lawn open.
function cushions(x,z,h,size){
  for(const [dx,dz,r] of [[0,0,.55],[-.53,.26,.34],[.42,.4,.29]]){
    const u=x+dx*size,v=z+dz*size,radius=r*size;
    const base=h+.118-lift(u,v),height=radius*(.93+.09*sin(7*u+v));
    const crown=(i,k,t)=>{
      const a=i*TAU/9+.35*u;
      const d=radius*k*(1+.073*sin(3*a+v)+.044*cos(5*a+u));
      return [u+d*cos(a),base+t*height,v+d*sin(a)];
    };
    surface(34,gardenCap);
    for(let i=0;i<9;i++){
      const f=.96+.07*sin(i*7+u);
      quad(crown(i,.84,0),crown(i+1,.84,0),crown(i+1,1,.52),crown(i,1,.52),tint(0x395431,f));
      quad(crown(i,1,.52),crown(i+1,1,.52),crown(i+1,.65,.91),crown(i,.65,.91),tint(0x526e38,f));
      tri(crown(i,.65,.91),crown(i+1,.65,.91),crown(i,0,1.07),tint(0x718849,f));
    }
    register([u,base+height*.5,v],radius*1.45,()=>{
      surface(34,gardenCap);
      for(let j=0;j<9;j++){
        const tip=crown(j+.5,.8,1.02+.08*cos(j+z));
        tri(crown(j,1,.52),tip,crown(j+1,.65,.91),j%2?0x718c48:0x58763b);
      }
    },()=>{
      surface(34,gardenCap);
      for(let j=0;j<9;j++){
        const [a,b,c]=crown(j,.65,.91);
        for(const s of [-1,1])tri([a,b-.026,c],[a+s*.046,b+.042,c+.016],[a,b+.018,c+.038],0x8da459);
      }
    });
  }
}
function panel({p,kind}){
  if(kind==='green'){
    surface(38);
    for(let i=-16;i<16;i+=2)quad(point(i,22,26.41),point(i+2,22,26.41),
      point(i+2,86,26.41),point(i,86,26.41),i%4?0x849a57:0x869e5b);
    crossing();
    return;
  }
  const m=p.length-1;
  let x=0,z=0;
  for(let i=0;i<m;i++){x+=p[i][0]/m;z+=p[i][1]/m}
  const h=z<flights[0].top?26.3:z<flights[1].top?21.5:15.5;
  if(kind==='ribbon')ribbon(x,z,h);
  if(kind==='scroll')for(const s of [-1,1])for(const t of [-1,1])
    cushions(x+s*8.45,z+t*10.72,h,1.18);
  if(kind==='lawn')for(const s of [-1,1])cushions(x+s*5.35,z,h,1.07);
  if(kind==='rose')for(const s of [-1,1])for(const t of [-1,1])
    cushions(x+s*4.4,z+t*2.78,h,.76);
  if(kind==='oval')oval(x,z,h);
  if(kind==='rose'){
    rosette(x,z,h,3.65,4,x<0?(abs(x)<sideX?0xece4d0:0xb69abb):(abs(x)<sideX?0xc34a56:0xe5b565));
    for(const s of [-1,1]){
      const u=x+s*5.05;
      const petal=(i,r,y)=>point(u+.88*r*cos(i*TAU/16),z+2.21*r*sin(i*TAU/16),h+y);
      for(let i=0;i<16;i++){
        surface(36,gardenCap);
        tri(petal(i,1,.15),petal(i+1,1,.15),petal(i,0,.15),0x694633);
        surface(92);
        quad(petal(i,.87,.16),petal(i+1,.87,.16),petal(i+1,.56,.31),petal(i,.56,.31),0x647741);
        tri(petal(i,.56,.31),petal(i+1,.56,.31),petal(i,0,.35),0xeee0b9);
      }
    }
  }
  // On a long narrow strip, scaling both axes alike made the end
  // hedges a metre thick and the sides barely a hand's breadth.
  const v=(i,t,d)=>{
    const inset=kind==='ribbon'?(1-t)*4.8:0;
    const tx=kind==='ribbon'?1-inset/22:t,tz=kind==='ribbon'?1-inset/1.5:t;
    return point(x+(p[i][0]-x)*tx,z+(p[i][1]-z)*tz,h+d);
  };
  for(let i=0;i<m;i++){
    surface(38);
    tri(point(x,z,h+.125),v(i,1,.125),v(i+1,1,.125),kind==='lawn'?0x81954f:0x849a57);
    surface(34,gardenCap);
    // A footprint must bend only the nearby stretch of hedge. Share
    // longitudinal samples between the two faces and the cut crown.
    const length=Math.hypot(p[i][0]-p[i+1][0],p[i][1]-p[i+1][1]);
    const steps=Math.ceil(length/.56);
    const row=(r,y)=>{
      const a=v(i,r,y),b=v(i+1,r,y);
      return Array.from({length:steps+1},(_,j)=>
        point(a[0]+(b[0]-a[0])*j/steps,a[2]+(b[2]-a[2])*j/steps,h+y));
    };
    const top=kind==='scroll'?.32:.22;
    const foot=row(1,.025),lip=row(1,top),back=row(.956,top),base=row(.956,.125);
    for(let j=0;j<steps;j++){
      const f=.98+.051*sin(j*2.7+x+z);
      quad(foot[j],foot[j+1],lip[j+1],lip[j],tint(boxwood,f));
      quad(lip[j],lip[j+1],back[j+1],back[j],tint(0x678141,f));
      quad(back[j],back[j+1],base[j+1],base[j],boxwood);
    }
    surface(36,gardenCap);
    quad(v(i,.915,.137),v(i+1,.915,.137),v(i+1,.898,.137),v(i,.898,.137),
      kind==='rose'||kind==='scroll'?0xa86554:0xd3bf93);
  }
}
function arbour(x){
  for(let i=0;i<32;i++){
    const t=(i+.5)*TAU/32;
    if(abs(sin(t))<.31)continue;
    const u=x+arbourRadius*cos(t),v=lowerZ+arbourRadius*sin(t),y=15.5-lift(u,v);
    surface(39);
    ring(u,y-.18,v,.19,2.6,.12,0x69543a,6);
    surface(34,gardenCap);
    ring(u,y+.02,v,.94,1.17,.87,boxwood,7);
    ring(u,y+2.18,v,1.7,2.65,1.56,0x53703b,7);
    ring(u,y+4.83,v,1.56,.65,.88,0x739048,7);
  }
}
// Cut the border into the walk itself so the two surfaces never overlap.
function apron(l,r,z,b,h){
  // The ashlar material supplies staggered joints and bevels across the
  // broad field. Carry the palace lozenges across each change of level.
  function border(a){
    surface(16,gardenWalk);
    const n=Math.ceil((r-l)/1.45);
    for(let i=0;i<n;i++){
      const x=l+(r-l)*i/n,u=l+(r-l)*(i+1)/n;
      const p=(x,z)=>point(x,z,h+.064);
      flag([p(x,a),p(x,a+.36),p(u,a+.36),p(u,a)],0xb59e81,
        i%2?0x946c57:0x686b68);
    }
  }
  if(flights.some(f=>f.foot===z)){border(z);z+=.36;}
  if(b===lowerEndZ||flights.some(f=>f.top===b)){b-=.36;border(b);}
  surface(14,gardenWalk);
  for(let x=l;x<r;x+=4)for(let a=z;a<b;a+=4){
    const u=Math.min(x+4,r),v=Math.min(a+4,b);
    quad(point(x,a,h+.064),point(u,a,h+.064),point(u,v,h+.064),point(x,v,h+.064),C.stone);
  }
}
function limeStairs(){
  surface(16,gardenWalk);
  for(const start of limeFlights)for(let j=0;j<10;j++){
    const u=start+.5*j,h=limeLevel(u)+.106;
    for(let k=-4;k<4;k++){
      const p=(a,b,c=0)=>point(-u-a,limeWalkZ+k+b,h+c);
      flag([p(0,0),p(.456,0),p(.456,1),p(0,1)],j%2?cream:stone);
      quad(p(.456,0),p(.5,0,-.012),p(.5,1,-.012),p(.456,1),C.ivory);
      quad(p(.5,0,-.012),p(.5,0,-.26),p(.5,1,-.26),p(.5,1,-.012),shade);
    }
  }
}
function orangeTrees(){
  gardenSurface(24,'summer');
  for(const s of [-1,1])for(const z of [31,45,63,78]){
    const x=s*48.95,y=26.3-lift(x,z);
    ring(x,y+.05,z,.32,.68,.43,0x476550,8);
    for(const h of [.17,.65])ring(x,y+h,z,.45,.055,.45,0xd4b475,8);
    ring(x,y+.72,z,.052,.92,.04,0x765133,6);
    ring(x,y+1.39,z,.36,.58,.81,0x31572e,9);
    ring(x,y+1.97,z,.81,.62,.34,0x487340,9);
    register([x,y+2,z],1,()=>{
      gardenSurface(24,'summer');
      for(let i=0;i<9;i++)ring(x+.76*sin(i*2.4),y+1.81+.14*(i%3),z+.76*cos(i*2.4),.075,.12,.055,0xf2aa37,5);
      surface(0);
    });
  }
  surface(0);
}
export function buildTerraces(){
  limeStairs(); orangeTrees();
  apron(-49,49,20.5,flights[0].top,26.3);
  for(const s of [-1,1]){
    for(let i=49;i<84;i+=2)apron(i*s>0?i:-i-2,s>0?i+2:-i,i-29,flights[0].top,26.3);
    arbour(s*69);
  }
  apron(-67,67,flights[0].foot,flights[1].top,21.5);
  apron(-84,84,flights[1].foot,lowerEndZ,15.5);
  for(const f of flights){
    for(const [l,r] of f.runs)stair(f,l,r);
    for(const s of [-1,1])for(const [a,b] of [[f===flights[0]?16:17,55],[61,67]]){
      const [l,r]=s<0?[-b,-a]:[a,b];
      ledge(l,r,f.top,f.level);
      for(let z=f.top+2;z<f.foot;z+=4){
        surface(34,gardenCap);
        const y=f.level-.3*(z-f.top);
        for(let x=l;x<r;x+=3){
          const u=Math.min(x+3,r);
          const face=(a,b,c)=>point(a,z+b,y-.3*b+c);
          const near=(a,h)=>face(a,-.5,h),far=(a,h)=>face(a,.5,h);
          quad(near(x,.25),far(x,.25),far(u,.25),near(u,.25),0x617841);
          quad(near(x,-.08),near(u,-.08),near(u,.25),near(x,.25),boxwood);
          quad(far(x,-.08),far(u,-.08),far(u,.25),far(x,.25),0x374f31);
          for(const end of [x,u])if(end===l||end===r)
            quad(near(end,-.08),far(end,-.08),far(end,.25),near(end,.25),boxwood);
        }
      }
    }
  }
  for(const bed of beds)panel(bed);
  firstParterre();
  for(const item of seats)seat(item);
  for(const {s,flights:[entry]} of towerWalks)for(const [z,b,h] of [[entry.foot,flights[0].top,26.3],[flights[0].foot,flights[1].top,21.5],[flights[1].foot,lowerEndZ,15.5]]){
    apron(s<0?-143:137,s<0?-137:143,z,b,h);
    if(z===flights[0].foot)for(const v of [z+2,flights[1].top-2])apron(s<0?-137:67,s<0?-67:137,v-2,v+2,h);
  }
  for(const basin of sideBasins)sideBasin(basin);
  grassDescent();surface(0);
}
