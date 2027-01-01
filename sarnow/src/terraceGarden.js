// The terrace planes, the stairs and the masked paths share one survey.
// Long masonry edges need intermediate samples of the displacement field.
import {box,ring,quad,tri,surface,tint,TAU} from './mesh.js';
import {lift} from './gradeField.js';
import {beds,pools,flights} from './terracePlan.js';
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
function mirror(x,z,w,d){
  const left=x-w/2,right=x+w/2,near=z-d/2,far=z+d/2;
  // Sample the same displacement grid as the lawn, including on the coping.
  const tile=(l,r,a,b,y,c)=>quad(point(l,a,y),point(r,a,y),point(r,b,y),point(l,b,y),c);
  surface(253);
  for(let u=left;u<right;u+=2)for(let v=near;v<far;v+=2)
    tile(u,u+2,v,v+2,21.76,0x709b99);
  surface(16);
  for(const s of [-1,1]){
    const edge=x+s*w/2,lip=z+s*d/2;
    for(let u=left;u<right;u+=2)box(u+1,21.43-lift(u+1,lip),lip+s*.31,2,.44,.64,cream);
    for(let v=near;v<far;v+=2)box(edge+s*.31,21.43-lift(edge,v+1),v+1,.64,.44,2,cream);
    for(const u of [left-.31,right+.31])box(u,21.43-lift(u,lip),lip+s*.31,.65,.46,.65,stone);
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
  const h=z<96?26.3:z<154?21.5:15.5;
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
  apron(-49,49,20.5,96,26.3);
  for(const s of [-1,1]){
    for(let i=49;i<84;i+=2)apron(i*s>0?i:-i-2,s>0?i+2:-i,i-29,96,26.3);
    arbour(s*69);
  }
  apron(-67,67,112,154,21.5);
  apron(-84,84,174,204,15.5);
  for(const f of flights){
    for(const [l,r] of f.runs)stair(f,l,r);
    for(const s of [-1,1])for(const [a,b] of [[f.top===96?16:17,55],[61,67]]){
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
  for(const b of pools)mirror(...b);
  for(const s of [-1,1])for(const [z,b,h] of [[76,96,26.3],[112,154,21.5],[174,204,15.5]]){
    apron(s<0?-143:137,s<0?-137:143,z,b,h);
    if(z===112)for(const v of [114,152])apron(s<0?-137:67,s<0?-67:137,v-2,v+2,h);
  }
  cascade();surface(0);
}
