import {clearParkTree} from './northClearance.js';
import {gardenSurface} from './gardenYear.js';
import {register} from './exteriorDetail.js';
import {fern} from './parkFlora.js';
import {citrusCrown} from './citrus.js';
import {sward,bush,boxSprig} from './botany.js';
// Plates XXXVII, XXXIX and XLI. The open turf and the line of sight
// between the middle arch and the island are kept clear.
import {spray} from './canopy.js';
import {estateTree} from './estateTrees.js';
import {grassWind,reedWind,flowerWind} from './herbs.js';
import {lantern} from './illumination.js';
import {house,toHill} from './grounds.js';
import {treeWind,ring,box,tri,quad,tint,surface,TAU,randomStream} from './mesh.js';

const green=0x344f42,brass=0xba9858,bronze=0x38433b;
function citrus(u,v,y,trees,rnd) {
  const [x,z]=toHill(u,v);
  trees.push([x,z,.62,true]);
  surface(102);
  const rim=(a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
  const rot=house.angle+rnd();
  for(let i=0;i<16;i++) {
    const a=rot+TAU*i/16,b=a+.381;
    quad(rim(a,.323,.057),rim(b,.323,.057),rim(b,.421,.647),rim(a,.421,.647),tint(green,.9+rnd()*.34));
  }
  ring(x,y+.04,z,.305,.599,.408,0x493829,16,1,false);
  for(const [h,w] of [[.052,.33],[.61,.432]])
    ring(x,y+h,z,w,.047,w+.005,0x928970,16,1,false);
  ring(x,y+.652,z,.40,.012,.40,0x4d3926);
  // Hinged carrying bails on opposite staves. The upper hoop carries
  // the lugs and both ends of each handle turn back into the wood.
  register([x,y+.37,z],.8,()=>{
    surface(102);
    for(const [h,w] of [[.19,.36],[.522,.413]])
      ring(x,y+h,z,w,.047,w+.005,0x928970,16,1,false);
    for(const side of [-1,1]) {
      const p=(w,h,r)=>rim(rot+side*TAU/4+w,r,h);
      for(const k of [-1,1]) {
        const a=k*.217;
        quad(p(a-.052,.469,.41),p(a+.052,.469,.41),p(a+.052,.563,.429),p(a-.052,.563,.429),bronze);
        quad(p(a-.022,.49,.421),p(a+.022,.49,.421),p(a+.022,.517,.421),p(a-.022,.517,.421),brass);
      }
      const bail=(i,k)=>{
        const a=i*Math.PI/8;
        return p((.217+k*.02)*Math.cos(a),.505-(.113+k*.01)*Math.sin(a),.42+.017*Math.sin(a));
      };
      for(let i=0;i<8;i++) quad(bail(i,-1),bail(i,1),bail(i+1,1),bail(i+1,-1),bronze);
    }
    surface(0);
  });
  surface(93);
  ring(x,y+.66,z,.057,.64,.042,0x71563c,7);
  // Rounded crowns with leaves and a few last fruits below the canopy.
  const h=y+1.49+rnd()*.13,r=.566+rnd()*.13;
  citrusCrown(x,h,z,r,true);
  surface(0);
}

function lamp(x,z,y,trees) {
  trees.push([x,z,.4]);
  for(const [h,r,d,t] of [[-.13,.195,.26,.195],[.13,.172,.46,.11],[.59,.13,.093,.13],
    [.683,.087,2.02,.058],[2.70,.085,.11,.085],[2.81,.069,.23,.205],[3.04,.211,.052,.211],
    [3.58,.306,.059,.306],[3.64,.279,.207,.072],[3.85,.058,.117,.011]])
    ring(x,y+h,z,r,d,t,bronze,8);
  surface(2,lantern([x,y+3.336,z],.25));
  ring(x,y+3.09,z,.178,.493,.249,0xe7d8ac,6);
  surface(0);
  for(let i=0;i<6;i++) {
    const p=(a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
    const a=i*TAU/6;
    quad(p(a-.081,.19,3.086),p(a+.081,.19,3.086),p(a+.058,.265,3.59),p(a-.058,.265,3.59),bronze);
  }
  surface(18);
  for(const h of [.69,2.67]) ring(x,y+h,z,.094,.034,.094,brass,8);
  surface(0);
}

function border(u,v,terrain,rnd) {
  // The four narrow beds lie below the terrace coping.
  const [x,z]=toHill(u,v),base=terrain(x,z);
  box(x,base-.12,z,5.48,.174,1.27,0x64533b,house.angle);
  surface(16);
  for(const side of [-1,1]) {
    const [l,m]=toHill(u+side*2.73,v);
    box(l,base-.072,m,.086,.208,1.206,0xbfa988,house.angle);
    const [a,b]=toHill(u,v+side*.64);
    box(a,base-.072,b,5.54,.208,.086,0xc4b08c,house.angle);
  }
  // Low seams of box, then taller spires against the parapet and
  // loose drifts of white, rose and lilac over the front of the bed.
  surface(69);
  for(let i=0;i<23;i++) {
    const [a,b]=toHill(u+(i-11)*.227,v+.485);
    ring(a,base+.05,b,.18,.19+rnd()*.061,.144,tint(0x38502a,.86+rnd()*.24),6);
  }
  for(let j=0;j<58;j++) {
    const du=(rnd()-.5)*5.18,dv=rnd()*.79-.433;
    const [a,b]=toHill(u+du,v+dv),spire=dv<-.12;
    const h=base+.33+.19*rnd()+(spire?.31:0);
    const green=tint(spire?0x4c5e30:0x516a3a,.77+.39*rnd());
    flowerWind(71+j%6,base+.04);
    for(let k=0;k<7;k++) {
      const t=k*2.4+j,dx=.242*Math.cos(t),dz=.242*Math.sin(t);
      tri([a,base+.033,b],[a+dx,base+.24,b+dz],[a+dx*.64-dz*.44,base+.39,b+dz*.64+dx*.44],tint(green,.81+.055*k));
    }
    tri([a-.017,base+.04,b],[a+.017,base+.04,b],[a,h,b],green);
    flowerWind(92,base+.04);
    const colour=spire?0x9081a1:Math.cos(du*2+u)>.21?0xc98980:0xf0e1bc;
    for(let i=0;i<(spire?8:5);i++) {
      const t=i*2.4+j,r=spire?.072-i*.004:.099,dx=r*Math.cos(t),dz=r*Math.sin(t);
      const y=h-(spire?.031*i:0);
      tri([a,y,b],[a+dx-dz*.76,y+.079,b+dz+dx*.76],[a+dx+dz*.76,y+.049,b+dz-dx*.76],tint(colour,1.13-.041*i));
    }
  }
  surface(0);
}

function grassEdge() {
  const rim=(i,k,y)=>{
    const a=i*TAU/96,[x,z]=toHill((10.5+k)*Math.cos(a),-29.6+(7.5+k)*Math.sin(a));
    return [x,house.floor-.81+y,z];
  };
  for(let i=0;i<96;i++) {
    const j=i+.991;
    // Sunken edging, with a cut turf lip just above the carriage gravel.
    surface(16);
    quad(rim(i,.105,.033),rim(j,.105,.033),rim(j,-.055,.043),rim(i,-.055,.043),i%3?0xbba88a:0xc4b494);
    quad(rim(i,.105,.033),rim(i,.105,-.10),rim(j,.105,-.10),rim(j,.105,.033),0x978064);
    surface(0);
    quad(rim(i,-.055,.04),rim(j,-.055,.04),rim(j,-.33,-.012),rim(i,-.33,-.012),0x738245);
  }
}

export function lakeGarden(terrain,trees) {
  const rnd=randomStream(1887);
  for(const s of [-1,1]) {
    for(const [a,b] of [[4.64,12.15],[24.4,11.87],[12.48,12.15],[18.7,11.87]])
      citrus(s*a,b,house.floor-.12,trees,rnd);
    for(const a of [5.93,24.86]) citrus(s*a,-11.27,terrain(...toHill(s*a,-11.27)),trees,rnd);
    for(const a of [13.8,22]) border(s*a,16.97,terrain,rnd);
    seat(s*15.3,11.37,trees);
    climbingRose(s,terrain,rnd);
    shoreRushes(s,terrain,rnd);
  }
  // The oval on the old house terrace has its own small tea setting.
  const tableY=terrain(-134,106);
  surface(18);
  ring(-134,tableY,106,.28,.72,.055,0x374640,8);
  ring(-134,tableY+.72,106,.59,.051,.6,0xd6c9ae,12);
  trees.push([-134,106,.65,'fixture']);
  for(const sign of [-1,1]){
    const x=-134+sign*1.25,y=terrain(x,106);
    for(const dx of [-.19,.19]) for(const dz of [-.19,.19])
      box(x+dx,y+.21,106+dz,.042,.49,.042,0x435247);
    box(x,y+.45,106,.5,.05,.51,0x996842);
    for(const dz of [-.2,.2]) box(x+sign*.22,y+.66,106+dz,.03,.44,.04,0x435247);
    box(x+sign*.22,y+.82,106,.043,.115,.51,0x996842);
    trees.push([x,106,.32,'fixture']);
  }
  surface(0);
  grassEdge();
  shrubbery(terrain,trees);
  wingGardens(terrain,trees);
  for(const s of [-1,1]) lamp(...toHill(s*12.1,14.97),house.floor+.894,trees);
  for(const [x,z] of [[-73,20.5],[-48,103],[-79,106],[-102,113]])
    lamp(x,z,terrain(x,z),trees);
}

// Green cast-iron standards, curved arms and spaced oiled slats.
function seat(u,v,trees) {
  const p=(x,y,z)=>{const [a,b]=toHill(u+x,v+z);return [a,house.floor-.12+y,b]};
  const wood=0x946941;
  for(const x of [-.71,0,.71]) trees.push([...toHill(u+x,v),.53,'fixture']);
  surface(17);
  for(let i=0;i<6;i++) box(...p(0,.413+.004*(i-2)**2,i*.094-.225),2.27,.039,.083,tint(wood,1-.032*i),house.angle);
  for(let i=0;i<5;i++) box(...p(0,.529+i*.093,-.251-i*.022),2.27,.078,.041,tint(wood,.92+.03*i),house.angle);
  surface(18);
  for(const s of [-1,1]) {
    const x=s*.93;
    // Cast side frames cut as continuous curved strips.
    const rail=(path,w)=>{
      let last;
      for(let i=0;i<path.length;i++) {
        const [z,y]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)];
        const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
        const row=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([j,k])=>p(x+j*w,y+k*w*Math.cos(ang),z-k*w*Math.sin(ang)));
        if(last) for(let j=0;j<4;j++) quad(last[j],last[(j+1)%4],row[(j+1)%4],row[j],green);
        last=row;
      }
    };
    rail([[-.31,0],[-.16,.32],[-.27,.51],[-.38,.97]],.026);
    rail([[.29,0],[.16,.28],[.18,.4],[.26,.53],[.25,.61],[.18,.68],[-.28,.68]],.022);
    rail([[-.24,.39],[.23,.39]],.029);
    for(const k of [-1,1]) ring(...p(x,0,k*.298),.062,.036,.039,bronze,8);
    ring(...p(x,.94,-.38),.048,.072,.021,brass,8);
    // A cast scroll inside each arm, with small fixings through the slats.
    const curl=Array.from({length:12},(_,i)=>{
      const t=i*.58,r=.113-i*.008;
      return [.042+Math.sin(t)*r,.559+Math.cos(t)*r];
    });
    rail(curl,.012);
    for(let i=0;i<5;i++) {
      const h=.567+i*.093,z=-.228-i*.022;
      quad(p(x-.011,h-.011,z),p(x+.011,h-.011,z),p(x+.011,h+.011,z),p(x-.011,h+.011,z),brass);
    }
    for(let i=0;i<6;i++) {
      const h=.454+.004*(i-2)**2,z=i*.094-.225;
      quad(p(x-.011,h,z-.011),p(x+.011,h,z-.011),p(x+.011,h,z+.011),p(x-.011,h,z+.011),bronze);
    }
  }
  surface(0);
  if(u>0) {
    gardenSurface(24,'reading');
    // A folded gazette held down by a leather-bound volume.
    box(...p(.61,.46,.01),.48,.012,.336,0xe2d7bd,house.angle+.064);
    // The folded sheet follows the skew of its masthead and columns.
    const sheet=(x,z)=>p(.61+x*Math.cos(.064)-z*Math.sin(.064),.474,.01+x*Math.sin(.064)+z*Math.cos(.064));
    for(const x of [-.215,-.107]) for(let j=0;j<18;j++) {
      const z=j*.012-.127,w=j%6===5?.068:.093;
      quad(sheet(x,z),sheet(x+w,z),sheet(x+w,z+.004),sheet(x,z+.004),j%6?0x847763:0x5b4d40);
    }
    box(...p(.47,.473,.13),.154,.002,.026,0x544735,house.angle);
    for(const [h,t,c] of [[.476,.009,0x4e2d23],[.485,.049,0xcfb684],[.534,.009,0x663626]])
      box(...p(.718,h,.05),.173,t,.231,c,house.angle-.14);
    surface(0);
  }
}

// Train roses up the outside piers on the carriage front. The bare
// canes remain after the leaves and blossom have gone.
function climbingRose(s,terrain,rnd) {
  const p=(x,y,z=0)=>{
    const [a,b]=toHill(s*x,-10.663-z);
    return [a,house.floor+y,b];
  };
  const base=terrain(...toHill(s*5.39,-10.73))-house.floor;
  surface(16);
  box(...p(5.44,base,.08),.42,.13,.52,0x594630,house.angle);
  // A painted fan trellis is tied back to the outer pier. The rails
  // remain visible between last year's bare canes in winter.
  surface(17);
  for(const a of [-.34,0,.34]) {
    quad(p(5.13+a*.28,base,-.042),p(5.17+a*.28,base,-.042),
         p(5.17+a,3.86,-.042),p(5.13+a,3.86,-.042),green);
  }
  for(let i=0;i<9;i++) {
    const h=.14+i*.442,w=.21+i*.023;
    quad(p(5.15-w,h,-.03),p(5.15+w,h,-.03),p(5.15+w,h+.027,-.03),p(5.15-w,h+.027,-.03),green);
    if(i%3===0) box(...p(5.15,h,-.17),.055,.035,.31,bronze,house.angle);
  }
  for(let j=0;j<4;j++) {
    let prev=p(5.46,base);
    const span=[1.72,.71,-.31,-.98][j];
    for(let i=1;i<=23;i++) {
      const t=i/23,x=5.46-.42*Math.min(1,t*5)+span*t**3+.078*Math.sin(i*1.19+4*j);
      const y=base+(5.5-.15*j)*Math.sin(t*1.41);
      const next=p(x,y,.03);
      surface(39);
      const offset=([a,b,c])=>[a+.021,b,c-.007];
      quad(prev,offset(prev),offset(next),next,0x5c4d32);
      prev=next;
      if(i<3 || rnd()<.16) continue;
      surface(71+i%6);
      for(let k=0;k<7;k++) {
        const a=k*2.4+i,dx=.16*Math.cos(a),dy=.25*Math.sin(a)-.066;
        quad(p(x,y,.035),p(x+dx*.6-dy*.29,y+dy*.6+dx*.3,.128),
            p(x+dx,y+dy,.111),p(x+dx*.6+dy*.28,y+dy*.6-dx*.35,.087),tint(0x3f582e,.75+.6*rnd()));
      }
      if(rnd()<.64) continue;
      surface(33,1+(i+3*j)%12);
      const c=rnd()<.24?0xd29e8f:0xf0dfbc;
      for(let k=0;k<6;k++) {
        const a=k*TAU/6;
        const petal=t=>p(x+.079*Math.cos(t),y+.08*Math.sin(t),.168);
        tri(p(x,y,.15),petal(a),petal(a+.96),tint(c,.88+.034*k));
        const inner=t=>p(x+.048*Math.cos(t),y+.048*Math.sin(t),.186);
        tri(p(x,y,.171),inner(a+.41),inner(a+1.56),tint(c,.80+.044*k));
        if(k%2===0) tri(p(x,y,.182),p(x+.015*Math.cos(a),y+.015*Math.sin(a),.195),
          p(x+.015*Math.cos(a+2.1),y+.015*Math.sin(a+2.1),.195),0xc29950);
      }
    }
  }
}

// A low oval of summer bedding within the carriage turn. The outer beds
// run into grass in scallops, and follow the slope away from the house.
function plantingBed(u,v,a,b,angle,formal,terrain,rnd) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const point=(t,r)=>{
    const k=formal?1:1+.095*Math.sin(3*t+u)+.074*Math.sin(5*t+v);
    const i=r*k*a*Math.cos(t),j=r*k*b*Math.sin(t);
    const [x,z]=toHill(u+c*i-s*j,v+s*i+c*j);
    return [x,terrain(x,z),z];
  };
  const lift=([x,y,z],h)=>[x,y+h,z];
  const n=formal?72:32;
  const centre=lift(point(0,0),.117);
  surface(36);
  for(let i=0;i<n;i++) {
    const t=TAU*i/n,q=TAU*(i+1)/n;
    const l=point(t,1),r=point(q,1);
    const m=lift(point(t,.55),.095),p=lift(point(q,.55),.095);
    tri(centre,m,p,0x594835);
    quad(m,lift(l,.037),lift(r,.037),p,0x61513b);
    quad(lift(l,-.112),lift(l,.037),lift(r,.037),lift(r,-.112),0x493c2a);
  }
  if(formal) {
    // Box clipped with a slight batter, with an unplanted strip for the hoe.
    surface(69);
    const hedge=(t,r,h)=>lift(point(t,r),h+.014*Math.sin(t*17));
    for(let i=0;i<n;i++) {
      const t=TAU*i/n,q=TAU*(i+1)/n;
      const edge=(r,y,k,h,col)=>quad(hedge(t,r,y),hedge(t,k,h),hedge(q,k,h),hedge(q,r,y),tint(col,.91+.14*rnd()));
      boxSprig(...hedge(t,.917,.213),.83);
      edge(.965,.025,.949,.202,0x324930);
      edge(.949,.202,.879,.224,0x5a743c);
      edge(.879,.224,.855,.035,0x344c2e);
    }
  }
  // Trailing foliage breaks the line where the swept turf meets the beds.
  const fringe=Math.ceil((a+b)*7);
  for(let i=0;i<fringe;i++) {
    const t=TAU*(i+rnd())/fringe;
    const [x,y,z]=point(t,formal?.784:.9+.081*rnd());
    const size=formal?.217:.139+.211*rnd();
    const colour=formal?0x75824e:0x486236;
    treeWind('fern',y,size,()=>{
      for(let j=0;j<3;j++) {
        spray(x,y+.051+size*.38,z,size*2,size*1.4,tint(colour,.91+.27*rnd()),t+j*2.094,.81,0,71+i%5);
      }
    });
  }
  // Overlapping sprays at the foot of woody stems, with flattened heads
  // of pale florets. The older heads are already turning green at the rim.
  const count=formal?116:Math.ceil(a*b*2.25);
  for(let j=0;j<count;j++) {
    const t=j*2.39996+u,r=Math.sqrt((j+.5)/count)*(formal?.794:.95);
    const [x,y,z]=point(t,r);
    if(!formal && j%2===0) bush(x,y,z,.48+.53*(1-r));
    const size=formal?.57-.25*r+.08*rnd():Math.min(b,1.6)*(.86-.48*r+.47*rnd());
    const evergreen=!formal && j%4===0;
    const hue=evergreen?0x314e3a:formal&&r>.63?0x86936c:0x506934;
    const leaf=evergreen?69:71+j%6;
    const shade=tint(hue,.86+.26*rnd());
    const root=[x,y+.03,z];
    treeWind(evergreen?'yew':'elder',y,size,()=>{
      for(let k=0;k<3;k++) {
        const phase=t+2.095*k,dx=Math.cos(phase),dz=Math.sin(phase);
        const tip=[x+dx*.33*size,y+.082+size*(.62+.35*rnd()),z+dz*.33*size];
        const step=(d,h)=>[x+(dx*.22-dz*d)*size,y+.076+size*h,z+(dz*.22+dx*d)*size];
        surface(formal?leaf:39);
        tri(root,step(-.043,.39),tip,formal?shade:0x675541);
        surface(leaf);
        tri(root,step(-.42,.49),step(.42,.49),tint(shade,.72));
        tri(step(-.42,.49),tip,step(.42,.49),shade);
        const spread=size*(formal?1.1:1.43);
        spray(...step(0,.52),spread,size*1.04,tint(shade,1.14),phase+.92,-.23,evergreen?1:0,leaf);
        spray(...step(0,.66),spread,spread,shade,phase,1.13,evergreen?1:0,leaf);
        if(evergreen || k>0 || (!formal && j%3===1)) continue;
        const col=formal&&r>.4&&r<.6?0xa398b5:j%5===0?0xc3c59c:0xf1e7ce;
        const w=formal?.108:.153;
        // Keep the five-point flower head at a distance. The remaining
        // florets share the nearby exterior budget and seasonal material.
        const shades=Array.from({length:9},()=>tint(col,.86+.22*rnd()));
        const floretRing=start=>{
          flowerWind(92,y);
          for(let f=start;f<9;f+=2) {
            const a=t+f*2.4,d=Math.sqrt(f/9),l=Math.cos(a)*w,m=Math.sin(a)*w;
            const [i,h,o]=tip,X=i+l*d,Z=o+m*d,Y=h+w*(.46-.54*d*d);
            const floret=(b,c,e)=>[X+l*b-m*c,Y+w*e,Z+m*b+l*c];
            quad(floret(-.38,0,.03),floret(0,-.37,.16),floret(.46,0,-.2),floret(0,.37,.13),shades[f]);
          }
          surface(0);
        };
        floretRing(0);
        register(tip,.36,()=>floretRing(1));
      }
    });
  }
  surface(0);
}

// Grass and umbels in interrupted colonies on the outer lawn. The heads
// sit on arched stems, with each shoot bending as a unit in the wind.
function roughGrass(u,v,r,terrain,rnd) {
  const [x,z]=toHill(u,v),y=terrain(x,z);
  sward(x,y,z,r);
  grassWind(3,y);
  for(let i=0;i<9;i++) {
    const t=i*2.4+u,dx=Math.cos(t)*r,dz=Math.sin(t)*r;
    tri([x+dz*.14,y-.04,z-dx*.14],[x-dz*.14,y-.04,z+dx*.14],
      [x+dx,y+r*(.7+rnd()),z+dz],tint(0x7c894d,.71+.41*rnd()));
  }
  if(rnd()>.46) return;
  const a=x+.55*r*Math.cos(v),b=z+.55*r*Math.sin(v),top=y+r*(1.64+.77*rnd());
  flowerWind(72,y);
  tri([x-.018,y-.025,z],[x+.018,y-.025,z],[a,top,b],0x5a6b34);
  tri([x,y-.025,z-.018],[x,y-.025,z+.018],[a,top,b],0x5a6b34);
  flowerWind(92,y);
  for(let i=0;i<5;i++) {
    const t=i*2.4,dx=Math.cos(t)*.071,dz=Math.sin(t)*.071;
    tri([a,top,b],[a+dx-dz*.72,top+.027,b+dz+dx*.72],
      [a+dx+dz*.72,top+.019,b+dz-dx*.72],i%2?0xd3c69d:0xf2e4c3);
  }
}

function shrubbery(terrain,trees) {
  const rnd=randomStream(19741);
  plantingBed(0,-29.6,5.72,3.46,0,true,terrain,rnd);
  for(const s of [-1,1]) {
    for(const [u,v,a,b,t] of [
      [17.7,-11.71,5.76,.83,0],[19.87,-25,2.32,1.46,-.82],
      [24,-28,3.66,1.84,-.43],[27.33,-4,5.28,1.24,1.57],
      [27.25,4.12,3.83,1.15,1.52],[15.76,22.18,6.86,1.17,.028],
      [10.28,23.26,3.6,1.29,-.23],[24.13,22.67,2.98,1.4,.47]
    ]) plantingBed(s*u,v,a,b,s*t,false,terrain,rnd);
  }
  // A change of scale from the clipped beds to the longer grass under
  // the trees. Tuck the two returns behind the shrubs on the wings.
  for(const [u,v,a,b,t] of [[-26,27,5.3,2.3,-.94],[-23,33,4.56,1.68,.39],
    [23,38,5.43,2.25,.71],[20,35,3.86,1.43,.17],[-24,-39,6.2,2.2,.64],
    [23,-37,5.7,2.26,-.85]]) plantingBed(u,v,a,b,t,false,terrain,rnd);
  for(const [u,v,h,kind] of [
    [-19,-42,6,'cherry'],[18,-38,5.8,'hawthorn'],[-28,-17,7,'pear'],
    [-24,28,5.1,'hawthorn'],[22,38,6.7,'cherry'],[31,31,8,'maple'],
    [-40,61,12,'hornbeam'],[-37,67,15,'beech'],[-37,60,5.1,'hazel'],
    [15,68,9,'hornbeam'],[21,62,12,'lime'],[13,65,4.7,'hawthorn'],
    [-55,106,11,'alder'],[-57.5,110,7.3,'alder'],[26,113,8.4,'maple'],
    [-51,134,9,'willow'],[-54,136,8,'alder'],[-31,126,8.7,'willow']
  ]) {
    const [x,z]=toHill(u,v),y=terrain(x,z);
    if(clearParkTree(x,z)){
      estateTree(x,y,z,h,h*.019,kind,v<50);
      const crown=kind==='lime'?h*.32:kind==='alder'?h*.25:undefined;
      trees.push([x,z,.23+h*.019,undefined,crown]);
    }
    for(let i=0;i<18;i++) {
      const t=i*2.4+u,d=.45+2.8*rnd();
      roughGrass(u+d*Math.cos(t),v+d*Math.sin(t),.15+.13*rnd(),terrain,rnd);
    }
  }
  for(const [u,v,r] of [[-11,25,2.25],[-21,35,3.4],[-24,55,2.8],
    [-31,63,4.4],[14,24,2.9],[18,34,3.3],[25,43,2.6],[14,64,3.5]]) {
    for(let i=0;i<6;i++) {
      const a=u+r*(rnd()*2-1),b=v+r*(rnd()*2-1);
      for(let j=0;j<9;j++) roughGrass(a+rnd()-.5,b+rnd()-.5,.137+.148*rnd(),terrain,rnd);
    }
  }
  surface(0);
}

function shoreRushes(s,terrain,rnd) {
  // Small broken patches either side of the view to the island.
  for(let i=0;i<6;i++) {
    const u=s*(16+i*1.42+rnd());
    let lo=105,hi=200;
    for(let k=0;k<10;k++) {
      const v=(lo+hi)/2;
      if(terrain(...toHill(u,v))>.18) lo=v; else hi=v;
    }
    for(let j=0;j<8;j++) {
      const [x,z]=toHill(u+rnd()*1.7,lo+rnd()*2.5-1),y=terrain(x,z);
      if(y<-.27 || y>.64) continue;
      reedWind(3,y);
      for(let k=0;k<6;k++) {
        const a=TAU*rnd(),dx=Math.sin(a),dz=Math.cos(a);
        tri([x-.036*dz,y-.22,z+.036*dx],[x+.036*dz,y-.22,z-.036*dx],
          [x+.36*dx,y+.51+rnd()*.63,z+.36*dz],tint(0x768246,.72+rnd()*.47));
      }
    }
  }
  surface(0);
}

// The sunny side of the house has a marble-topped guéridon on a
// limestone pad. Its foot, not the overhanging rim, is set in the path.
function wingGardens(terrain,trees) {
  const rnd=randomStream(188214),u=29.25,v=8.48;
  const [x,z]=toHill(u,v),y=terrain(x,z)+.094;
  surface(16);
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++) {
    const [a,b]=toHill(u+.60*i,v+.69*j);
    const pale=tint(0xc6b89b,.91+.09*rnd());
    // The joints are bedded in dark mortar. Slightly bevel the arrises,
    // leaving fine irregular shadows around each limestone flag.
    const corner=(k,h,d)=>[a+Math.cos(house.angle)*k-Math.sin(house.angle)*d,
      y+h,b+Math.sin(house.angle)*k+Math.cos(house.angle)*d];
    const corners=(w,h,d)=>[corner(-w,h,-d),corner(w,h,-d),corner(w,h,d),corner(-w,h,d)];
    const top=corners(.29,0,.336),base=corners(.298,-.008,.343);
    quad(...top,pale);
    for(let k=0;k<4;k++){
      const l=(k+1)%4;
      quad(top[k],top[l],base[l],base[k],tint(pale,.77+.06*k));
    }
  }
  box(x,y-.16,z,2.997,.151,3.446,0x706756,house.angle);
  surface(0);
  for(const [h,r,dh,rt] of [[0,.35,.055,.33],[.055,.19,.08,.09],
     [.135,.052,.414,.044],[.549,.082,.074,.052],[.623,.056,.076,.33]])
    ring(x,y+h,z,r,dh,rt,0x364c42,10);
  // Grasses confined to two outer joints, clear of the serving path.
  register([x,y,z],2.6,()=>{
    const grass=randomStream(5879);
    surface(3);
    for(let i=0;i<36;i++) {
      const [a,b]=toHill(u-1.19+.6*(i%2)+.065*grass(),v-1.706+grass()*.031);
      const h=.025+.044*grass();
      tri([a-.013,y-.003,b],[a+.013,y-.003,b],[a+.042*grass(),y+h,b-.03],0x43522c,0x718247,0x8d934a);
    }
  });
  // A beaded iron collar and three scrolled brackets under the marble.
  for(const h of [.123,.533,.647])ring(x,y+h,z,h===.647?.178:.072,.018,h===.647?.215:.072,bronze,12,1,false);
  for(let i=0;i<3;i++) {
    const a=house.angle+i*TAU/3;
    const tip=(r,h,d)=>[x+r*Math.cos(a)-d*Math.sin(a),y+h,z+r*Math.sin(a)+d*Math.cos(a)];
    let prev;
    for(const [r,h] of [[.047,.295],[.106,.373],[.171,.511],[.235,.582],[.316,.583],[.369,.641],[.367,.699]]){
      const row=[tip(r-.015,h,-.012),tip(r+.015,h,-.012),tip(r+.015,h,.012),tip(r-.015,h,.012)];
      if(prev)for(let k=0;k<4;k++)quad(prev[k],prev[(k+1)%4],row[(k+1)%4],row[k],k===2?0x496154:0x293c34);
      prev=row;
    }
  }
  surface(16);
  ring(x,y+.699,z,.55,.039,.567,0xc7bda6,20);
  ring(x,y+.738,z,.567,.013,.56,0xece2cf,20);
  // Fine wandering calcite veins on a single slab, visible up close.
  register([x,y+.73,z],.62,()=>{
    const rand=randomStream(1339);
    surface(16);
    for(const d of [-.37,-.29,.062,.091,.31]){
      const span=Math.sqrt(.51*.51-d*d);
      let last;
      for(let i=0;i<=17;i++){
        const t=span*(i/8.5-1),m=d+.026*Math.sin(23*t+d*29)+.026*(rand()-.5);
        const point=v=>[x+.8*t-.6*v,y+.752,z+.6*t+.8*v];
        const row=[point(m),point(m+.001+rand()*.006)];
        if(last)quad(last[0],last[1],row[1],row[0],tint(0xb9b4a5,.96+.12*rand()));
        last=row;
      }
    }
    surface(0);
  });
  trees.push([x,z,.76,'fixture']);
  for(const side of [-1,1]) {
    const a=29.25+side*1.54,b=5.79;
    citrus(a,b,terrain(...toHill(a,b)),trees,rnd);
  }
  // Layer a screen behind the table where the nursery hedge turns.
  // In the shade at the other end, carry the understorey up to the seat.
  for(const [a,b,h,kind] of [[30,2,3,'hawthorn'],[31.6,2.8,2.5,'dogwood'],
      [29.2,.25,2.4,'hazel'],[-32,6.2,6.6,'hornbeam'],[-34.3,8.4,2.1,'elder'],
      [-29.7,7.7,1.8,'hazel'],[-34.8,10,1.7,'dogwood']]) {
    const [X,Z]=toHill(a,b),Y=terrain(X,Z);
    // Short sprays on coppiced stems preserve a broken winter silhouette.
    // Large sheets of foliage are particularly conspicuous at table height.
    if(h>4) estateTree(X,Y,Z,h,h*.021,kind);
    else gardenStool(X,Y,Z,h,kind);
    if(h>4) trees.push([X,Z,h*.021+.37]);
  }
  for(let i=0;i<13;i++) {
    const k=i*.237+.13;
    const [a,b]=toHill(-31.4+2.6*Math.cos(k),10.3-1.91*Math.sin(k));
    const Y=terrain(a,b);
    bush(a,Y,b,.46);
    if(i%4===0) fern(a,Y,b,rnd);
    else register([a,Y,b],1.2,()=>fern(a,Y,b,randomStream(188410+i)));
  }
  surface(0);
}

// Older wood forks below the leaves, with new shoots overhanging the
// outer stools. Keep the open spaces between forked stems.
function gardenStool(x,y,z,h,kind) {
  const rand=randomStream(Math.round(199*x+57*z)),wood=kind==='dogwood'?0x814e39:0x574530;
  const green=kind==='hazel'?0x61763a:kind==='elder'?0x466432:0x485e36;
  bush(x,y,z,.43*h);
  // Break the nearest outline with paired leaflets along the outer shoots.
  register([x,y+.55*h,z],1.25*h,()=>{
    const leaf=randomStream(Math.floor(123*z-73*x));
    gardenSurface(3,'boughs');
    for(let i=0;i<11;i++) {
      const a=i*2.4,c=Math.cos(a),s=Math.sin(a),r=h*(.29+.12*leaf());
      const at=(t,d,k)=>[x+c*r*t+s*d,y+h*(.33+.31*t)+k,z+s*r*t-c*d];
      const mid=at(.75,0,.02);
      tri(at(.15,-.009,0),at(.15,.009,0),mid,wood);
      tri(at(.75,-.009,.02),at(.75,.009,.02),at(1.18,0,-.035),wood);
      for(let j=0;j<9;j++){
        const side=j%2?1:-1,t=.64+.052*j,w=.062+.063*leaf();
        const p=at(t,0,.02-.11*(t-.75)),m=at(t+.062,side*w*.5,.026),q=at(t+.123,side*w,-.017);
        for(const k of [-.024,.024])
          quad(p,at(t+.065+k,side*w*.57-k,-.002),q,m,tint(green,.78+leaf()*.47));
      }
    }
  });
  treeWind(kind,y,h,()=>{
    for(let i=0;i<8;i++) {
      const a=i*2.4+rand()*.45,c=Math.cos(a),s=Math.sin(a),reach=h*(.22+.21*rand());
      const at=(r,v,d)=>[x+c*r-s*d,y+v,z+s*r+c*d];
      const top=h*(.63+.36*rand()),leaf=71+i%6;
      surface(39);
      const twig=(p,q,r)=>{
        const edge=(a,w)=>[a[0]-s*w,a[1],a[2]+c*w];
        quad(edge(p,-r),edge(p,r),edge(q,r*.47),edge(q,-r*.47),wood);
        tri([p[0]+r*c,p[1],p[2]+r*s],[p[0]-r*c,p[1],p[2]-r*s],q,wood);
      };
      const heel=at(.08,-.077,0),joint=at(.43*reach,top*.38,0),tip=at(reach,top,0);
      twig(heel,joint,.023); twig(joint,tip,.014);
      for(const side of [-1,1]){
        const end=at(reach*.93,top*.69,side*.28);
        surface(39);twig(joint,end,.011);
        spray(...end,.31*h,.29*h,tint(green,.84+.16*rand()),a+.87*side,side*.57,3,leaf);
      }
      for(const v of [-1,1])spray(...tip,.29*h,.24*h,tint(green,1+.17*rand()),a+v*.92,.42*v,3,leaf);
    }
  });
}
