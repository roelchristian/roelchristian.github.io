// Keep principal shapes in the ordinary spatial batches. Joinery, serving
// pieces, moss and cut straw use the existing close exterior passes.
import {box,quad,tri,ring,hip,surface,tint,randomStream,treeWind} from './mesh.js';
import {register} from './exteriorDetail.js';
import {valleyChannels} from './valleyWater.js';
import {drying} from './harvestSeason.js';
import {kitchenPlot,pavilionY,landingY,inWestMeadow,billets} from './westLandPlan.js';
import {ravineBridge} from './westBridge.js';
import {westClear} from './westRoutes.js';

const stone=0xb6a78a,cream=0xe2d4b1,oak=0x956837,bark=0x59422d,
  fir=0x344e40,brass=0xbc9150,sides=[-1,1];

function bridge(land){
  const {x,z,dx,dz,half,width,level:y}=ravineBridge,a=Math.atan2(dz,dx);
  const at=(u,v,h)=>[x+dx*u-dz*v,h,z+dz*u+dx*v];
  const b=(u,v,h,w,d,r,c)=>box(...at(u,v,y+h),w,r,d,c,a);
  surface(52);
  b(0,0,-.16,2*half,width,.15,bark);
  for(let i=-4*half;i<4*half;i++){
    const u=i*.25,v=width/2;
    quad(at(u,-v,y),at(u,v,y),at(u+.25,v,y),at(u+.25,-v,y),tint(oak,.78+.038*(Math.abs(i*7)%8)));
  }
  for(const s of sides){
    const v=s*width/2;
    b(0,v,-.31,2*half,.18,.22,bark);
    b(0,v,.94,2*half,.13,.09,oak);b(0,v,.38,2*half,.09,.08,bark);
    for(let u=-half;u<=half;u+=2){
      const [X,,Z]=at(u,v,0),low=Math.abs(u)===4?Math.min(-.35,land(X,Z)-y-.64):-.34;
      b(u,v,low,.12,.12,1.12-low,bark);
    }
    surface(16);b(s*(half-.52),0,-1.28,.9,width+.29,.95,stone);surface(52);
  }
  register([x,y,z],half+1,()=>{
    surface(52);
    for(const s of sides)for(let i=-half;i<half;i+=2){
      const p=(u,h)=>at(i+u,s*width/2,y+h);
      for(const f of [-1,1])quad(p(1-f*.91,.43),p(1-f*.91,.50),p(1+f*.91,.94),p(1+f*.91,.87),oak);
    }
  });
}
function breakfast(land){
  const y=pavilionY;
  surface(16);
  box(80,y-.75,694,9,.63,6,stone);
  surface(52);box(80,y-.12,694,9,.12,6,oak);
  for(const s of sides){
    for(const u of [-4.34,-1.91,1.91,4.34]){
      const x=80+u,z=694+s*2.85;
      box(x,y,z,.16,3.2,.16,fir);
      box(x,y,z,.28,.26,.28,cream);
      box(x,y+2.8,z,.28,.21,.28,cream);
    }
    box(80+s*4.34,y,694,.16,3.1,.16,fir);
    box(80,y+3,694+s*2.85,9.82,.22,.21,bark);
    box(80+s*4.34,y+3,694,.21,.22,6.82,bark);
  }
  surface(24);hip(80,y+3.2,694,10.15,7.15,2.02,3.19,.075,0x55483c);
  box(80,y+5.19,694,3.5,.14,.16,bark);
  for(const s of sides)ring(80+s*1.55,y+5.22,694,.119,.55,.017,fir,6);
  box(80,y,696.59,1.9,1.35,.57,fir);
  box(80,y+1.35,696.59,1.98,.065,.61,oak);
  box(80,y+.74,694,3.16,.085,1.13,cream);
  for(const s of sides){
    for(const u of [-1.31,1.31])box(80+u,y,694+s*.39,.1,.74,.1,oak);
    for(const x of [78.94,80,81.06]){
      const z=694+s*.98;
      box(x,y+.41,z,.51,.063,.47,oak);
      box(x,y+.46,z+s*.2,.48,.5,.06,fir);
      for(const k of sides)box(x+.2*k,y,z,.056,.41,.4,bark);
    }
  }
  register([80,y+1.8,694],6.2,()=>{
    surface(24);
    for(const s of sides){
      const z=694+s*2.85;
      for(const u of [-4.34,-1.91,1.91,4.34])for(const d of sides){
        const p=(a,h)=>[80+u+a*d,y+h,z];
        quad(p(0,2.21),p(.69,3),p(.51,3),p(0,2.45),fir);
      }
      for(let i=-14;i<=14;i++)box(80+i*.32,y+3.1,z+s*.39,.082,.13,.58,cream);
      box(80+s*.46,y+.08,696.297,.88,1.19,.04,oak);
      box(80+s*.46,y+.17,696.27,.71,1.01,.03,fir);
      ring(80+s*.1,y+.72,696.24,.036,.08,.036,brass,6);
      for(const x of [78.94,80,81.06]){
        ring(x,y+.83,694+.33*s,.105,.023,.154,0xf9f3e3,10);
        ring(x+.23,y+.83,694+.36*s,.04,.089,.065,0xf9f3e3,8);
        ring(x+.23,y+.919,694+.36*s,.057,.003,.057,bark,8);
      }
    }
  },()=>{
    surface(24);
    for(let j=-13;j<=13;j++)box(80+j*.32,y+.002,694,.008,.004,6,bark);
    ring(80,y+.83,694,.078,.17,.177,brass,12);
    ring(80,y+1,694,.177,.12,.064,brass,12);
    ring(80,y+1.12,694,.042,.058,.031,bark,8);
  });
  surface(52);
  box(80,landingY-.19,665.5,3.2,.18,11,bark);
  for(let j=0;j<40;j++){
    const z=660+j*.2;
    quad([78.4,landingY,z],[81.6,landingY,z],[81.6,landingY,z+.199],[78.4,landingY,z+.199],tint(oak,.81+.05*(j%5)));
  }
  for(const s of sides){
    for(let j=0;j<4;j++){
      const x=80+s*1.42,z=660.55+j*2,low=land(x,z)-.6;
      ring(x,low,z,.135,landingY-low+(j===0?.39:-.13),.131,bark,7);
      if(!j)ring(x,landingY+.33,z,.18,.07,.17,0x47413a,8);
    }
  }
  surface(16);
  for(let j=0;j<4;j++)box(80,landingY-.93,668.375+j*.75,3.22,.93,.744,tint(stone,.92+.03*j));
}
function ravine(land,rng){
  const [course,,widths]=valleyChannels[4];
  // Trace the actual shifting banks. Leave a wet tongue down the middle
  // of each sandstone sill so that the existing current stays visible.
  for(let i=1;i<course.length;i++){
    const [x,z,h]=course[i],[a,b]=course[i-1],theta=Math.atan2(z-b,x-a);
    if(Math.abs(z-905)<4||z>1176)continue;
    const side=rng()<.5?-1:1,dist=widths[i]*.5+.47+rng()*1.7;
    const u=x-side*Math.sin(theta)*dist,v=z+side*Math.cos(theta)*dist;
    const y=land(u,v),r=.43+rng()*.73;
    surface(16);
    ring(u,y-.55,v,r,.6+.33*r,.71*r,tint(0x92876e,.7+.33*rng()),5,.83);
    if(i%6===0){
      const k=widths[i]*.45;
      ring(x-k,h-.38,z,.87,.48,.66,0x827560,6,.5);
      ring(x+k,h-.47,z,1.04,.66,.62,0x635e50,5,.46);
    }
    if(i%3===0)register([u,y,v],2.7,()=>{
      surface(16);
      ring(u,y+.044+.33*r,v,.57*r,.055,.51*r,0x5b672f,6,.72);
      treeWind('fern',y,.77,()=>{
        surface(71);
        for(let k=0;k<11;k++){
          const t=k*2.4,H=y+.61+.17*Math.sin(t*3),p=(s,h,d)=>[u+.66+s*Math.cos(t)-d*Math.sin(t),h,v+s*Math.sin(t)+d*Math.cos(t)];
          const c=tint(0x72823f,.85+.14*Math.sin(t));
          tri(p(0,y-.16,0),p(.4,H,-.08),p(.4,H,.08),c);
          tri(p(.4,H,-.08),p(.4,H,.08),p(.78,H-.16,0),c);
        }
      });
    });
  }
  const y=37.09;
  surface(16);
  box(74,y-.25,1181,2.06,2.32,.59,stone);
  box(74,y+2.07,1181,2.26,.16,.74,cream);
  hip(74,y+2.23,1181,2.18,.72,.46,.08,.38,stone);
  for(const s of sides){
    box(74+s*.81,y-.34,1180.02,.26,1.16,1.48,stone);
    box(74+s*.81,y+.81,1180.02,.31,.09,1.55,cream);
    box(74+s*.84,y+.89,1180.64,.27,1.17,.16,cream);
    box(74+s*.51,y-.2,1179.34,.53,.93,.2,stone);
  }
  box(74,y+.69,1179.98,1.4,.04,1.26,0x69827b);
  box(74,y+1.59,1180.47,.094,.083,.53,0x394536);
  ring(74,y+1.52,1180.21,.067,.096,.066,brass,7);
  ring(74,y+.73,1180.21,.03,.79,.018,0xbad2c7,5);
  register([74,y+1,1180],2.6,()=>{
    surface(24);
    ring(74.81,y+.9,1179.63,.051,.108,.072,brass,9);
    ring(74.81,y+1.008,1179.63,.062,.001,.062,0x453420,9);
    box(74,y+1.67,1180.68,.14,.33,.04,brass);
  });
}
function meadow(land,rng){
  // The two cuts follow exactly the same dates as neighbouring parcels.
  surface(drying);
  for(let j=0;j<6;j++)for(let k=0;k<12;k++){
    const x=-55+25*k+rng()*8,z=1346+j*26+.058*x+rng()*5;
    if(!inWestMeadow(x,z)||westClear(x,z,3))continue;
    const y=land(x,z),r=.74+.41*rng(),c=tint(0xcdb26b,.88+.16*rng());
    ring(x,y-.32,z,r,.77,r*.94,tint(c,.83),6,1,false);
    ring(x,y+.45,z,r*.94,r*.88,.04,c,6,1,false);
  }
  // The clearfell beside the high ride retains a few coppice stools
  // and billets, with the cut ends facing the approach to the ridge.
  surface(39);
  for(let i=0;i<18;i++){
    const x=117+rng()*43,z=1850+rng()*27,y=land(x,z);
    if(westClear(x,z,2))continue;
    ring(x,y-.36,z,.41,.65,.27,bark,6);
    ring(x,y+.29,z,.24,.018,.24,0xc29663,6);
  }
  for(const [x,z] of billets){
    const y=land(x,z);
    for(let i=0;i<5;i++)for(let j=0;j<3-(i%2);j++){
      const u=x+(i-2)*.32;
      box(u,y-.21+j*.31,z,.3,.33,3.61,i%2?bark:0x77593c);
      for(const s of sides){
        const p=(a,h)=>[u+a,y-.17+j*.31+h,z+1.81*s];
        quad(p(-.12,0),p(.12,0),p(.12,.25),p(-.12,.25),0xc29c6e);
      }
    }
  }
  surface(16);
  for(const s of sides){
    const x=-7+s*2.16,z=835.35,y=land(x,z);
    box(x,y-.24,z,.53,1.06,.53,stone);
    box(x,y+.82,z,.65,.1,.65,cream);
    ring(x,y+.92,z,.22,.2,.118,stone,8);
    ring(x,y+1.12,z,.12,.38,.36,cream,9);
    ring(x,y+1.5,z,.37,.105,.37,stone,9);
    ring(x,y+1.61,z,.34,.11,.08,cream,9);
  }
  const y=land(59,995);
  surface(52);
  for(const s of sides){
    box(59,y+.44,995+s*.87,2.49,.069,.37,oak);
    for(const u of [-1,1])box(59+u,y-.32,995+s*.87,.14,.76,.24,bark);
    box(59+s,y-.32,995,.17,1.1,.72,bark);
  }
  for(let j=-2;j<=2;j++)box(59,y+.77,995+j*.194,2.63,.065,.188,oak);
}
export function buildWestLandscape(terrain){
  const rng=randomStream(18530419);
  kitchenGarden(terrain);
  breakfast(terrain);bridge(terrain);ravine(terrain,rng);meadow(terrain,rng);
  surface(0);
}

// Split rails follow the hillside rather than cutting another flat pad.
function kitchenGarden(land){
  const [x,z,w,d]=kitchenPlot;
  const p=(u,v,h)=>[x+u,land(x+u,z+v)+h,z+v];
  surface(39);
  function fence(a,b,c,e,n){
    for(let i=0;i<=n;i++){
      const t=i/n,u=a+t*(c-a),v=b+t*(e-b);
      box(...p(u,v,-.23),.105,1.32,.105,oak);
      if(i)for(const h of [.36,.88]){
        const q=y=>p(u-(c-a)/n,v-(e-b)/n,y);
        quad(q(h),p(u,v,h),p(u,v,h+.105),q(h+.105),bark);
      }
    }
  }
  for(const s of sides){
    fence(s*w/2,-d/2,s*w/2,d/2,8);
    fence(s*w/2,-d/2,s,-d/2,5);
  }
  fence(-w/2,d/2,w/2,d/2,11);
  surface(1);
  for(const s of sides)for(let j=0;j<5;j++){
    const u=s*(1.65+j*2);
    for(let k=-7;k<7;k++){
      quad(p(u,k,.04),p(u+1.4*s,k,.04),p(u+1.4*s,k+1,.04),p(u,k+1,.04),0x786349);
    }
    register(p(u,0,.25),8,()=>{
      surface(71);
      for(let k=-6;k<=6;k++)ring(...p(u+s*.72,k,.01),.34,.34,.23,j%2?0x788448:0x597445,5);
    });
  }
  surface(0);
}
