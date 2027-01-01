import {watchLamp} from './palaceOrnament.js';
import {lantern} from './illumination.js';
// Garden additions share the two existing floor datums. Use the same
// column centres for the colonnade, its openings and the walk.
import {box,quad,tri,ring,surface,tint} from './mesh.js';
import {bayCraft,limewash} from './palaceBays.js';
import {register,palaceWindow,cornice,patera} from './exteriorDetail.js';
import {palette as C} from './palacePalette.js';
import {palaceFloor as Y} from './palaceThresholds.js';
import {storey} from './palaceStairs.js';
import {loggiaBounds,loggiaStair,loggiaPiers,loggiaPairs,ionicBays,outerBays,returnBays,balconyFurniture,readingGroup,balconyColumns,arcadePoint,arcadeBays,summerOctagon,summerTower} from './loggiaPlan.js';

const {ivory,stone,plinth,ground}=C,deck=Y+storey,brass=0xb18843;

const {inner,outer,back,front,opening}=loggiaBounds;
const {axis}=loggiaStair;
const [returnEdge]=arcadePoint(0,1);
const span=outer-inner,midway=(back+front)/2,left=axis-opening/2,right=axis+opening/2;
const bronze=0x645342,porphyry=0x874f41,verde=0x47645e;
// Omit buried faces where a square shaft meets the paving or its abacus.
function shaft(x,y,z,w,h,d,c,cap){
  const corners=t=>[[x-w/2,t,z-d/2],[x+w/2,t,z-d/2],[x+w/2,t,z+d/2],[x-w/2,t,z+d/2]];
  const a=corners(y),b=corners(y+h);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    quad(a[i],a[j],b[j],b[i],c);
  }
  if(cap==='top')quad(...b,c);
  if(cap==='base')quad(...a,c);
}
function pier(x,z){
  shaft(x,Y,z,1.02,3.06,1.02,stone);
  shaft(x,Y,z,1.15,.29,1.15,ivory,'top');
  box(x,Y+2.88,z,1.19,.18,1.19,ivory);
  register([x,Y+1.5,z],2,()=>{
    surface(16);
    box(x,Y+.29,z,1.09,.09,1.09,plinth);
    box(x,Y+2.76,z,1.10,.12,1.10,stone);

    for(let i=0;i<7;i++) box(x,Y+.39+i*.337,z,1.068,.312,1.068,i%2?stone:ivory);
  });
}
function column(x,z,along){
  shaft(x,Y,z,.64,.17,.64,stone,'top');
  ring(x,Y+.17,z,.32,.15,.24,ivory,8,1,false);
  ring(x,Y+.32,z,.24,2.39,.193,ivory,8,1,false);
  ring(x,Y+2.71,z,.193,.19,.33,stone,8,1,false);
  box(x,Y+2.90,z,.73,.16,.72,ivory);
  register([x,Y+1.5,z],1.6,()=>{
    surface(16);
    // Narrow shadow cuts between the fillets of the tapered shaft.
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,b=a+Math.PI/4;
      const at=(t,y,r)=>[x+r*((1-t)*Math.cos(a)+t*Math.cos(b)),Y+y,z+r*((1-t)*Math.sin(a)+t*Math.sin(b))];
      for(const t of [.25,.75])quad(at(t-.08,.39,.243),at(t+.08,.39,.243),at(t+.08,2.65,.199),at(t-.08,2.65,.199),0xbfb39d);
    }
    for(const [h,r] of [[.285,.275],[2.65,.216]])ring(x,Y+h,z,r,.042,r,stone,8,1,false);
  });
  for(const side of [-1,1]){
    const v=.22*side;
    // Horizontal volutes, with the scrolls facing the terrace.
    function bead(t,a,r){
      const u=v+r*Math.cos(a);
      return [x+(along?t:u),Y+2.82+r*Math.sin(a),z+(along?u:t)];
    }
    register(bead(0,0,0),.52,()=>{
      surface(16);
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3,b=a+Math.PI/3;
        quad(bead(-.32,a,.126),bead(.32,a,.126),bead(.32,b,.126),bead(-.32,b,.126),ivory);
        // Triangulate the hexagonal end from its rim, without a centre fan.
        if(j>0 && j<5)for(const t of [-.32,.32])
          tri(bead(t,a,.126),bead(t,b,.126),bead(t,0,.126),stone);
      }
      for(const t of [-.323,.323])for(let j=0;j<19;j++){
        const a=j*.49,b=a+.49,r=.12-j*.005;
        quad(bead(t,a,r),bead(t,b,r-.005),bead(t,b,r-.023),bead(t,a,r-.018),plinth);
      }
    });
  }
}
// Build through arches, including both spandrels and the soffit. The
// larger centre arch spans the landing at the head of the garden stair.
function arch(x,z,w,along,curve){
  const r=w/2-.42,h=Math.min(1.46,r*.84);
  const pt=curve??((u,v,t)=>[x+(along?t:u),Y+v,z+(along?u:t)]);
  const path=(a,t,d=0)=>pt((r+d)*Math.cos(a),3.06+(h+d)*Math.sin(a),t);
  const segments=w>6?16:w>4?12:10;
  // Alternate the shallow limewash lifts and the beds of the soffit.
  const wash=tint(ground,.982+.014*Math.sin(pt(0,0,0)[2]*3.7+w)),shade=tint(wash,.905);
  surface(16);
  for(let i=0;i<segments;i++){
    const a=i*Math.PI/segments,b=(i+1)*Math.PI/segments;
    quad(path(a,-.34),path(a,.34),path(b,.34),path(b,-.34),i%2?stone:tint(stone,.958));
    for(const t of [-.34,.34]){
      const l=path(a,t),q=path(b,t),u=pt(r*Math.cos(b),4.94,t),v=pt(r*Math.cos(a),4.94,t);
      surface(12);
      tri(l,q,u,wash,wash,shade);
      tri(l,u,v,wash,shade,shade);
      surface(16);
      quad(path(a,t*1.012),path(b,t*1.012),path(b,t*1.012,.19),path(a,t*1.012,.19),i%2?ivory:stone);
    }
  }
  surface(12);
  for(const s of [-1,1]){
    // Adjacent spandrels meet over the capital. Only their faces show.
    const a=s*r,b=s*(r+.42);
    for(const t of [-.34,.34])quad(pt(a,3.06,t),pt(b,3.06,t),pt(b,4.94,t),pt(a,4.94,t),wash);
  }
  surface(16);
  for(const side of [-1,1]){
    const t=side*.39;
    quad(pt(-w/2,4.865,t),pt(w/2,4.865,t),pt(w/2,4.94,t),pt(-w/2,4.94,t),ivory);
    quad(pt(-w/2,4.865,t),pt(w/2,4.865,t),pt(w/2,4.865,side*.34),pt(-w/2,4.865,side*.34),stone);
  }
  register(pt(0,3.9,0),w/2+.7,()=>{
    surface(16);
    quad(pt(-.13,3+h,-.405),pt(.13,3+h,-.405),pt(.13,3+h,.405),pt(-.13,3+h,.405),stone);
    // Projecting wedge and a second, narrower order outside the arch ring.
    for(const t of [-.405,.405]){
      quad(pt(-.13,3+h,t),pt(.13,3+h,t),pt(.22,3.40+h,t),pt(-.22,3.40+h,t),ivory);
    }
    for(const side of [-1,1])
      quad(pt(side*.13,3+h,-.405),pt(side*.13,3+h,.405),pt(side*.22,3.40+h,.405),pt(side*.22,3.40+h,-.405),stone);
    for(const t of [-.37,.37])for(let i=0;i<segments;i++){
      const a=i*Math.PI/segments,b=(i+1)*Math.PI/segments;
      const edge=t*.946;
      quad(path(a,edge),path(b,edge),path(b,edge,.18),path(a,edge,.18),i%2?ivory:stone);
      quad(path(a,edge,.18),path(b,edge,.18),path(b,t,.18),path(a,t,.18),stone);
      quad(path(a,t,.28),path(b,t,.28),path(b,t*.91,.28),path(a,t*.91,.28),stone);
      quad(path(a,t,.18),path(b,t,.18),path(b,t,.215),path(a,t,.215),plinth);
      quad(path(a,t,.215),path(b,t,.215),path(b,t,.28),path(a,t,.28),ivory);
    }
    // Struck joints cross the intrados and return onto both arch rings.
    for(let i=1;i<segments;i++){
      const a=Math.PI*i/segments,d=.009/r;
      quad(path(a-d,-.34,-.005),path(a+d,-.34,-.005),path(a+d,.34,-.005),path(a-d,.34,-.005),plinth);
      for(const t of [-.354,.354])
        quad(path(a-d,t),path(a+d,t),path(a+d,t,.18),path(a-d,t,.18),plinth);
    }
  },()=>{
    surface(16);
    for(const side of [-1,1]){
      const face=(u,y,t)=>pt(u,y,t*side);
      patera(face,0,3.205+h,.409,.115,stone);
      for(const dir of [-1,1])patera(face,dir*(r-.16),4.53,.344,.175,ivory);
    }
  });
}

function urn(x,z){
  shaft(x,deck,z,.55,1.27,.55,stone);
  box(x,deck+1.22,z,.65,.1,.65,ivory);
  register([x,deck+1.7,z],.58,()=>{
    surface(16);
    for(const [y,r,h,t] of [[1.32,.2,.22,.11],[1.54,.11,.22,.32],[1.76,.32,.19,.21],[1.95,.23,.18,.025]])
      ring(x,deck+y,z,r,h,t,ivory,6,1,false);
  });
}

// The permanent silhouettes fit inside these faceted limestone turnings.
// Both decks share the same neck, lower swell and square bedding.
const turningProfile=[[.19,.142],[.30,.112],[.395,.139],[.61,.087],[.86,.124],[.98,.144]];
function turning(x,y,z) {
  const levels=turningProfile;
  for(let i=1;i<levels.length;i++){
    const [h,r]=levels[i-1],[t,q]=levels[i];
    ring(x,y+h,z,r,t-h,q,i===1||i===4?stone:ivory,5,1,false);
  }
}
function rail(x,z,u,v,y,shortReturn=false){
  const dx=u-x,dz=v-z,len=Math.abs(dx+dz),n=Math.ceil(len/(shortReturn?.55:.495));
  for(const [h,w,d,c] of [[0,.32,.19,stone],[.98,.39,.14,ivory]])
    box((x+u)/2,y+h,(z+v)/2,dx?len:w,d,dz?len:w,c);
  function turnings(){
    surface(16);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,a=x+t*dx,b=z+t*dz;
      // The slim turnings are read in silhouette from both directions.
      for(const side of [-1,1]){
        const at=(w,h)=>[a+.64*w,y+h,b+.64*w*side];
        if(shortReturn)quad(at(-.083,.19),at(.083,.19),at(.083,.98),at(-.083,.98),ivory);
        else {
          quad(at(-.115,.19),at(.115,.19),at(.051,.46),at(-.051,.46),stone);
          quad(at(-.051,.46),at(.051,.46),at(.115,.98),at(-.115,.98),ivory);
        }
      }
    }
  }
  if(!shortReturn)register([(x+u)/2,y+.56,(z+v)/2],len/2+.7,()=>{
    surface(16);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      turning(x+t*dx,y,z+t*dz);
    }
  });
  // Keep the return balusters visible on every tier.
  turnings();
}
function stair(sign){
  const {axis,half,steps,top,foot,lower}=loggiaStair;
  const x=sign*axis,run=(foot-top)/steps,rise=(Y-lower)/steps;
  for(let j=0;j<steps;j++){
    const z=top+(j+.5)*run,y=Y-(j+.5)*rise;
    // Tread, riser and exposed cheeks only. Adjacent steps share edges.
    const p=(side,h,t)=>[x+side*half,h,z+run*t];
    quad(p(-1,y,-.5),p(1,y,-.5),p(1,y,.5),p(-1,y,.5),ivory);
    const base=j===steps-1?19.88:y-rise;
    quad(p(-1,y,.5),p(1,y,.5),p(1,base,.5),p(-1,base,.5),stone);
    for(const s of [-1,1])quad(p(s,19.88,-.5),p(s,19.88,.5),p(s,y,.5),p(s,y,-.5),stone);
    if(!j)quad(p(-1,y,-.5),p(1,y,-.5),p(1,Y,-.5),p(-1,Y,-.5),stone);
    for(const side of [-1,1]){
      const a=x+side*half;
      if(j%5===0)box(a,y,z,.49,1.07,.49,stone);
      else box(a,y,z,.32,.88,.135,stone);
    }
  }
  for(const side of [-1,1]){
    const a=x+side*half;
    for(const h of [.1,.91]){
      const p=(t,w,d)=>[a+w,Y+h+d+(lower-Y)*t,top+(foot-top)*t];
      for(const s of [-1,1])quad(p(0,s*.22,0),p(1,s*.22,0),p(1,s*.22,.12),p(0,s*.22,.12),stone);
      quad(p(0,-.22,.12),p(1,-.22,.12),p(1,.22,.12),p(0,.22,.12),ivory);
    }
  }
}

function pavement(sign,y){
  surface(16);
  const p=(x,z)=>[sign*x,y+.014,z];
  const line=(a,b,c,d,col)=>quad(p(a,b),p(c,b),p(c,d),p(a,d),col);
  const dye=sign<0?verde:porphyry;
  for(const [inset,width,col] of [[0,.105,dye],[.18,.038,plinth]]) {
    const l=inner+1.38+inset,r=outer-1.38-inset,n=back+.80+inset,f=front-.80-inset;
    for(const x of [l,r-width])line(x,n,x+width,f,col);
    for(const z of [n,f-width])line(l+width,z,r-width,z+width,col);
  }
  const point=(a,r)=>p(axis+.84*r*Math.cos(a),midway+.84*r*Math.sin(a));
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,b=a+Math.PI/8;
    quad(point(a,1.95),point(b,1.95),point(b,2.1),point(a,2.1),dye);
    const t=point(a,i%2?1.38:1.88);
    tri(p(axis,midway),point(a-Math.PI/16,.63),t,dye);
    tri(p(axis,midway),t,point(a+Math.PI/16,.63),ivory);
  }
  register([axis*sign,y,midway],14,()=>{
    surface(16);
    for(let j=0;j<2;j++)for(let i=0;i<4;i++){
      const x=j?outer-1.82:inner+1.82,z=back+1.5+i;
      quad(p(x-.132,z),p(x,z-.132),p(x+.132,z),p(x,z+.132),dye);
    }
  });
}
function ceiling(sign){
  surface(16);
  const blue=0x657e87;
  // Two rows of coffers span the shallow balcony.
  for(const u of [left-.52,right+.52])
    box(sign*u,Y+4.56,midway,.54,.36,front-back,stone);

  for(let i=0;i<5;i++)for(let j=0;j<2;j++){
    const u=inner+(i+.5)*span/5,r=span/10;
    const x=sign*u,z=back+(j+.5)*(front-back)/2;
    const panel=(w,d,h,c)=>quad([x-w,Y+h,z-d],[x+w,Y+h,z-d],[x+w,Y+h,z+d],[x-w,Y+h,z+d],c);
    panel(r-.06,1.395,4.909,stone);
    panel(r-.155,1.29,4.896,ivory);
    register([x,Y+4.79,z],r+1,()=>{
      surface(16);
      box(x,Y+4.79,z,2*r-.48,.11,2.42,blue);
      box(x,Y+4.78,z,2*r-.60,.014,2.30,0xe3dfc8);
      ring(x,Y+4.71,z,.27,.07,.39,brass,12);
      ring(x,Y+4.67,z,.145,.04,.23,ivory,8);
    });
    if(i===2){
      // Suspended hexagonal lanterns over the unobstructed centre walk.
      ring(x,Y+4.02,z,.022,.89,.022,bronze,5,1,false);
      ring(x,Y+4.01,z,.28,.22,.038,bronze,6);
      surface(0,lantern([x,Y+3.77,z],.34));
      ring(x,Y+3.53,z,.19,.48,.265,0xe5ce93,6,1,false);
      surface(16);
      ring(x,Y+3.39,z,.045,.14,.213,bronze,6);
      for(let k=0;k<6;k++){
        const a=k*Math.PI/3;
        const at=(v,r,h)=>[x+r*Math.cos(a+v),Y+h,z+r*Math.sin(a+v)];
        quad(at(-.07,.2,3.53),at(.07,.2,3.53),at(.07,.273,4.01),at(-.07,.273,4.01),bronze);
      }
    }
  }
}
function coping(x,z,w,d) {
  surface(16);
  box(x,Y+4.92,z,w,.39,d,ivory);
  const band=(u,h,t)=>[x+u,Y+4.99+(h-11.245)*.69,z+d/2+t*.42];
  cornice(band,w,Math.round(w/.475));
  for(const side of [-1,1]){
    const end=(u,h,t)=>[x+side*(w/2+t*.42),Y+4.99+(h-11.245)*.69,z+u];
    cornice(end,d,Math.round(d/.475));
  }
  box(x,Y+4.95,z,w+.15,.077,d+.15,plinth);
  box(x,Y+5.18,z,w+.28,.105,d+.28,stone);
  surface(14);
  box(x,deck-.07,z,w+.08,.07,d+.08,stone);
  surface(16);
}

// Narrow columned balconies keep the original French doors and leave the
// lake promenade open beneath them.
function readingCorner(vase,b) {
  const cane=0xa57b48,light=0xd9b475;
  for(const [x,z,w,d] of [readingGroup[0],readingGroup[2]]){
    const a=w/2-.046,r=d/2-.05;
    for(const i of [-1,1]){
      box(x+i*a,deck,z-r,.043,.946,.043,cane);
      box(x+i*a,deck,z+r,.043,.645,.043,cane);
      box(x+i*a,deck+.645,z,.054,.036,d-.034,light);
    }
    box(x,deck+.387,z,w,.055,d,cane);
    box(x,deck+.442,z+.018,w-.113,.057,d-.119,verde);
    box(x,deck+.92,z-r,w,.049,.056,light);
    for(let j=-3;j<=3;j++)box(x+j*.069,deck+.445,z-r,.021,.475,.019,cane);
  }
  const [x,z,w]=readingGroup[1];
  ring(x,deck,z,.235,.085,.116,bronze,8);
  ring(x,deck+.085,z,.07,.591,.043,bronze,8,1,false);
  ring(x,deck+.676,z,w/2,.046,w/2,0x88522c,12);
  // Tender stock uses the garden's flowering season. The bowl stays put.
  surface(92,-4);
  for(let j=0;j<9;j++){
    const t=j*Math.PI*2/9,u=Math.cos(t),v=Math.sin(t);
    const tip=[vase+.37*u,deck+1.14+.063*(j%3),b+.37*v];
    tri([vase-.105*v,deck+.994,b+.105*u],[vase+.105*v,deck+.994,b-.105*u],tip,
      j%2?0x5f753c:0x435b33);
    const h=deck+1.22+.04*(j%3),a=vase+.165*u,c=b+.165*v;
    tri([vase,deck+.994,b],[a-.043*v,h,c+.043*u],[a+.043*v,h,c-.043*u],0x4e6233);
    ring(a,h,c,.036,.076,.065,j%2?0xc14d48:0xd5685b,5);
  }
  surface(16);
  register([x,deck+.6,z],1.78,()=>{
    surface(16);
    for(const [cx,cz,,d] of [readingGroup[0],readingGroup[2]]){
      for(let j=0;j<10;j++){
        const h=deck+.482+j*.042;
        for(let i=-4;i<4;i++){
          const point=(k,y)=>[cx+k*.069,h+y,cz-d/2+.05+((k+j)%2===0?.015:-.015)];
          quad(point(i,0),point(i+1,0),point(i+1,.021),point(i,.021),light);
        }
      }
      for(const i of [-1,1])for(const r of [-1,1])
        box(cx+i*.284,deck+.315,cz+r*.27,.052,.046,.052,light);
    }
    ring(x,deck+.58,z,.047,.096,.175,brass,8,1,false);
    box(x,deck+.722,z,.202,.031,.282,0x5e3531);
    box(x,deck+.727,z+.004,.206,.021,.279,0xe4d2af);
    box(x,deck+.753,z,.088,.001,.061,brass);
  });
}

function balconyFittings(sign){
  const [[u,z,w,d],[t,v,size],[a,b,diameter]]=balconyFurniture;
  const x=sign*u,table=sign*t,vase=sign*a;
  const timber=sign<0?0x46554f:0x835032;
  // Painted slatted garden seat on iron standards, clear of both sashes.
  surface(16);
  box(x,deck+.41,z,w,.065,d,timber);
  for(const side of [-1,1]){
    const post=x+side*(w/2-.09);
    box(post,deck,z,.085,.41,.46,bronze);
    box(post,deck+.475,z-.24,.068,.49,.065,bronze);
  }
  for(const h of [.63,.84])box(x,deck+h,z-.205,w,.12,.055,timber);
  ring(table,deck,v,.235,.1,.11,bronze,8);
  ring(table,deck+.1,v,.09,.59,.048,bronze,8,1,false);
  ring(table,deck+.69,v,size/2,.055,size/2,ivory,10);
  box(vase,deck,b,.52,.39,.52,stone);
  ring(vase,deck+.39,b,.21,.24,.12,ivory,8,1,false);
  ring(vase,deck+.63,b,.12,.31,diameter/2,stone,10);
  if(sign>0)readingCorner(vase,b);
  register([x,deck+.6,4.25],7,()=>{
    surface(16);
    for(const side of [-1,1]){
      const post=x+side*(w/2-.09);
      box(post,deck+.475,z+.17,.046,.18,.046,bronze);
      box(post,deck+.655,z,.078,.044,.49,timber);
      box(post,deck+.965,z-.24,.082,.037,.08,brass);
    }
    for(let j=1;j<5;j++)box(x,deck+.475,z-d/2+j*d/5,w,.003,.009,bronze);
    ring(table,deck+.59,v,.065,.10,.21,bronze,10,1,false);
    ring(vase,deck+.94,b,.34,.053,.34,ivory,12);
    ring(vase,deck+.993,b,.28,.006,.28,plinth,12);
    // Coloured stone border and lozenges inside the coping.
    const accent=sign<0?verde:porphyry;
    for(const edge of [5.48,5.77])box(x,deck+.003,edge,11.85,.004,.032,accent);
    for(let i=-8;i<=8;i++){
      const m=x+i*.69,y=deck+.007;
      quad([m-.19,y,5.625],[m,y,5.51],[m+.19,y,5.625],[m,y,5.74],accent);
    }
    for(let i=-5;i<=5;i++)box(x+i,deck+.001,4.1,.012,.002,3.84,0xa29580);
  });
}

function balcony(sign) {
  surface(16);
  const x=59*sign;
  for(const u of balconyColumns) {
    const a=u*sign,z=6.17;
    box(a,Y,z,.59,.33,.59,stone);
    ring(a,Y+.33,z,.274,.2,.21,ivory,8,1,false);
    ring(a,Y+.53,z,.21,4.05,.169,ivory,8,1,false);
    ring(a,Y+4.58,z,.17,.27,.33,stone,8,1,false);
    box(a,Y+4.85,z,.66,.15,.66,ivory);
  }
  box(x,deck-.38,4.25,13,.38,4.5,stone);
  box(x,deck-.29,4.25,13.12,.085,4.69,ivory);
  rail(sign*52.7,6.25,sign*65.3,6.25,deck);
  // A short return from the original French doors joins the longer
  // columned balcony without cutting through the old jambs.
  box(sign*50.75,deck-.38,3.25,3.5,.38,2.5,stone);
  box(sign*50.75,deck-.29,3.25,3.62,.085,2.69,ivory);
  rail(sign*49.2,2.14,sign*49.2,4.3,deck,true);
  rail(sign*49.2,4.3,sign*52.7,4.3,deck,true);
  rail(sign*52.7,4.3,sign*52.7,6.25,deck,true);
  rail(sign*65.3,2.14,sign*65.3,6.25,deck);
  balconyFittings(sign);
}

// The gallery pier remains square on its surveyed footprint. Keep the
// recessed panels on all four sides as the arcade turns past the garden.
function arcadePier(x,z){
  surface(16);
  shaft(x,Y,z,.78,4.94,.78,stone);
  shaft(x,Y,z,.88,.37,.88,plinth,'top');
  shaft(x,Y+.37,z,.92,.105,.92,ivory,'top');
  box(x,Y+2.84,z,.96,.22,.96,ivory);
  shaft(x,deck,z,.56,1.13,.56,stone,'base');
  box(x,deck+1.13,z,.67,.095,.67,ivory);
  register([x,Y+3.23,z],3.5,()=>{
    surface(16);
    shaft(x,Y+2.71,z,.86,.13,.86,ivory,'base');
    shaft(x,Y+2.8,z,.925,.047,.925,plinth,'base');
    shaft(x,deck+1.04,z,.61,.09,.61,plinth,'base');
    for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
      const p=(u,h,t)=>[x+u*dz+t*dx,Y+h,z-u*dx+t*dz];
      const {panel}=towerFace(p);
      for(const [y,h,w,d] of [[.54,2.1,.56,.39],[3.17,1.56,.49,.39],[storey+.24,.73,.36,.28]]){
        panel(0,y,d+.006,w,h,plinth);
        panel(0,y+.044,d+.012,w-.088,h-.088,ivory);
        panel(0,y+.078,d+.018,w-.156,h-.156,stone);
      }
    }
  });
}

// Interpolate on the actual deck chords so the narrow paving joints
// and the ceiling borders meet the same radial seams at every bend.
function galleryBay(P,j,dye){
  const at=(u,h,r)=>{
    const k=u<.5?0:1,t=2*u-k;
    const a=P((j+k/2)/arcadeBays,h,r),b=P((j+(k+1)/2)/arcadeBays,h,r);
    return [a[0]+(b[0]-a[0])*t,a[1],a[2]+(b[2]-a[2])*t];
  };
  const strip=(a,b,l,r,y,c)=>quad(at(a,y,l),at(a,y,r),at(b,y,r),at(b,y,l),c);
  const diamond=(u,y,r,w,d,c)=>quad(at(u-w,y,r),at(u,y,r-d),at(u+w,y,r),at(u,y,r+d),c);
  surface(16);
  for(const a of [0,.5]){
    for(const side of [-1,1]){
      for(const y of [0,storey])strip(a,a+.5,.695*side,.735*side,y+.006,dye);
      strip(a,a+.5,.62*side,.68*side,4.928,stone);
    }
    strip(a,a+.5,-.62,.62,4.932,0xe6ddc7);
  }
  register(at(.5,2.7,0),4.6,()=>{
    surface(16);
    for(const a of [0,.5]){
      for(const y of [0,storey]){
        for(const side of [-1,1]){
          strip(a,a+.5,.657*side,.67*side,y+.007,plinth);
          strip(a,a+.5,.329*side,.334*side,y+.007,plinth);
        }
        for(const u of [a,a+.25])strip(u,u+.004,-.65,.65,y+.008,plinth);
        diamond(a+.25,y+.01,0,.05,.073,dye);
        diamond(a+.25,y+.012,0,.025,.036,ivory);
      }
      // Shallow painted soffit with a central boss and stepped margins.
      strip(a+.024,a+.476,-.574,.574,4.916,0x657e87);
      strip(a+.041,a+.459,-.548,.548,4.909,ivory);
      strip(a+.057,a+.443,-.52,.52,4.901,0xe3dfc8);
      diamond(a+.25,4.893,0,.126,.19,stone);
      diamond(a+.25,4.887,0,.094,.145,ivory);
      const [x,y,z]=at(a+.25,4.887,0);
      ring(x,y-.072,z,.108,.072,.185,brass,8);
    }
  });
}

// Both decks and the balustrades use the same radial stations as the map.
function arcade(sign){
  const P=(u,h,r)=>{
    const [x,z]=arcadePoint(u,r);
    return [sign*x,Y+h,z];
  };
  const count=arcadeBays*2;
  for(let j=0;j<arcadeBays;j++)galleryBay(P,j,sign<0?verde:porphyry);
  for(let j=0;j<count;j++) {
    const a=j/count,b=(j+1)/count;
    surface(14);
    for(const h of [0,4.94,storey])quad(P(a,h,-1),P(a,h,1),P(b,h,1),P(b,h,-1),h===4.94?ivory:stone);
    for(const side of [-1,1]){
      surface(13);
      quad(P(a,-3.8,side),P(b,-3.8,side),P(b,0,side),P(a,0,side),plinth);
      surface(16);
      quad(P(a,4.94,side),P(b,4.94,side),P(b,storey,side),P(a,storey,side),ivory);
      // The hall dentil course follows each half-bay around the bend.
      const d=(u,h,t)=>P(a+(b-a)*(.5+u),4.94+(h-11.245)*.76,side*(1+t*.22));
      const len=Math.hypot(...P(a,0,side).map((v,i)=>v-P(b,0,side)[i]));
      cornice((u,h,t)=>d(u/len,h,t),len,Math.round(len/.475));
      // Continuous coping with a solid foot and open balusters.
      for(const y of [0,storey]) {
        for(const [h,t,c] of [[0,.19,stone],[.98,.14,ivory]]){
          const l=side,r=.872*side;
          for(const s of [l,r])quad(P(a,y+h,s),P(b,y+h,s),P(b,y+h+t,s),P(a,y+h+t,s),c);
          quad(P(a,y+h+t,l),P(a,y+h+t,r),P(b,y+h+t,r),P(b,y+h+t,l),c);
          if(h)quad(P(a,y+h,l),P(b,y+h,l),P(b,y+h,r),P(a,y+h,r),stone);
        }
        // Leave the end station to the pier. Anchor each group to the
        // same chord as the rail beneath it, including the last bay.
        const s=.936*side;
        const start=P(a,y,s),end=P(b,y,s);
        const point=t=>[start[0]+t*(end[0]-start[0]),start[1],start[2]+t*(end[2]-start[2])];
        const turns=[];
        for(let k=0;k<4;k++){
          const f=(k+.5)/4;
          if((j%2===0&&k===0)||(j%2===1&&k===3))continue;
          const u=a+(b-a)*f;
          turns.push(point(f));
          const w=.085*(b-a)/len;
          const turn=(l,h,r,t,c)=>quad(P(u-w*l,y+h,s),P(u+w*l,y+h,s),P(u+w*r,y+t,s),P(u-w*r,y+t,s),c);
          turn(1,.19,.44,.47,stone);
          turn(.44,.47,1,.98,ivory);
        }
        register(point(.5),len/2+1.2,()=>{
          surface(16);
          for(const pos of turns)turning(...pos);
          for(const r of [side*1.012,side*.86])
            quad(P(a,y+.991,r),P(b,y+.991,r),P(b,y+1.036,r),P(a,y+1.036,r),stone);
        });
      }
    }
  }
  for(const side of [-1,1])for(let j=0;j<arcadeBays;j++) {
    const a=j/arcadeBays,b=(j+1)/arcadeBays;
    const [x,z]=arcadePoint(a,side),[u,v]=arcadePoint(b,side),len=Math.hypot(u-x,v-z);
    const pt=(d,h,t)=>{
      const f=a+(b-a)*(.5+d/len),[s,r]=arcadePoint(f,side);
      return [sign*(s-t*(v-z)/len),Y+h,r+t*(u-x)/len];
    };
    arch(0,0,len,false,pt);
    arcadePier(u*sign,v);
  }
}
// The two terminal rooms remain closed at the arcade. The ordinary windows
// have a raised sill, the two glazed leaves on the approach start at deck level.
const {x:tx,z:tz,apothem,eaves,crown}=summerTower;
const copper=0x50766e;
const capProfile=[[8.32,eaves],[7.22,eaves+.46],[6.86,eaves+.72],[4.19,crown-1.89],[3.55,crown-1.4],[.24,crown]];
// Local masonry frame works on diagonal as well as axial faces. A
// shallow return ends inside the plaster, even on the mirrored octagon.
function towerFace(p) {
  const panel=(u,y,t,w,h,c)=>quad(p(u-w/2,y,t),p(u+w/2,y,t),
    p(u+w/2,y+h,t),p(u-w/2,y+h,t),c);
  function block(u,y,t,w,h,d,c) {
    const a=u-w/2,b=u+w/2,top=y+h,back=Math.max(0,t-d/2),front=t+d/2;
    panel(u,y,front,w,h,c);
    for(const x of [a,b])quad(p(x,y,back),p(x,y,front),p(x,top,front),p(x,top,back),stone);
    for(const v of [y,top])quad(p(a,v,back),p(b,v,back),p(b,v,front),p(a,v,front),stone);
  }
  return {p,panel,block};
}

function towerLight(p,foot,head,rise,rows,door) {
  const r=1.24,top=head+rise,face=towerFace(p),{panel,block}=face;
  const arc=(i,d)=>p(r*Math.cos(i*Math.PI/14),head+rise*Math.sin(i*Math.PI/14),d);
  // Keep the tower's own illumination and door furniture. The matching
  // fourteen-part arch follows the same ellipse as the hall archivolt.
  surface(15,foot>15?58:0);
  panel(0,foot,.123,2*r,head-foot,C.glass);
  if(rise)for(let i=0;i<14;i++)tri(p(0,head,.123),arc(i,.123),arc(i+1,.123),C.glass);
  surface(16);
  // Back the close-range mouldings with a plain continuous stone band.
  panel(0,foot,.095,2*r+.49,head-foot+(rise?0:.24),ivory);
  if(rise){
    const rim=i=>p((r+.245)*Math.cos(i*Math.PI/14),head+(rise+.245)*Math.sin(i*Math.PI/14),.095);
    for(let i=0;i<14;i++)tri(p(0,head,.095),rim(i),rim(i+1),ivory);
  }
  panel(0,foot,.148,.08,head-foot,C.frame);
  for(let i=1;i<=rows;i++)panel(0,foot+(head-foot)*i/rows-.035,.159,2*r,.07,C.frame);
  if(!door)block(0,foot-.14,.145,3.22,.14,.32,stone);
  if(rise) {
    for(const i of [3,7,11])tri(p(-.036,head,.16),p(.036,head,.16),arc(i,.16),C.frame);
    block(0,top-.025,.18,.34,.325,.36,ivory);
  } else {
    block(0,head+.21,.18,3.22,.105,.37,ivory);
    tri(p(-1.59,head+.315,.23),p(1.59,head+.315,.23),p(0,head+.87,.23),stone);
    for(const a of [-1,1])quad(p(a*1.62,head+.305,.29),p(0,head+.86,.29),
      p(0,head+.97,.29),p(a*1.62,head+.415,.29),ivory);
  }
  palaceWindow(p,0,foot,foot,2*r,head,rise,rows,door,!rise,foot>5,2*r,.047);
  register(p(0,(foot+top)/2,0),3.2,()=>{
    surface(16);
    bayCraft(face,false,true).surround(0,foot,r,head,rise);
    for(const side of [-1,1]){
      panel(side*(r-.035),foot,.17,.07,head-foot,C.frame);
      if(door)panel(side*.108,foot+.99,.182,.036,.24,brass);
      else panel(side*r/2,foot,.15,.026,head-foot,C.frame);
    }
    if(rise)for(let j=0;j<14;j++){
      const inner=i=>p(.94*r*Math.cos(i*Math.PI/14),head+.94*rise*Math.sin(i*Math.PI/14),.17);
      quad(arc(j,.17),arc(j+1,.17),inner(j+1),inner(j),C.frame);
    }
  });
}
// Paired lights on each face of the belvedere. Keep the lower orders
// undisturbed where the gallery and garden walk meet the octagon.
function belvedere(p,band) {
  surface(16);
  band(8,18.62,8.14,18.72,stone);
  band(8.14,18.72,8.14,18.93,ivory);
  band(8.14,18.93,8.32,19.01,plinth);
  band(8.32,19.01,8.32,19.16,ivory);
  band(8.32,19.16,8.43,19.26,stone);
  band(8.43,19.26,8.43,eaves,ivory);
  band(8.43,eaves,8.32,eaves,stone);
  // Follow the flare of the eaves without crossing the octagon mitres.
  cornice((u,h,d)=>p(u,19.01+(h-11.245)*.72,d+.055),6.83,14);
  // Front and returns of the dressed stonework, backed by the wall.
  function block(x,y,w,h,d,c) {
    const a=x-w/2,b=x+w/2,t=y+h;
    quad(p(a,y,d),p(b,y,d),p(b,t,d),p(a,t,d),c);
    for(const u of [a,b])quad(p(u,y),p(u,y,d),p(u,t,d),p(u,t),stone);
    for(const v of [y,t])quad(p(a,v),p(b,v),p(b,v,d),p(a,v,d),stone);
  }
  for(const side of [-1,1]){
    towerLight((u,h,d=0)=>p(side*1.04+.59*u,h,d),15.98,17.61,.73,3,false);
  }
  register(p(0,17.3),4.1,()=>{
    surface(16);
    for(const side of [-1,1]){
      const x=side*2.69;
      block(x,15.36,.46,3.26,.105,ivory);
      block(x,15.36,.65,.21,.19,stone);
      block(x,18.4,.68,.25,.21,ivory);
      block(side*2.69,18.29,.54,.08,.15,stone);
      block(side*2.69,15.57,.55,.09,.15,ivory);
      block(side*1.04,15.54,1.54,.22,.055,ground);
    }
  },()=>{
    surface(16);
    for(const side of [-1,1])for(const u of [-.12,0,.12])
      block(side*2.69+u,15.78,.035,2.38,.115,stone);
  });
}
function summerHouse(sign) {
  for(let i=0;i<8;i++){
    const [x,z]=summerOctagon[i],[u,v]=summerOctagon[(i+1)%8];
    const nx=((x+u)/2-tx)/apothem,nz=((z+v)/2-tz)/apothem;
    const p=(t,h,d=0)=>[sign*(tx+nx*(apothem+d)-nz*t),Y+h,tz+nz*(apothem+d)+nx*t];
    const edge=(s,r,h)=>p(s*r*(Math.SQRT2-1),h,r-apothem);
    const band=(a,y,b,h,c)=>quad(edge(sign,a,y),edge(-sign,a,y),edge(-sign,b,h),edge(sign,b,h),c);
    surface(13);band(8,-4,8,.04,plinth);
    surface(12);
    const half=apothem*(Math.SQRT2-1);
    const wall=(u,h,d)=>p(-sign*u,h,d);
    for(const [a,b] of [[.04,storey],[storey,10.68],[10.68,15.2],[15.2,18.72]])
      limewash(wall,-half,half,a,b-a,a<storey?ground:C.plaster,2*half);
    surface(16);
    const order=towerFace((u,h,d)=>p(u,h*10.44/11.06,d));
    const {pilaster}=bayCraft(order,false,true);
    for(const side of [-1,1])pilaster(side*2.58);
    const {block,panel}=towerFace(p);
    for(const side of [-1,1]){
      const u=side*2.58;
      block(u,10.68,.09,.52,4.2,.2,ivory);
      block(u,10.68,.14,.72,.21,.29,stone);
      panel(u,11.04,.198,.34,3.36,stone);
      panel(u,11.09,.205,.28,3.26,ivory);
      block(u,14.56,.12,.64,.12,.26,stone);
      block(u,14.68,.16,.78,.2,.33,ivory);
    }
    surface(16);
    for(const s of [-1,1]){
      const q=(d,h)=>edge(s*d,8.065,h);
      quad(q(.86,.32),q(1,.32),q(1,15),q(.86,15),ivory);
    }
    const approach=i===3,walkDoor=approach || i===1;
    for(const [h,t,r] of [[0,.36,8.17],[storey-.28,storey,8.2],[10.44,10.68,8.2],[14.88,15.2,8.24]]){
      if(walkDoor && !h)continue;
      band(8,h,r,h+.085,plinth);
      band(r,h+.085,r,t,ivory);
      if(t!==eaves)band(r,t,8,t,stone);
    }
    towerLight(p,walkDoor?.025:.73,3.53,1.18,4,walkDoor);
    towerLight(p,approach?storey:6.09,8.97,0,3,approach);
    towerLight(p,11.35,13.41,1.12,3,false);
    belvedere(p,band);
    // The bronze brackets flank the door jambs, clear of the gallery.
    if(walkDoor)for(const h of approach?[0,storey]:[0]){
      for(const side of [-1,1]){
        const u=side*1.94;
        surface(16);
        box(...p(u,h+1.91,.23),.075,.067,.46,bronze,Math.atan2(-sign*nx,nz));
        watchLamp(p(u,h+2.217,.42));
      }
    }
    register(p(0,7.6),8.6,()=>{
      surface(16);
      for(const s of [-1,1])for(let j=1;j<26;j++){
        const y=.36+j*.56;
        const q=(d,h)=>edge(s*d,8.086,h);
        quad(q(.86,y),q(1,y),q(1,y+.025),q(.86,y+.025),plinth);
      }
    });
    // A flared copper foot, steeper cheeks and a shallow crown. Carry the
    // folds over each break, stopping below the octagonal finial seat.
    surface(11);
    for(let j=1;j<capProfile.length;j++)band(...capProfile[j-1],...capProfile[j],copper);
    tri(edge(sign,.24,crown),edge(-sign,.24,crown),[sign*tx,Y+crown,tz],copper);
    register(p(0,eaves+2.8,-4),6.4,()=>{
      surface(11);
      for(let k=-4;k<=4;k++){
        const fold=([r,h],s)=>edge(k/5+s*.024/r,r,h+(s?.004:.061)*Math.min(1,r-.24));
        for(let j=1;j<capProfile.length;j++){
          const a=capProfile[j-1],b=capProfile[j];
          for(const s of [-1,1])quad(fold(a,s),fold(a,0),fold(b,0),fold(b,s),s<0?0x365d55:0x799286);
        }
      }
    });
  }
}

export function buildLoggias(){
  for(const sign of [-1,1]){
    balcony(sign);
    const x=sign*axis;
    surface(13);box(x,19.4,midway,span,Y-19.4,front-back,plinth);
    surface(14);box(x,Y,midway,span,.008,front-back,stone);
    surface(16);
    for(const [a,z] of loggiaPiers)pier(a*sign,z);
    for(const [a,z,along] of loggiaPairs)for(const off of [-.37,.37])
      column((a+(along?0:off))*sign,z+(along?off:0),along);
    for(const [u,list] of [[inner+.56,ionicBays],[outer,outerBays]]){
      for(let i=1;i<list.length;i++)arch(u*sign,(list[i]+list[i-1])/2,list[i]-list[i-1],true);
    }
    arch(x,front-.56,opening+1.04,false);
    coping(x,midway,span,front-back);
    // The stair and gallery share the lake front. The upper parapet
    // stops at the first gallery pier, leaving both levels continuous.
    const [a,b]=returnBays[0],centre=(a+b)/2;
    for(const u of [a,b])arch(sign*(u+centre)/2,front-.56,(b-a)/2,false);
    const [l,r]=returnBays[1];
    arch(sign*(l+r)/2,front-.56,r-l,false);
    arch(sign*(returnEdge+outer)/2,front,outer-returnEdge,false);
    for(const u of [a,b,l])urn(u*sign,front-.30);
    for(const u of [returnEdge,outer]){
      shaft(u*sign,deck,front,.56,1.13,.56,stone,'base');
      box(u*sign,deck+1.13,front,.67,.095,.67,ivory);
    }
    rail(a*sign,front-.3,b*sign,front-.3,Y);
    rail(l*sign,front-.3,r*sign,front-.3,Y);
    rail(sign*(inner+.3),front-.3,sign*returnEdge,front-.3,deck);
    rail(sign*(inner+.3),back+.3,sign*(inner+.3),front-.3,deck);
    for(const y of [Y,deck]){
      rail(sign*(outer-.16),back+.3,sign*(outer-.16),front,y);
      pavement(sign,y);
    }
    stair(sign);
    ceiling(sign);
    arcade(sign);
    summerHouse(sign);
  }
  surface(0);
}
