import {lakeHalfWidth} from './parkSurface.js';
import {benchBays} from './parkSeats.js';
import {pondMargin} from './ponds.js';
import {parkAmenityBlocked} from './parkAmenities.js';
import {grassPaths} from './parkWalks.js';
import {lawnEdge,parkOpening} from './parkPlanting.js';
import {parkRoads} from './parkroads.js';
import {sward,flowers,bush} from './botany.js';
// Hay meadows on plate II and the ragged waterline of XVII. Everything
// belongs to the existing terrain cells and uses their distance thinning.
import {grassWind,flowerWind,reedWind,sedgeWind} from './herbs.js';
import {lake,shore} from './estate.js';
import {hayParcels,park} from './landPlan.js';
import {seePier} from './seeWalk.js';
import {fromHill,roads,villageLots} from './grounds.js';
import {outCentres} from './outfarmPlan.js';
import {bank} from './waterways.js';
import {tri,quad,surface,tint,randomStream,TAU} from './mesh.js';

const {sin,cos}=Math;

export function inside(poly,x,z) {
  let yes=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++) {
    const [a,b]=poly[i],[c,d]=poly[j];
    if((z<b)!==(z<d) && x<a+(c-a)*(z-b)/(d-b)) yes=!yes;
  }
  return yes;
}

// Include the apron and the swept ground behind each seat. A coarse
// bound avoids searching seat pockets for the outlying woods and fields.
const pockets=benchBays.map(p=>{
  const x=p.map(v=>v[0]),z=p.map(v=>v[1]);
  return [Math.min(...x)-.46,Math.max(...x)+.46,Math.min(...z)-.46,Math.max(...z)+.46];
});
export function sweptGarden(x,z){
  // Keep the two flares and the gravel approaches free of hay and stubble.
  if(z>90 && z<180 && Math.abs(x)<144)return true;
  if(z>=179 && z<=317 && Math.abs(x)<lawnEdge(z))return true;
  if(z>=180 && z<=259 && Math.abs(x)>=135 && Math.abs(x)<=(z<229?145:162))return true;
  if(z<100 || z>316 || x< -130 || x>110)return false;
  if(z>301 && (x/5.26)**2+((z-308)/4.35)**2<1)return true;
  if(z>311 && Math.abs(x)<3.6)return true;
  for(const [l,r,t,b] of pockets)
    if(x>=l && x<=r && z>=t && z<=b)return true;
  return false;
}

// The cut strip narrows with the walk, then gradually gives way to the
// rougher banks of the shore. Keep the last few metres swept to the pier.
export function cutEdge(z){
  return lakeHalfWidth(z)+1.92-.46*Math.min(1,Math.max(0,(z-191)/85));
}

// Look up only the tracks near a colony, including their full gravel width.
export function pathIndex() {
  const rows=new Map(),empty=[];
  for(const [line,width] of roads) for(let k=1;k<line.length;k++) {
    const [x,z]=line[k-1],[a,b]=line[k],r=width/2+.5;
    const seg={x,z,dx:a-x,dz:b-z,len:(a-x)**2+(b-z)**2||1,
      left:Math.min(x,a)-r,right:Math.max(x,a)+r,r2:r*r};
    for(let i=Math.floor((Math.min(z,b)-r)/32);i<=Math.floor((Math.max(z,b)+r)/32);i++) {
      if(!rows.has(i)) rows.set(i,[]);
      rows.get(i).push(seg);
    }
  }
  return (x,z)=>{
    if(sweptGarden(x,z) || (z>=102 && z<=312 && Math.abs(x)<cutEdge(z)))return true;
    for(const s of rows.get(Math.floor(z/32))||empty) {
      if(x<s.left || x>s.right) continue;
      const a=x-s.x,b=z-s.z,t=Math.max(0,Math.min(1,(a*s.dx+b*s.dz)/s.len));
      if((a-t*s.dx)**2+(b-t*s.dz)**2<s.r2) return true;
    }
    return false;
  };
}

function tuft(x,y,z,h,rng) {
  const a=rng()*TAU,c=tint(0x758736,.76+.43*rng());
  sward(x,y,z,h);
  grassWind(71+Math.floor(rng()*4),y);
  for(let j=0;j<5;j++) {
    const u=cos(a+j*2.4),v=sin(a+j*2.4),r=(.14+.66*rng())*h;
    const b=x+.26*u*r,d=z+.26*v*r,w=.0065+.011*rng();
    const left=[b-v*w,y-.084,d+u*w],right=[b+v*w,y-.084,d-u*w];
    const tip=[x+u*r+.19*h,y+h*(.48+.64*rng()),z+v*r+.043*h];
    const foot=tint(c,.64+.063*j);
    if(j===0) {
      const bend=s=>[x+.53*u*r+.022*h-s*v*w*.7,y+h*.68,z+.53*v*r+s*u*w*.7];
      const p=bend(-1),q=bend(1);
      tri(left,right,p,foot,foot,c);tri(p,q,left,c,c,foot);
      tri(p,q,tip,c,c,tint(c,1.42));
    } else tri(left,right,tip,foot,foot,tint(c,1.49));
  }
  if(rng()>.23) return;
  // Ripening spikelets along a slender, leaning stem.
  const head=[x+h*(.18+.12*cos(a)),y+h*1.19,z+h*.12*sin(a)];
  tri([x-.008,y-.08,z-.009],[x+.008,y-.08,z+.009],head,0x7b803d,0x7b803d,0xc6ab61);
  const seed=(t,r,b)=>[head[0]+cos(t)*r+b*.41,head[1]+b,head[2]+sin(t)*r];
  const spikes=cos(a)>0?3:2;
  for(let i=0;i<spikes;i++) {
    const t=a+i*2.4,h=.094*i/spikes;
    tri(seed(t,0,h),seed(t,.048-.011*i,h+.045),seed(t,0,h+.082),
      0xa8904a,0xe1c478,0xd1b165);
  }
}

function bloom(x,y,z,kind,rng) {
  flowers(x,y,z,.66+.36*Math.abs(sin(x+z)),kind);
  const clover=kind<2,a=TAU*rng(),h=(clover?.19:.41)+rng()*(clover?.14:.21);
  const p=(t,r,v)=>[x+cos(t)*r,y+v,z+sin(t)*r];
  const tip=p(a,.065,h);
  flowerWind(73,y);
  tri(p(a,-.013,-.055),p(a,.013,-.055),tip,0x537434);
  tri(p(a-1.57,.011,-.055),p(a+1.57,.011,-.055),tip,0x70813a);
  // Three broad leaflets, each folded along the midrib.
  if(clover) {
    const foot=p(a,.028,h*.48);
    for(let j=0;j<3;j++) {
      const t=a+j*TAU/3;
      const leaf=(s,r,v)=>[foot[0]+cos(t+s)*r,foot[1]+v,foot[2]+sin(t+s)*r];
      for(const s of [-1,1]) tri(foot,leaf(.51*s,.069,.042),leaf(0,.097,.03),
        s<0?0x41692e:0x558137,0x7b9d49,0x669640);
    }
  }
  // Flower heads emerge after the grass and die back before the stems.
  flowerWind(78+kind%2,y);
  const col=[0xc75477,0xf3e6cf,0x9075c5,0xffcf42,0xfff9e3][kind];
  const petal=(t,r,v)=>[tip[0]+cos(t)*r,tip[1]+v+.3*sin(t-a)*r,tip[2]+sin(t)*r];
  if(clover) {
    const top=petal(0,0,.055);
    for(let j=0;j<5;j++) {
      const t=a+j*TAU/5,b=petal(t,.032,.026),c=petal(t+TAU/5,.032,.026);
      tri(tip,b,c,tint(col,.55),col,col);
      tri(top,b,c,tint(col,1.25),col,col);
      tri(b,c,petal(t+.64,.023,.053+.009*sin(5*t+a)),col,col,tint(col,1.4));
    }
  } else {
    // Harebells nod. Buttercups cup their petals round the centre and
    // oxeye daisies carry flatter, longer white rays.
    const count=kind===4?9:5;
    for(let j=0;j<count;j++) {
      const t=a+j*TAU/count,w=kind===4?.26:.58;
      const r=(kind===4?.061:kind===3?.045:.029)+.005*sin(3*t);
      const lift=(kind===4?.007:kind===3?.024:-.056)+.006*cos(t);
      const u=petal(t-w,r,lift),v=petal(t+w,r,lift);
      const centre=kind===2?0x573e94:0xd89215;
      tri(tip,u,v,centre,tint(col,.94),col);
      tri(u,v,petal(t,r+.009,lift+.007),tint(col,.94),col,tint(col,1.18));
    }
  }
}

function hayMeadows(ground,onPath) {
  function colony(x,z,r,n,kind,rng) {
    const h=.26+.32*rng(),angle=TAU*rng();
    for(let j=0;j<n;j++) {
      const t=TAU*rng(),d=r*Math.sqrt(rng()),u=d*cos(t),v=.54*d*sin(t);
      const a=x+u*cos(angle)-v*sin(angle),b=z+v*cos(angle)+u*sin(angle);
      if(parkAmenityBlocked(a,b,true) || onPath(a,b) || pondMargin(a,b)<1 || bank(a,b)<1.4) continue;
      const y=ground(a,b);
      if(j%6===0) bloom(a,y,b,kind,rng);
      else tuft(a,y,b,h*(1.2-.54*d/r),rng);
    }
  }
  for(const [i,poly] of hayParcels.entries()) {
    const rng=randomStream(19375+i),xx=poly.map(p=>p[0]),zz=poly.map(p=>p[1]);
    const x0=Math.min(...xx),z0=Math.min(...zz),w=Math.max(...xx)-x0,d=Math.max(...zz)-z0;
    for(let j=0;j<56;j++) {
      const x=x0+w*rng(),z=z0+d*rng();
      if(!inside(poly,x,z) || inside(park,x,z) ||
         outCentres.some(([u,v])=>Math.abs(x-u)<64 && Math.abs(z-v)<85) ||
         villageLots.some(([u,v,a,b])=>Math.abs(x-u)<a/2+9 && Math.abs(z-v)<b/2+9)) continue;
      colony(x,z,1.35+2.7*rng(),24,j%5,rng);
    }
  }
  // Uncut strips just above the haycocks and rake, then the rougher
  // pasture along the deer walk. Leave an open lane down to the brook.
  const rng=randomStream(47913);
  for(const [x,z,r,kind] of [
    [-612,-751,1.4,0],[-614.1,-752,1.5,1],[-613,-749,1.8,3],[-615.5,-751,2.1,4],
    [-615,-747.4,1.8,2],[-610.1,-748,2.6,4],[-618,-750,2.8,0],[-621,-752,2.4,3],
    [-623,-747,1.7,4],[-620,-742,1.3,1],[-615,-739,2.1,3],[-624,-740,2.4,2],
    [-612.3,-752.2,2.2,3],[-613.6,-748,2.7,1],[-609,-752,2.4,4],
    [278,176,2.6,1],[278,180,2.7,4],[274,183,2.2,3],[272,179,2.9,0],[265,185,3,2]
  ]) colony(x,z,r,76,kind,rng);
  // Hay left standing between the shorter verges. Keep the centre of
  // the pony ground mown. A separate stream preserves the old colonies.
  const hay=randomStream(187511);
  for(const [x,z] of [[-24,-361],[2,-369],[19,-366],[53,-352],[73,-370],
    [199,803],[224,786],[236,764],[252,787],[268,753]])
    colony(x,z,4.7,23,Math.floor(hay()*5),hay);
}

// Persistent straw carries last year's panicles through the frost.
// Sedge leaves arch out from low tussocks on the higher, damp ground.
function waterside(x,y,z,reed,rng) {
  const a=rng()*TAU,h=reed?1.36+.84*rng():.39+.41*rng();
  const p=(t,r,w,v)=>[x+cos(t)*r-sin(t)*w,y+v,z+sin(t)*r+cos(t)*w];
  if(reed) {
    reedWind(3,y);
    const lean=.08+.23*rng(),r=lean*h;
    quad(p(a,0,-.013,-.14),p(a,0,.013,-.14),p(a,r,.009,h),p(a,r,-.009,h),0xa79854);
    quad(p(a,-.012,0,-.14),p(a,.012,0,-.14),p(a,r+.009,0,h),p(a,r-.009,0,h),0x8f8543);
    if(rng()<.59) {
      const plumes=(f,w)=>p(a,r+.17*f*f,w,h+.31*f-.068*f*f*f);
      for(let k=0;k<3;k++) {
        const f=k*.23;
        tri(plumes(f,0),plumes(f+.41,(k%2?1:-1)*(.072-.007*k)),plumes(f+.52,0),
          0x80532f,0xc4a473,0xdbc091);
      }
    }
    reedWind(71,y);
    for(let i=0;i<5;i++) {
      const f=.11+i*.136,t=a+i*2.4;
      const base=p(a,r*f,0,h*f-.14*(1-f));
      const leaf=(d,w,v)=>[base[0]+cos(t)*d-sin(t)*w,base[1]+v,base[2]+sin(t)*d+cos(t)*w];
      const b=leaf(.19,-.027,.18),c=leaf(.19,.027,.22);
      tri(base,b,c,0x566732,0x738744,0x819348);
      tri(b,c,leaf(.43-.026*i,.043,.17+.043*i),0x738744,0x819348,0xa9ae5d);
    }
  } else {
    sedgeWind(72,y);
    for(let j=0;j<7;j++) {
      const t=a+j*2.4,d=h*(.96-.11*j),v=h*(.51+.074*j)*(.72+.34*rng());
      const col=tint(0x617a37,.78+.42*rng());
      const b=p(t,d*.45,-.024,v*.8),c=p(t,d*.45,.024,v*.8);
      quad(p(t,.042,-.033,-.14),p(t,.042,.033,-.14),c,b,col);
      tri(b,c,p(t,d,0,v*(.45+.122*j)),col,col,tint(col,1.38));
    }
  }
}

function lakeBeds(ground,onPath) {
  function bed(x,z,t,n,rng) {
    for(let j=0;j<n;j++) {
      const l=10*(rng()-.5),w=3.7*(rng()-.5);
      const a=x+l*cos(t)-w*sin(t),b=z+l*sin(t)+w*cos(t);
      // Leave the shed, Seehalle, jetties and ford free along their entire length.
      if(b>604 && b<636 && Math.abs(a-190)<4)continue;
      if((b<350 && ((a> -38 && a< -24) || (Math.abs(a)<2.5) ||
         (a> -5.1 && a< -1.2) || (a>9 && a<19))) ||
         (b>seePier.z-4 && b<seePier.z+18 && Math.abs(a-seePier.x)<3.5) ||
         onPath(a,b) || pondMargin(a,b)<1 || bank(a,b)<2.1) continue;
      const d=shore(a,b);
      if(d< -1.3 || d>2.4) continue;
      const y=ground(a,b);
      if(y<-.43 || y>.58) continue;
      waterside(a,y,b,y<.068+.07*rng(),rng);
    }
  }
  // Follow the surveyed banks in interrupted drifts, with longer runs
  // beside the sheltered coves on either side of the landing.
  for(const [i,[x,z]] of lake.entries()) {
    const [u,v]=lake[(i+1)%lake.length],t=Math.atan2(v-z,u-x);
    const rng=randomStream(22042+i*691);
    for(let l=rng()*23;l<Math.hypot(u-x,v-z);l+=19+42*rng())
      bed(x+l*cos(t),z+l*sin(t),t,29,rng);
  }
  for(const [x,z,t] of [[-3,321,-.35],[18.4,323.5,.08],[7,323,.05],[-19,312,.48],[-43,311,-.54],[-305,347,-.54]])
    bed(x,z,t,93,randomStream(15073+Math.round(x*91)));
}

export function buildGroundcover(ground) {
  const onPath=pathIndex();
  // Interrupted drifts outside the gravel shoulder. Keep the court,
  // formal gardens, bridge decks, other paths and wet banks clear.
  const rand=randomStream(61895);
  for(const [line,width] of parkRoads) for(let k=1;k<line.length;k++) {
    const [x,z]=line[k-1],[a,b]=line[k],len=Math.hypot(a-x,b-z);
    if(!len) continue;
    const u=(a-x)/len,v=(b-z)/len;
    const mown=grassPaths.has(line);
    for(let d=rand()*2;d<len;d+=1.2+rand()*3.6) {
      const side=rand()<.5?-1:1,kind=Math.floor(rand()*3),flowering=rand()<.41;
      const h=mown?.14+.16*rand():.18+.29*rand();
      for(let j=0;j<7;j++) {
        const off=side*(width*.5+.58+rand()**2*1.55),t=d+2.6*(rand()-.5);
        const X=x+t*u-v*off,Z=z+t*v+u*off;
        // Keep turf and bushes off the exedra and the landing abutment.
        if(Z>650 && Z<740 && X> -96 && X< -15) {
          if(Z<seePier.z+18 && Math.abs(X-seePier.x)<2.6)continue;
          const [u,v]=fromHill(X,Z);
          if(Math.abs(u)<26.8 && v> -14.8 && v<20.8)continue;
        }
        if(parkAmenityBlocked(X,Z,true) || (Z>714 && Z<723 && Math.abs(X+7)<7.5) ||
           (Z>610 && Z<632 && Math.abs(X-190)<2.6))continue;
        if(Math.abs(X)<102 && Z> -139 && Z<109 || onPath(X,Z) || pondMargin(X,Z)<1 || bank(X,Z)<1.9 || shore(X,Z)<3) continue;
        const Y=ground(X,Z);
        sward(X,Y,Z,h*(.59+.63*rand()));
        if(flowering && j%2===0) flowers(X,Y,Z,.68+.55*rand(),kind);
        if(j===1 && Math.abs(off)>width*.5+1.6 && rand()<.32 && !mown && !parkOpening(X,Z)) bush(X,Y,Z,.71+.68*rand());
      }
    }
  }
  // A few low drifts beyond each cut verge. Break them across the
  // carriage crossing and keep the standing ground by the jetty bare.
  for(const side of [-1,1]) for(let z=185;z<286;z+=3.4+rand()*5.1) {
    const kind=Math.floor(rand()*3),drift=rand(),edge=.38+rand()*2.35;
    for(let i=0;i<7;i++) {
      const v=z+rand()*4.2;
      const x=side*(lawnEdge(v)+edge+rand()**2*1.42);
      if(onPath(x,v) || Math.abs(v-222)<4 || v>284)continue;
      const y=ground(x,v);
      sward(x,y,v,.13+.16*rand());
      if(drift<.34 && i%3===0) flowers(x,y,v,.6+.24*rand(),kind);
    }
  }
  hayMeadows(ground,onPath);
  lakeBeds(ground,onPath);
  surface(0);
}
