import {districtRooms} from './districtOffices.js';
import {lantern,roomAt} from './illumination.js';
import {officeWalks,worksPlan,faraParts,churchWalks,townLots,townRoads,streetFurniture} from './drohobyczPlan.js';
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
// Drainage follows the two built-up reaches, breaking at the side streets.
// Thin, flush courses leave the crown and every crossing rideable.
function townMargins(){
  const crossings=[10150,10310,10465,10640,10840,11008];
  for(const side of signs){
    const point=(e,d,h)=>{
      const z=-e,x=roadX(z)+d*side*Math.hypot(1,(roadX(z-1)-roadX(z+1))/2);
      return [x,terrain(x,z)+h,z];
    };
    function band(a,b,l,r,h,c){
      quad(point(a,l,h),point(a,r,h),point(b,r,h),point(b,l,h),c);
    }
    // The trampled approach spreads into the made street. At the far
    // end a walk under the limes runs up to the gravel of the cab rank.
    surface(5);
    for(const [start,end] of [[9600,10000],[12650,12894]]){
      const station=start>12000;
      const width=e=>station?2.15:1.05+.23*Math.sin(e*.072)+4.24*Math.max(0,(e-9900)/100);
      const edge=e=>station?5.6:3.75;
      for(let a=start;a<end;a+=4){
        const b=Math.min(end,a+4);
        quad(point(a,edge(a),.037),point(a,edge(a)+width(a),.037),
          point(b,edge(b)+width(b),.037),point(b,edge(b),.037),station?0xb09979:0x998567);
      }
    }
    surface(16);
    for(const [start,end] of [[10000,10394],[10712,10992]]){
      for(let e=start;e<end;e+=2){
        if(crossings.some(k=>Math.abs(k-e-1)<5))continue;
        band(e,e+2,3.81,4.46,.061,0x6d6152);
        band(e,e+1.97,4.43,4.67,.074,tint(stone,.98+.1*Math.sin(e)));
        band(e,e+1.96,4.67,6.39,.059,tint(0xb2a38b,.95+.065*Math.cos(e*.42+side)));
      }
    }
  }
}

// Projecting trade signs face both directions along the square.
// A gilt device on a painted board is legible before the fascia is.
function hangingSign(sign,span,p,block,paint,detail){
  if(!['APTEKA','KSIĘGARNIA','ZEGARMISTRZ','OBUWIE','PIEKARNIA','WINO'].includes(sign))return;
  const v=-span/2+1.05,gold=0xd8ae5c;
  if(!detail){
    surface(18);
    block(.85,3.61,v,1.7,.075,.078,iron);
    for(const a of [.62,1.36])block(a,3.34,v,.037,.29,.038,iron);
    surface(25);
    block(.99,2.46,v,1.11,.9,.105,paint);
    for(const t of [2.46,3.32])block(.99,t,v,1.16,.048,.126,ochre);
    return;
  }
  surface(18);
  for(const s of signs){
    const pt=(x,y)=>p(.99+x*s,2.91+y,v+s*.061);
    const rect=(x,y,w,h,col=gold)=>quad(pt(x,y),pt(x+w,y),pt(x+w,y+h),pt(x,y+h),col);
    const oval=(x,y,w,h,col=gold)=>{
      const rim=a=>pt(x+w*Math.cos(a),y+h*Math.sin(a));
      for(let i=0;i<16;i++)tri(pt(x,y),rim(i*Math.PI/8),rim((i+1)*Math.PI/8),col);
    };
    if(sign==='ZEGARMISTRZ'){
      oval(0,0,.34,.34,lime);
      for(let i=0;i<12;i++)rect(.28*Math.cos(i*Math.PI/6)-.017,.28*Math.sin(i*Math.PI/6)-.017,.034,.034,iron);
      rect(-.02,0,.04,.22,iron);rect(0,-.02,.16,.04,iron);
    }else if(sign==='KSIĘGARNIA'){
      for(const k of signs)quad(pt(.014*k,-.24),pt(.37*k,-.17),pt(.37*k,.24),pt(.014*k,.17),lime);
    }else if(sign==='OBUWIE'){
      rect(-.24,-.18,.25,.47);rect(-.29,.24,.35,.08);
      oval(.055,-.15,.31,.1);rect(-.24,-.27,.16,.09);
    }else if(sign==='APTEKA'){
      quad(pt(-.3,.09),pt(.3,.09),pt(.16,-.2),pt(-.16,-.2),gold);
      rect(-.24,-.26,.48,.06);rect(-.34,.09,.68,.06);
      quad(pt(.01,.15),pt(.12,.15),pt(.31,.32),pt(.2,.36),gold);
    }else if(sign==='WINO'){
      for(let i=0;i<3;i++)for(let j=0;j<3-i;j++)oval((j-1+i*.5)*.19,.12-i*.17,.09,.09);
      rect(-.02,.21,.04,.13);
    }else for(const k of [-1,0,1])oval(0,k*.2,.34-.05*Math.abs(k),.088);
  }
}
function yard(){
  townMargins();
  surface(16);
  const y=terrain(4380,-10550)+.065;
  for(let i=0;i<14;i++)for(let j=0;j<12;j++){
    const x=4309+i*10,z=-10490-j*10;
    quad([x,y,z],[x+10,y,z],[x+10,y,z-10],[x,y,z-10],tint(0xa49781,.96+.04*Math.cos(i*j)));
  }
  // Plantacje Kościelne. The course of the walks is conjectural.
  for(const walk of churchWalks)street(...walk);
  surface(16);
  for(const [x,z,side] of [[4291,-10411,false],[4302.5,-10422.5,true],[4318,-10445,false]]){
    for(let i=0;i<5;i++)for(let j=-2;j<=2;j++){
      const u=x+(side?i+.5:j*.78),v=z+(side?j*.78:i+.5);
      box(u,terrain(u,v)-.025,v,side?.985:.765,.104,side?.765:.985,tint(0xb3a693,.97+.06*Math.cos(i*4+j)));
    }
  }
  // Forecourt and cloister walk at Holy Trinity.
  surface(16);
  for(const [x,z,w,d] of [[4507,-10511,19,29],[4531,-10487,24,12]]){
    const t=terrain(x,z)+.058;
    quad([x-w/2,t,z-d/2],[x-w/2,t,z+d/2],[x+w/2,t,z+d/2],[x+w/2,t,z-d/2],0xb0a18b);
  }
  // Trampled earth at the second market and the salt pans.
  for(const [cx,cz,w,d] of [[4385,-10692,56,56],[4480,-10030,90,72]]){
    const y=terrain(cx,cz)+.052;
    for(let i=0;i<8;i++){
      const a=cx-w/2+i*w/8,b=a+w/8;
      quad([a,y,cz+d/2],[b,y,cz+d/2],[b,y,cz-d/2],[a,y,cz-d/2],tint(0x99836c,.97+.03*Math.sin(i*17)));
    }
  }
  // Flagged strips under the shop windows. Keep the central standing
  // broad, with no kerbs or raised islands across carriage routes.
  surface(16);
  for(const side of signs){
    for(let i=0;i<54;i++){
      const a=4380+side*61.8,b=10550+side*59.1;
      const x=4317+i*2.34,z=-10490-i*2.22;
      const t=y+.031;
      quad([a-1.37,t,z],[a+1.37,t,z],[a+1.37,t,z-2.19],[a-1.37,t,z-2.19],tint(0xb7ab94,.92+.055*Math.cos(i*4)));
      quad([x,t+.004,-b-1.28],[x,t+.004,-b+1.28],[x+2.31,t+.004,-b+1.28],[x+2.31,t+.004,-b-1.28],tint(0xb7ab94,.93+.046*Math.sin(i*7)));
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
  for(const [points,width] of officeWalks)street(points,width,.105,0xae9f88);
  // The made footways dwindle to a scuffed margin and a single beaten
  // path. Let the grassy verge widen across the open fields.
  for(const side of signs){
    const row=e=>{
      const z=-e,slope=Math.hypot(1,(roadX(z+1)-roadX(z-1))/2);
      const town=Math.min(1,Math.max(0,(11180-e)/320));
      const works=Math.min(1,Math.max(0,(e-12200)/120));
      const wear=.69+.22*Math.sin(.107*e+side)+.15*Math.cos(e*.37);
      const outer=3.8+town*5.34+(1-town)*(wear+.78*works);
      const path=5.95+.42*Math.sin(e*.041)+.29*Math.cos(e*.079);
      return [3.65,outer,Math.max(outer,path),Math.max(outer,path)+(.77+.23*wear)*(1-town)].map(d=>{
        const x=roadX(z)+side*d*slope;
        return [x,terrain(x,z)+.029,z];
      });
    };
    let a=row(10000);
    surface(5);
    for(let e=10005;e<=12650;e+=5){
      const b=row(e);
      quad(a[0],a[1],b[1],b[0],e<10900?0x948775:tint(0x988162,.97+.045*Math.cos(e*.33)));
      if(e>10860&&(side<0||e<11460||e>12240))quad(a[2],a[3],b[3],b[2],0xad986f);
      a=b;
    }
  }
  for(const b of townLots)if(b.home){
    const start=b.x+b.face*b.w/2,end=roadX(b.z)-b.face*3.76;
    street([[start,b.z],[start*.55+end*.45,b.z],[end,b.z]],b.home==='cottage'?1.12:b.sign?3.1:1.8,.049,b.home==='villa'?0xc0ab89:0xa58c68);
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
  const villa=b.home==='villa',cottage=b.home==='cottage';
  const low=levels===1,board=!villa&&low&&!sign&&(back||(style>>3)%3!==0);
  const paint=[0x344e43,0x644133,0x414e58,0x725437][(style>>5)%4];
  const wall=cottage&&!board?0xe0d6bb:board?[0x997453,0x87705a,0x80614b][style%3]:colours[style%colours.length];
  const roof=cottage?[0x756548,0x655849,0x857252][style%3]:board?0x60564c:[oxide,slate,0x63584b,0x86503c][(style>>2)%4];
  const trim=board?0xc2ae88:tint(lime,.89+.025*((style>>7)%5));
  const h=cottage?3.08+.09*(style%4):levels*3.46+(low?.26:.58)+.105*((style>>4)%6);
  const rise=Math.min(depth*.48,(low?3.14:2.7)+.28*((style>>9)%6));
  const ridge=Math.max(.25,span-(board?1.2:3+(style>>5)%5));
  const flue=Math.min(1.9,depth*.17),offset=Math.min(span*.22,ridge*.36);
  const n=villa?5:cottage?3:Math.max(3,Math.min(6,Math.round(span/(3.1+.24*(style%4)))));
  const bay=span/n,entry=!b.home&&style%5===0?0:Math.floor(n/2),doorV=bay*(entry-(n-1)/2);
  const balcony=!villa&&!low&&((style>>1)%4===1||b.rynek&&style%3===0)&&entry>0;
  // The broader mouldings of the square give way to plain window
  // hoods in the streets behind it. Keep working yards unembellished.
  const urban=!back&&!b.home&&!low&&Math.abs(x-4380)<175&&Math.abs(z+10550)<165;
  const attic=b.rynek&&style%3!==1;
  const shade=tint(wall,.69),light=tint(trim,1.06);
  if(!detail){
    surface(board?25:30);
    box(x,y-5,z,w,h+5,d,wall);
    surface(42);
    // Continuous ridges along the market rows rather than a separate
    // pyramidal cap at every party wall.
    const crest=b.rynek?span:ridge;
    hip(x,y+h,z,w+(b.rynek&&turned?.02:.57),d+(b.rynek&&!turned?.02:.57),rise,turned?crest:.15,turned?.15:crest,roof);
    surface(16);
    block(flue-depth/2,h,offset,.78,rise+.55,.96,oxide);
    if(!back){
      panel(.023,-1.32,0,span,1.83,stone);
      block(0,h-.24,0,.52,.24,span+.23,board?oak:trim);
      if(!low)panel(.036,3.78,0,span,.19,trim);
    }
    // Rear lanes and gaps between detached houses expose the return walls.
    for(const s of signs){
      for(let floor=0;floor<levels;floor++){
        const t=.88+3.46*floor,v=s*span*.23,H=low?1.35:1.86;
        surface(56,back?0:roomAt(p(-depth,t,v),.26));
        panel(-depth-.04,t,v,1.26,H,glass);
        surface(25);
        panel(-depth-.063,t-.11,v,1.54,.14,board?oak:trim);
        panel(-depth-.068,t+.66*H,v,1.26,.083,board?timber:trim);
      }
      for(let j=0;j<levels;j++)for(const a of [.28,.69]){
        const v=s*(span/2+.035),u=-depth*a,t=(low?.92:1.06)+j*3.46;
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
      const r=Math.min(bay-.54,cottage?(door?1.09:.92):door?(entry===0?2.37:1.54):display?2.42:low?1.17:1.42);
      const t=cottage?(door?2.79:1.18):door?(low?3.17:3.49):french?2.42:display?2.36:low?1.51:2.07;
      const frame=display||door?paint:trim;
      if(!detail){
        panel(.046,a-.09,v,r+.24,t+.19,frame);
        // Pairs of panes share a room schedule. Fewer shops stay lit
        // and the small storage sheds beyond the garden remain dark.
        if(!door)surface(56,back?0:roomAt(p(0,a,Math.floor(i/2)*bay),display?.23:.48));
        panel(.072,a,v,r,t,door?oak:glass);
        surface(25);
        if(urban&&j){
          // Shadow of the reveal, and a timber meeting stile at every tier.
          panel(.081,a,v,r,.065,shade);
          panel(.084,a+t-.11,v,r,.11,oak);
          panel(.093,a,v,.068,t,frame);
          if(b.rynek&&!french){
            panel(.047,a-.48,v,r+.19,.34,shade);
            panel(.057,a-.43,v,r+.08,.24,style%2?trim:tint(wall,1.09));
          }
        }
        if(!back)panel(.089,a+t*.69,v,r,.087,frame);
      }else{
        if(!urban||!j)panel(.105,a,v,.072,t,frame);
        if(urban&&j){
          for(const side of signs){
            const edge=v+side*r/2;
            quad(p(.075,a,edge),p(.164,a,edge),p(.164,a+t,edge),p(.075,a+t,edge),shade);
            panel(.164,a,edge+side*.055,.11,t,light);
            if(b.rynek&&style%3!==1){
              panel(.136,a+t-.08,edge+side*.12,.21,.17,trim);
              panel(.13,a-.29,edge-side*.1,.15,.17,shade);
            }
          }
          if((style+i+j)%4===0){
            // Gathered linen visible through only some of the lower lights.
            for(const side of signs){
              const edge=v+side*(r/2-.02);
              quad(p(.08,a+.08,edge),p(.08,a+.08,edge-side*.11),
                p(.08,a+t*.66,edge-side*.36),p(.08,a+t*.66,edge),tint(trim,.78));
            }
          }
        }
        if(b.rynek&&door){
          for(const side of signs){
            const u=v+side*r*.25;
            for(const bottom of [.21,.94]){
              panel(.132,bottom,u,r*.35,.61,oak);
              panel(.144,bottom+.05,u,r*.31,.51,tint(paint,1.25));
            }
            panel(.156,.91,v+side*.085,.055,.23,ochre);
          }
          block(.17,-.07,v,.38,.16,r+.25,stone);
        }
        if(door){
          for(const s of signs)panel(.127,.39,v+s*r*.25,r*.39,1.45,timber);
          if(!cottage)panel(.13,1.97,v,r-.15,t+a-2.07,glass);
          if(!cottage)panel(.146,1.97,v,.08,t+a-2.07,paint);
        }else{
          block(.113,a-.16,v,.27,.14,r+.34,board?oak:stone);
          if(display){
            if(b.rynek&&sign!=='HOTEL'){
              // Shallow silhouettes behind the glazing bars. Leave the
              // upper panes clear for reflections and evening room light.
              const bottles=['WINO','APTEKA','KORZENIE','NAFTA','KAWA'].includes(sign);
              const books=sign==='KSIĘGARNIA'||sign==='PAPIER';
              const cloth=['SUKNO','KRAWIEC','KRAWCOWA','GALANTERYA'].includes(sign);
              panel(.096,.83,v,r-.06,.07,oak);
              for(let k=-2;k<=2;k++){
                const u=v+k*r*.17,q=(style+i+k+5)%5;
                const colour=[0x894234,0xb88c54,0x486052,0x59637a,0xd0be91][q];
                if(bottles){
                  const H=.22+.04*q;
                  panel(.084,.9,u,.18,H,q%2?0x597468:0x86502b);
                  panel(.084,.9+H,u,.072,.14,oak);
                  panel(.093,.96,u,.145,.09,trim);
                }else if(books){
                  for(const side of signs)panel(.084,.9,u+side*.076,.138,.31+.04*((q+side+5)%5),side>0?colour:oak);
                  panel(.093,.96,u,.28,.025,ochre);
                }else if(cloth){
                  for(let row=0;row<=q;row++)panel(.084,.9+row*.108,u,r*.16,.096,tint(colour,1-row*.09));
                }else if(sign==='PIEKARNIA'||sign==='KAPELUSZE'){
                  panel(.084,.9,u,.33,.065,sign==='PIEKARNIA'?ochre:oak);
                  panel(.084,.965,u,.22,sign==='PIEKARNIA'?.049:.18,sign==='PIEKARNIA'?0xe0ad6d:paint);
                }else if(sign==='OBUWIE'){
                  panel(.084,.9,u,.31,.095,oak);
                  panel(.084,.995,u+.073,.164,.18,oak);
                }else if(sign==='ZEGARMISTRZ'){
                  for(let m=0;m<10;m++){
                    const rim=k=>p(.084,1.05+.139*Math.cos(k*.2*Math.PI),u+.139*Math.sin(k*.2*Math.PI));
                    tri(p(.084,1.05,u),rim(m),rim(m+1),trim);
                  }
                  panel(.093,1.05,u,.02,.103,iron);
                  panel(.093,1.04,u+.036,.084,.02,iron);
                }else panel(.084,.9,u,r*.15,.16+.045*q,colour);
              }
            }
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
          if(!low&&style%3===2&&(!attic||j<levels-1||h>a+t+1.62))tri(p(.106,a+t+.24,v-r*.65),p(.106,a+t+.24,v+r*.65),p(.106,a+t+.61,v),trim);
        }
      }
    }
  }
  if(villa){
    // Restrained plaster garden houses. A shallow timber porch shelters
    // the steps, with a zinc hood or a small pediment and paired piers.
    if(!detail){
      surface(16);
      for(let j=0;j<3;j++)block(.65-j*.13,j*.13,0,1.34-j*.26,.13,3.48-j*.24,stone);
      surface(25);
      for(const side of signs){
        block(1.07,.26,side*1.36,.17,2.82,.17,paint);
        block(1.07,2.89,side*1.36,.29,.19,.29,trim);
        block(.12,.45,side*2.02,.29,h-.48,.38,trim);
      }
      block(.78,3.05,0,1.64,.18,3.66,paint);
      tri(p(1.6,3.23,-1.81),p(1.6,3.23,1.81),p(1.6,3.86,0),trim);
      for(const side of signs)quad(p(0,3.88,0),p(1.7,3.88,0),p(1.7,3.2,side*1.92),p(0,3.2,side*1.92),slate);
      block(.08,h-.52,0,.29,.13,span+.14,trim);
    }else{
      for(const side of signs){
        for(let j=0;j<5;j++)block(.17,.58+j*.55,side*(span/2-.34),.22,.47,.63,trim);
        for(let j=0;j<3;j++)panel(.13,1.13+j*.45,side*bay,.98,.042,trim);
      }
      panel(1.62,3.34,0,.5,.21,paint);
    }
  }
  if(cottage&&!detail){
    block(.23,-.08,0,.51,.23,1.47,stone);
    for(const side of signs)panel(.13,.84,side*bay,.05,1.23,paint);
    quad(p(.05,2.71,-1),p(.05,2.71,1),p(.89,2.44,1),p(.89,2.44,-1),timber);
  }
  if(b.rynek){
    // Low attic lights below projecting cornices, and segmental heads
    // over the older shop openings, after the early Ringplatz views.
    if(!detail){
      surface(16);
      block(.07,h-.51,0,.27,.13,span,trim);
      panel(.049,h-.34,0,span,.09,shade);
      block(.124,h-.1,0,.39,.092,span,light);
      if(attic)for(let j=0;j<n;j++){
        const v=bay*(j-(n-1)/2);
        panel(.054,h-.98,v,.86,.39,trim);
        panel(.076,h-.93,v,.69,.29,glass);
        panel(.094,h-.93,v,.054,.29,oak);
      }
      if(style%4!==1)for(let j=0;j<n;j++){
        const v=bay*(j-(n-1)/2),r=Math.min(bay*.42,j===entry?(entry===0?1.185:.77):1.21);
        const pt=(k,out,depth)=>p(depth,2.16+(.84+out)*Math.sin(k*Math.PI/8),v+(r+out)*Math.cos(k*Math.PI/8));
        for(let k=0;k<8;k++){
          // Mask the square corners of the display glass, then add
          // the stone arch ring and a dark fanlight above its transom.
          const a=pt(k,0,.151),c=pt(k+1,0,.151);
          quad(a,c,p(.151,3.07,v+r*Math.cos((k+1)*Math.PI/8)),p(.151,3.07,v+r*Math.cos(k*Math.PI/8)),wall);
          tri(p(.156,2.16,v),pt(k,0,.156),pt(k+1,0,.156),glass);
          quad(pt(k,0,.17),pt(k+1,0,.17),pt(k+1,.13,.17),pt(k,.13,.17),trim);
        }
        for(const side of signs){
          const u=v+side*(r+.063);
          // Cover the last sliver of the rectangular casing beside the arch.
          panel(.152,2.16,v+side*(r+.083),.168,.91,wall);
          panel(.17,.43,u,.126,1.74,trim);
          panel(.18,2.06,u,.25,.13,light);
          panel(.18,.35,u,.195,.22,stone);
        }
        panel(.177,2.13,v,2*r,.1,paint);
        panel(.177,2.16,v,.076,.83,paint);
      }
    }else{
      surface(16);
      if(!attic){
        for(let k=0;k<2*n;k++){
          const u=(k+.5)*bay/2-span/2;
          block(.125,h-.77,u,.25,.27,.19,trim);
          panel(.251,h-.61,u,.23,.083,light);
        }
      }
      if(style%4!==1)for(let k=0;k<n;k++){
        const v=bay*(k-(n-1)/2),r=Math.min(bay*.42,k===entry?(entry===0?1.185:.77):1.21);
        for(const side of signs){
          const u=v+side*r*.707;
          quad(p(.181,2.17,v-.027),p(.181,2.17,v+.027),p(.181,2.75,u+.027),p(.181,2.75,u-.027),paint);
        }
        quad(p(.188,2.94,v-.09),p(.188,2.94,v+.09),p(.188,3.14,v+.144),p(.188,3.14,v-.144),light);
      }
      for(const side of signs){
        const v=side*(span/2-.23);
        block(.13,h-.58,v,.52,.36,.45,trim);
        block(.17,3.91,v,.37,.25,.41,trim);
      }
    }
  }
  if(back)return;
  if(b.rynek)hangingSign(sign,span,p,block,paint,detail);
  if(!detail&&!back&&!b.home&&levels>1){
    // Follow the actual doorway, including the off-centre carriage bays.
    surface(16);
    const width=entry===0?2.58:1.77;
    block(.32,-.16,doorV,.68,.31,width,stone);
    if(!turned&&!b.rynek){
      const [a,,v]=p(.65,0,doorV),edge=roadX(v)-face*4.56;
      if(Math.sign(edge-a)===face&&Math.abs(edge-a)<17)
        street([[a,v],[edge,v]],width,.081,0xb5a48a);
    }
    surface(25);
  }
  const boardWidth=Math.min(span-.6,Math.max(4.4,(sign||'').length*.65+.55));
  if(sign&&!detail){
    block(.125,3.12,0,.13,.64,boardWidth,paint);
    if(style%3===0){
      const half=boardWidth/2;
      quad(p(.19,3.09,-half),p(.19,3.09,half),p(1.27,2.68,half),p(1.27,2.68,-half),paint);
      panel(1.27,2.51,0,boardWidth,.18,paint);
    }
  }
  if(urban&&!detail){
    // Balcony slabs and rails must survive the detail-cell transition.
    if(balcony){
      surface(16);
      block(.52,3.91,doorV,1.09,.16,3,stone);
      surface(18);
      block(1.03,4.93,doorV,.08,.075,3,iron);
      for(let k=-7;k<=7;k++)panel(1.03,4.06,doorV+k*.205,.048,.88,iron);
      for(const side of signs){
        const u=doorV+side*1.45;
        block(.52,4.93,u,1.05,.075,.07,iron);
        for(let k=1;k<5;k++){
          const a=k*.202;
          quad(p(a,4.06,u),p(a+.04,4.06,u),p(a+.04,4.94,u),p(a,4.94,u),iron);
        }
      }
    }
    surface(18);
    const pipe=span/2-.25;
    block(.293,.04,pipe,.108,h-.24,.105,0x655f55);
    block(.245,h-.32,0,.154,.13,span,0x655f55);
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
    if(board)for(let i=1;i<12&&.56+.25*i<h;i++)panel(.018,.53+.25*i,0,span,.028,tint(wall,.66));
    return;
  }
  surface(30);
  block(.085,3.74,0,.36,.16,span,trim);
  for(const s of signs){
    const u=s*(span/2-.3);
    block(.09,.5,u,.22,h-.58,.45,trim);
    if(style%3!==0)for(let i=0;i<5;i++)panel(.222,.63+i*.62,u,.55,.51,0xd2c4a8);
  }
  if(urban){
    surface(18);
    for(let t=.35;t<h-.5;t+=1.8)panel(.354,t,span/2-.25,.19,.066,iron);
    if(balcony){
      for(const side of signs){
        const u=doorV+side*1.22;
        for(const edge of signs){
          const v=u+edge*.081;
          tri(p(.1,sign?3.77:3.34,v),p(.1,3.91,v),p(.91,3.91,v),stone);
        }
        quad(p(.1,sign?3.77:3.34,u-.081),p(.1,sign?3.77:3.34,u+.081),p(.91,3.91,u+.081),p(.91,3.91,u-.081),trim);
      }
      for(const t of [4.16,4.79])panel(1.043,t,doorV,2.92,.048,iron);
      for(let k=-3;k<=3;k++)for(const side of signs)for(const up of signs){
        const u=doorV+k*.41,t=4.5+up*.29;
        quad(p(1.05,t,u-.023),p(1.05,t,u+.023),p(1.05,4.5,u+side*.205+.023),p(1.05,4.5,u+side*.205-.023),iron);
      }
    }
  }else if(balcony){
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
  box(x,y+4.84,z,w,5.16,d,0xd5bf96);
  for(const t of [4.84,9.56])box(x,y+t,z,w+.54,.44,d+.54,lime);
  for(const s of signs){
    for(let j=-5;j<=5;j++){
      const u=x+s*w/2,v=z+j*3.39,t=5.77;
      box(u,y+t-.12,v,.24,2.96,1.92,lime);
      box(u+s*.14,y+t,v,.13,2.72,1.56,glass);
      box(u+s*.24,y+t+1.82,v,.06,.087,1.61,lime);
      box(u+s*.24,y+t,v,.067,2.72,.082,lime);
    }
    for(let j=-2;j<=2;j++)for(const t of [1.14,5.77]){
      box(x+3.48*j,y+t-.12,z+s*d/2,1.95,2.95,.27,lime);
      box(x+3.48*j,y+t,z+s*d/2+s*.17,1.58,2.72,.13,glass);
    }
    for(const i of [-1,1])box(x+s*(w/2-.53),y+.4,z+i*18.92,1.36,9.3,1.36,lime);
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
  for(const s of signs){
    const p=(k,r)=>[x+r*Math.cos(k*Math.PI/16),y+3.9+r*Math.sin(k*Math.PI/16),z+s*(b+.045)];
    for(let k=0;k<16;k++)quad(p(k,2.1),p(k,2.54),p(k+1,2.54),p(k+1,2.1),k%2?oxide:0xa9644b);
    for(const t of signs){
      box(x+t*2.34,y,z+s*b,.44,3.9,.19,oxide);
      box(x+t*2.41,y+3.73,z+s*b,.61,.17,.35,stone);
    }
  }
  // Reinstated in 1883. Triple openings below a blind arcade.
  for(let f=0;f<4;f++){
    const angle=f*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
    const pier=(v,h,r=0)=>[x+c*(a+r)-s*v,y+h,z+s*(a+r)+c*v];
    const band=(v,h,w,t,col)=>box(...pier(v,h,.09),.21,t,w,col,angle);
    for(const v of [-1.88,0,1.88]){
      arch(...pier(v,13.72),f,.71,2.94,oxide,0x241e19);
      band(v,13.55,1.77,.17,stone);
    }
    for(const i of signs){
      arch(...pier(i*2.48,7.02),f,.46,1.12,oxide,0x84513f);
      band(i*2.48,7.16,.14,.94,iron);
      arch(...pier(i*4.42,13.72),f,.77,2.94,oxide,0xcba587);
      for(const j of [.94,2.82])band(i*j,16.5,.59,.16,stone);
      band(i*6.09,12.24,.71,7.28,0xa66147);
    }
    for(let j=-5;j<=5;j++){
      const v=j*1.04;
      arch(...pier(v,18.42),f,.32,.28,oxide,0x8b503b);
      band(v-.52,18.26,.18,.52,oxide);
    }
  }
  surface(42);
  hip(x,y+20,z,w+1,d+1,1.47,w-3,d-3,slate);
  hip(x,y+21.47,z,w-3,d-3,10.8,.13,.13,slate);
  ring(x,y+32.17,z,.16,.23,.43,0xc99542,10);
  ring(x,y+32.4,z,.43,.36,.43,0xd6ae57,10);
  ring(x,y+32.76,z,.43,.23,.14,0xe7bf66,10);
  finial(x,y+32.95,z);
}
// The 1903 description (pp. 7–9) distinguishes the two roof heights,
// square ridge turret, asymmetric fenestration and barred south door.
// Mańkowski, Dawny Lwów, fig. 16 (Lwów municipal archive).
// Scale to the 42 × 23 m exterior and 11 m choir recorded in the
// Drohobycz school report of 1903, pp. 5–9. Local +x south, -z east.
// See Drohobycz school report (1903), pp. 10–25, for the arrangement
// of altars, stalls, memorial, pulpit, four blocks of benches and font.
// Carving and figures are schematic. The sacristy furniture is inferred.
function furnishFara(x,y,west){
  const gold=0xc39a4d,wood=0x583621,cream=0xe3d7b9,red=0x7a3130,grey=0x998f7e;
  const P=(u,t,h)=>[x+u,y+h,west-t];
  const B=(u,t,h,w,d,H,c)=>box(...P(u,t,h),w,H,d,c);
  const R=(u,t,h,r,H,q,c)=>ring(...P(u,t,h),r,H,q,c,8);
  surface(16);
  for(const [u,t,w,d] of [[0,11.5,22.8,23],[0,30.9,10.4,15.8],[-15.6,11.5,8.4,7.7],[-8.4,29,5.8,11.7]])
    B(u,t,.08,w,d,.39,grey);
  quad(P(-5.4,38.8,.47),P(-2.27,42,.47),P(2.27,42,.47),P(5.4,38.8,.47),grey);
  for(let i=0;i<21;i++)for(const s of signs)
    B(s*1.04,1.55+i*1.01,.47,2.066,.993,.012,i%2?0xb1a590:0xafa18a);
  // Drohobycz, Sprawozdanie 1903, pp. 10–11. The eastern half of the
  // presbytery rises two steps. The oak gradus belongs to the altar.
  B(0,32.51,.47,9,.38,.15,0xb6aa96);
  B(0,35.75,.47,9,6.1,.30,0xafa493);
  quad(P(-4.5,38.8,.77),P(-2.28,42,.77),P(2.28,42,.77),P(4.5,38.8,.77),0xafa493);
  for(const [t,d,h] of [[28.16,8.32,.47],[32.51,.38,.62],[35.05,4.7,.77]]){
    B(0,t,h,1.78,d,.016,red);
    for(const s of signs)B(.817*s,t,h+.016,.033,d,.008,0xb68d54);
  }
  for(const [t,h] of [[32.32,.47],[32.7,.62]])B(0,t,h,1.78,.027,.166,red);

  // A tiled groin vault with ribs running up from each springing.
  function vault(a,b,c,d){
    const pt=(i,j)=>P(a+(b-a)*i/6,c+(d-c)*j/6,9.5+4.25*Math.sqrt(1-(Math.min(Math.abs(i-3),Math.abs(j-3))/3)**2));
    for(let i=0;i<6;i++)for(let j=0;j<6;j++)
      quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),cream);
    for(const s of signs)for(let i=0;i<6;i++){
      const r=k=>pt(k,s>0?k:6-k),low=k=>{const v=r(k);v[1]-=.18;return v;};
      quad(r(i),low(i),low(i+1),r(i+1),0x957a59);
    }
    R((a+b)/2,(c+d)/2,13.39,.24,.36,.36,gold);
  }
  const xs=[-10.5,-4.5,4.5,10.5],ts=[.9,7.7,15.3,23];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)vault(xs[i],xs[i+1],ts[j],ts[j+1]);
  for(const t of [23,28.25,33.5])vault(-4.55,4.55,t,t+5.25);
  for(const s of signs){
    const a=P(0,38.8,13.75),b=P(s*5.5,38.8,9.5);
    tri(a,b,P(s*5.5,38.8,13.75),cream);
  }
  for(const s of signs)tri(P(0,38.8,13.75),P(5.5*s,38.8,9.5),P(2.3*s,42,9.5),cream);
  tri(P(0,38.8,13.75),P(-2.3,42,9.5),P(2.3,42,9.5),cream);
  // Subjects and sequence from the 1903 inventory, pp. 11, 19–20 and 24.
  // Original miniatures, not facsimiles. The shallow layers stand clear of
  // the panels even with the town's world coordinates packed as float32.
  function picture(id,part,post,project){
    const amber=0xe0b456,ivory=0xffedc1,flesh=0xd59a65,umber=0x593528,
      wine=0x922e29,blue=0x28486a,sky=0x598398,moss=0x476353,ink=0x302127;
    const panel=(w,base,h,b)=> (a,v,l)=>project(a*w*.01,b-.004*l,base+h*v*.01);
    let q=panel(1.76,2,2.12,-.06);
    function paint(l,c,...pts){
      const pt=i=>q(pts[i],pts[i+1],l);
      for(let i=2;i+3<pts.length;i+=2){
        const area=(pts[i]-pts[0])*(pts[i+3]-pts[1])-(pts[i+1]-pts[1])*(pts[i+2]-pts[0]);
        if(area>0)tri(pt(0),pt(i),pt(i+2),c);
        if(area<0)tri(pt(0),pt(i+2),pt(i),c);
      }
    }
    function oval(l,c,a,v,r,h,n=8){
      const pts=[];
      for(let i=0;i<n;i++){
        const theta=i*2*Math.PI/n;
        pts.push(a+r*Math.cos(theta),v+h*Math.sin(theta));
      }
      paint(l,c,...pts);
    }
    const ground=c=>paint(1,c,-49,1,49,1,49,99,-49,99);
    function head(a,v,r,l,hair=umber,halo=true){
      if(halo)oval(l,amber,a,v+r*.37,r*1.67,r*1.42,10);
      oval(l+1,hair,a,v,r*1.14,r*1.18);
      oval(l+2,flesh,a+r*.09,v-r*.16,r*.81,r*.91,7);
      paint(l+3,0xb46c43,a+r*.19,v+r*.46,a+r*.83,v+r*.28,a+r*.6,v-r*.69,a,v-r);
      for(const s of signs)paint(l+4,ink,a+s*r*.58,v,a+s*r*.18,v-r*.07,a+s*r*.31,v-r*.17);
    }
    function robe(a,v,r,l,c,light){
      const drape=(i,col,...pts)=>paint(l+i,col,...pts.map((p,j)=>j%2?v+p*r:a+p*r));
      drape(0,c,-2,-1.8,0,-.7,1.94,-1.8,2.7,-6,-2.6,-5.8);
      drape(1,light,-1.9,-1.8,-.82,-1.25,-.08,-2.7,-2.5,-5.6);
      drape(1,tint(c,.67),1.6,-2,2.6,-5.9,.14,-5.7);
      drape(2,light,-.7,-5.7,.74,-2.9,.26,-5.8);
      drape(2,c,-2,-2.7,1,-1.29,1.6,-1.73,-1.3,-3.48);
      drape(3,amber,-2,-2.7,1,-1.32,-1.92,-2.86);
    }
    function figure(a,v,r,l,c,light,hair){
      robe(a,v,r,l,c,light);
      head(a,v,r,l+2,hair);
    }
    function mother(childMantle){
      figure(-6,69,10,3,blue,sky,blue);
      paint(10,wine,-20,45,-3,55,6,16,-3,10);
      figure(13,50,5.8,11,childMantle,ivory,0x995133);
      paint(20,flesh,-14,26,8,23,14,26,9,28);
      paint(20,flesh,23,33,19,28,27,32,27,37);
    }
    function cloud(y){
      for(let j=-3;j<=3;j++)oval(2,j%2?0xbaa482:0xd0b990,j*12,y+Math.abs(j)*2,11,6);
    }
    if(id==='high'){
      ground(0x812529);
      for(const s of signs){
        const a=s*39;
        paint(2,0x552528,a-9,45,a+9,45,a+9,88,a-9,88);
        paint(3,wood,a-1,47,a+1,47,a+1,85,a-1,85);
        paint(3,wood,a-8,77,a+8,77,a+8,79,a-8,79);
        paint(4,flesh,a-7,79,a+7,79,a+2,75,a-2,75);
        paint(4,flesh,a-2,76,a+2,76,a+2*s,66,a,54);
        head(a,76,2.5,5,umber,false);
        figure(s*25,40,5.7,5,s<0?blue:wine,s<0?sky:0xcd7541,s<0?ivory:umber);
      }
      // The central carved crucifix over the older Ruthenian icon.
      part(0,-.122,2.09,.103,.081,1.96,0x432a20);
      part(0,-.124,3.59,1.12,.082,.095,0x432a20);
      part(0,-.174,3.89,.28,.031,.09,ivory);
      inscription('INRI',(a,v)=>project(a*.007,-.197,3.903+v*.006),umber,30,true);
      for(const s of signs){
        paint(32,ivory,s*29,78,s*28,75,s*6,67,s*4,71);
        oval(33,flesh,s*29,77,1.5,1.8);
        oval(34,ink,s*29,77,.6,.55);
      }
      paint(33,ivory,-7,71,7,71,4,56,6,47,-5,47,-4,56);
      paint(34,flesh,5,68,4,56,5,48,1,49,2,63);
      paint(33,ivory,-5,47,5,46,5,37,0,16,-2,17,-4,34);
      paint(34,flesh,1,42,4,35,0,17,-1,17);
      paint(35,0xdfc294,-6,51,6,49,8,41,-6,44);
      paint(36,ivory,-6,51,6,49,-4,46);
      head(-2,72,4.6,36);
    }else if(id==='supper'){
      ground(0x462c23);
      for(const a of [-22,0,22]){
        oval(2,0xb3864d,a,74,9,12);
        paint(2,0xb3864d,a-9,74,a+9,74,a+9,51,a-9,51);
      }
      for(const s of signs)for(let i=0;i<4;i++){
        const a=s*(11+i*9),v=57+4*Math.sin(i*3.8+s);
        robe(a,v,3.5,3,0x935634,amber);
        oval(7,umber,a,v,4.3,4.5);
        oval(8,0xdda667,a-s,v-.4,3,3.5,6);
      }
      figure(0,60,5,9,wine,amber);
      paint(19,ivory,-40,43,40,43,48,30,-48,30);
      paint(19,0xb99367,-48,30,48,30,48,15,-48,15);
      for(const a of [-22,-9,12,25])oval(20,0xad662e,a,36,4,1.7);
      paint(21,amber,-3,46,3,46,0,39);
      paint(21,amber,0,42,3,37,-3,37);
      for(const s of signs)for(let i=0;i<2;i++){
        const a=s*(17+18*i),v=30+10*i;
        robe(a,v,4.8,22,i?moss:umber,amber);
        oval(26,i?umber:0x85512b,a,v,5.5,5.7);
      }
    }else if(id==='trinity'){
      ground(0x795033);
      cloud(23);
      for(const s of signs){
        figure(s*19,64,7,4,s<0?wine:0x866038,amber,s<0?umber:ivory);
        paint(15,ivory,0,80,s*21,93,s*15,83,s*3,78);
      }
      oval(16,ivory,0,80,3,6);
      paint(17,ivory,0,77,-5,71,5,71);
      paint(14,ivory,14,60,24,59,17,48);
      oval(14,blue,0,31,11,10,12);
      paint(15,amber,-11,31,11,31,10,29,-10,29);
      paint(15,amber,-1,21,1,21,1,49,-1,49);
      paint(15,amber,-4,45,4,45,4,47,-4,47);
    }else if(id==='transfiguration'){
      ground(blue);
      oval(2,amber,0,67,29,30,16);
      oval(3,ivory,0,67,22,27,16);
      for(const s of signs){
        figure(s*34,67,4.6,4,s<0?moss:wine,amber);
        paint(5,ivory,s*5,71,s*25,83,s*23,76,s*6,64);
      }
      figure(0,80,6.4,6,0xd1c098,0xfff9df);
      for(const s of [-1,0,1])figure(s*27,s?29:23,3.5,16,s===0?wine:umber,amber);
    }else if(id==='anthony'){
      ground(0x9b7032);
      figure(-9,73,10,3,0x9fa7a9,0xe6e4d5);
      figure(14,55,5.4,12,ivory,amber);
      paint(22,flesh,-16,33,17,28,18,32,-12,37);
      paint(22,moss,-30,21,-29,21,-34,58,-35,58);
      for(const s of [-1,0,1])paint(23,ivory,-35,55,-38+s*7,62,-32+s*7,61);
    }else{
      ground(0x4d2731);
      mother(amber);
      inscription('ZDROWAŚ MARJO',(a,v)=>q(a*.83,86+v*.75,3),ivory,106,true);
      for(let j=0;j<15;j++)oval(22,amber,26+6*Math.sin(j*.45),24+9*Math.cos(j*.45),.94,.83,5);
      paint(22,amber,25,5,27,5,27,16,25,16);
      paint(22,amber,22,11,30,11,30,13,22,13);
      return;
    }
    // Predella and attic. The St Anthony shutter is shown withdrawn.
    q=panel(.64,1.32,.62,-.11);
    ground(0x654026);
    if(id==='high')mother(wine);
    else{
      const bishop=id!=='trinity';
      figure(0,64,10,3,bishop?wine:ink,ivory);
      if(bishop)paint(13,amber,-13,70,0,95,13,70);
      else paint(13,ink,-15,69,15,69,10,81,-12,81);
    }
    q=panel(.82,4.78,.7,-.06);
    ground(0x49302c);
    if(id==='anthony'){
      for(const s of signs)figure(s*21,65,8,3,ink,grey);
      oval(14,blue,0,33,11,12);
      paint(15,ivory,-9,19,9,19,9,28,-9,28);
    }else{
      const c={high:wine,trinity:0x945023,supper:umber,transfiguration:blue}[id];
      figure(0,67,10,3,c,amber,id==='transfiguration'?blue:umber);
      if(id==='high')paint(13,ivory,18,25,18,69,24,61);
    }
    if(id==='high'){
      q=panel(.64,5.6,.58,-.06);
      ground(sky);cloud(20);
      for(const s of signs)paint(4,blue,s*6,63,s*38,78,s*9,46);
      figure(0,73,8.5,5,blue,ivory);
    }
  }

  // Drohobycz, Sprawozdanie (1903), pp. 10–11, 19–20, 24.
  // Retables are in local coordinates. Negative b faces the congregation.
  function altar(u,t,k,rotate,high){
    const id=high?'high':rotate?'rosary':t>11?(u>0?'trinity':'supper'):(u>0?'transfiguration':'anthony');
    const floor=high?.77:.47,project=(a,b,h)=>P(u+(rotate?-b:a)*k,t+(rotate?a:b)*k,floor+h*k);
    const part=(a,b,h,w,d,H,col)=>box(...project(a,b,h),(rotate?d:w)*k,H*k,(rotate?w:d)*k,col);
    const post=(a,b,h,r,H,q,col)=>ring(...project(a,b,h),r*k,H*k,q*k,col,6);
    const face=(a,b,h,w,H,c)=>quad(project(a-w/2,b,h),project(a+w/2,b,h),project(a+w/2,b,h+H),project(a-w/2,b,h+H),c);
    const green=0x315748,body=high?green:rotate?0xb9a586:id==='anthony'?0x693d33:id==='supper'?0x404846:wood;
    const fillet=0xe1b959,shadow=0x815b29,plain=id==='transfiguration';
    // Carved, green-painted wood and two pairs of faux-bronze shafts
    // at the high altar. The Rosary chapel has marbled masonry instead.
    part(0,.25,0,3.06,.39,4.42,body);
    part(0,0,1.12,3.16,.55,.14,body);
    part(0,.02,4.32,3.21,.57,.27,body);
    part(0,.02,4.57,3.29,.65,.09,gold);
    face(0,-.272,4.33,3.19,.052,fillet);
    const panel=(w,h,H,b,c)=>{
      part(0,b+.079,h-.051,w+.105,.132,H+.102,shadow);
      face(0,b+.007,h-.043,w+.082,H+.086,fillet);
      face(0,b,h,w,H,c);
    };
    panel(1.76,2,2.12,-.06,high?red:0x403025);
    if(!rotate){
      panel(.64,1.32,.62,-.11,0x372923);
      part(0,.15,4.65,1.08,.26,.93,body);
      panel(.82,4.78,.7,-.06,0x422d28);
    }
    if(high){
      part(0,.15,5.56,.81,.26,.72,body);
      panel(.64,5.6,.58,-.06,0x595345);
    }
    picture(id,part,post,project);
    for(const s of signs){
      for(const a of high||rotate?[1.063,1.391]:[1.15]){
        const A=s*a,b=a>1.3?-.016:-.104;
        part(A,b,1.26,.325,.32,.24,body);
        part(A,b,1.5,.33,.335,.07,gold);
        if(plain)part(A,b,1.57,.254,.17,2.57,0x906341);
        else{
          post(A,b,1.57,.132,2.54,.11,high?0x705334:rotate?0xe2d4be:0xb7976c);
          if(high||rotate)for(let i=0;i<12;i++){
            const v=1.64+i*.2,r=.133-i*.0017,m=.057*Math.cos(i*13.7+a*16);
            const fleck=(n,l)=>project(A+r*Math.sin(n),b-r*Math.cos(n),l);
            tri(fleck(m*12,v),fleck(m*12+.23,v+.02),fleck(m*12-.21,v+.061),high?0x453626:0x9d8775);
          }
        }
        post(A,b,4.10,.106,.20,.188,gold);
        part(A,b,4.28,.36,.35,.054,fillet);
      }
      // Broken pediment with paired S-scrolls framing the upper picture.
      const points=[[1.54,4.68],[1.19,4.78],[.97,4.99],[.88,5.24],[.72,5.41],[.58,5.38],[.55,5.24],[.68,5.18],[.71,5.27]];
      for(let i=1;i<points.length;i++){
        const edge=(j,r)=>project(s*(points[j][0]+r),-.128,points[j][1]+r*.38);
        quad(edge(i-1,-.047),edge(i-1,.047),edge(i,.047),edge(i,-.047),i%2?gold:fillet);
        if(i<6)tri(edge(i-1,0),edge(i,0),project(s*.51,.032,4.64),body);
      }
    }
    const summit=high?6.28:rotate?4.66:5.58;
    part(0,.115,summit,.058,.072,.44,gold);
    part(0,.115,summit+.264,.28,.072,.057,gold);
    // Keep the mensae at human scale even under the taller retables.
    const top=high?.81:rotate?.88:1.11,base=high?.17:0;
    if(high){
      part(0,-.26,0,3.56,1.81,.085,timber);
      part(0,-.26,.085,3.35,1.48,.085,oak);
    }
    part(0,-.264,base,2.39,.568,top-base-.075,high||rotate?grey:body);
    part(0,-.29,top-.075,2.62,.715,.075,0xeee5cf);
    const front=plain?-.638:-.57;
    if(plain)part(0,-.55,.15,1.59,.15,.77,0x835136);
    face(0,front,base+.06,2.18,top-base-.196,gold);
    face(0,front-.008,base+.086,2.12,top-base-.248,body);
    const centre=(base+top)/2-.038;
    for(let j=0;j<12;j++){
      const ray=(a,r)=>project(r*Math.cos(a),front-.016,centre+r*Math.sin(a));
      tri(ray(j*.524,.155),ray(j*.524-.26,.088),ray(j*.524+.26,.088),gold);
    }
    face(0,front-.022,centre-.112,.03,.224,fillet);
    face(0,front-.023,centre+.022,.137,.026,fillet);
    if(high){
      part(0,-.264,top,.55,.394,.406,green);
      part(0,-.264,1.214,.61,.43,.066,gold);
      face(0,-.472,.846,.373,.365,gold);
      face(0,-.483,.869,.311,.311,wood);
      face(0,-.49,.918,.021,.207,fillet);
      face(0,-.49,1.046,.128,.021,fillet);
      for(const s of signs)post(.236*s,-.474,top,.039,.41,.035,gold);
    }
    for(const s of signs)for(let j=0;j<(high?3:1);j++){
      const A=s*(1.057-j*.253),b=-.366-j*.053,H=(high?.285:.36)+j*.034;
      post(A,b,top,.086,H*.27,.022,shadow);
      post(A,b,top+H*.27,.022,H*.73,.06,gold);
      post(A,b,top+H,.027,high?.236:.33,.022,cream);
    }
  }

  // Drohobycz, 1903, pp. 17–19, 25. The panels follow the order
  // from the high altar. Colours and the silhouettes are interpretative.
  function carved(kind,u,t,w,d){
    const umber=0x37221b,honey=0xa06a37,ivory=0xddd0ad,black=0x302f30;
    // Small painted half-lengths in sunk panels, in the local face plane.
    function portrait(point,k,robe,mitre=false){
      const p=(a,b,z)=>point(a*k,b*k,z);
      const band=(h,l,a,b,z,c)=>quad(p(-a,h,z),p(a,h,z),p(b,l,z),p(-b,l,z),c);
      const halo=(i,r,z)=>p(r*Math.cos(i*Math.PI/5),.26+r*Math.sin(i*Math.PI/5),z);
      for(let i=0;i<10;i++)tri(p(0,.26,.006),halo(i,.22,.006),halo(i+1,.22,.006),gold);
      band(-.52,-.06,.32,.28,.01,robe);
      band(-.06,.095,.28,.105,.01,robe);
      for(const s of signs)quad(p(0,-.44,.015),p(s*.22,0,.015),p(s*.15,.06,.015),p(0,-.24,.015),ivory);
      band(.08,.34,.08,.136,.018,0xca986c);
      band(.34,.405,.14,.087,.018,umber);
      tri(p(-.106,.185,.022),p(.1,.16,.022),p(-.025,-.075,.022),0xa29277);
      if(mitre)tri(p(-.15,.35,.024),p(.15,.35,.024),p(0,.63,.024),ivory);
      quad(p(.02,-.35,.024),p(.21,-.3,.024),p(.19,-.13,.024),p(0,-.18,.024),gold);
    }
    // Narrow, faceted wood carvings. Flared hem, mantle, face and hair.
    function figure(a,b,h,k,c){
      const tier=(v,r,H,q,col)=>ring(...P(a,b,h+v*k),r*k,H*k,q*k,col,6,.83);
      tier(0,.19,.51,.106,c);tier(.51,.106,.22,.17,c);
      tier(.73,.17,.07,.07,gold);tier(.8,.073,.135,.105,ivory);tier(.935,.11,.08,.048,honey);
    }
    if(kind==='stall'){
      const s=Math.sign(u),bay=d/5;
      B(u+s*.58,t,.47,.2,d,3.28,wood);
      B(u,t,.47,1.32,d,.13,oak);B(u,t,.94,1,d,.105,timber);
      B(u,t,3.76,1.44,d,.15,oak);B(u,t,3.9,1.47,d,.047,honey);
      for(let i=0;i<=5;i++){
        const b=t+(i-2.5)*(d-.14)/5;
        B(u,b,.56,1.18,.09,.8,oak);B(u,b,1.34,1.29,.135,.08,timber);
        B(u+s*.4,b,1.42,.15,.14,2.21,timber);
        B(u+s*.34,b,3.54,.27,.21,.22,honey);
        for(const j of signs){
          const q=(a,h)=>P(u+s*a,b+.065*j,h);
          quad(q(.32,3.18),q(.32,3.76),q(-.55,3.76),q(-.1,3.56),gold);
          tri(q(.32,3.18),q(-.1,3.56),q(.04,3.26),honey);
        }
      }
      for(let j=-2;j<=2;j++){
        const b=t+j*bay;
        B(u+s*.45,b,1.68,.081,bay*.79,1.72,honey);
        B(u+s*.40,b,1.74,.042,bay*.71,1.6,umber);
        const p=(a,h,z)=>P(u+s*(.378-z),b+a*s,2.51+h);
        // North: Augustine, Ambrose, Gregory, Jerome. South: Chrysostom,
        // Gregory Nazianzen, Basil and Macarius. Centre, the Holy Names.
        if(j)portrait(p,1.04,(s<0?[red,0x514768,0x88472c,0x643931]:[0x6d6150,0x395149,0x734334,0x715838])[j>0?2-j:1-j],s<0&&j>0);
        else{
          for(let i=0;i<20;i++){
            const q=(a,r)=>p(.33*r*Math.cos(a*Math.PI/10),.58*r*Math.sin(a*Math.PI/10),.012);
            tri(q(i-.4,.43),q(i+.4,.43),q(i,i%2?.81:1),gold);
          }
          B(u+s*.34,b,2.32,.04,.035,.39,ivory);
          B(u+s*.34,b,2.57,.04,.21,.034,ivory);
          B(u+s*.13,b,3.98,.24,.42,.21,ivory);
          hip(...P(u+s*.13,b,4.19),.33,.51,.16,.01,.42,honey);
          for(const side of signs)figure(u+s*.13,b+side*.32,3.94,.46,gold);
        }
      }
    }else if(kind==='font'){
      R(u,t,.47,.46,.13,.4,grey);R(u,t,.6,.33,.19,.16,ivory);
      R(u,t,.79,.16,.31,.19,grey);R(u,t,1.1,.24,.32,.55,ivory);
      R(u,t,1.42,.56,.09,.56,grey);R(u,t,1.51,.54,.06,.54,gold);
      R(u,t,1.57,.54,.25,.23,wood);R(u,t,1.82,.23,.08,.18,honey);
      figure(u,t,1.9,.58,0x94633e);
      B(u,t-.13,1.91,.022,.022,.69,gold);B(u,t-.13,2.48,.022,.17,.027,gold);
    }else if(kind==='pulpit'){
      R(u,t,.47,.52,.24,.39,wood);R(u,t,.71,.39,1.65,.25,oak);
      R(u,t,2.36,.26,.45,.96,honey);R(u,t,2.81,1,.1,1,gold);
      R(u,t,2.91,.88,.93,.88,wood);R(u,t,3.84,1,.12,1,gold);
      B(u+.69,t,3.96,.19,.84,2.04,oak);
      R(u,t,6,1.1,.11,1.22,gold);R(u,t,6.11,1.22,.19,1.13,wood);
      for(let j=0;j<4;j++){
        const a=(j+.5)*Math.PI/2,C=Math.cos(a),S=Math.sin(a);
        figure(u+.86*C,t+.86*S,2.9,.89,ivory);
        B(u+.97*C,t+.97*S,3.22,.17,.18,.23,honey);
        for(const side of signs){
          const q=(r,h)=>P(u+C*r-S*.065*side,t+S*r+C*.065*side,h);
          quad(q(.95,6.3),q(.69,6.3),q(.52,6.85),q(.73,6.89),gold);
          quad(q(.73,6.89),q(.52,6.85),q(.06,7.26),q(.08,7.4),honey);
        }
      }
      R(u,t,7.29,.26,.12,.31,gold);
      figure(u,t,7.41,1.07,ivory);
      B(u,t+.22,7.42,.036,.036,1.24,gold);
      B(u,t,8.2,.22,.58,.14,cream);
      R(u,t-.26,8.22,.084,.16,.066,cream);
    }else if(kind==='tomb'){
      // Ramułtowa: contrasting alabasters, headrest and beads.
      B(u,t,.47,w,d,.21,black);B(u,t,.68,w-.16,d-.12,.73,ivory);
      B(u,t-d/2+.038,.75,w-.48,.06,.59,black);
      B(u,t,1.41,w,d,.14,black);B(u,t,1.55,w-.07,d,.09,ivory);
      B(u,t+.51,1.64,w,.24,1.39,black);
      for(const s of signs){
        R(u+s*1.27,t+.21,1.64,.105,1.39,.105,ivory);
        B(u+s*1.27,t+.21,2.9,.31,.34,.14,grey);
      }
      B(u,t+.31,3.03,w,.65,.17,ivory);
      B(u,t+.31,3.2,.08,.08,.78,black);B(u,t+.31,3.69,.46,.08,.081,black);
      B(u-.93,t,1.64,.46,.61,.22,grey);
      R(u-.91,t,1.86,.2,.18,.15,cream);R(u-.91,t,2.04,.15,.06,.09,ivory);
      const folds=[[-.8,.19,2.01],[-.55,.26,2.06],[-.22,.18,1.94],[.3,.26,1.9],[1.04,.34,1.82]];
      for(let i=0;i<4;i++){
        const q=(n,f)=>P(u+folds[n][0],t+folds[n][1]*Math.sin(f),1.64+(folds[n][2]-1.64)*Math.cos(f));
        for(let j=-4;j<4;j++)quad(q(i,j*.39),q(i+1,j*.39),q(i+1,(j+1)*.39),q(i,(j+1)*.39),j%2?ivory:cream);
      }
      B(u-.27,t-.14,1.93,.41,.13,.11,cream);
      for(let i=0;i<11;i++){
        const a=u-.22+i*.028,h=1.97-.163*Math.sin(i*.314);
        tri(P(a-.017,t-.255,h),P(a,t-.255,h+.035),P(a+.017,t-.255,h),black);
      }
    }else if(kind==='confessional'){
      // Four pilasters and three painted fields above the penitents and priest.
      B(u+.5,t,.47,.43,d,2.83,wood);
      B(u,t,.47,w,d,.12,oak);B(u,t,2.56,w,d,.83,wood);
      B(u,t,3.39,w,d,.095,honey);
      for(let j=0;j<4;j++){
        const b=t+(j-1.5)*.91;
        B(u,b,.58,1.3,.115,2,oak);
        B(u-.63,b,.58,.15,.145,2.73,timber);
        B(u-.63,b,3.25,.21,.19,.14,gold);
      }
      for(let j=-1;j<=1;j++){
        const b=t+j*.91;
        B(u-.22,b,.59,.73,.74,j?.16:.42,timber);
        B(u-.73,b,2.63,.056,.72,.64,umber);
        const p=(a,h,z)=>P(u-.76-z,b+a,2.95+h);
        portrait(p,.5,j<0?0x73563c:j>0?red:0x394963);
        if(!j)for(const side of signs)portrait((a,h,z)=>p(a+side*.222,h-.09,z),.32,honey);
        figure(u-.38,b,3.48,j?.42:.65,ivory);
        if(j)R(u-.38,b+j*.31,3.48,.05,.23,.09,gold);
      }
      for(const side of signs)for(let i=0;i<6;i++){
        const p=(a,h)=>P(u-.49,t+side*.447+a,h);
        quad(p(0,1.35+i*.074),p(0,1.39+i*.074),p(.021,1.39+i*.074),p(.021,1.35+i*.074),gold);
      }
    }
  }

  for(const {kind,u,t,w,d} of faraParts){
    if(/wall$/i.test(kind)){
      const chapel=kind==='chapelWall',vestry=kind==='vestryWall',H=chapel?8.6:vestry?6.3:15;
      B(u,t,-.48,w,d,H+.48,chapel?0xd3c4aa:vestry?0xbe9980:0x99553f);
      B(u,t,-.2,w+.16,d+.16,1.13,stone);
      if(w>d){
        const direction=chapel?11.5-t:vestry?29-t:11.5-t;
        B(u,t+Math.sign(direction)*(d/2+.012),.48,w,.035,Math.min(9,H-1),cream);
      }
      else B(u-Math.sign(u)*(w/2+.015),t,.48,.04,d,Math.min(9,H-1),cream);
    }else if(kind==='pier'){
      R(u,t,.47,.78,.7,.71,grey);
      R(u,t,1.17,.61,8.02,.58,cream);
      R(u,t,9.19,.59,.58,.96,grey);
    }else if(kind==='pew'){
      B(u,t,.89,w,.46,.1,wood);
      B(u,t-.31,.78,w,.12,.74,oak);
      B(u,t+.34,.58,w,.14,.1,timber);
      for(const s of signs)B(u+s*1.51,t,.47,.13,.8,.95,wood);
    }else if(['stall','pulpit','font','confessional','tomb'].includes(kind)){
      carved(kind,u,t,w,d);
    }else if(kind==='rail'){
      B(u,t,.77,w,d,.13,oak);
      B(u,t,1.52,w,.29,.077,wood);
      B(u,t,1.59,w,.32,.034,0xc3a376);
      for(const s of signs)B(u+s*1.59,t,.77,.21,.29,.91,wood);
      for(let j=-4;j<=4;j++){
        const a=u+j*.326;
        ring(...P(a,t,.90),.05,.29,.091,wood,6);
        ring(...P(a,t,1.19),.091,.09,.038,timber,6);
        ring(...P(a,t,1.28),.038,.24,.061,wood,6);
      }

    }else if(kind==='high')altar(0,39.2,1.74,false,true);
    else if(kind==='side')altar(u,t,.93,false,false);
    else if(kind==='rosary')altar(-18,11.5,1.26,true,false);
    else{
      const press=kind==='press',H=press?2.62:1.1;
      B(u,t,.47,w,d,H,wood);
      B(u,t,.47+H,w+.09,d+.08,.12,oak);
      for(let j=-2;j<=2;j++){
        if(press)B(u+j*.72,t-.46,.6,.66,.08,2.25,timber);
        else for(let i=0;i<3;i++){
          B(u+.65,t+j*1.44,.55+i*.32,.07,1.37,.27,timber);
          B(u+.71,t+j*1.44,.65+i*.32,.07,.19,.065,gold);
        }
      }
    }
  }

  // The pointed tympanum stays above the hinged leaves.
  for(const f of [0,1]){
    const a=f?x:x+11.5,b=f?west:west-11.5;
    const Q=(i,h)=>[a+(f?i:.045),y+h,b+(f?.045:i)];
    box(a-(f?0:.55),y+3.42,b-(f?.55:0),1.1,11.58,2.6,0x99553f,f*Math.PI/2);
    tri(Q(-1.32,3.42),Q(1.32,3.42),Q(0,5.22),oak);
    for(const s of signs){
      box(a+(f?s*1.4:0),y+.44,b+(f?0:s*1.4),.33,3.02,.28,stone,f*Math.PI/2);
      quad(Q(s*1.21,3.42),Q(s*1.54,3.42),Q(0,5.47),Q(0,5.04),stone);
    }
    for(let j=0;j<3;j++)box(a+(f?0:.34),y+.08+j*.13,b+(f?.34:0),1.5-j*.35,.13,3.8-j*.29,stone,f*Math.PI/2);
  }
  B(-10.95,11.5,5.7,1.1,4.8,9.3,0x99553f);
  B(-5,25.9,3.26,1,1.8,11.74,0x99553f);
  // Close the springing above the choir arch and line the west gallery.
  B(0,22.5,12.9,10.8,1,2.1,cream);
  // The gallery and chapel texts follow the report, pp. 20–23.
  // A black commemorative tablet stood left of the chapel entrance.
  surface(25);
  B(0,4.595,5.44,7.4,.10,.65,oak);
  for(const h of [5.48,6.01])B(0,4.655,h,7.22,.038,.025,gold);
  inscription('DOMUM TUAM DECET SANCTITUDO DOMINE',(a,b)=>P(-a*.037,4.681,5.62+b*.029),0xe6c881,182,true);
  B(-10.35,11.5,5.83,.16,5.28,.69,0xc5af89);
  inscription('LAUDATE DOMINUM IN LOCO SANCTO EIUS',(a,b)=>P(-10.247,11.5+a*.024,6.05+b*.023),oak,205,true);
  B(-10.31,8.08,1.72,.092,1.32,1.66,iron);
  for(const s of signs)B(-10.25,8.08+s*.59,1.8,.024,.026,1.5,gold);
  for(const h of [1.8,3.28])B(-10.25,8.08,h,.024,1.19,.025,gold);
  inscription('MDCLXXXIII',(a,b)=>P(-10.234,8.08+a*.016,2.89+b*.014),gold,62,true);
  for(let j=0;j<8;j++)B(-10.243,8.08,2.02+j*.1,.014,j===0?.49:.9-.09*(j%3),.016,0xb1965c);
  // Sanctuary lamp on three chains, clear of the sightline to the rood.
  const lamp=1.87;
  for(const s of [-1,0,1]){
    const p=(a,h)=>P(lamp+a,34.88+(s?-.13:.24)*(7.9-h)/3.94,h);
    quad(p(-.009,7.9),p(.009,7.9),p(.225*s+.009,3.96),p(.225*s-.009,3.96),0x735734);
  }
  R(lamp,34.88,7.9,.017,5.86,.017,oak);
  R(lamp,34.88,3.58,.044,.28,.238,gold);
  R(lamp,34.88,3.86,.238,.09,.274,0xe7bf6b);
  R(lamp,34.88,3.95,.132,.24,.16,0xb4261a);
  R(lamp,34.88,4.19,.16,.034,.167,gold);
  // Folded linens, brass cruets and a standing cross on the sacristy chest.
  for(let j=0;j<4;j++)B(-9.94,29.3,1.69+j*.056,.76,.62-j*.018,.055,j%2?cream:0xece4cf);
  B(-10.23,31.55,1.69,.31,.44,.081,oak);
  B(-10.23,31.55,1.77,.066,.063,.86,wood);
  B(-10.23,31.55,2.36,.07,.47,.065,wood);
  for(const t of [30.43,30.7]){
    R(-9.85,t,1.69,.081,.14,.114,gold);
    R(-9.85,t,1.83,.114,.09,.033,0xb39148);
    R(-9.85,t,1.92,.033,.086,.054,gold);
  }
  surface(16);
  // Close the chapel and sacristy below their hipped roof timbers.
  B(-15.7,11.5,8.19,8.36,7.92,.11,cream);
  B(-8.45,29,5.88,5.84,11.9,.08,0xd7c9ac);
  for(const s of signs){
    arch(x-15.7,y+2.6,west-11.5+s*3.27,s>0?3:1,.71,3.12,lime,glass);
    arch(x-10.65,y+1.95,west-29+s*2.27,0,.62,2.3,lime,glass);
  }
  surface(16);

  // Western choir loft and pipe case.
  B(0,2.72,4.85,20.86,3.4,.46,oak);
  B(0,4.4,5.31,20.86,.2,.92,wood);
  for(let i=-8;i<=8;i++){
    const u=i*.38;
    B(u,4.53,5.52,.29,.085,.48,timber);
    R(u,2.8,5.32,.155,3.38+1.72*Math.cos(i*.78),.155,0xb2ada1);
  }
  for(const s of signs){
    for(const t of [3.7,19.2])arch(x+s*10.36,y+5.6,west-t,s>0?2:0,1,5.36,grey,glass,true);
    for(const t of [7.7,15.3])R(s*4.5,t,9.37,.85,.18,.88,gold);
  }
  for(const t of [25.6,30.7,36])arch(x+4.46,y+5.6,west-t,2,.94,5.45,grey,glass,true);
  for(const t of [11.5,19.4,28.25]){
    R(0,t,6.34,.033,7.28,.033,iron);
    R(0,t,6.17,.76,.15,.9,gold);
    for(let j=0;j<8;j++)R(.82*Math.cos(j*Math.PI/4),t+.82*Math.sin(j*Math.PI/4),6.32,.05,.32,.05,cream);
  }
}

function parishChurch({x,z},y){
  const brick=0x99553f,clinker=0x533e36,blue=0x354e60,west=z+11.5;
  const Z=t=>west-t;
  surface(16);
  furnishFara(x,y,west);
  // Same eaves on both roofs before the twentieth-century restoration.
  const rim=[[-5.5,23],[-5.5,38.8],[-2.3,42],[2.3,42],[5.5,38.8],[5.5,23]];
  for(let i=0;i<5;i++){
    const [u,t]=rim[i],[v,h]=rim[i+1];
    const p=(a,b,k,r=1)=>[x+a*r,y+k,Z(b+(b-32)*(r-1)*.52)];
    for(const [lo,hi,r,col] of [[-.5,15,1,brick],[-.51,.98,1.03,stone],[13.92,14.18,1.012,blue],[14.64,15,1.035,oxide]]){
      if(i===0&&lo<13)continue;
      if(i===4&&lo<13)continue;
      quad(p(u,t,lo,r),p(v,h,lo,r),p(v,h,hi,r),p(u,t,hi,r),col);
    }
    surface(42);
    const peak=[x,y+21,Z(36.5)],a=p(u,t,15,1.06),b=p(v,h,15,1.06);
    if(i===0||i===4)quad(i?a:b,i?b:a,[x,y+21,Z(23)],peak,slate);
    else tri(a,b,peak,slate);
    surface(16);
  }
  box(x,y+13.94,z,23.16,.27,23.16,blue);
  box(x,y+14.66,z,23.54,.34,23.54,oxide);
  surface(42);
  hip(x,y+15,z,23.94,23,11,.05,23,slate);
  surface(16);
  for(const t of [0,23]){
    const g=Z(t),col=t?brick:0xcdbca0;
    tri([x-11.5,y+15,g],[x+11.5,y+15,g],[x,y+26,g],col);
    for(let i=-3;i<=3;i++){
      const u=x+i*3.35,h=12-Math.abs(i)*3.15;
      box(u,y+14.94,g,.77,h,.87,col);
      box(u,y+14.94+h,g,.93,.22,1.02,stone);
      hip(u,y+15.16+h,g,.94,1.03,.58,.09,.09,oxide);
    }
    finial(x,y+27.68,g);
  }
  box(x,y+16,west+.47,1.45,2.1,.15,iron);
  // Three diminishing stages with weathered shoulders.
  function spur(u,t,a){
    for(let j=0;j<3;j++){
      const l=2.1-j*.42,H=y+j*4.43;
      const place=(r,k,w,h,d,c)=>box(x+u+r*Math.cos(a),H+k,Z(t)+r*Math.sin(a),w,h,d,c,a);
      place(l/2-.08,0,l,4.43,1.06-j*.09,brick);
      if(!j)place(l/2-.08,-.2,l+.14,1.25,1.18,stone);
      place(l/2-.08,4.37,l+.12,.18,1.15-j*.09,oxide);
    }
  }
  for(const s of signs){
    spur(11.4*s,.1,s>0?Math.PI/4:3*Math.PI/4);
    spur(11.45*s,22.5,s>0?0:Math.PI);
    spur(5.42*s,38.5,s>0?-.34:Math.PI+.34);
    spur(2.23*s,41.91,-Math.PI/2+s*.33);
    for(const t of [3.7,19.2])arch(x+s*11.5,y+5.6,Z(t),s>0?0:2,1.02,5.65,oxide,glass,true);
  }
  for(const t of [7.7,15.3])spur(11.45,t,0);
  for(const t of [28,33.4])spur(5.46,t,0);
  for(const t of [25.6,30.7,36])arch(x+5.5,y+5.6,Z(t),0,.96,5.65,oxide,glass,true);
  arch(x-5.5,y+5.6,Z(36),2,.94,5.65,oxide,0x874936,true);
  arch(x,y+5.6,Z(42),3,1,5.65,oxide,glass,true);
  arch(x+3.9,y+5.6,Z(40.4),3.5,.95,5.65,oxide,glass,true);
  arch(x+11.5,y+6,Z(11.5),0,1,5.25,oxide,glass,true);
  arch(x,y+6,west,1,1.31,5.1,oxide,glass,true);
  // Diamond diaper of overfired headers on the exposed wall panels.
  for(const [u,t,f,n] of [[11.5,3.7,0,3],[0,0,1,3],[5.5,25.6,0,3]]){
    const P=(b,h)=>f?[x+b,y+h,west+.025]:[x+u+.025,y+h,Z(t+b)];
    for(let i=0;i<n;i++)for(let j=0;j<5;j++){
      const b=f?(i-1)*6:i*(u>10?7.7:5.2),h=1.44+j*.67;
      if((f||u>10)&&i===1)continue;
      for(const s of signs)for(const r of signs){
        const a=b+s*.68,k=h+.57*r;
        quad(P(b,h),P(a,k),P(a,k+.12),P(b,h+.12),clinker);
      }
    }
  }
  // Rosary chapel and the sacristy against the north wall.
  for(const [u,t,w,d,H,col] of [[-15.7,11.5,8.4,8,8.6,0xd3c4aa],[-8.45,29,5.9,12,6.3,0xbe9980]]){
    const a=x+u,b=Z(t);

    box(a,y+H-.34,b,w+.37,.35,d+.36,lime);
    surface(42);
    hip(a,y+H,b,w+.72,d+.72,3.5,w>7?4:.1,w>7?.1:7,slate);
    surface(16);
    for(const s of signs){
      if(w>7)arch(a,y+2.6,b+s*d/2,s>0?1:3,.73,3.12,lime,glass);
      else arch(a-w/2,y+1.95,b+s*2.27,2,.62,2.3,lime,glass);
    }
  }
  box(x,y+24.6,Z(17),2.4,4.9,2.4,oak);
  for(let f=0;f<4;f++)arch(x+1.2*Math.cos(f*Math.PI/2),y+27,Z(17)+1.2*Math.sin(f*Math.PI/2),f,.49,1.45,timber,iron);
  surface(42);
  hip(x,y+29.5,Z(17),2.97,2.97,3.6,.09,.09,slate);
  finial(x,y+33.1,Z(17));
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
  // The salt office is built on its own walkable survey rectangle.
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

// Holy Trinity, former Carmelite church, and the Basilian school.
// The 1853 cadastre places the complex at the SW corner of the market.
// Interpret the three-part front conservatively: the UGCC records later
// renewals in 1894 and 1905. Cloister dimensions and gate are conjectural.
function trinity({x,z},y){
  const plaster=0xd9c49f,trim=0xede0c6,lead=0x575657,shadows=0x665546;
  const b=(u,t,v,w,h,d,c)=>box(x+u,y+t,z+v,w,h,d,c);
  const cap=(u,t,v,w,d,h,a,e,c)=>hip(x+u,y+t,z+v,w,d,h,a,e,c);
  // Long axis south. The lower return of each aisle is visible below
  // the clerestory, unlike the steep roof of the Latin parish church.
  surface(30);
  b(0,-1,-12,38,12,22,plaster);
  b(0,11,-12,38,5,12,plaster);
  b(-15.5,11,-12,7,5,22,plaster);
  surface(16);
  b(0,-.65,-12,38.34,1.35,22.4,stone);
  b(-15.5,15.46,-12,7.52,.54,22.55,trim);
  b(0,15.6,-12,38.51,.4,12.46,trim);
  b(0,10.54,-12,38.36,.46,22.43,trim);
  for(const s of signs){
    const f=s<0?3:1;
    for(const u of [-8,-1,6,13]){
      arch(x+u,y+5.1,z-12+s*11,f,1.03,3.31,trim,glass);
      arch(x+u,y+12.37,z-12+s*6,f,.87,1.52,trim,glass);
      b(u-3.15,0,-12+s*11,.73,10.56,.44,trim);
      b(u-3.15,10.06,-12+s*11,.96,.32,.68,stone);
    }
    arch(x-15.5,y+.2,z-12+s*11,f,1,3.37,trim,oak);
    arch(x-15.5,y+11.54,z-12+s*11,f,.91,2.1,trim,glass);
    arch(x+19,y+5.12,z-12+s*3,0,1.25,6.84,trim,glass);
    b(18.35,0,-12+s*11,1.29,10.54,.49,trim);
  }
  surface(42);
  cap(0,16,-12,38.62,12.62,4.26,36.9,.13,lead);
  for(const s of signs){
    cap(3.4,11,-12+s*8.45,31.96,5.9,1.44,30.85,.16,lead);
    cap(-15.5,16,-12+s*8,7.7,6.35,1.98,6.71,.11,lead);
  }
  // Three shallow gables on the market elevation, each with a cross.
  for(const [v,r,t] of [[-12,5.99,4.81],[-20,3.02,2.19],[-4,3.02,2.19]]){
    surface(30);
    const p=(a,h,k)=>[x-19+a,y+h,z+v+k];
    for(const a of [-.22,.2])tri(p(a,16,-r),p(a,16,r),p(a,16+t,0),plaster);
    for(const s of signs){
      quad(p(-.22,16,s*r),p(.2,16,s*r),p(.2,16+t,0),p(-.22,16+t,0),lead);
      quad(p(-.25,16,s*r),p(-.25,16.38,s*r),p(-.25,16.38+t,0),p(-.25,16+t,0),trim);
    }
    b(-19,16+t,v,.58,.54,.69,stone);
    finial(x-19,y+16+t+.47,z+v);
  }
  surface(30);
  for(const s of signs){
    for(const a of [2.96,5.86,10.34]){
      const v=-12+s*a;
      b(-19,.58,v,.43,14.91,.62,trim);
      for(const t of [.65,8.01,9.66,14.98])b(-19,t,v,.64,.41,.91,t<1?stone:lime);
    }
    arch(x-19,y+10.78,z-12+s*8.13,2,.9,2.76,trim,glass);
    arch(x-19,y+3.08,z-12+s*8.13,2,.55,1.78,trim,glass);
    for(const t of [5.21,11.47]){
      const v=-12+s*4.42;
      arch(x-19,y+t,z+v,2,.57,1.41,trim,shadows);
      b(-19.2,t-.09,v,.57,.22,1.33,stone);
      ring(x-19.21,y+t+.13,z+v,.34,1.04,.21,trim,6);
      ring(x-19.21,y+t+1.17,z+v,.17,.29,.1,trim,6);
    }
    for(const t of [8.32,9.59])b(-19,t,-12+6.88*s,.55,.28,8.32,trim);
  }
  arch(x-19.23,y+16.47,z-12,2,.81,1.21,trim,glass);
  // Recessed wheel window with a stone surround and radial leadwork.
  const point=(r,a,d)=>[x-19-d,y+10.08+r*Math.sin(a),z-12+r*Math.cos(a)];
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,c=a+Math.PI/12;
    quad(point(1.63,a,.22),point(2.03,a,.31),point(2.03,c,.31),point(1.63,c,.22),trim);
    tri(point(0,0,.18),point(1.64,a,.22),point(1.64,c,.22),i%3?glass:0x47565b);
    if(!(i%2))quad(point(.26,a,.25),point(1.67,a,.25),point(1.67,a+.048,.25),point(.26,a+.11,.25),stone);
  }
  arch(x-19,y+.18,z-12,2,1.56,3.12,trim,oak);
  b(-19.1,.27,-12,.09,4.47,.12,timber);
  for(const s of signs)for(const t of [.62,2.04])
    b(-19.1,t,-12+s*.76,.09,1.15,1.09,timber);
  b(-19.17,5.06,-12,.75,.23,3.86,trim);
  tri([x-19.33,y+5.27,z-13.9],[x-19.33,y+5.27,z-10.1],[x-19.33,y+6.34,z-12],lime);
  // School and two ranges surround a small court. The through passage
  // lies between z+10 and z+14. Leave the ground at its existing grade.
  surface(30);
  for(const [u,v,w,d] of [[13,10,12,22],[-10,4.5,10,11],[-10,22.5,10,17],[4,26,18,10]]){
    b(u,-1,v,w,9.35,d,0xd3b282);
    b(u,-.51,v,w+.27,1.16,d+.27,stone);
  }
  b(-10,4.66,12,10,3.69,4,0xd3b282);
  for(let i=0;i<12;i++){
    const p=(k,s,top)=>[x-10+s*5.01,y+(top?4.69:2.7+2*Math.sin(k*Math.PI/12)),z+12+2*Math.cos(k*Math.PI/12)];
    for(const s of signs)quad(p(i,s,0),p(i+1,s,0),p(i+1,s,1),p(i,s,1),lime);
    quad(p(i,1,0),p(i,-1,0),p(i+1,-1,0),p(i+1,1,0),stone);
  }
  for(const [u,v,w,d] of [[-10,15,10,32],[13,15,12,32],[1,26,13,10]]){
    surface(16);
    b(u,8.01,v,w+.6,.38,d+.54,trim);
    surface(42);
    cap(u,8.39,v,w+.9,d+.93,3.64,w===13?18:.23,w===13?.14:d-6,oxide);
  }
  surface(16);
  for(const s of signs)b(s*11,10.45,23,.74,2.68,.99,oxide);
  function sash(u,v,t,across){
    const plane=(a,h,w,d,col)=>{
      const offset=(across?v===31:u===-5||u>10)?a:-a;
      const p=(k,q)=>[x+u+(across?k:offset),y+t+q,z+v+(across?offset:k)];
      quad(p(-w/2,h),p(w/2,h),p(w/2,h+d),p(-w/2,h+d),col);
    };
    plane(.024,-.16,1.46,2.21,trim);
    plane(.046,0,1.16,1.87,glass);
    plane(.064,0,.077,1.87,timber);
    plane(.066,1.19,1.16,.079,timber);
  }
  for(const t of [1.34,5.34]){
    for(let j=0;j<8;j++)sash(-13+j*4.16,31,t,true);
    for(const v of [1,4.6,8,12,16,20,24,28]){
      if(t>2||v!==12)sash(-15,v,t,false);
      sash(19,v,t,false);
    }
    for(const v of [2,6,17,20]){
      sash(-5,v,t,false);
      if(t>2||v!==6)sash(7,v,t,false);
    }
    for(const u of [-2,1,4])sash(u,21,t,true);
  }
  arch(x+7,y,z+6,2,.92,2.24,trim,oak);
  surface(0);
}

// Stagger the press house, still house and candle rooms on opposite
// sides of the dray yard. Their dimensions and elevations are inferred.
function refinery({x,z},y){
  surface(5);
  const rand=randomStream(187411);
  const wear=randomStream(188505);
  // Share vertex colours across the apron so the grid disappears.
  const jitter=randomStream(188207);
  const nodes=Array.from({length:13},(_,i)=>Array.from({length:9},(_,j)=>({
    p:[x-90+i*15+(i&&i<12?(jitter()-.5)*7:0),y+.035,
       z-64+j*16+(j&&j<8?(jitter()-.5)*7:0)],c:tint(0x80715e,.88+wear()*.13)
  })));
  const earth=(a,b,c)=>tri(a.p,b.p,c.p,a.c,b.c,c.c);
  for(let i=0;i<12;i++)for(let j=0;j<8;j++){
    const a=nodes[i],b=nodes[i+1];
    earth(a[j],a[j+1],b[j+1]);
    earth(a[j],b[j+1],b[j]);
  }
  // Paired wheel marks lead off the through road to the loading bays.
  function ruts(u,v,length){
    for(const side of signs){
      let last;
      for(let j=0;j<=8;j++){
        const k=j/8,i=x+u+side*.74+(1-k)**2*3.6,l=z+v+k*length;
        const r=.05+wear()*.085,p=[[i-r,y+.055,l],[i+r,y+.055,l]];
        if(last)quad(last[0],p[0],p[1],last[1],tint(0x625341,.89+wear()*.26));
        last=p;
      }
    }
  }
  for(const [kind,u,v,w,d] of worksPlan){
    const a=x+u,b=z+v;
    const block=(i,t,j,l,h,r,c)=>box(a+i,y+t,b+j,l,h,r,c);
    if(kind==='palisade'){
      surface(25);
      block(0,-.3,0,.16,2.53,d,0x71563f);
      for(let j=-27;j<=27;j+=3){
        block(0,0,j,.32,2.48,.28,tint(oak,.78+rand()*.6));
        block(0,2.23,j,.26,.11,3,timber);
      }
      for(const t of [.41,1.9])block(.09,t,0,.11,.19,d,oak);
      // Narrow board joints on the approach, punctuated by repairs.
      for(let j=0;j<190;j++){
        const l=b-d/2+j*.3,r=l+(j%37===4?.29:.022);
        const pt=(z,t)=>[a-.093,y+t,z];
        quad(pt(l,.04),pt(l,2.23),pt(r,2.23),pt(r,.04),j%37===4?0x927250:0x513b2b);
      }
      continue;
    }
    if(kind==='gate'){
      surface(16);
      block(0,-.2,0,1,4.4,1,oxide);
      block(0,4.2,0,1.3,.24,1.3,stone);
      surface(18);
      ring(a,y+4.44,b,.28,.49,.2,iron,6);
      block(0,0,0,1.18,.65,1.18,stone);
      for(const t of [.98,2.87])block(0,t,0,1.08,.13,1.08,0x693e2f);
      if(v>0){
        // Franko, Zadlia praznyka, describes the end-of-shift signal
        // and the untidy yard. The bell's location is conjectural.
        surface(18);
        block(.93,3.7,0,1.02,.11,.11,iron);
        block(1.16,3.49,0,.075,.21,.075,iron);
        ring(a+1.16,y+3.08,b,.31,.13,.21,0x786043,10,1,false);
        ring(a+1.16,y+3.21,b,.21,.28,.15,0x927451,10);
        ring(a+1.16,y+3.02,b,.32,.06,.31,0x59472e,10,1,false);
        ring(a+1.16,y+2.94,b,.054,.53,.054,iron,6);
        block(1.38,1.47,0,.026,2.23,.026,0xa4865c);
      }
      continue;
    }
    if(kind==='chimney'){
      const h=w>4.8?35:26,base=w*.45,neck=base*.51;
      surface(16);
      block(0,-.3,0,w,5.4,d,0x844833);
      block(0,0,0,w+.22,.52,d+.22,0x6c5a49);
      // Lintelled soot door on the yard side of the brick pedestal.
      block(0,1.78,d/2,1.29,.21,.32,stone);
      surface(18);
      block(0,.48,d/2,1.03,1.3,.12,iron);
      for(const t of [.71,1.47])block(-.17,t,d/2+.08,.76,.08,.08,0x665143);
      block(.36,.99,d/2+.09,.08,.28,.09,0x937653);
      surface(16);
      block(0,4.86,0,w+.35,.4,d+.35,0x70412e);
      ring(a,y+5.26,b,base,h-5.26,neck,0x91533d,10,1,false);
      surface(18);
      for(const k of [.34,.59,.8,.95]){
        const r=base+(neck-base)*k+.029;
        ring(a,y+5.26+(h-5.26)*k,b,r,.115,r,0x44352c,10,1,false);
      }
      // Corbelled courses, with the black bore recessed below the lip.
      surface(16);
      ring(a,y+h,b,neck,.43,neck+.21,0x784333,10,1,false);
      ring(a,y+h+.43,b,neck+.21,.53,neck+.21,0x593e31,10,1,false);
      ring(a,y+h+.96,b,neck+.21,.19,neck+.31,0x49372f,10,1,false);
      ring(a,y+h+1.15,b,neck+.31,0,neck-.19,0x3f3129,10,1,false);
      ring(a,y+h+1.15,b,neck-.19,-1.03,neck-.19,0x241f1b,10);
      continue;
    }
    if(kind==='tank'){
      const r=w*.48,h=w*.48;
      surface(16);
      ring(a,y-.4,b,r+.21,.91,r+.21,stone,18);
      surface(18);
      // Stagger the lapped vertical joints between courses. The narrow
      // strips follow the facets of the shell rather than its circumcircle.
      for(let i=0;i<5;i++){
        const t=y+.51+i*h/5;
        ring(a,t,b,r,h/5,r,tint(0x51483d,.88+.17*rand()),18,1,false);
        ring(a,t,b,r+.038,.078,r+.038,iron,18,1,false);
        for(let j=i%2;j<18;j+=2){
          const angle=j*Math.PI/9;
          const edge=(s,v)=>[a+(r+.014)*Math.cos(angle)-s*Math.sin(angle),v,
            b+(r+.014)*Math.sin(angle)+s*Math.cos(angle)];
          quad(edge(-.044,t+.078),edge(.044,t+.078),edge(.044,t+h/5),edge(-.044,t+h/5),0x393734);
        }
      }
      ring(a,y+.51+h,b,r+.14,1.14,.6,0x423e36,18);
      ring(a,y+1.65+h,b,.62,.47,.62,iron,10);
      ring(a,y+2.12+h,b,.81,.19,.22,0x373531,10);
      // The ladder bears on the stone plinth. A low draw-off cock
      // faces the cartway, clear of the feet of the ladder.
      for(const m of signs){
        block(m*.32,.47,r+.065,.065,h+.97,.075,iron);
        for(const t of [.85,h+.4])block(m*.32,t,r-.03,.085,.085,.49,iron);
      }
      for(let t=.79;t<h+.51;t+=.34){
        const rung=(i,j)=>[a+i,y+t+j,b+r+.065];
        quad(rung(-.32,0),rung(-.32,.05),rung(.32,.05),rung(.32,0),0x736554);
      }
      block(1.43,.83,r-.12,.19,.19,.96,iron);
      block(1.43,.65,r+.32,.19,.27,.18,iron);
      block(1.43,1.02,r+.17,.065,.23,.065,iron);
      block(1.43,1.25,r+.17,.42,.07,.085,0x906837);
      surface(5);
      ring(a+1.43,y+.049,b+r+.45,.52,.008,.52,0x473c30,8,1.67);
      continue;
    }
    if(kind==='casks'){
      surface(25);
      for(const j of signs)for(const m of signs)block(0,.04,j*.57+m*.18,7.47,.13,.16,oak);
      for(let i=-3;i<=3;i++)for(const j of signs){
        const k=a+i*1.03,q=b+j*.57+rand()*.13;
        surface(25);
        const c=tint(timber,.64+.46*rand());
        if(u<0 && i===-3 && j<0){
          // Split staves retained by one hoop, with the head missing.
          ring(k,y+.17,q,.39,.34,.43,c,10,1,false);
          for(let n=0;n<9;n++){
            const pt=(m,t,r)=>[k+r*Math.cos(m*.62832),y+t,q+r*Math.sin(m*.62832)];
            const t=.59+.61*wear();
            quad(pt(n,.51,.43),pt(n+.97,.51,.43),pt(n+.97,t,.46),pt(n,t+.05,.46),tint(c,.78+.36*wear()));
          }
          surface(18);
          ring(k,y+.42,q,.434,.062,.44,iron,10,1,false);
          ring(k,y+.32,q,.4,.01,.4,0x302920,10);
          for(const m of signs){
            const i=k+m*.28,l=q-1.02+.14*m;
            ring(i,y+.04,l,.137,.34,.192,0x726f63,9,1,false);
            ring(i,y+.36,l,.202,.026,.202,0x99978a,9,1,false);
            ring(i,y+.29,l,.177,.01,.177,0x342c21,9);
          }
          continue;
        }
        if(u===71 && i>1 && j>0)continue;
        ring(k,y+.17,q,.39,.58,.46,c,8,1,false);
        ring(k,y+.75,q,.46,.58,.39,c,8);
        quad([k+.12,y+1.34,q-.06],[k+.24,y+1.34,q-.06],[k+.24,y+1.34,q+.06],[k+.12,y+1.34,q+.06],oak);
        surface(18);
        for(const t of [.39,1.06])ring(k,y+t,q,.432,.065,.432,iron,8,1,false);
      }
      continue;
    }
    const board=kind==='cooper'||kind==='stores',office=kind==='office',high=kind==='still'||kind==='press';
    const h=board?4.35:office?8.4:high?9.3:6.6;
    if(!office){
      surface(5);
      const side=Math.sign(v),end=v-side*(d/2+.45);
      const reach=kind==='cooper'?6:kind==='still'?8:Math.min(11,Math.abs(end)-4);
      ruts(u,end-side*reach,side*reach);
      surface(16);
      for(let j=-2;j<=2;j++)block(j*.78,0,-side*(d/2+.59),.76,.105,1.04,tint(stone,.79+wear()*.24));
    }
    const wall=board?0x79583c:office?0xceb898:kind==='candles'?0xb89176:0xa05e42;
    surface(board?25:30);
    block(0,-.32,0,w,h+.32,d,wall);
    surface(16);
    block(0,-.18,0,w+.31,1.03,d+.31,0x756755);
    block(0,h-.31,0,w+.53,.33,d+.53,board?oak:0xe0be92);
    surface(42);
    hip(a,y+h,b,w+1,d+1,board?2.3:3.25,w>d?w-2:.16,w>d?.16:d-2,board?0x554a41:slate);
    // Different rooflines along the approach. The melting room has
    // short ventilators, the smithy a single square hearth flue.
    if(kind==='candles'||kind==='forge'){
      for(const i of kind==='forge'?[0]:[-19,0,19]){
        const flue=kind==='forge',t=h+(flue?6:4.48);
        surface(flue?16:25);
        block(i,h+2,0,1.55,t-h-2,1.55,flue?0x874b39:oak);
        if(!flue)for(let j=1;j<=3;j++)block(i,t-j*.3,0,1.72,.11,1.72,timber);
        block(i,t,0,1.88,.21,1.88,flue?0x533d32:slate);
        if(flue)block(i,t+.21,0,1.3,.04,1.3,0x29221f);
        else { surface(42);hip(a+i,y+t+.21,b,2.12,2.12,.73,.19,.19,slate); }
      }
    }
    if(office){
      surface(25);
      block(0,4.13,-d/2-.24,6.2,.82,.23,oak);
      inscription('KANTOR',(m,n)=>[a-m*.103,y+4.24+.052*n,b-d/2-.37],lime);
    }
    if(high){
      surface(25);
      block(0,h+2.4,0,w*.71,2.4,4.5,oak);
      if(kind==='still'){
        for(let j=0;j<4;j++)block(0,h+3.37+j*.29,0,w*.72,.12,4.71,0x917659);
      }else{
        surface(56);
        block(0,h+3.23,0,w*.7,1.32,4.56,0x485454);
      }
      surface(25);
      for(let i=-7;i<=7;i++)block(i*w*.05,h+2.63,0,.16,2.17,4.8,0x513b2d);
      surface(42);
      hip(a,y+h+4.8,b,w*.74,5.36,.92,w*.7,.16,slate);
    }
    for(const s of signs){
      const n=Math.floor(w/8),edge=s*d/2;
      // The 1882 Gazeta Narodowa account describes repeated additions.
      // Cantilever the weather hoods to leave the dray approaches clear.
      if(s===-Math.sign(v)&&(kind==='press'||kind==='candles'||kind==='cooper')){
        const width=kind==='press'?3.12:2.35,run=board?1.44:2.1,top=board?4.68:5.23;
        const pt=(i,t,r)=>[a+i,y+t,b+edge+s*r];
        const roof=(i,r)=>pt(i,top-r*.27,r);
        surface(42);
        const start=board?-.98:0;
        quad(roof(-width,start),roof(width,start),roof(width,run),roof(-width,run),board?0x564233:0x4c4944);
        surface(25);
        block(0,top-run*.27-.15,edge+s*run,width*2,.16,.12,oak);
        for(const m of signs){
          const i=m*(width-.31);
          block(i,top-1.51,edge+s*.12,.16,1.51,.27,oak);
          for(const offset of [-.07,.07]){
            const at=(t,r)=>pt(i+offset,top-t,r);
            quad(at(1.49,.19),at(1.3,.19),at(run*.27+.05,run-.08),at(run*.27+.22,run-.08),timber);
          }
        }
      }
      // Narrow applied joinery, flush with the face of the doors.
      const strip=(l,r,t,H,depth,col)=>{
        const pt=(i,j)=>[a+s*i,y+j,b+edge+s*depth];
        quad(pt(l,t),pt(l,t+H),pt(r,t+H),pt(r,t),col);
      };
      surface(25);
      for(const m of signs){
        for(let j=1;j<=4;j++)strip(m*.78-.73+j*.29,m*.78-.7+j*.29,.09,3.8,.224,oak);
        surface(18);
        for(const t of [.55,3.37])strip(m*.78-.55,m*.78+.55,t,.13,.235,iron);
        strip(m*.19-.06,m*.19+.06,1.39,.39,.24,iron);
        surface(25);
      }
      if(kind==='candles'&&s<0){
        // Ragged losses of render at the damp foot of the masonry.
        surface(16);
        for(const i of [-23.4,-10.9,6.9,18.4]){
          for(let j=0;j<5;j++){
            const span=(1-j*.15)*(.47+wear()*.53);
            strip(i-span,i+span,.86+j*.105,.099,.016,tint(0x976044,.85+.23*wear()));
          }
        }
      }
      if(board){
        for(let j=1;j<8;j++)strip(-w/2,w/2,.47*j,.034,.012,0x513d30);
        for(let i=-n;i<=n+1;i++)block((i-.5)*w/(2*n+1),.82,edge,.16,h-.82,.21,oak);
      }else{
        surface(18);
        block(0,h-.18,edge+s*.47,w+.8,.18,.21,iron);
        for(const m of signs){
          const i=m*(w/2-.53);
          ring(a+i,y+.22,b+edge+s*.38,.092,h-.28,.092,iron,6);
          for(const t of [1,h*.69])block(i,t,edge+s*.21,.23,.11,.46,iron);
        }
      }
      for(let i=-n;i<=n;i++){
        const k=i*w/(2*n+1),q=s*d/2;
        if(i===0){
          surface(25);
          block(k,0,q,3.34,4.1,.23,oak);
          for(const m of signs)block(k+m*.78,.07,q+s*.15,1.45,3.85,.14,timber);
          block(k,4.1,q,3.9,.3,.55,board?timber:stone);
        }else{
          const t=high?3.1:1.36,H=high?3.7:2.08;
          surface(56,office?roomAt([a+k,y+t,b+q]):0);
          block(k,t,q,1.92,H,.11,glass);
          surface(18);
          strip(s*k-.045,s*k+.045,t,H,.09,iron);
          for(const j of [.37,.72])strip(s*k-.96,s*k+.96,t+j*H,.084,.098,iron);
          if(high)for(const m of signs)strip(s*k+m*.49-.027,s*k+m*.49+.027,t,H,.065,iron);
          if(!board){
            surface(16);
            block(k,t-.16,q,2.17,.16,.43,stone);
            block(k,t+H,q,2.36,.29,.38,0xc9956d);
          }
        }
        if(!board){
          surface(16);
          const pier=(i)=>block(i,.83,q,.36,h-1.15,.54,office?0xd7c2a2:0x8d5039);
          const step=w/(2*n+1);
          pier(k-step/2);
          if(i===n)pier(k+step/2);
        }
      }
      surface(25);
      if(office)for(let i=-2;i<=2;i++){
        const k=i*w/5;
        surface(56,roomAt([a+k,y+5.1,b+edge]));
        block(k,5.1,edge,1.52,2.34,.15,glass);
        surface(25);
        strip(k-.045,k+.045,5.1,2.34,.09,lime);
        strip(k-.76,k+.76,6.63,.09,.1,lime);
        surface(16);
        block(k,4.96,edge,1.84,.14,.42,stone);
        block(k,7.44,edge,1.94,.22,.38,lime);
      }
      if(office){
        // A glazed transom shortens the office doors beneath the sign.
        surface(56,roomAt([a,y+3.4,b+edge]));
        strip(-1.5,1.5,2.97,.91,.25,glass);
        surface(25);
        strip(-1.56,1.56,2.87,.12,.265,oak);
        for(let j=-2;j<=2;j++)strip(j*.5-.035,j*.5+.035,2.99,.89,.27,oak);
        surface(16);
        block(0,.03,edge+s*.43,3.63,.13,.79,stone);
        // Paired domestic stacks in the heated counting house.
        block(s*5.6,h+2,0,.88,2.86,.77,0x975c43);
        block(s*5.6,h+4.86,0,1.06,.18,.95,0x734536);
        block(s*5.6,h+5.04,0,.59,.025,.49,0x352b25);
      }
      // End walls are especially visible from the gate. Use flat joinery
      // and give only the sills a projecting edge.
      const endPoint=(j,t,r)=>[a+s*(w/2+r),y+t,b-s*j];
      const panel=(j,t,l,H,r,c)=>{
        const p=(m,n)=>endPoint(j+m*l/2,t+n*H,r);
        quad(p(-1,0),p(-1,1),p(1,1),p(1,0),c);
      };
      if(board){
        surface(25);
        for(let j=2;j<=8;j++)panel(0,j*.47,d,.035,.012,0x513d30);
        for(const m of signs)panel(m*(d/2-.14),.85,.26,h-1.16,.025,oak);
      }
      for(let i=-1;i<=1;i++){
        const j=i*d*.28;
        if(board){
          surface(25);
          panel(j,1.78,1.74,1.32,.04,0x372c24);
          for(let k=0;k<5;k++)panel(j,1.86+k*.24,1.61,.135,.065,timber);
          continue;
        }
        for(let level=0;level<=(office?1:0);level++){
          const t=level?5.1:high?3.1:1.36,H=level?2.34:high?3.7:2.08;
          const l=office?1.52:1.92,frame=office?lime:iron;
          surface(16);
          panel(j,t-.08,l+.2,H+.16,.018,0x604b3d);
          panel(j,t+H,l+.39,.23,.04,office?lime:0xc9956d);
          panel(j,t-.14,l+.25,.14,.19,stone);
          const sill=(m,r)=>endPoint(j+m*(l+.25)/2,t,r);
          quad(sill(-1,0),sill(-1,.19),sill(1,.19),sill(1,0),0xaa9984);
          surface(56,office?roomAt(endPoint(j,t,0)):0);
          panel(j,t,l,H,.045,glass);
          surface(office?25:18);
          panel(j,t,.085,H,.065,frame);
          if(high)for(const m of signs)panel(j+m*.49,t,.05,H,.065,iron);
          for(const f of office?[.65]:[.37,.72])panel(j,t+f*H,l,.078,.08,frame);
        }
      }
    }
  }
  surface(0);
}


// Local u runs along the boundary, v into the yard. Keep the palings
// plumb over the falling ground and alternate mended bays with older boards.
function yardFurniture({x,z,kind,style,turned,side,w,d}){
  const y=terrain(x,z),r=(turned?d:w)*.5,rand=randomStream(style);
  const wood=tint(0x866545,.76+.32*rand()),old=tint(0x716054,.81+.28*rand());
  const p=(u,h,v)=>turned?[x+side*v,y+h,z+u]:[x+u,y+h,z+side*v];
  const ground=(u,v=0)=>{
    const [a,,b]=p(u,0,v);
    return terrain(a,b)-y;
  };
  const block=(u,h,v,a,b,c,col)=>box(...p(u,h,v),turned?c:a,b,turned?a:c,col);
  surface(25);
  if(kind==='yard-fence'){
    const n=Math.ceil(r/1.3),h=1.04+.48*rand(),close=style%3!==1;
    for(let i=0;i<=n;i++){
      const u=(r-.065)*(2*i/n-1),a=ground(u),b=a+h+.08*rand();
      for(const s of signs)quad(p(u-.062,a-.1,s*.056),p(u+.062,a-.1,s*.056),p(u+.062,b,s*.056),p(u-.062,b,s*.056),oak);
      if(i===0||i===n){
        const end=u+(i?.062:-.062);
        quad(p(end,a-.1,-.056),p(end,a-.1,.056),p(end,b,.056),p(end,b,-.056),old);
      }
      quad(p(u-.062,b,-.056),p(u-.062,b,.056),p(u+.062,b,.056),p(u+.062,b,-.056),wood);
      if(!i)continue;
      const l=u-(r-.065)*2/n,t=ground(l),c=rand()>.84?wood:old;
      if(close){
        const v=a+h-.05-.15*rand(),k=t+h-.07;
        quad(p(l,t+.05,0),p(u,a+.05,0),p(u,v,0),p(l,k,0),c);
        const j=l+(u-l)*.63;
        quad(p(j,a+.025,.01),p(j+.24,a+.025,.01),p(j+.24,v+.027,.01),p(j,v+.042,.01),tint(c,1.17));
      }
      for(const m of close?[.76]:[.32,.76])
        quad(p(l,t+m*h,.04),p(u,a+m*h,.04),p(u,a+m*h+.11,.04),p(l,t+m*h+.11,.04),timber);
    }
    return;
  }
  if(kind==='yard-bed'){
    surface(5);
    for(let j=0;j<5;j++){
      const a=j*.32-.8,b=a+.29,h=.064+.04*rand();
      const bed=(u,v)=>p(u,ground(u,v)+h,v);
      quad(bed(-r,a),bed(r,a),bed(r,b),bed(-r,b),tint(0x62422f,.87+rand()*.24));
    }
    // Pea sticks remain standing when the rows are bare.
    surface(25);
    for(const u of [-1.65,0,1.65])for(const s of signs){
      const g=ground(u),v=s*.67;
      quad(p(u-.035,g,v),p(u+.035,g,v),p(u+.035,g+1.74,-v*.12),p(u-.035,g+1.74,-v*.12),wood);
    }
    block(0,1.54,0,4.3,.066,.063,oak);
    return;
  }
  if(kind==='yard-store'){
    const h=.74+.45*rand();
    block(-.47,-.17,0,1.66,h+.17,.81,oak);
    // Staggered cut ends and keeper stakes.
    for(let j=0;j<6;j++){
      const q=(rand()-.5)*.12,a=h*j/6,b=a+h/6-.018;
      quad(p(-1.26+q,a,.416),p(.32+q,a,.416),p(.32+q,b,.416),p(-1.26+q,b,.416),tint(0xad8150,.77+.39*rand()));
    }
    for(const u of [-1.17,.25])block(u,-.1,.458,.085,h+.27,.085,wood);
    const [a,t,b]=p(.87,ground(.87)-.06,0);
    ring(a,t,b,.35,.85,.405,wood,8);
    surface(18);
    for(const g of [.16,.69]){
      const radius=.36+.065*g;
      const hoop=(k,l)=>[a+radius*Math.cos(k*Math.PI/4),t+g+l,b+radius*Math.sin(k*Math.PI/4)];
      for(let k=0;k<8;k++)quad(hoop(k,0),hoop(k+1,0),hoop(k+1,.056),hoop(k,.056),iron);
    }
    return;
  }
  // Shallow lean-to, with a low eave towards the yard and a repaired
  // boarded door. A gap either end leads into the kitchen garden.
  const h=1.96+.25*rand();
  block(0,-.38,0,4.24,h+.38,1.94,old);
  for(const s of signs)tri(p(s*2.12,h,-.97),p(s*2.12,h,.97),p(s*2.12,h+.68,-.97),wood);
  block(0,h+.001,-.94,4.24,.68,.07,wood);
  const a=style%2?-.64:.64;
  block(a,-.09,.995,1.51,h,.09,oak);
  for(let j=0;j<6;j++){
    const u=a-.72+.24*j;
    quad(p(u,.04,1.05),p(u+.224,.04,1.05),p(u+.224,h-.15,1.05),p(u,h-.15,1.05),tint(wood,.82+rand()*.38));
  }
  for(const g of [.28,h-.44])block(a,g,1.073,1.49,.102,.048,timber);
  quad(p(a-.67,.37,1.082),p(a-.55,.37,1.082),p(a+.67,h-.45,1.082),p(a+.55,h-.45,1.082),timber);
  surface(42);
  for(let j=0;j<5;j++){
    const k=j*.46-1.15,b=k+.46;
    const roof=(u,v)=>p(u,h+.35-v*.36,v);
    quad(roof(-r,k),roof(r,k),roof(r,b),roof(-r,b),tint(0x5a4a3e,.85+.24*rand()));
  }
  surface(25);
  block(0,h-.144,1.12,4.7,.1,.09,old);
}

function furniture({x,z,w,d,kind,trade:assigned,join=0,trim=0},rng){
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
  if(kind==='church-fence'){
    surface(0);
    z+=join*trim/2;
    d+=trim;
    const length=Math.max(w,d),n=Math.ceil(length/.25);
    for(const h of [.29,.83])box(x,y+h,z,w>d?w:.09,.1,d>w?d:.09,timber);
    // Thin two-sided pales, with solid posts at intervals.
    for(let j=0;j<=n;j++){
      if((join<0&&j===0)||(join>0&&j===n))continue;
      const r=length*(j/n-.5),a=x+(w>d?r:0),b=z+(d>w?r:0);
      if(j%10===0||j===n)box(a,y,b,.17,1.17,.17,oak);
      else{
        const p=(u,h)=>[a+(w>d?u:.063),y+h,b+(d>w?u:.063)];
        quad(p(-.069,.09),p(.069,.09),p(.069,1.01),p(-.069,1.01),timber);
        tri(p(-.069,1.01),p(.069,1.01),p(0,1.12),timber);
      }
    }
    return;
  }
  if(kind==='lime'){estateTree(x,y,z,8+4*rng(),.24,'lime');return;}
  if(kind==='lamp'){
    // Oil lantern, with a ladder rest, reservoir, vent and four framed panes.
    surface(18);
    ring(x,y,z,.2,.24,.2,iron,8);
    ring(x,y+.24,z,.16,.76,.12,iron,8);
    ring(x,y+1,z,.096,2.66,.064,iron,7);
    for(const t of [.26,.95,3.56])ring(x,y+t,z,t<1?.175:.11,.082,t<1?.175:.11,iron,8);
    box(x,y+3.28,z,.82,.043,.052,iron);
    ring(x,y+3.64,z,.09,.16,.22,iron,8);
    box(x,y+3.8,z,.42,.055,.42,iron);
    surface(2,lantern([x,y+4.11,z],.238));
    hip(x,y+3.855,z,.36,.36,.53,.49,.49,0xe6d19a);
    surface(18);
    for(const s of signs)for(const t of signs){
      const a=x+s*.18,b=z+t*.18;
      quad([a-.024,y+3.85,b],[a+.024,y+3.85,b],[a+.067*s+.024,y+4.39,b+.067*t],[a+.067*s-.024,y+4.39,b+.067*t],iron);
      quad([a,y+3.85,b-.024],[a,y+3.85,b+.024],[a+.067*s,y+4.39,b+.067*t+.024],[a+.067*s,y+4.39,b+.067*t-.024],iron);
    }
    hip(x,y+4.38,z,.63,.63,.19,.17,.17,iron);
    ring(x,y+4.57,z,.08,.135,.09,iron,6);
    ring(x,y+4.705,z,.135,.088,.024,iron,6);
  }else if(kind==='well'){
    // Radial coping, recessed shaft and a timber windlass with an iron crank.
    surface(16);
    ring(x,y-.1,z,1.48,.88,1.43,stone,16);
    ring(x,y+.78,z,1.17,.012,1.17,0x273032,16);
    const pt=(i,r,h)=>[x+r*Math.cos(i*Math.PI/8),y+h,z+r*Math.sin(i*Math.PI/8)];
    for(let i=0;i<16;i++){
      const c=tint(0xa29784,.88+.055*(i%4));
      quad(pt(i,1.54,.76),pt(i+1,1.54,.76),pt(i+1,1.54,.98),pt(i,1.54,.98),c);
      quad(pt(i,1.54,.98),pt(i+1,1.54,.98),pt(i+1,1.13,.98),pt(i,1.13,.98),c);
      quad(pt(i,1.13,.98),pt(i+1,1.13,.98),pt(i+1,1.13,.77),pt(i,1.13,.77),oak);
      quad(pt(i,1.49,.1),pt(i+1,1.49,.1),pt(i+1,2.22,.076),pt(i,2.22,.076),tint(0x7c725e,.96+.024*(i%3)));
    }
    surface(25);
    for(const s of signs){
      box(x,y+.91,z+s*1.35,.19,2.31,.21,oak);
      box(x,y+3.07,z+s*1.35,3.33,.19,.2,timber);
    }
    box(x,y+1.79,z,.21,.21,3.18,timber);
    for(let k=-3;k<=3;k++)box(x,y+1.761,z+.067*k,.27,.268,.055,0xaf905f);
    box(x+.119,y+.8,z,.028,1.04,.028,0x998452);
    surface(18);
    box(x,y+1.87,z+1.585,.05,.39,.05,iron);
    box(x,y+2.21,z+1.72,.058,.055,.32,oak);
    ring(x+1.33,y+.98,z+.08,.135,.34,.184,timber,9);
    ring(x+1.33,y+1.32,z+.08,.19,.023,.19,iron,9);
    ring(x+1.33,y+1.343,z+.08,.155,.004,.155,glass,9);
    surface(42);
    hip(x,y+3.24,z,3.71,3.95,1.28,.11,3.32,0x615044);
    box(x,y+4.48,z,.16,.1,3.41,oak);
  }else if(kind==='stall'){
    // The eastern square serves more country produce. The mix of
    // crafts and goods is inferred, with no claim for individual pitches.
    const east=z< -10640,rand=randomStream(Math.imul(x,17431)^Math.imul(z,1091));
    const trade=assigned??Math.floor(rand()*(east?3:5)),shade=rand(),h=2.25+.27*rand();
    const cloth=[0x984d3a,0x465d5b,0xb99c74,0x6d6260,0xddd1b7][Math.floor(rand()*5)];
    // Shallow worn patches, hoof marks and splinters alongside the counters.
    surface(east?5:16);
    const base=y+(east?.065:.076);
    for(const s of signs){
      for(let i=0;i<5;i++){
        const a=x+s*(1.64+rand()*.55),v=z-2.1+i*.89;
        quad([a-.27,base,v],[a+.16,base,v-.26],[a+.31,base,v+.4],[a-.12,base,v+.57],tint(east?0x87705a:0x91836c,.94+.11*rand()));
        const u=a+s*(.38+.69*rand());
        tri([u,base+.004,v],[u+.13,base+.004,v+.07],[u+.04,base+.004,v+.21],i%3?0x79664f:0xb9a17a);
      }
    }
    surface(25);
    box(x,y+.05,z,2.86,.72,4.17,oak);
    box(x,y+.77,z,3.18,.125,4.43,timber);
    for(const s of signs){
      for(let k=-2;k<=2;k++){
        const u=x+s*1.44,v=z+k*.82;
        quad([u,y+.13,v-.4],[u,y+.75,v-.4],[u,y+.75,v+.4],[u,y+.13,v+.4],tint(timber,.84+.18*rand()));
      }
      if(shade>.16){
        for(const t of signs)box(x+s*1.52,y,z+t*2.29,.101,h,.101,oak);
        box(x+s*1.52,y+h-.095,z,.11,.098,4.78,timber);
      }
    }
    if(shade>.16){
      const ridge=h+.49+rand()*.34;
      box(x,y+ridge-.08,z,.087,.09,4.98,oak);
      for(const s of signs){
        tri([x,y+ridge,z+2.34*s],[x-1.53,y+h,z+2.34*s],[x+1.53,y+h,z+2.34*s],tint(cloth,.88));
        const p=(i,u,d=0)=>[x+s*1.68*u,y+ridge+(h-ridge)*u-.065*u*Math.sin(i*Math.PI/8)-d,z-2.48+i*.62];
        for(let i=0;i<8;i++){
          const c=shade>.63&&i%2?lime:tint(cloth,1-.03*(i%2));
          quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),c);
          quad(p(i,1),p(i+1,1),p(i+1,1,.16),p(i,1,.16),tint(c,.89));
        }
      }
    }
    for(let k=-1;k<=1;k++)for(const s of signs){
      const u=x+s*(.78+.09*rand()),v=z+k*1.32+.11*rand(),t=y+.895;
      if(trade===4){
        // Bolts of cloth with contrasting selvages.
        for(let j=0;j<3+k;j++){
          const a=u+s*.025*j,b=t+j*.122;
          box(a,b,v,1.14,.12,.91,[0xb3ab92,0x6d3233,0x33475a,0x85704c][(j+k+1)%4]);
          quad([a+s*.573,b,v-.38],[a+s*.573,b+.12,v-.38],[a+s*.573,b+.12,v-.34],[a+s*.573,b,v-.34],lime);
        }
      }else if(trade===3){
        // Hammered copper pots and shallow basins, dark within the lip.
        const r=.31+rand()*.14,H=k===0?.46:.25;
        surface(18);
        ring(u,t,v,r*.7,H,r,0xa15b39,8);
        ring(u,t+H,v,r*.89,.005,r*.89,0x593e31,8);
        box(u,t+H-.095,v,.115,.062,2*r+.19,0x75412a);
        surface(25);
      }else if(trade===2){
        ring(u,t,v,.39,.48,.34,0xb39669,7);
        ring(u,t+.48,v,.36,.073,.39,0x907855,7);
        ring(u,t+.553,v,.33,.12,.045,k<0?0xccad69:0xba8e50,7);
      }else{
        box(u,t,v,1.14,.12,1.04,0xa58055);
        const col=trade?[0x71804c,0x6b8249,0x8c974e]:[0x9d512e,0xb98243,0xa17338];
        for(const i of signs)for(const j of signs){
          const a=u+i*.25,b=v+j*.235;
          ring(a,t+.12,b,.196,.13+.11*rand(),.065,tint(col[k+1],.89+.22*rand()),5);
        }
      }
    }
  }
}

export function buildTown(){
  yard();
  for(const b of townLots){
    if(b.office){
      districtRooms(b,terrain(b.x,b.z));
      if(b.kind==='hall')hall(b,terrain(b.x,b.z));
    }
    else if(b.kind==='house')frontage(b,false);
    else if(b.kind==='outline')continue;
    else if(b.kind==='saltworks')saltworks(b,terrain(b.x,b.z));
    else if(b.kind==='george')george(b,terrain(b.x,b.z));
    else if(b.kind==='trinity')trinity(b,terrain(b.x,b.z));
    else if(b.kind==='refinery')refinery(b,terrain(b.x,b.z));
    else temple(b,terrain(b.x,b.z));
  }
  const rng=randomStream(73925);
  for(const b of streetFurniture){
    if(b.kind.startsWith('yard-'))yardFurniture(b);
    else furniture(b,rng);
  }
  surface(0);
}
// Only occupied cells request a buffer from the detailed renderer.
const cells=new Map();
const hasDetail=b=>b.office||(b.kind==='house'&&!b.back);
const displayDetail=b=>b.office?districtRooms(b,terrain(b.x,b.z),true):frontage(b,true);
for(const b of townLots)if(hasDetail(b)){
  const key=Math.floor(-b.z/96)*100+Math.floor(b.x/144);
  if(!cells.has(key))cells.set(key,[]);
  cells.get(key).push(b);
}
export const hasTownDetail=(i,band)=>cells.has(i*100+band);
export function townDetail(i,band){
  if(band===undefined){
    for(const b of townLots)if(hasDetail(b)&&Math.floor(-b.z/96)===i)displayDetail(b);
  }else for(const b of cells.get(i*100+band)??[])displayDetail(b);
  surface(0);
}
