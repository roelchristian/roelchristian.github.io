// The long library. Heights measured from the parquet, including the soffit
// (5.60), gallery floor (6.02) and the underside of the high ceiling (8.88).
import {box,quad,tri,surface,TAU} from './mesh.js';
import {palaceFloor} from './palaceThresholds.js';
import {storey} from './palaceStairs.js';
import {atticRise} from './backStairPlan.js';
import {carveShield,paintedArms} from './sarnRelief.js';
const floor=palaceFloor+storey,deck=atticRise-storey;
const oak=0x744629,ebony=0x39221b,honey=0x94603a,brown=0x543020,gilt=0xcf9b4b;
const material=id=>surface(id,3);
const point=(e,s,h)=>[s,floor+h,-11-e];
const block=(e,s,h,w,d,r,c)=>box(...point(e,s,h),d,r,w,c);

// A fielded panel. The three sloping faces share all four mitres.
function panel(p,w,h,field,fillet=false) {
  const rect=(t,z)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>p(x*(w/2-t),y*(h/2-t),z));
  let a=rect(0,0);
  for(const [t,z,col] of [[.029,.034,honey],[.045,.034,fillet?gilt:oak],[.078,.009,ebony]]) {
    const b=rect(t,z);
    for(let i=0;i<4;i++)quad(a[i],a[(i+1)%4],b[(i+1)%4],b[i],col);
    a=b;
  }
  quad(...a,field);
}

// Painted rosettes with eight pointed leaves and a small gilt centre.
function flower(p,r) {
  const pt=(i,f)=>p(Math.sin(i*TAU/16)*r*f,Math.cos(i*TAU/16)*r*f,.013);
  for(let i=0;i<16;i+=2){
    const tip=pt(i,1),a=pt(i-1,.34),b=pt(i+1,.34);
    tri(a,tip,pt(i,0),gilt);tri(b,tip,pt(i,0),0x976333);
    tri(pt(i,.23),pt(i+2,.23),p(0,0,.016),0xf2d591);
  }
}
function ceiling() {
  material(61);
  // Offset every field from the structural lid. Each beam actually lands
  // on a pier or the continuous plate above the balustrade.
  block(-5.25,-34.4,8.843,11.34,27.04,.031,brown);
  const pitch=22.8/11,width=8.4/4;
  for(let i=0;i<=11;i++){
    const s=-45.8+i*pitch;
    block(-6.7,s,8.66,8.4,.153,.19,ebony);
    block(-6.7,s,8.631,8.4,.096,.031,honey);
  }
  for(let j=0;j<=4;j++)block(-10.9+width*j,-34.4,8.69,.15,22.8,.16,oak);
  for(let i=0;i<11;i++)for(let j=0;j<4;j++) {
    const e=-10.9+width*(j+.5),s=-45.8+pitch*(i+.5);
    const p=(x,y,t)=>point(e+x,s+y,8.84-t);
    const arms=(i===1||i===9)&&j===2;
    panel(p,width-.19,pitch-.19,(i+j)%2?0x64402b:0x6c432b,true);
    const q=(x,y,t)=>p(x,y,.009+t);
    material(0);
    panel(q,1.36,1.38,arms?0x293941:0x344641,true);
    if(arms)carveShield((x,y,z)=>q(.00082*x,-.00082*y,.012+.00019*z),paintedArms);
    else if(i!==5||j!==2)flower(q,.40);
    material(61);
  }
  // Shallow coving across the wall above the seven garden bays.
  block(-10.96,-34.4,5.56,.15,22.8,3.32,brown);
  for(let i=0;i<11;i++) {
    const s=-45.8+pitch*(i+.5);
    panel((u,v,d)=>point(-10.877+d,s+u,7.04+v),pitch-.11,2.27,oak,true);
    block(-10.825,s-pitch/2,5.7,.119,.105,2.67,honey);
  }
  for(const [h,w,y,c] of [[5.58,.21,.11,ebony],[5.69,.16,.08,honey],[5.77,.18,.024,gilt],
    [8.25,.16,.12,honey],[8.37,.24,.07,ebony],[8.44,.33,.05,gilt],[8.49,.46,.36,brown]])
    block(-10.915+w/2,-34.4,h,w,22.8,y,c);
  for(let i=0;i<12;i++) {
    const s=-45.8+(i+.5)*1.9;
    panel((u,v,d)=>point(-1.05+u,s+v,8.839-d),2.57,1.76,oak);
  }
  for(const s of [-46.9,-21.9])for(let i=0;i<7;i++){
    const e=-10.9+(i+.5)*11.3/7;
    panel((u,v,d)=>point(e+u,s+v,8.839-d),1.51,1.88,oak);
  }
}

function galleryEdge([a,b,c,d]) {
  const cross=c-a>.2,length=cross?c-a:d-b;
  const at=(u,h,t=0)=>cross?[a+u,(b+d)/2+t,h]:[(a+c)/2+t,b+u,h];
  const timber=(u,h,w,l,r,col)=>block(...at(u,deck+h),cross?w:l,cross?l:w,r,col);
  material(61);
  for(const [h,t,r,col] of [[-.42,.19,.42,brown],[-.44,.233,.05,ebony],[-.39,.252,.035,honey],
    [-.33,.21,.014,gilt],[-.117,.21,.026,gilt],[-.091,.24,.09,oak],[0,.166,.104,brown],
    [.881,.074,.052,ebony],[.933,.11,.064,honey]])timber(length/2,h,length,t,r,col);
  const n=Math.ceil(length/1.51),span=length/n;
  for(let i=0;i<=n;i++){
    const u=i*span;
    timber(u,.04,.109,.109,.93,oak);
    for(const h of [.09,.82,.98])timber(u,h,.146,.146,.054,h===.98?honey:brown);
    if(!i)continue;
    const k=u-span/2;
    const face=cross?(b< -34?1:-1):-1;
    panel((x,y,t)=>point(...at(k+x,deck-.22+y,face*(.097+t))),span-.08,.187,brown);
    material(0);
    const bars=Math.max(4,Math.round(span/.149));
    for(let j=1;j<bars;j++){
      const atBar=u-j*span/bars;
      timber(atBar,.10,.023,.023,.782,0x272524);
      timber(atBar,.463,.044,.044,.071,0xb8894c);
    }
    // Wrought-iron oval held between the two rails.
    const arc=(j,t)=>point(...at(k+Math.cos(j*TAU/16)*(span*.316+t),deck+.49+Math.sin(j*TAU/16)*(.39+t),face*.023));
    for(let j=0;j<16;j++)quad(arc(j,0),arc(j+1,0),arc(j+1,-.026),arc(j,-.026),0x382d24);
    material(61);
  }
}

export function bookHall(rails) {
  ceiling();
  rails.forEach(galleryEdge);
  material(61);
  // Beamed soffits and brackets along the eastern presses. Keep the stave
  // above the doorway and both ends of the stair free of braces.
  for(const s of [-46.9,-21.9])for(let i=0;i<7;i++){
    const e=-10.9+(i+.5)*11.3/7;
    panel((u,v,d)=>point(e+u,s+v,5.595-d),1.49,1.85,oak);
  }
  for(let j=0;j<16;j++) {
    const s=-45.8+(j+.5)*22.8/16;
    panel((u,v,d)=>point(-1.04+u,s+v,5.595-d),2.49,1.29,oak);
    if(j>=13 || Math.abs(s+34.4)<1.56)continue;
    const profile=[[-2.49,5.59],[-2.49,5.48],[-2.16,5.44],[-1.88,5.32],[-1.64,5.09],[-1.4,4.89],[-1.16,4.83],[-1.16,5.59]];
    // Return the corbel to a continuous tie below the deck.
    block(-.67,s,5.41,1.24,.18,.19,oak);
    for(let i=1;i<profile.length;i++){
      const q=(k,t)=>point(profile[k][0],s+t,profile[k][1]);
      quad(q(i-1,-.07),q(i,-.07),q(i,.07),q(i-1,.07),brown);
      if(i>1)for(const t of [-.07,.07])tri(q(0,t),q(i-1,t),q(i,t),oak);
    }
    block(-1.16,s,4.83,.09,.16,.76,brown);
  }
  material(0);
}
