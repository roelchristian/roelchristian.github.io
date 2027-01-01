// Inferred field edges on the lane between Sarnów and Niedźwiedza.
// Distances run from the high road. Leave the break at the brook
// (about 660 m), the Upper Wood turn and the village frontages open.
import {valleyRoads} from './valleyPlan.js';
import {box,leafQuad,quad,randomStream,ring,surface,tint,treeWind,tri,winterBoughs} from './mesh.js';

function fieldCross(x,y,z,angle){
  const u=Math.cos(angle),v=Math.sin(angle);
  const p=(s,h,d)=>[x+s*u-d*v,y+h,z+s*v+d*u];
  surface(16);
  ring(x,y-.38,z,.49,.61,.46,0x80725e,7);
  box(x,y+.23,z,.62,.19,.61,0xa69c87,angle);
  surface(25);
  box(x,y+.42,z,.2,2.71,.19,0x633e29,angle);
  box(x,y+2.27,z,1.57,.17,.21,0x714931,angle);
  box(x,y+2.78,z,.48,.14,.22,0xb39167,angle);
  // A narrow shingled hood with a dark fascia over the end grain.
  for(const side of [-1,1]){
    const e=side*.99;
    for(const d of [-.36,.36])
      quad(p(0,3.23,d),p(e,2.56,d),p(e,2.48,d),p(0,3.15,d),0x513927);
    quad(p(0,3.15,-.36),p(e,2.48,-.36),p(e,2.48,.36),p(0,3.15,.36),0x684b33);
    for(let j=0;j<6;j++){
      const d=j*.12-.36;
      quad(p(0,3.23,d),p(e,2.56,d),p(e,2.56,d+.12),p(0,3.23,d+.12),
        j%3===1?0x847460:0x706352);
    }
    quad(p(e,2.56,-.36),p(e,2.56,.36),p(e,2.48,.36),p(e,2.48,-.36),0x533f2e);
    tri(p(0,3.15,.09),p(.23*side,2.99,.09),p(0,2.99,.09),0x694b32);
  }
}

const [line]=valleyRoads[3];
const s=[0];
for(let i=1;i<line.length;i++)
  s.push(s[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));
export function station(m,d){
  const i=Math.max(1,s.findIndex(t=>t>=m));
  const [a,b]=line[i-1],length=s[i]-s[i-1];
  const u=(line[i][0]-a)/length,v=(line[i][1]-b)/length;
  const x=a+u*(m-s[i-1])-d*v,z=b+v*(m-s[i-1])+d*u;
  return [x,z,Math.atan2(v,u)];
}
const [crossX,crossZ,bearing]=station(986,5.8);
// Pollarded banks leave an open view across the bridge. Short lengths
// of split fencing turn back into the fields on the Sarnów side.
const willows=[[616,6,6.3],[628,7,7.6],[642,7,5.3],[683,-6,6.8],[692,-7,5.8],[705,-7,7.4]]
  .map(([m,d,h])=>[...station(m,d),h]);
const rails=[[155,-6],[180,-6],[338,6],[377,6]].map(([m,d])=>
  [station(m-3,d),station(m,d),station(m+3,d)]);
export function northVergeBlocked(x,z){
  if(x< -580&&x> -1020){
    for(const [a,b] of willows)if((x-a)**2+(z-b)**2<.69**2)return true;
    for(const [[a,b],,[c,d]] of rails){
      const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
      if((x-a-u*t)**2+(z-b-v*t)**2<.49**2)return true;
    }
  }
  return (x-crossX)**2+(z-crossZ)**2<.82**2;
}

export function northVerge(ground){
  const rand=randomStream(18850915);
  function at(m,d){
    const [x,z,a]=station(m,d);
    return [x,ground(x,z),z,a];
  }
  // Short lengths of thorn interspersed with taller hazel stools.
  // Each stool has its own leaf-fall date and dormant woody silhouette.
  for(const [start,offset,count] of [[292,7,8],[317,7,4],[429,-8,9],
    [562,9,6],[736,-7,4],[822,8,11],[1057,-8,6],[1107,6,4]]){
    let m=start;
    for(let j=0;j<count;j++){
      const [x,y,z,a]=at(m,offset+rand()-.5);
      const tall=rand()<.24,h=(tall?2.2:1.1)+rand()*.73,r=.77+rand()*.56;
      treeWind(tall?'hazel':'hawthorn',y,h,()=>{
        surface(39);
        ring(x,y-.34,z,.087,h*.51+.34,.036,0x58422d,4,1,false);
        const kind=winterBoughs(x,y,z,h,r);
        for(let k=0;k<3;k++){
          const angle=a+k*Math.PI/3,u=r*Math.cos(angle),v=r*Math.sin(angle);
          const top=y+h*(.89+rand()*.11);
          leafQuad([x-u,y+.12,z-v],[x+u,y+.12,z+v],
            [x+u,top,z+v],[x-u,top,z-v],tint(tall?0x687a42:0x566833,.85+rand()*.31),4,kind,k%2);
        }
      });
      m+=1.53+rand()*.83;
    }
  }
  // Stones picked from strips and thrown together at the headland.
  surface(16);
  for(const [m,d] of [[328,6],[420,-7],[550,9],[758,-6],[914,8],[1081,-7]]){
    for(let j=0;j<7;j++){
      const [x,y,z]=at(m+rand()*2.6,d+rand()-.5);
      const r=.14+rand()*.27;
      ring(x,y-r*.57,z,r,r*1.24,.43*r,tint(0x8d8069,.74+rand()*.45),5,.61+.38*rand());
    }
  }
  for(const [x,z,a,h] of willows){
    const y=ground(x,z),r=.29*h;
    treeWind('willow',y,h,()=>{
      surface(39);
      ring(x,y-.38,z,.35,2.38,.24,0x544633,6,1,false);
      ring(x,y+2,z,.24,.47,.41,0x67533c,6);
      const kind=winterBoughs(x,y+.72,z,h-.72,r);
      for(let j=0;j<4;j++){
        const u=r*Math.cos(a+j*.7854),v=r*Math.sin(a+j*.7854);
        leafQuad([x-u,y+1.81,z-v],[x+u,y+1.81,z+v],
          [x+u*.63,y+h,z+v*.63],[x-u*.63,y+h,z-v*.63],0x84935c,2,kind,j%2);
      }
    });
  }
  surface(25);
  for(const row of rails){
    let last;
    for(const [x,z,a] of row){
      const y=ground(x,z);
      box(x,y-.29,z,.14,1.52,.16,0x69533a,a);
      if(last)for(const h of [.46,.94]){
        const [p,b,q]=last;
        quad([p,b+h,q],[x,y+h,z],[x,y+h+.13,z],[p,b+h+.15,q],0x8a704d);
      }
      last=[x,y,z];
    }
  }
  fieldCross(crossX,ground(crossX,crossZ),crossZ,bearing);
  surface(0);
}
