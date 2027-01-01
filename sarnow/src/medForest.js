// The four names belong to the SGKP entry. Compartments, rides and
// working places are interpretative, with no second manorial centre.
import {box,quad,ring,hip,tint,randomStream,tri,surface} from './mesh.js';
import {register} from './exteriorDetail.js';
import {station} from './northVerge.js';

export const forestLots=[[-2178,-1590,12,7.8,'lodge'],[-2195,-1589,7.4,5.3,'shed']];
const tracks=[
  [[-2164,-1603.6],[-2168,-1599],[-2178,-1599],[-2190,-1598],[-2200,-1599],[-2223,-1587],[-2252,-1584]],
  [[-1619,-2120],[-1626,-2145],[-1618,-2175],[-1629,-2202],[-1651,-2225]],
  [[-1900,-70],[-1912,-54],[-1916,-35],[-1926,-19],[-1930,10]],
  [[-1250,-1760],[-1231,-1763],[-1209,-1753],[-1191,-1756],[-1154,-1775]]
];
export const forestTracks=tracks.map(line=>[line,2.55]);
const names=['Czertyż','Hryniowiec','Górny Las','Krasny Las'];
export const forestViews=[[-2178,-1599],[-1618,-2175],[-1916,-35],[-1209,-1753]].map(([x,z],i)=>({
  x,z,label:names[i],slug:['czertyz','hryniowiec-medweza','gorny-las','krasny-las'][i],
  aliases:'Niedźwiedza Medweża '+['forester leśniczówka Forsthaus','timber drewno Holz','charcoal węgiel Holzkohle','sled sanie Schlitten'][i],
  yaw:[Math.PI,1.54,-1.44,1.90][i],pitch:.05
}));
const [bx,bz]=station(481,4.4),[cx,cz]=station(493,-4.1);
// Timber set down for cartage at the broad turnout below the village.
// The short second pile is separated by a working gap for loading.
const loading=[1126,1136].map(m=>station(m,-5.86));
const sites=[
  ...loading.map(([x,z,a])=>[x,z,5,3.9,'haul',a]),
  [-2194,-1604,5,1.5,'stack'],[-2188,-1592,1.6,4.1,'sled'],
  [-1609,-2175,5,1.5,'stack'],[-1608,-2170,5,1.5,'stack'],[-1610,-2180,1.6,4.1,'sled'],
  [-1926,-35,5,5,'charcoal'],[-1926,-42,5,1.5,'stack'],
  [-1199,-1749,1.6,4.1,'sled'],[-1193,-1748,5,1.5,'stack'],
  [bx,bz,.48,.48,'stone'],[cx,cz,.48,.48,'stone']
];
const objects=[...forestLots,...sites];
const inArea=(x,z)=>x< -780&&x> -2310&&z<90&&z> -2290;
export function medForestBlocked(x,z){
  if(!inArea(x,z))return false;
  for(const [a,b,w,d,type,angle] of objects){
    const u=x-a,v=z-b;
    if(Math.abs(u)>=w/2+.35||Math.abs(v)>=d/2+.35)continue;
    if(type!=='haul')return true;
    const c=Math.cos(angle),s=Math.sin(angle);
    if(Math.abs(u*c+v*s)<2.81&&Math.abs(v*c-u*s)<1.2)return true;
  }
  return false;
}
export function forestOpening(x,z){
  if(!inArea(x,z))return false;
  for(const [a,b,w,d] of objects)if(Math.abs(x-a)<w/2+4.5&&Math.abs(z-b)<d/2+4.5)return true;
  for(const line of tracks)for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i];
    if(x<Math.min(a,c)-4||x>Math.max(a,c)+4||z<Math.min(b,d)-4||z>Math.max(b,d)+4)continue;
    const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
    if((x-a-u*t)**2+(z-b-v*t)**2<16)return true;
  }
  return false;
}
export function coppice(x,z){
  if(!inArea(x,z))return false;
  for(const line of tracks){
    const [a,b]=line.at(-1);
    if(((x-a)/37)**2+((z-b)/23)**2<1+.19*Math.cos(.4*x+.17*z))return true;
  }
  return false;
}

function buildings(terrain){
  for(const [x,z,w,d,type] of forestLots){
    const y=terrain(x,z),front=z-d/2,lodge=type==='lodge',h=lodge?3.75:2.74;
    surface(16);
    box(x,y-.84,z,w+.13,1.25,d+.12,0x897c67);
    surface(25);
    box(x,y+.4,z,w,h-.4,d,lodge?0xd7c29f:0x795639);
    box(x,y+.43,z,w+.15,.24,d+.15,0x5c412e);
    hip(x,y+h,z,w+1.22,d+1.41,d*.45,w-3,.15,0x574331);
    box(x,y+h+d*.45,z,w-2.93,.13,.28,0x43362c);
    box(x,y+.35,front,1.55,2.45,.16,0x3b2d26);
    box(x,y+.41,front-.12,1.25,2.24,.13,0x59402e);
    if(lodge){
      surface(16);
      box(x-2.2,y+h+1,z+.31,.84,3.56,.71,0xa67959);
      box(x-2.2,y+h+4.43,z+.31,1,.18,.94,0x695544);
      for(let j=0;j<2;j++)box(x,y+.21-j*.19,front-.39-j*.39,1.94,.22,.56,0x998676);
      surface(25);
      for(const side of [-1,1])for(const a of [-4.45,-2.29,2.29,4.45]){
        const u=x+a,v=z+side*d/2;
        box(u,y+1.31,v,1.2,1.68,.18,0x3f3728);
        box(u,y+1.43,v+.1*side,1,1.46,.07,0x4b5751);
        box(u,y+1.31,v+.14*side,.07,1.6,.07,0xc7a87b);
        box(u,y+2.29,v+.14*side,1.16,.084,.08,0xc7a87b);
        box(u,y+1.26,v+.1*side,1.43,.115,.34,0x6c5236);
        for(const q of [-1,1])box(u+.83*q,y+1.35,v,.44,1.58,.16,0x42523e);
      }
    }
    register([x,y+2,z],9,()=>{
      surface(25);
      for(let j=-4;j<=4;j++)box(x+.129*j,y+.41,front-.195,.017,2.19,.018,0x321f19);
      for(const k of [.77,2.26])box(x-.39,y+k,front-.22,.57,.064,.042,0x343330);
      for(const side of [-1,1])for(let j=0;j<12;j++)
        box(x+side*w*.5,y+.53+(h-.6)*j/12,z,.09,.028,d+.12,0x76573f);
      box(x,y+2.93,front-.1,1.32,.48,.16,0x3d4a34);
      for(const s of [-1,1])for(let i=0;i<3;i++)
        box(x+s*(.1+i*.064),y+3.02+i*.066,front-.2,.14,.05,.035,0xc1a463,.23*s);
    });
  }
}

function timber(x,y,z,terrain,angle=0){
  const u=Math.cos(angle),v=Math.sin(angle);
  const point=(a,h,b)=>[x+a*u-b*v,h,z+a*v+b*u];
  surface(25);
  for(const side of [-1,1]){
    const [a,,c]=point(side*1.75,0,0),b=terrain(a,c);
    box(a,b-.38,c,.18,y-b+.58,1.62,0x513a27,angle);
  }
  for(let k=0;k<3;k++)for(let j=0;j<4-k;j++){
    const offset=(j-(3-k)*.5)*.36,h=y+.36+k*.31,l=2.34+.12*Math.sin((z+offset)*8);
    for(let i=0;i<6;i++){
      const p=(a,s)=>point(s*l,h+.192*Math.cos(a*Math.PI/3),offset+.192*Math.sin(a*Math.PI/3));
      quad(p(i,-1),p(i+1,-1),p(i+1,1),p(i,1),i%2?0x67472d:0x4f3929);
      for(const side of [-1,1])tri(point(side*l,h,offset),p(i,side),p(i+1,side),0xc89e69);
    }
  }
}
function sled(x,y,z){
  surface(25);
  for(const s of [-1,1]){
    const a=x+s*.64;
    box(a,y-.09,z,.16,.25,3.7,0x56422f);
    box(a,y+.15,z-1.82,.17,.46,.24,0x614630);
    for(const t of [-1,1])box(a,y+.13,z+t*1.12,.15,.46,.19,0x654c32);
    box(x,y+.56,z+s*1.12,1.66,.14,.23,0x917151);
    box(a,y+.68,z,.18,.12,3.12,0x816141);
  }
}
export function buildMedForest(terrain){
  buildings(terrain);
  const rng=randomStream(79104);
  for(const [x,z,w,d,type,angle] of sites){
    const y=terrain(x,z);
    if(type==='haul'){
      timber(x,y,z,terrain,angle);
      register([x,y+.5,z],4,()=>{
        surface(25);
        const rng=randomStream(Math.floor(-x)),u=Math.cos(angle),v=Math.sin(angle);
        for(const i of [-1,1])for(const j of [-1,1])
          box(x+i*1.76*u-j*.79*v,y-.19,z+i*1.76*v+j*.79*u,.1,1.11,.11,0x735539,angle);
        for(let j=0;j<24;j++){
          const a=rng()*5-2.5,b=-1-rng()*.96,A=x+a*u-b*v,B=z+a*v+b*u;
          box(A,terrain(A,B)+.028,B,.08+rng()*.18,.034,.063,0xc69e64,angle+rng()*2);
        }
      });
    }
    if(type==='stack')timber(x,y,z,terrain);
    if(type==='sled')sled(x,y,z);
    if(type==='stone'){
      surface(16);
      box(x,y-.3,z,.43,1.13,.43,0x907f66);
      hip(x,y+.83,z,.43,.43,.12,.3,.29,0xb7aa90);
      for(const s of [-1,1])box(x,y+.53,z+s*.214,.22,.11,.034,0xc8bda4);
    }
    if(type==='charcoal'){
      surface(16);
      ring(x,y-.43,z,2.52,.79,2.3,0x403931,10,1,false);
      ring(x,y+.36,z,2.3,1.22,1.2,0x38342c,10,1,false);
      ring(x,y+1.58,z,1.2,.36,.33,0x454034,10);
      for(let i=0;i<10;i++){
        const a=Math.PI*i/5,u=x+2.36*Math.cos(a),v=z+2.36*Math.sin(a);
        box(u,terrain(u,v)-.34,v,.14,1.07,.14,0x51402d);
      }
    }
  }
  // Twin skid marks, broken by grass at the ends of the rides.
  surface(16);
  for(const line of tracks)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],u=a-x,v=b-z,l=Math.hypot(u,v),n=Math.ceil(l/2.7);
    const at=(j,r)=>{
      const p=x+j*u/n-r*v/l,q=z+j*v/n+r*u/l;
      return [p,terrain(p,q)+.048,q];
    };
    for(let j=0;j<n;j++)for(const side of [-1,1]){
      const d=.63*side;
      if(rng()<.07||i===1&&j===0)continue;
      quad(at(j,d-.2),at(j,d+.2),at(j+1,d+.2),at(j+1,d-.2),tint(0x8e7554,.87+.2*rng()));
    }
  }
  surface(0);
}
