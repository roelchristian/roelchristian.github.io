// The terrace planes, the stairs and the masked paths share one survey.
// Long masonry edges need intermediate samples of the displacement field.
import {box,ring,quad,tri,surface,tint,TAU} from './mesh.js';
import {lift} from './gradeField.js';
import {towerWalks} from './towerWalkPlan.js';
import {beds,flights,firstKnots,firstYews} from './terracePlan.js';
import {register} from './exteriorDetail.js';
const cream=0xe6d7b9,shade=0xbaaa90,stone=0xd7c5a2,bronze=0x394e47,boxwood=0x45612e;
const {cos,sin,abs}=Math;
const point=(x,z,h)=>[x,h-lift(x,z),z];
function urn(x,z,h){
  const y=h-lift(x,z);
  surface(16);
  box(x,y-.32,z,.76,1.31,.76,stone);box(x,y+.99,z,.92,.13,.92,cream);
  ring(x,y+1.12,z,.27,.26,.17,shade,8);
  ring(x,y+1.38,z,.21,.46,.49,cream,10);
  ring(x,y+1.84,z,.52,.08,.52,shade,10);
  ring(x,y+1.92,z,.46,.15,.21,bronze,10);
  register([x,y+1.6,z],1.15,()=>{
    surface(16);
    for(const s of [-1,1])ring(x+s*.47,y+1.63,z,.086,.34,.07,bronze,6);
    ring(x,y+2.04,z,.13,.24,.035,bronze,8);
  });
}
function ledge(l,r,z,h){
  const n=Math.ceil((r-l)/2);
  for(let i=0;i<n;i++){
    const a=l+i*(r-l)/n,b=l+(i+1)*(r-l)/n;
    const p=(x,v,y)=>point(x,z+v,h+y);
    surface(16);
    quad(p(a,.35,-.7),p(b,.35,-.7),p(b,.35,.19),p(a,.35,.19),shade);
    for(const y of [.19,.93]){
      quad(p(a,-.32,y),p(a,.38,y),p(b,.38,y),p(b,-.32,y),cream);
      for(const d of [-.32,.38])quad(p(a,d,y-.13),p(a,d,y),p(b,d,y),p(b,d,y-.13),stone);
    }
    for(let j=0;j<4;j++){
      const x=a+(b-a)*(j+.5)/4;
      ring(x,h+.16-lift(x,z),z,.115,.68,.091,stone,5,1,false);
    }
    if(i%6===0)urn(a,z,h);
  }
  urn(r,z,h);
}
function stair(f,l,r){
  const n=Math.ceil((r-l)/4);
  function course(a,b,h,step) {
    for(let i=0;i<n;i++){
      const x=l+(r-l)*i/n,u=l+(r-l)*(i+1)/n;
      const p=(x,z,d=0)=>point(x,z,h+.072+d);
      quad(p(x,a),p(u,a),p(u,b),p(x,b),i%2?cream:0xdecfb2);
      if(step)quad(p(x,b),p(u,b),p(u,b,-.17),p(x,b,-.17),shade);
    }
    for(const x of [l,r]){
      const y=h-lift(x,(a+b)/2);
      box(x,y-.4,(a+b)/2,.54,.92,b-a+.01,stone);
      box(x,y+.52,(a+b)/2,.65,.095,b-a+.015,cream);
    }
  }
  surface(16);
  let z=f.top,k=0;
  for(const [offset,n] of f.intervals){
    if(z<f.top+offset-.01)course(z,f.top+offset,f.level-.15*k,false);
    z=f.top+offset;
    for(let i=0;i<n;i++,k++,z+=.4)course(z,z+.4,f.level-.15*k,true);
  }
  for(const x of [l,r])urn(x,f.foot,f.level-.15*f.steps);
}
function cascade(){
  // A descent in twenty stone lips between the two returning flights.
  for(let i=0;i<20;i++){
    const z=154+i,h=21.5-.3*i;
    for(const s of [-1,1]){
      const x=s*5.35;
      surface(16);
      box(x,h-lift(x,z+.5)-.48,z+.5,.82,.96,1.01,stone);
      box(x,h-lift(x,z+.5)+.48,z+.5,.99,.1,1.01,cream);
      for(let j=0;j<4;j++){
        const a=s*j*1.25,b=s*(j+1)*1.25;
        const p=(u,t,y)=>point(u,z+t,h+y);
        surface(16);
        quad(p(a,0,.18),p(b,0,.18),p(b,1,.18),p(a,1,.18),i%2?0x61979b:0x689da1);
        quad(p(a,1,.18),p(b,1,.18),p(b,1.05,-.13),p(a,1.05,-.13),0xc4deda);
        quad(p(a,.94,.19),p(b,.95,.19),p(b,1,.19),p(a,1,.19),0xe0efea);
      }
    }
  }
  for(const s of [-1,1])for(const j of [0,5,10,15,20])urn(s*5.35,154+j,21.5-.3*j);
}
// A clipped ribbon surrounding an inset band of flowers.
function rosette(x,z,h,r,lobes,colour,phase=0){
  const n=lobes*6;
  function at(i,k,y){
    const a=i*TAU/n,d=r*k*(.8+.2*cos(lobes*a+phase));
    return point(x+d*cos(a),z+d*sin(a),h+y);
  }
  surface(34);
  for(let i=0;i<n;i++){
    for(const [a,b,c,d,col] of [[1,.13,1,.36,boxwood],[1,.36,.90,.36,0x718843],
      [.90,.36,.90,.13,boxwood],[.84,.14,.72,.32,colour],[.72,.32,.58,.14,colour]]){
      quad(at(i,a,b),at(i+1,a,b),at(i+1,c,d),at(i,c,d),col);
    }
  }
  ring(x,h+.12-lift(x,z),z,r*.22,.58,r*.16,boxwood,10);
  ring(x,h+.7-lift(x,z),z,r*.16,.23,.04,0x718843,10);
  register([x,h+.35-lift(x,z),z],r+1,()=>{
    surface(34);
    for(let i=0;i<n;i++){
      const [u,y,v]=at(i,.72,.30);
      ring(u,y,v,.15,.13,.095,i%3?colour:0xf4dfb7,5);
    }
  });
}

// Stone dust outlines the permanent box. Only the bedding inside
// the knot is lifted in winter, leaving its dark earth visible.
function firstKnot({x,z,w,d,outline}){
  const h=26.3, small=d<3, colour=small?0xa64456:d<5?0xe5c08b:0xe9d6bc;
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
    surface(mat,mat===92?-3:0);
    for(let i=1;i<outline.length;i++){
      const a=outline[i-1],b=outline[i];
      quad(at(a,r,k),at(b,r,k),at(b,t,l),at(a,t,l),c);
    }
  }
  const y=h-lift(x,z),radius=d*.26;
  surface(34);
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
    surface(16);
    ring(x,y+.126,z,1.18,.026,1.18,0xd8c69e,12);
    surface(34);
    ring(x,y+.15,z,.86,.42,.91,0x344d32,10);
    ring(x,y+.57,z,.91,.14,.72,0x547044,10);
    ring(x,y+.71,z,.72,1.64,.13,0x405f37,10);
    ring(x,y+2.35,z,.13,.16,.03,0x61804b,10);
  }
}
function panel({p,kind}){
  if(kind==='green'){
    surface(38);
    for(let i=-16;i<16;i+=2)quad(point(i,22,26.41),point(i+2,22,26.41),
      point(i+2,86,26.41),point(i,86,26.41),i%4?0x849a57:0x869e5b);
    return;
  }
  const m=p.length-1;
  let x=0,z=0;
  for(let i=0;i<m;i++){x+=p[i][0]/m;z+=p[i][1]/m}
  const h=z<flights[0].top?26.3:z<154?21.5:15.5;
  if(kind==='rose')rosette(x,z,h,3.85,abs(x)===36?8:4,abs(x)===36?0xe5bd85:0xc26c71);
  if(kind==='lawn')for(const a of [16,44])rosette(Math.sign(x)*a,189,h,5,4,0xe5d4ab);
  const v=(i,t,d)=>point(x+(p[i][0]-x)*t,z+(p[i][1]-z)*t,h+d);
  for(let i=0;i<m;i++){
    surface(38);
    tri(point(x,z,h+.125),v(i,1,.125),v(i+1,1,.125),kind==='lawn'?0x81954f:0x849a57);
    surface(34);
    const top=kind==='scroll'?.32:.22;
    for(const [r,y,t,u,c] of [[1,.025,1,top,boxwood],[1,top,.956,top,0x678141],[.956,top,.956,.125,boxwood],[.915,.137,.898,.137,kind==='rose'?0xa86554:0xd3bf93]])
      quad(v(i,r,y),v(i+1,r,y),v(i+1,t,u),v(i,t,u),c);
  }
}
function arbour(x){
  for(let i=0;i<32;i++){
    const t=(i+.5)*TAU/32;
    if(abs(sin(t))<.26)continue;
    const u=x+8.92*cos(t),v=189+8.92*sin(t),y=15.5-lift(u,v);
    surface(39);
    ring(u,y-.18,v,.19,2.6,.12,0x69543a,6);
    surface(34);
    ring(u,y+.02,v,1.1,1.17,1.0,boxwood,7);
    ring(u,y+2.18,v,1.7,2.65,1.56,0x53703b,7);
    ring(u,y+4.83,v,1.56,.65,.88,0x739048,7);
  }
}
// The gravel is laid in short courses to follow the two-metre relief grid.
function apron(l,r,z,b,h){
  surface(5);
  for(let x=l;x<r;x+=4)for(let a=z;a<b;a+=4){
    const u=Math.min(x+4,r),v=Math.min(a+4,b);
    quad(point(x,a,h+.064),point(u,a,h+.064),point(u,v,h+.064),point(x,v,h+.064),0xd9c5a2);
  }
}
export function buildTerraces(){
  apron(-49,49,20.5,flights[0].top,26.3);
  for(const s of [-1,1]){
    for(let i=49;i<84;i+=2)apron(i*s>0?i:-i-2,s>0?i+2:-i,i-29,flights[0].top,26.3);
    arbour(s*69);
  }
  apron(-67,67,flights[0].foot,154,21.5);
  apron(-84,84,174,204,15.5);
  for(const f of flights){
    for(const [l,r] of f.runs)stair(f,l,r);
    for(const s of [-1,1])for(const [a,b] of [[f===flights[0]?16:17,55],[61,67]]){
      const [l,r]=s<0?[-b,-a]:[a,b];
      ledge(l,r,f.top,f.level);
      for(let z=f.top+2;z<f.foot;z+=4){
        surface(34);
        const y=f.level-.3*(z-f.top);
        for(let x=l;x<r;x+=3){
          const u=Math.min(x+3,r);
          quad(point(x,z-.5,y+.4),point(x,z+.5,y+.1),point(u,z+.5,y+.1),point(u,z-.5,y+.4),boxwood);
        }
      }
    }
  }
  for(const bed of beds)panel(bed);
  firstParterre();
  for(const {s,flights:[entry]} of towerWalks)for(const [z,b,h] of [[entry.foot,flights[0].top,26.3],[flights[0].foot,154,21.5],[174,204,15.5]]){
    apron(s<0?-143:137,s<0?-137:143,z,b,h);
    if(z===flights[0].foot)for(const v of [z+2,152])apron(s<0?-137:67,s<0?-67:137,v-2,v+2,h);
  }
  cascade();surface(0);
}
