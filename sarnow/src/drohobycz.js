import {townLots,townRoads,streetFurniture} from './drohobyczPlan.js';
import {terrain} from './estate.js';
import {roadX} from './regionPlan.js';
import {box,hip,quad,ring,tri,surface,randomStream,tint} from './mesh.js';
import {inscription} from './lettering.js';
import {estateTree} from './estateTrees.js';

const lime=0xeadfc7,ochre=0xc5aa79,slate=0x4e5251,oxide=0x80513c,iron=0x343738,
  timber=0x735033,oak=0x4b3427,glass=0x36444a,stone=0x8d8172;
const colours=[0xddcaac,0xceae88,0xdac6b3,0xc2c2ae,0xd4b780,0xb2b7ab,0xe1d6bf];
const signs=[-1,1];
function street(line,width,yOffset,col){
  surface(5);
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],u=a-x,v=b-z,l=Math.hypot(u,v);
    if(!l)continue;
    const n=Math.ceil(l/4);
    const p=(t,s)=>{
      const xx=x+t*u/n+s*width*v/(2*l),zz=z+t*v/n-s*width*u/(2*l);
      return [xx,terrain(xx,zz)+yOffset,zz];
    };
    for(let j=0;j<n;j++)quad(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),col);
  }
}
function yard(){
  surface(16);
  const y=terrain(4380,-10550)+.065;
  for(let i=0;i<14;i++)for(let j=0;j<12;j++){
    const x=4309+i*10,z=-10490-j*10;
    quad([x,y,z],[x+10,y,z],[x+10,y,z-10],[x,y,z-10],tint(0xa49781,.96+.04*Math.cos(i*j)));
  }
  // Trampled earth at the second market and the salt pans.
  for(const [cx,cz,w,d] of [[4385,-10692,56,56],[4480,-10030,90,72]]){
    const y=terrain(cx,cz)+.052;
    for(let i=0;i<8;i++){
      const a=cx-w/2+i*w/8,b=a+w/8;
      quad([a,y,cz+d/2],[b,y,cz+d/2],[b,y,cz-d/2],[a,y,cz-d/2],tint(0x99836c,.97+.03*Math.sin(i*17)));
    }
  }
  for(const [line,width] of townRoads){
    street(line,width,.082,width>=6?0xafa085:0xa18c71);
    if(width<6&&line.length>2)street(line,.86,.089,0x908362);
    // Close the open wedges where two oblique road ribbons meet.
    for(const [x,z] of line.slice(1,-1)){
      const r=width/2;
      for(let i=0;i<8;i++){
        const point=k=>{
          const u=x+r*Math.sin(k*Math.PI/4),v=z+r*Math.cos(k*Math.PI/4);
          return [u,terrain(u,v)+.078,v];
        };
        tri([x,terrain(x,z)+.078,z],point(i),point(i+1),width>=6?0xafa085:0xa18c71);
      }
    }
  }
  // Continuous paved shoulders below the shop fronts.
  for(const side of signs){
    const line=[];
    for(let e=10000;e<=12650;e+=5){
      const z=-e,slope=Math.hypot(1,(roadX(z+1)-roadX(z-1))/2);
      line.push([roadX(z)+side*6.4*slope,z]);
    }
    street(line,5.5,.029,0x948775);
  }
}
// Normal and tangent coordinates allow both the long and short shop
// fronts to share a single bay rhythm, including the transverse streets.
function frontage(b,detail){
  const {x,z,w,d,turned,face,style,levels,sign,back}=b;
  const y=terrain(x,z),span=turned?w:d,depth=turned?d:w;
  const p=(a,t,v)=>turned?[x+face*v,y+t,z+face*(depth/2+a)]:[x+face*(depth/2+a),y+t,z-face*v];
  const block=(a,t,v,l,height,r,c)=>box(...p(a,t,v),turned?r:l,height,turned?l:r,c);
  function panel(a,t,v,r,height,c){
    quad(p(a,t,v-r/2),p(a,t,v+r/2),p(a,t+height,v+r/2),p(a,t+height,v-r/2),c);
  }
  // Interpret the low eaves and continuous shopfronts of the Rynek views.
  // On the railway road keep a mixture of plastered houses and board sheds.
  const low=levels===1,board=low&&!sign&&(back||(style>>3)%3!==0);
  const paint=[0x344e43,0x644133,0x414e58,0x725437][(style>>5)%4];
  const wall=board?[0x997453,0x87705a,0x80614b][style%3]:colours[style%colours.length];
  const roof=board?0x60564c:[oxide,slate,0x63584b,0x86503c][(style>>2)%4];
  const trim=board?0xc2ae88:tint(lime,.89+.025*((style>>7)%5));
  const h=levels*3.46+(low?.26:.58)+.105*((style>>4)%6);
  const rise=Math.min(depth*.48,(low?3.14:2.7)+.28*((style>>9)%6));
  const ridge=Math.max(.25,span-(board?1.2:3+(style>>5)%5));
  const flue=Math.min(1.9,depth*.17),offset=Math.min(span*.22,ridge*.36);
  const n=Math.max(3,Math.min(6,Math.round(span/(3.1+.24*(style%4)))));
  const bay=span/n,entry=style%5===0?0:Math.floor(n/2),doorV=bay*(entry-(n-1)/2);
  const balcony=!low&&(style>>1)%4===1&&entry>0;
  if(!detail){
    surface(board?25:30);
    box(x,y-5,z,w,h+5,d,wall);
    surface(42);
    hip(x,y+h,z,w+.57,d+.57,rise,turned?ridge:.15,turned?.15:ridge,roof);
    surface(16);
    block(flue-depth/2,h,offset,.78,rise+.55,.96,oxide);
    if(!back){
      panel(.023,-1.32,0,span,1.83,stone);
      block(0,h-.24,0,.52,.24,span+.23,board?oak:trim);
      if(!low)panel(.036,3.78,0,span,.19,trim);
    }
    // Rear lanes and gaps between detached houses expose the return walls.
    for(const s of signs){
      if(!back)panel(-depth-.04,.88,s*span*.23,1.26,low?1.35:1.86,glass);
      if(low||!back)for(const a of [.28,.69]){
        const v=s*(span/2+.035),u=-depth*a,t=low?.92:1.06;
        quad(p(u-.63,t,v),p(u+.63,t,v),p(u+.63,t+1.46,v),p(u-.63,t+1.46,v),glass);
      }
    }
  }
  surface(25);
  for(let i=0;i<n;i++){
    const v=bay*(i-(n-1)/2);
    for(let j=0;j<levels;j++){
      const door=j===0&&i===entry,display=j===0&&sign&&!door,french=j===1&&i===entry&&balcony;
      const a=door?-.53:french?4.03:display?.58:j*3.46+.88;
      const r=Math.min(bay-.54,door?(entry===0?2.37:1.54):display?2.42:low?1.17:1.42);
      const t=door?(low?3.17:3.49):french?2.42:display?2.36:low?1.51:2.07;
      const frame=display||door?paint:trim;
      if(!detail){
        panel(.046,a-.09,v,r+.24,t+.19,frame);
        panel(.072,a,v,r,t,door?oak:glass);
        if(!back)panel(.089,a+t*.69,v,r,.087,frame);
      }else{
        panel(.105,a,v,.072,t,frame);
        if(door){
          for(const s of signs)panel(.127,.39,v+s*r*.25,r*.39,1.45,timber);
          panel(.13,1.97,v,r-.15,t+a-2.07,glass);
          panel(.146,1.97,v,.08,t+a-2.07,paint);
        }else{
          block(.113,a-.16,v,.27,.14,r+.34,board?oak:stone);
          if(display){
            for(const s of signs)panel(.105,a,v+s*r*.29,.052,t,paint);
            panel(.078,.12,v,r+.22,.39,paint);
            panel(.12,.19,v,r-.07,.23,tint(paint,1.36));
          }else if(low&&bay>2.85){
            for(const s of signs){
              const u=v+s*(r/2+.42);
              panel(.092,a,u,.54,t,paint);
              for(const f of [.14,.79])panel(.115,a+t*f,u,.54,.086,oak);
            }
          }
        }
        if(!sign||j>0){
          block(.106,a+t+.095,v,.24,.133,r+.43,frame);
          if(!low&&style%3===2)tri(p(.106,a+t+.24,v-r*.65),p(.106,a+t+.24,v+r*.65),p(.106,a+t+.61,v),trim);
        }
      }
    }
  }
  if(back)return;
  const boardWidth=Math.min(span-.6,Math.max(4.4,(sign||'').length*.65+.55));
  if(sign&&!detail){
    block(.125,3.12,0,.13,.64,boardWidth,paint);
    if(style%3===0){
      const half=boardWidth/2;
      quad(p(.19,3.09,-half),p(.19,3.09,half),p(1.27,2.68,half),p(1.27,2.68,-half),paint);
      panel(1.27,2.51,0,boardWidth,.18,paint);
    }
  }
  if(!detail)return;
  if(sign){
    if(style%3===0){
      const step=boardWidth/11;
      for(let i=0;i<11;i+=2){
        const u=i*step-boardWidth/2;
        quad(p(.19,3.11,u),p(.19,3.11,u+step),p(1.27,2.7,u+step),p(1.27,2.7,u),trim);
        panel(1.29,2.51,u+step/2,step,.19,trim);
      }
    }
    for(const t of [3.16,3.69])panel(.208,t,0,boardWidth-.12,.035,ochre);
    inscription(sign,(u,v)=>p(.226,3.24+.044*v,u*.071),lime,9*sign.length-3,true);
  }
  surface(16);
  block(flue-depth/2,h+rise+.55,offset,1.01,.15,1.18,stone);
  if(low){
    surface(25);
    for(const s of signs)panel(.133,.49,s*(span/2-.16),.24,h-.74,board?oak:trim);
    if(board)for(let i=1;i<12;i++)panel(.018,.53+.25*i,0,span,.028,tint(wall,.66));
    return;
  }
  surface(30);
  block(.085,3.74,0,.36,.16,span,trim);
  for(const s of signs){
    const u=s*(span/2-.3);
    block(.09,.5,u,.22,h-.58,.45,trim);
    if(style%3!==0)for(let i=0;i<5;i++)panel(.222,.63+i*.62,u,.55,.51,0xd2c4a8);
  }
  if(balcony){
    surface(18);
    block(.52,3.91,doorV,1.09,.16,3,stone);
    block(1.03,4.93,doorV,.08,.075,3,iron);
    for(let k=-7;k<=7;k++)panel(1.03,4.06,doorV+k*.205,.048,.88,iron);
    for(const s of signs)block(.52,4.93,doorV+s*1.45,1.05,.075,.07,iron);
  }
}

function hall({x,z,w,d},y){
  // The pre-1914 ratusz had a balustraded clock stage and a short lantern.
  surface(30);
  box(x,y-.5,z,w,10.5,d,0xd5bf96);
  for(const t of [0,4.84,9.56])box(x,y+t,z,w+.54,.44,d+.54,t===0?stone:lime);
  for(const s of signs){
    for(let j=-5;j<=5;j++)for(const t of [1.14,5.77]){
      const u=x+s*w/2,v=z+j*3.39,door=j===0&&t<3;
      box(u,y+(door?0:t-.12),v,.24,door?4.1:2.96,1.92,lime);
      box(u+s*.14,y+(door?0:t),v,.13,door?3.88:2.72,1.56,door?oak:glass);
      box(u+s*.24,y+t+1.82,v,.06,.087,1.61,lime);
      box(u+s*.24,y+t,v,.067,2.72,.082,lime);
    }
    for(let j=-2;j<=2;j++)for(const t of [1.14,5.77]){
      box(x+3.48*j,y+t-.12,z+s*d/2,1.95,2.95,.27,lime);
      box(x+3.48*j,y+t,z+s*d/2+s*.17,1.58,2.72,.13,glass);
    }
    for(const i of [-1,1])box(x+s*9.97,y+.4,z+i*18.92,1.36,9.3,1.36,lime);
  }
  surface(42);
  hip(x,y+10,z,w+1.3,d+1.3,6,.2,23,slate);
  // Chimneys, eyebrow vents and the open lantern visible in early Rynek views.
  surface(16);
  for(const s of signs)for(const i of signs){
    const u=x+s*2.3,v=z+i*9;
    box(u,y+14,v,.95,3,1.2,ochre);
    box(u,y+16.85,v,1.18,.26,1.41,stone);
    const a=x+s*8.4;
    box(a,y+11.14,v,.91,.71,1.49,iron);
    hip(a,y+11.85,v,1.6,2,.56,.7,.01,slate);
  }
  surface(30);
  box(x,y+13,z,7.7,15.2,7.7,0xdac39b);
  box(x,y+17,z,10,.45,10,stone);
  box(x,y+28,z,8.4,.63,8.4,lime);
  surface(18);
  for(let f=0;f<4;f++){
    const c=Math.cos(f*Math.PI/2),s=Math.sin(f*Math.PI/2);
    const p=(u,v,t)=>[x+c*u-s*v,y+t,z+s*u+c*v];
    box(...p(4.86,0,18.53),.1,.11,9.8,iron,f*Math.PI/2);
    for(let k=-12;k<=12;k++)box(...p(4.86,k*.4,17.45),.062,1.1,.062,iron);
    for(const i of signs)box(...p(3.86,i*3.24,17.5),.35,10.6,.35,lime);
    box(...p(3.89,0,19.25),.26,3.4,2.64,lime,f*Math.PI/2);
    box(...p(4.05,0,19.45),.12,3.02,2.21,ochre,f*Math.PI/2);
    box(...p(4.15,0,19.72),.13,2.52,.84,iron,f*Math.PI/2);
    const dial=(a,r,u)=>p(u,r*Math.sin(a),25.34+r*Math.cos(a));
    for(let j=0;j<24;j++){
      const a=j*Math.PI/12,b=(j+1)*Math.PI/12;
      tri(p(3.96,0,25.34),dial(a,1.88,3.96),dial(b,1.88,3.96),lime);
      quad(dial(a,1.88,4),dial(b,1.88,4),dial(b,2.01,4),dial(a,2.01,4),iron);
      if(j%2===0)quad(dial(a,1.43,4),dial(a+.057,1.43,4),dial(a+.057,1.78,4),dial(a,1.78,4),iron);
    }
    for(const a of [1.04,-1.04])tri(p(4.03,-.13,25.34),p(4.03,.13,25.34),dial(a,a>0?1.52:1.08,4.03),iron);
  }
  for(const [t,r,h,b] of [[28.6,4.71,1.6,4.52],[30.2,4.72,1.9,3.62],[32.1,3.62,1.5,1.34],[35.7,1.62,1.44,.13],[37.14,.1,1.4,.1]])
    ring(x,y+t,z,r,h,b,slate,8);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    box(x+Math.sin(a)*1.15,y+33.54,z+Math.cos(a)*1.15,.27,2.22,.27,lime);
  }
  ring(x,y+37.4,z,.3,.47,.19,ochre,8);
}
// Small reliefs share an outward-facing plane. f=0 faces south, 1 west.
function arch(x,y,z,f,r,h,frame,fill,pointed=false){
  const c=Math.cos(f*Math.PI/2),s=Math.sin(f*Math.PI/2);
  const p=(a,b,t)=>[x+c*a-s*b,y+t,z+s*a+c*b];
  surface(25);
  for(const a of [.035,.075]){
    const w=a<.05?r+.2:r,col=a<.05?frame:fill;
    quad(p(a,-w,0),p(a,w,0),p(a,w,h),p(a,-w,h),col);
    const n=pointed?4:8;
    const top=i=>p(a,w*Math.cos(i*Math.PI/n),h+w*(pointed?1.45*(1-Math.abs(Math.cos(i*Math.PI/n))**.8):Math.sin(i*Math.PI/n)));
    for(let j=0;j<n;j++)tri(p(a,0,h),top(j),top(j+1),col);
  }
  if(fill===glass){
    const strip=(u,v,w,t)=>quad(p(.11,u,v),p(.11,u+w,v),p(.11,u+w,v+t),p(.11,u,v+t),oak);
    strip(-.054,0,.108,h+r*.89);
    for(let i=1;i<h;i+=1.5)strip(-r,i,2*r,.075);
  }
  surface(16);
}
function finial(x,y,z){
  surface(18);
  box(x,y,z,.11,1.87,.11,iron);
  box(x,y+1.27,z,1.12,.11,.12,iron);
}
// Solecki's upper stage (1881–82). The opposite archways were open
// when the Drohobycz Gymnasium described the tower in 1903, p. 27.
function gateTower({x,z,w,d},y){
  const a=w/2,b=d/2;
  surface(16);
  for(const s of signs){
    box(x+s*(a+2.1)/2,y-1,z,a-2.1,7,d,0x935943);
    box(x+s*(a+2.1)/2,y-.5,z,a-2.1,1.34,d+.27,stone);
  }
  box(x,y+6,z,w,6,d,0x935943);
  box(x,y+12,z,w,8,d,0xb16e4f);
  for(const t of [11.8,19.55])box(x,y+t,z,w+.58,.45,d+.58,oxide);
  for(let i=0;i<10;i++){
    const p=(k,s,t)=>[x+2.1*Math.cos(k*Math.PI/10),y+(t?6.01:3.9+2.1*Math.sin(k*Math.PI/10)),z+s*b];
    for(const s of signs)quad(p(i,s),p(i+1,s),p(i+1,s,1),p(i,s,1),0x935943);
    quad(p(i,1),p(i,-1),p(i+1,-1),p(i+1,1),oak);
  }
  for(let f=0;f<4;f++){
    const c=Math.cos(f*Math.PI/2),s=Math.sin(f*Math.PI/2);
    const pier=(v,h)=>[x+c*a-s*v,y+h,z+s*b+c*v];
    for(const v of [-1.83,0,1.83])arch(...pier(v,13.8),f,.68,2.89,oxide,0x211f1b);
    for(const i of signs){
      arch(...pier(i*2.48,7.02),f,.46,1.12,oxide,iron);
      box(...pier(i*4.33,14.31),.16,1.87,1.79,0xdcc4a4,f*Math.PI/2);
    }
    for(let j=-5;j<=5;j++)box(...pier(j*1.07,18.98),.39,.61,.45,oxide);
  }
  surface(42);
  hip(x,y+20,z,w+1,d+1,1.47,w-3,d-3,slate);
  hip(x,y+21.47,z,w-3,d-3,10.8,.13,.13,slate);
  ring(x,y+32.17,z,.58,.85,.38,0xd6ae57,8);
  finial(x,y+32.95,z);
}
// The 1903 description (pp. 7–9) distinguishes the two roof heights,
// square ridge turret, asymmetric fenestration and barred south door.
function parishChurch({x,z,w,d},y){
  const brick=0x9a5740;
  for(const [mid,len,span,rise,n] of [[7,d-14,w-2,9,5],[7-d/2,14,11,5,2]]){
    const v=z+mid;
    surface(16);
    box(x,y-1,v,span,15,len,brick);
    box(x,y-.53,v,span+.41,1.44,len+.25,stone);
    box(x,y+13.46,v,span+.43,.53,len+.32,oxide);
    for(const s of signs){
      const u=x+s*span/2;
      for(let j=0;j<=n;j++){
        const l=v+len*(j/n-.5);
        for(let k=0;k<3;k++)box(u,y+k*4.4,l,2-.44*k,4.4,1.09-.15*k,k?brick:oxide);
        if(j<n&&(s>0||n===5&&(j===0||j===4)))arch(u,y+5.52,l+len/(2*n),s>0?0:2,1.02,5.45,oxide,glass,true);
      }
      const g=v+s*len/2;
      tri([x-span/2,y+14,g],[x+span/2,y+14,g],[x,y+14+rise,g],brick);
      for(let i=-3;i<=3;i++){
        const a=x+i*span/7,h=rise*(1-Math.abs(i)*2/7)+.87;
        box(a,y+13.97,g,.71,h,.75,brick);
        box(a,y+13.97+h,g,.84,.18,.88,stone);
      }
      if(n===5||s<0)finial(x,y+rise+15,g);
      surface(16);
    }
    surface(42);
    hip(x,y+14,v,span+.91,len,rise,.04,len,slate);
  }
  arch(x,y+6,z+d/2,1,1.42,5.19,oxide,glass,true);
  arch(x,y+5.52,z-d/2,3,1.02,5.45,oxide,glass,true);
  arch(x,y,z+d/2,1,1.23,3.2,stone,oak,true);
  arch(x+w/2-1,y+.42,z+7,0,1.29,3.03,stone,oak,true);
  box(x+w/2-.83,y+1.97,z+7,.14,.14,2.56,iron);
  for(let i=0;i<3;i++)box(x+w/2-.6,y+i*.16,z+7,1.13-.27*i,.16,3.81-.28*i,stone);
  box(x,y+22.83,z+3,2.12,3.03,2.12,oak);
  for(const s of signs)box(x+s*1.06,y+23.57,z+3,.12,1.87,.94,iron);
  hip(x,y+25.85,z+3,2.69,2.69,3.47,.08,.08,slate);
  finial(x,y+29.3,z+3);
}
// Three storeys, paired pilasters and a second pediment beneath the
// tablets, after the early Great Synagogue photograph and CJA catalogue.
function temple(b,y){
  if(b.kind==='belfry')return gateTower(b,y);
  if(b.kind==='church')return parishChurch(b,y);
  const {x,z,w,d}=b,a=w/2,v=z+d/2,plaster=0xdec7a3;
  surface(30);
  box(x,y-1,z-1,w,18,d-2,plaster);
  box(x,y-.39,z-1,w+.4,1.08,d-1.6,stone);
  box(x,y+16.48,z-1,w+.62,.53,d-1.38,lime);
  surface(42);
  hip(x,y+17,z-1,w+.91,d-2,5,.02,d-2,slate);
  for(const s of signs){
    const u=x+s*a;
    for(let j=-2;j<=2;j++){
      const t=z-1+j*(d-2)/5;
      arch(u,y+4,t,s>0?0:2,1.65,9.43,ochre,glass);
      arch(u,y+.83,t,s>0?0:2,.78,1.29,ochre,glass);
      box(u,y+.7,t+(d-2)/10,.58,15.74,.75,lime);
    }
    for(let j=-2;j<=2;j++)for(let i=0;i<3;i++){
      if(s===1&&j===0&&i===0)continue;
      arch(x+j*5.61,y+1.17+5*i,z-1+s*(d-2)/2,s>0?1:3,1.07,2.36,ochre,glass);
    }
    for(const t of [a-.78,4.13]){
      const m=x+s*t,inner=t<a-1,h=inner?18.7:17;
      const f=inner?v-.85:v-2;
      surface(30);
      box(m,y-.38,f,1.61,h+.38,inner?1.87:1.22,lime);
      box(m,y+h,f,1.94,.32,1.96,ochre);
      for(const j of signs)box(m+j*.67,y+h+.32,f,.34,1.53,1.21,lime);
      box(m,y+h+1.85,f,1.91,.29,1.63,lime);
      ring(m,y+h+2.14,f,.41,.84,.17,ochre,8);
    }
  }
  arch(x,y,v-2,1,1.25,3.31,lime,oak);
  box(x,y+15.93,v-.81,9.97,.91,1.99,lime);
  for(const [t,r,h,f] of [[17,a,5,v-1.96],[16.84,4.98,2.7,v+.19]]){
    tri([x-r,y+t,f],[x+r,y+t,f],[x,y+t+h,f],plaster);
    for(const s of signs){
      quad([x+s*r,y+t,f+.03],[x,y+t+h,f+.03],[x,y+t+h+.26,f+.03],[x+s*r,y+t+.26,f+.03],lime);
      for(let i=1;i<6;i++)box(x+s*r*i/6,y+t+h*(1-i/6)-.66,f,.32,.72,.24,ochre);
    }
    for(let i=0;i<16;i++){
      const p=j=>[x+h*.17*Math.cos(j*Math.PI/8),y+t+h*(.51+.17*Math.sin(j*Math.PI/8)),f+.06];
      tri(p(i),p(i+1),[x,y+t+h*.51,f+.06],glass);
    }
  }
  for(const s of signs){
    box(x+s*.53,y+21.8,v-2,1,1.36,.47,lime);
    arch(x+s*.53,y+22.16,v-1.76,1,.45,.88,ochre,lime);
  }
}

// St George, on the west–east axis (+z to -z). See the ground plan and
// elevations in the UNESCO Wooden Tserkvas nomination, Drohobych, fig. 1–13.
function george({x,z},y){
  const shakes=0x51443a,logs=0x745238,cap=0x56705e;
  // Open octagonal bands avoid stacking hidden end caps inside the domes.
  function band(u,v,t,r,h,b,c){
    const p=(i,a,k)=>[x+u+a*Math.cos((i+.5)*Math.PI/4),y+t+k,z+v+a*Math.sin((i+.5)*Math.PI/4)];
    for(let i=0;i<8;i++)quad(p(i,r,0),p(i+1,r,0),p(i+1,b,h),p(i,b,h),c);
  }
  function dome(u,v,t,r){
    const profile=[[0,1.12],[.07,1.04],[.44,.95],[.75,.78],[1.05,.39],[1.27,.145]];
    surface(42);
    for(let i=1;i<profile.length;i++){
      const [a,b]=profile[i-1],[c,d]=profile[i];
      band(u,v,t+r*a,b*r,r*(c-a),d*r,i===1?oak:shakes);
    }
    const q=t+1.27*r;
    surface(18);
    band(u,v,q,.145*r,.19*r,.145*r,cap);
    band(u,v,q+.19*r,.145*r,.14*r,.22*r,cap);
    band(u,v,q+.33*r,.22*r,.16*r,.14*r,cap);
    band(u,v,q+.49*r,.14*r,.16*r,.013*r,cap);
    box(x+u,y+q+.58*r,z+v,.075,.69*r,.075,iron);
    box(x+u,y+q+.93*r,z+v,.25*r,.075,.075,iron);
  }
  for(const [v,w,d,h,r] of [[0,7.9,7.7,9.55,4.2],[6.4,5.8,5.5,8.5,3.09],[-6.2,5.7,5.6,6.3,3.04]]){
    surface(16);
    box(x,y-2,z+v,w+.32,2.39,d+.32,stone);
    surface(25);
    box(x,y+.39,z+v,w,4.71,d,logs);
    for(let i=1;i<=8;i++)box(x,y+.39+i*.25,z+v,w+.045,.024,d+.045,oak);
    band(0,v,5.1,r,h-5.1,r,logs);
    for(const t of [5.15,h-.24])band(0,v,t,r*1.04,.16,r*1.04,oak);
    for(const s of signs){
      const u=x+s*.924*r;
      for(const a of [-.55,.55]){
        const b=z+v+a,k=y+h-1.49;
        box(u,k,b,.1,1.19,.78,ochre);
        box(u+s*.06,k+.07,b,.055,1.04,.61,glass);
        box(u+s*.1,k,b,.04,1.13,.05,timber);
      }
    }
    surface(42);
    if(v<=0)hip(x,y+2.53,z+v,w+3.1,d+2.95,1.43,w-.04,d-.04,shakes);
    if(v<=0)hip(x,y+4.7,z+v,w+.93,d+.93,.69,w-.48,d-.48,shakes);
    dome(0,v,h,r);
  }
  // The small domes cover the projecting kliroses. The upper gallery
  // serves the Presentation chapel over the western narthex.
  for(const s of signs){
    surface(25);
    band(s*4.03,0,-2,2.17,6.89,2.17,logs);
    surface(42);
    band(s*4.03,0,2.51,3,1.12,2.07,shakes);
    dome(s*4.03,0,4.89,2.09);
  }
  surface(25);
  box(x,y+2.63,z+7.17,8.36,.86,6.28,logs);
  hip(x,y+4.93,z+6.65,8.95,7.87,1.13,5.2,5.16,shakes);
  box(x,y+.21,z+9.2,1.73,2.23,.14,oak);
  function post(a,b){
    box(x+a,y-.7,z+b,.19,5.77,.19,oak);
    for(const t of [2.31,4.72])box(x+a,y+t,z+b,.39,.23,.39,timber);
  }
  for(const s of signs){
    for(const v of [4.18,6.15,8.09,10.14])post(s*4.07,v);
    post(s*1.32,10.14);
  }
  for(let j=0;j<12;j++)box(x-4.8,y+j*.226,z+4.4+j*.31,1.2,.231,.33,logs);
  // Detached timber bell tower.
  const a=x+11,b=z+7;
  box(a,y-2,b,5.35,10.91,5.35,logs);
  for(const t of [2.5,6.1])hip(a,y+t,b,6.46,6.46,1.17,5.23,5.23,shakes);
  for(const s of signs)for(const j of [-1.54,0,1.54]){
    box(a+j,y+7.34,b+s*2.68,1.1,1.24,.07,0x2e271f);
    box(a+s*2.68,y+7.34,b+j,.07,1.24,1.1,0x2e271f);
  }
  hip(a,y+8.79,b,6.41,6.41,1.5,4.49,4.49,shakes);
  dome(11,7,10.29,2.74);
}

// Werchracki records two brine wells and Franko saw the new steam
// pumps, tank and evaporation pan in July 1884. Yard spacing is inferred.
function saltworks({x,z},y){
  surface(5);
  for(let i=-44;i<44;i+=8)for(let j=-35;j<35;j+=7){
    const p=(a,b)=>[x+a,terrain(x+a,z+b)+.046,z+b];
    quad(p(i,j),p(i+8,j),p(i+8,j+7),p(i,j+7),tint(0xa09279,.97+.03*Math.cos(i+2*j)));
  }
  function shed(u,v,w,d,h,wall,boil=false){
    const a=x+u,b=z+v,t=terrain(a,b);
    surface(16);
    box(a,t-4,b,w+.28,4.55,d+.28,stone);
    surface(wall===timber?25:30);
    box(a,t+.54,b,w,h-.54,d,wall);
    surface(42);
    hip(a,t+h,b,w+1.35,d+1.35,d*.29,w-2,.12,0x514b42);
    if(boil){
      const k=t+h+d*.245;
      box(a,k,b,w-6,1.63,3.2,oak);
      for(const s of signs)for(let i=0;i<4;i++)
        box(a,k+.49+.295*i,b+s*1.68,w-6,.095,.21,timber);
      hip(a,k+1.6,b,w-5,4.34,1.3,w-6,.1,slate);
    }
    const n=Math.floor(w/8);
    surface(25);
    for(const s of signs){
      for(let i=-n;i<=n;i++){
        const k=a+i*w/(2*n+1),c=b+s*d/2;
        const door=i===0;
        const panel=(offset,base,width,height,col)=>{
          const q=c+s*offset,l=k-width/2,r=k+width/2,m=t+base;
          quad([l,m,q],[r,m,q],[r,m+height,q],[l,m+height,q],col);
        };
        panel(.03,door?-.7:h-2.34,door?3:1.68,door?4.28:1.64,oak);
        panel(.06,door?-.7:h-2.2,door?2.65:1.42,door?4.12:1.31,door?timber:glass);
        panel(.09,door?-.7:h-2.2,.09,door?4.12:1.31,oak);
      }
      box(a+s*w/2,t-.44,b,.2,3.91,3.23,oak);
      box(a+s*(w/2+.1),t+3.44,b,.29,.24,3.66,timber);
    }
  }
  shed(-20,-18,42,16,6.54,0xb8805b,true);
  shed(21,-17,31,14,5.6,0xbfa481,true);
  shed(1,21,35,13,5.24,timber);
  shed(-29,9,13,13,5.79,0xb77954);
  shed(30,12,16,13,5,0xd1b58c);
  for(const [u,v,h] of [[-36,-23,21],[32,-21,17],[-33,5,13]]){
    const t=terrain(x+u,z+v);
    surface(16);
    ring(x+u,t+3,z+v,1.47,h-3,.83,oxide,8);
    ring(x+u,t+h,z+v,1,.54,1,0x713f30,8);
    ring(x+u,t+h+.54,z+v,.74,.02,.74,iron,8);
  }
  const a=x-9;
  surface(25);
  ring(a,y-3,z,4.76,3.71,4.76,stone,16);
  ring(a,y+.71,z,4.51,3.43,4.51,timber,16);
  surface(18);
  for(const h of [.91,1.92,2.94,3.88])ring(a,y+h,z,4.58,.13,4.58,iron,16);
  surface(42);
  ring(a,y+4.14,z,5.07,2.11,.08,slate,16);
  surface(0);
}

function furniture({x,z,kind},rng){
  const y=terrain(x,z);
  if(kind==='garden-wall'){
    surface(16);
    const a=terrain(x-13,z),b=terrain(x+13,z);
    for(let j=0;j<4;j++){
      const u=x-9.75+j*6.5,h=terrain(u,z);
      box(u,h-.63,z,6.5,1.82,.36,oxide);
      box(u,h+1.19,z,6.5,.13,.45,stone);
    }
    for(const [u,h] of [[x-13,a],[x+13,b]])box(u,h-.44,z,.52,1.96,.52,oxide);
    return;
  }
  if(kind==='apple'||kind==='pear'||kind==='walnut'){
    estateTree(x,y,z,kind==='walnut'?11:5+2*rng(),.21,kind);
    return;
  }
  if(kind==='lime'){estateTree(x,y,z,8+4*rng(),.24,'lime');return;}
  if(kind==='lamp'){
    surface(18);
    ring(x,y,z,.2,1,.12,iron,7);ring(x,y+1,z,.092,3.75,.075,iron,7);
    ring(x,y+4.75,z,.22,.65,.39,lime,4);
    ring(x,y+5.4,z,.48,.39,.035,iron,4);
  }else if(kind==='well'){
    surface(16);
    ring(x,y,z,1.58,.86,1.56,stone,16);
    ring(x,y+.86,z,1.29,.011,1.29,glass,16);
    for(const s of signs)box(x,y,z+s*1.42,.19,3.31,.21,oak);
    hip(x,y+3.24,z,3.13,4.17,1.1,.1,3.4,oak);
  }else{
    surface(25);
    box(x,y,z,2.91,.94,4.21,timber);
    for(const s of signs)for(const t of signs)box(x+s*1.52,y,z+t*2.29,.1,2.44,.1,oak);
    const c=[0x804136,0x3d5b57,0xb19058,0xb3a67d][Math.floor(rng()*4)];
    for(const s of signs)for(let j=0;j<8;j++){
      const v=z-2.52+j*.63;
      quad([x,y+3.17,v],[x,y+3.17,v+.63],[x+s*1.74,y+2.44,v+.63],[x+s*1.74,y+2.44,v],j%2?lime:c);
    }
    for(let k=-1;k<=1;k++)for(const s of signs){
      box(x+s*.72,y+.94,z+k*1.31,1.25,.22,1.23,ochre);
      ring(x+s*.72,y+1.16,z+k*1.31,.54,.36,.12,[0x9a432e,0x849049,0xbe873c][Math.floor(rng()*3)],7);
    }
  }
}
export function buildTown(){
  yard();
  for(const b of townLots){
    if(b.kind==='house')frontage(b,false);
    else if(b.kind==='outline')continue;
    else if(b.kind==='saltworks')saltworks(b,terrain(b.x,b.z));
    else if(b.kind==='george')george(b,terrain(b.x,b.z));
    else if(b.kind==='hall')hall(b,terrain(b.x,b.z));
    else temple(b,terrain(b.x,b.z));
  }
  const rng=randomStream(73925);
  for(const b of streetFurniture)furniture(b,rng);
  surface(0);
}
// Only occupied cells request a buffer from the detailed renderer.
const cells=new Map();
for(const b of townLots)if(b.kind==='house'&&!b.back){
  const key=Math.floor(-b.z/96)*100+Math.floor(b.x/144);
  if(!cells.has(key))cells.set(key,[]);
  cells.get(key).push(b);
}
export const hasTownDetail=(i,band)=>cells.has(i*100+band);
export function townDetail(i,band){
  if(band===undefined){
    for(const b of townLots)if(b.kind==='house'&&!b.back&&Math.floor(-b.z/96)===i)frontage(b,true);
  }else for(const b of cells.get(i*100+band)??[])frontage(b,true);
  surface(0);
}
